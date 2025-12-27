const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Notification = require('../models/Notification');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const crypto = require('crypto');
const emailService = require('../utils/emailService');

// Create payment
exports.createPayment = catchAsync(async (req, res, next) => {
  const { appointment, amount, paymentMethod, paymentGateway, description } = req.body;

  // If appointment is provided, verify it
  let appointmentData = null;
  if (appointment) {
    appointmentData = await Appointment.findById(appointment).populate('doctor', 'consultationFee');
    if (!appointmentData) {
      return next(new AppError('Appointment not found', 404));
    }

    // Verify patient owns the appointment
    if (appointmentData.patient.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('You do not have permission to pay for this appointment', 403));
    }

    const existing = await Payment.findOne({
      user: req.user.id,
      appointment,
      status: { $in: ['pending', 'completed'] },
    }).sort('-createdAt');

    if (existing) {
      await existing.populate('appointment', 'date startTime endTime doctor');
      await existing.populate('user', 'name email');
      return res.status(200).json({
        status: 'success',
        data: {
          payment: existing,
        },
      });
    }
  }

  // Generate unique transaction ID
  const transactionId = `TXN${Date.now()}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  const calculatedAmount = amount || (appointmentData && appointmentData.doctor?.consultationFee ? appointmentData.doctor.consultationFee : 0);
  
  const resolvedPaymentMethod = paymentMethod || 'credit_card';
  const resolvedPaymentGateway =
    paymentGateway ||
    (resolvedPaymentMethod === 'cash'
      ? 'manual'
      : resolvedPaymentMethod === 'net_banking'
      ? 'razorpay'
      : 'stripe');

  const payment = await Payment.create({
    user: req.user.id,
    appointment: appointment || null,
    amount: calculatedAmount,
    paymentMethod: resolvedPaymentMethod,
    paymentGateway: resolvedPaymentGateway,
    transactionId,
    description: description || `Payment for appointment ${appointment || 'service'}`,
    status: 'pending',
  });

  await payment.populate('appointment', 'date startTime endTime doctor');
  await payment.populate('user', 'name email');

  res.status(201).json({
    status: 'success',
    data: {
      payment,
    },
  });
});

// Process payment (simulate payment gateway)
exports.processPayment = catchAsync(async (req, res, next) => {
  const { paymentId } = req.params;
  const { gatewayResponse, paymentMethod, paymentGateway } = req.body;

  const payment = await Payment.findById(paymentId);

  if (!payment) {
    return next(new AppError('Payment not found', 404));
  }

  if (payment.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to process this payment', 403));
  }

  if (paymentMethod) payment.paymentMethod = paymentMethod;
  if (paymentGateway) payment.paymentGateway = paymentGateway;

  // Simulate payment processing (in production, integrate with actual gateway)
  // For demo purposes, we'll mark it as completed
  payment.status = 'completed';
  payment.gatewayResponse =
    gatewayResponse ||
    {
      success: true,
      message: 'Payment processed successfully',
    };
  payment.paymentDate = new Date();
  await payment.save();

  // Update appointment payment status if exists
  if (payment.appointment) {
    await Appointment.findByIdAndUpdate(payment.appointment, {
      'payment.status': 'paid',
      'payment.amount': payment.amount,
      'payment.transactionId': payment.transactionId,
      'payment.paymentDate': payment.paymentDate,
      'payment.method': payment.paymentMethod,
    });
  }

  try {
    const user = await User.findById(payment.user).select('name email');
    if (user?.email) {
      await emailService.sendPaymentReceipt(payment, user);
    }
  } catch (e) {
    // ignore
  }

  try {
    await Notification.create({
      user: payment.user,
      title: 'Payment completed',
      message: `Payment of $${payment.amount} completed successfully.`,
      type: 'payment',
      relatedEntity: payment._id,
      relatedEntityModel: 'Payment',
      actionUrl: '/patient/payments',
      priority: 'medium',
    });

    if (payment.appointment) {
      const appt = await Appointment.findById(payment.appointment).select('doctor');
      if (appt?.doctor) {
        await Notification.create({
          user: appt.doctor,
          title: 'Payment received',
          message: `You received a payment of $${payment.amount}.`,
          type: 'payment',
          relatedEntity: payment._id,
          relatedEntityModel: 'Payment',
          actionUrl: '/doctor/payments',
          priority: 'medium',
        });
      }
    }
  } catch (e) {
    // ignore
  }

  res.status(200).json({
    status: 'success',
    data: {
      payment,
    },
  });
});

// Get all payments
exports.getAllPayments = catchAsync(async (req, res, next) => {
  const filter = {};
  
  if (req.user.role === 'patient') {
    filter.user = req.user.id;
  } else if (req.user.role === 'doctor') {
    const appointmentIds = await Appointment.find({ doctor: req.user.id }).distinct('_id');
    filter.appointment = { $in: appointmentIds };
  }

  const { status, startDate, endDate } = req.query;
  if (status) filter.status = status;
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  const payments = await Payment.find(filter)
    .populate('user', 'name email')
    .populate({
      path: 'appointment',
      select: 'date startTime endTime doctor patient',
      populate: {
        path: 'patient',
        select: 'name email profileImage',
      },
    })
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: payments.length,
    data: {
      payments,
    },
  });
});

// Get payment by ID
exports.getPayment = catchAsync(async (req, res, next) => {
  const payment = await Payment.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate({
      path: 'appointment',
      select: 'date startTime endTime doctor patient',
      populate: {
        path: 'patient',
        select: 'name email profileImage',
      },
    });

  if (!payment) {
    return next(new AppError('No payment found with that ID', 404));
  }

  if (req.user.role === 'patient') {
    if (payment.user._id.toString() !== req.user.id) {
      return next(new AppError('You do not have permission to view this payment', 403));
    }
  } else if (req.user.role === 'doctor') {
    if (!payment.appointment || payment.appointment.doctor.toString() !== req.user.id) {
      return next(new AppError('You do not have permission to view this payment', 403));
    }
  } else if (req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to view this payment', 403));
  }

  res.status(200).json({
    status: 'success',
    data: {
      payment,
    },
  });
});

// Get payment statistics
exports.getPaymentStats = catchAsync(async (req, res, next) => {
  let stats;
  let monthlyStats;

  if (req.user.role === 'doctor') {
    const paymentRows = await Payment.aggregate([
      {
        $lookup: {
          from: 'appointments',
          localField: 'appointment',
          foreignField: '_id',
          as: 'appointmentData',
        },
      },
      { $unwind: '$appointmentData' },
      {
        $match: {
          'appointmentData.doctor': new mongoose.Types.ObjectId(req.user.id),
          status: 'completed',
        },
      },
      {
        $group: {
          _id: null,
          totalPaid: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          totalPaid: 1,
          totalRefunded: { $literal: 0 },
          netAmount: '$totalPaid',
          count: 1,
        },
      },
    ]);

    stats = paymentRows[0] || { totalPaid: 0, totalRefunded: 0, netAmount: 0, count: 0 };

    monthlyStats = await Payment.aggregate([
      {
        $lookup: {
          from: 'appointments',
          localField: 'appointment',
          foreignField: '_id',
          as: 'appointmentData',
        },
      },
      { $unwind: '$appointmentData' },
      {
        $match: {
          'appointmentData.doctor': new mongoose.Types.ObjectId(req.user.id),
          status: 'completed',
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': -1, '_id.month': -1 },
      },
      {
        $limit: 12,
      },
    ]);
  } else {
    stats = await Payment.getPaymentStats(req.user.id);
    monthlyStats = await Payment.aggregate([
      {
        $match: {
          user: req.user._id,
          status: 'completed',
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': -1, '_id.month': -1 },
      },
      {
        $limit: 12,
      },
    ]);
  }

  res.status(200).json({
    status: 'success',
    data: {
      overall: stats,
      monthly: monthlyStats,
    },
  });
});

