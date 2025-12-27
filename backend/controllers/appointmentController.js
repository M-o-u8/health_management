const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Payment = require('../models/Payment');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const emailService = require('../utils/emailService');
const crypto = require('crypto');

// Create appointment
exports.createAppointment = catchAsync(async (req, res, next) => {
  const { doctor, date, startTime, endTime, reason, type, priority } = req.body;

  // Check if doctor exists and is active
  const doctorUser = await User.findOne({ _id: doctor, role: 'doctor', isActive: true });
  if (!doctorUser) {
    return next(new AppError('Doctor not found', 404));
  }

  // Calculate end time if not provided (default 30 minutes)
  const calculatedEndTime = endTime || (() => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const endHours = minutes === 30 ? hours + 1 : hours;
    const endMins = minutes === 30 ? 0 : 30;
    return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
  })();

  // Check slot availability
  const isAvailable = await Appointment.isSlotAvailable(
    doctor,
    date,
    startTime,
    calculatedEndTime
  );

  if (!isAvailable) {
    return next(new AppError('This time slot is not available', 400));
  }

  const appointment = await Appointment.create({
    patient: req.user.id,
    doctor,
    date,
    startTime,
    endTime: calculatedEndTime,
    reason,
    type: type || 'video',
    priority: priority || 'routine',
    status: 'pending',
  });

  await appointment.populate('doctor', 'name email specialization profileImage consultationFee');
  await appointment.populate('patient', 'name email phone');

  try {
    const existing = await Payment.findOne({
      user: appointment.patient._id,
      appointment: appointment._id,
      status: { $in: ['pending', 'completed'] },
    });

    if (!existing) {
      const transactionId = `TXN${Date.now()}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const amount = appointment.doctor?.consultationFee || 0;

      await Payment.create({
        user: appointment.patient._id,
        appointment: appointment._id,
        amount,
        paymentMethod: 'credit_card',
        paymentGateway: 'stripe',
        transactionId,
        description: `Payment for appointment ${appointment._id}`,
        status: 'pending',
      });
    }
  } catch (e) {
    // ignore
  }

  try {
    await Notification.create({
      user: appointment.patient._id,
      title: 'Appointment booked',
      message: `Your appointment request has been created with Dr. ${appointment.doctor?.name || 'Doctor'}.`,
      type: 'appointment',
      relatedEntity: appointment._id,
      relatedEntityModel: 'Appointment',
      actionUrl: '/patient/appointments',
      priority: 'medium',
    });

    await Notification.create({
      user: appointment.doctor._id,
      title: 'New appointment request',
      message: `New appointment request from ${appointment.patient?.name || 'a patient'}.`,
      type: 'appointment',
      relatedEntity: appointment._id,
      relatedEntityModel: 'Appointment',
      actionUrl: '/doctor/appointments',
      priority: 'high',
    });
  } catch (e) {
    // ignore
  }

  try {
    if (appointment.patient?.email) {
      await emailService.sendAppointmentConfirmation(appointment, appointment.patient);
    }
  } catch (e) {
    // ignore
  }

  res.status(201).json({
    status: 'success',
    data: {
      appointment,
    },
  });
});

// Get all appointments (filtered by role)
exports.getAllAppointments = catchAsync(async (req, res, next) => {
  const filter = {};
  
  if (req.user.role === 'patient') {
    filter.patient = req.user.id;
  } else if (req.user.role === 'doctor') {
    filter.doctor = req.user.id;
  }

  // Query parameters
  const { status, priority, date } = req.query;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (date) filter.date = new Date(date);

  const appointments = await Appointment.find(filter)
    .populate('patient', 'name email phone profileImage')
    .populate('doctor', 'name email specialization profileImage consultationFee')
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: appointments.length,
    data: {
      appointments,
    },
  });
});

// Get appointment by ID
exports.getAppointment = catchAsync(async (req, res, next) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('patient', 'name email phone dateOfBirth gender bloodGroup profileImage')
    .populate('doctor', 'name email specialization qualifications experience bio profileImage consultationFee');

  if (!appointment) {
    return next(new AppError('No appointment found with that ID', 404));
  }

  // Check if user has access to this appointment
  if (
    req.user.role !== 'admin' &&
    appointment.patient._id.toString() !== req.user.id &&
    appointment.doctor._id.toString() !== req.user.id
  ) {
    return next(new AppError('You do not have permission to view this appointment', 403));
  }

  res.status(200).json({
    status: 'success',
    data: {
      appointment,
    },
  });
});

// Update appointment
exports.updateAppointment = catchAsync(async (req, res, next) => {
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    return next(new AppError('No appointment found with that ID', 404));
  }

  // Check permissions
  if (
    req.user.role !== 'admin' &&
    appointment.doctor.toString() !== req.user.id &&
    appointment.patient.toString() !== req.user.id
  ) {
    return next(new AppError('You do not have permission to update this appointment', 403));
  }

  // Only allow status updates for patients (cancellation)
  if (req.user.role === 'patient') {
    if (req.body.status && req.body.status !== 'cancelled') {
      return next(new AppError('Patients can only cancel appointments', 403));
    }
  }

  const updatedAppointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    }
  )
    .populate('patient', 'name email phone profileImage')
    .populate('doctor', 'name email specialization profileImage');

  res.status(200).json({
    status: 'success',
    data: {
      appointment: updatedAppointment,
    },
  });
});

// Delete appointment
exports.deleteAppointment = catchAsync(async (req, res, next) => {
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    return next(new AppError('No appointment found with that ID', 404));
  }

  // Only allow deletion if appointment is pending or cancelled
  if (!['pending', 'cancelled'].includes(appointment.status)) {
    return next(new AppError('Cannot delete confirmed or completed appointments', 400));
  }

  await Appointment.findByIdAndDelete(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// Get available slots for a doctor
exports.getAvailableSlots = catchAsync(async (req, res, next) => {
  const { doctorId, date } = req.query;

  if (!doctorId || !date) {
    return next(new AppError('Doctor ID and date are required', 400));
  }

  const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
  if (!doctor) {
    return next(new AppError('Doctor not found', 404));
  }

  // Get all appointments for this doctor on this date
  const appointments = await Appointment.find({
    doctor: doctorId,
    date: new Date(date),
    status: { $in: ['pending', 'confirmed'] },
  }).select('startTime endTime');

  // Generate available slots (9 AM to 5 PM, 30-minute intervals)
  const allSlots = [];
  for (let hour = 9; hour < 17; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      const endTime = minute === 30 
        ? `${(hour + 1).toString().padStart(2, '0')}:00`
        : `${hour.toString().padStart(2, '0')}:30`;
      
      // Check if slot is available
      const isBooked = appointments.some(apt => {
        return (time >= apt.startTime && time < apt.endTime) ||
               (endTime > apt.startTime && endTime <= apt.endTime);
      });

      if (!isBooked) {
        allSlots.push({
          startTime: time,
          endTime: endTime,
          available: true,
        });
      }
    }
  }

  res.status(200).json({
    status: 'success',
    data: {
      slots: allSlots,
      doctor: {
        name: doctor.name,
        specialization: doctor.specialization,
        consultationFee: doctor.consultationFee,
      },
    },
  });
});

// Get appointment statistics
exports.getAppointmentStats = catchAsync(async (req, res, next) => {
  const filter = {};
  
  if (req.user.role === 'patient') {
    filter.patient = req.user.id;
  } else if (req.user.role === 'doctor') {
    filter.doctor = req.user.id;
  }

  const stats = await Appointment.aggregate([
    { $match: filter },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const priorityStats = await Appointment.aggregate([
    { $match: filter },
    {
      $group: {
        _id: '$priority',
        count: { $sum: 1 },
      },
    },
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      statusStats: stats,
      priorityStats: priorityStats,
    },
  });
});

