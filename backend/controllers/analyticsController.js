const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');
const Prescription = require('../models/Prescription');
const AmbulanceRequest = require('../models/AmbulanceRequest');
const User = require('../models/User');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Get dashboard analytics
exports.getDashboardStats = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const role = req.user.role;

  let stats = {};

  if (role === 'patient') {
    // Patient analytics
    const appointments = await Appointment.find({ patient: userId });
    const payments = await Payment.find({ user: userId, status: 'completed' });
    const prescriptions = await Prescription.find({ patient: userId });
    const ambulanceRequests = await AmbulanceRequest.find({ patient: userId });

    const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0);
    const upcomingAppointments = appointments.filter(
      apt => apt.status === 'confirmed' && new Date(apt.date) >= new Date()
    ).length;

    stats = {
      totalAppointments: appointments.length,
      upcomingAppointments,
      completedAppointments: appointments.filter(apt => apt.status === 'completed').length,
      totalSpent,
      totalPrescriptions: prescriptions.length,
      activePrescriptions: prescriptions.filter(p => p.status === 'active').length,
      ambulanceRequests: ambulanceRequests.length,
    };
  } else if (role === 'doctor') {
    // Doctor analytics
    const appointments = await Appointment.find({ doctor: userId });
    const payments = await Payment.aggregate([
      {
        $lookup: {
          from: 'appointments',
          localField: 'appointment',
          foreignField: '_id',
          as: 'appointmentData',
        },
      },
      {
        $match: {
          'appointmentData.doctor': new mongoose.Types.ObjectId(userId),
          status: 'completed',
        },
      },
    ]);
    const prescriptions = await Prescription.find({ doctor: userId });

    const totalEarnings = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const upcomingAppointments = appointments.filter(
      apt => apt.status === 'confirmed' && new Date(apt.date) >= new Date()
    ).length;

    // Monthly earnings
    const monthlyEarnings = await Payment.aggregate([
      {
        $lookup: {
          from: 'appointments',
          localField: 'appointment',
          foreignField: '_id',
          as: 'appointmentData',
        },
      },
      {
        $match: {
          'appointmentData.doctor': new mongoose.Types.ObjectId(userId),
          status: 'completed',
          createdAt: {
            $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);

    stats = {
      totalAppointments: appointments.length,
      upcomingAppointments,
      completedAppointments: appointments.filter(apt => apt.status === 'completed').length,
      totalEarnings,
      monthlyEarnings: monthlyEarnings[0]?.total || 0,
      totalPrescriptions: prescriptions.length,
      activePrescriptions: prescriptions.filter(p => p.status === 'active').length,
      averageRating: 4.5, // Placeholder - would need a rating system
    };
  }

  // Get recent activity
  const recentAppointments = await Appointment.find(
    role === 'patient' ? { patient: userId } : { doctor: userId }
  )
    .populate(role === 'patient' ? 'doctor' : 'patient', 'name email profileImage')
    .sort('-createdAt')
    .limit(5);

  res.status(200).json({
    status: 'success',
    data: {
      stats,
      recentAppointments,
    },
  });
});

// Get appointment trends
exports.getAppointmentTrends = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const role = req.user.role;
  const { period = 'month' } = req.query; // month, week, year

  const filter = role === 'patient' ? { patient: userId } : { doctor: userId };
  
  let groupBy;
  let dateFilter = {};

  if (period === 'week') {
    dateFilter = {
      $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    };
    groupBy = { $dayOfWeek: '$date' };
  } else if (period === 'month') {
    dateFilter = {
      $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    };
    groupBy = { $dayOfMonth: '$date' };
  } else {
    dateFilter = {
      $gte: new Date(new Date().getFullYear(), 0, 1),
    };
    groupBy = { $month: '$date' };
  }

  filter.date = dateFilter;

  const trends = await Appointment.aggregate([
    { $match: filter },
    {
      $group: {
        _id: groupBy,
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      trends,
      period,
    },
  });
});

