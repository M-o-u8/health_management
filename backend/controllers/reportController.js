const Report = require('../models/Report');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Upload report
exports.uploadReport = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload a file', 400));
  }

  const { title, type, description, testDate } = req.body;

  const report = await Report.create({
    patient: req.user.id,
    uploadedBy: req.user.id,
    title: title || req.file.originalname,
    type: type || 'lab',
    fileUrl: `/uploads/reports/${req.file.filename}`,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    description,
    testDate: testDate || Date.now(),
  });

  await report.populate('patient', 'name email');
  await report.populate('uploadedBy', 'name email');

  res.status(201).json({
    status: 'success',
    data: {
      report,
    },
  });
});

// Get all reports
exports.getAllReports = catchAsync(async (req, res, next) => {
  const filter = {};
  
  if (req.user.role === 'patient') {
    filter.patient = req.user.id;
  } else if (req.user.role === 'doctor') {
    const patientIds = await Appointment.find({ doctor: req.user.id }).distinct('patient');
    filter.patient = { $in: patientIds };
  }

  const { type } = req.query;
  if (type) filter.type = type;

  const reports = await Report.find(filter)
    .populate('patient', 'name email profileImage')
    .populate('uploadedBy', 'name email')
    .populate('doctorNotes.doctor', 'name email specialization')
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: reports.length,
    data: {
      reports,
    },
  });
});

// Get report by ID
exports.getReport = catchAsync(async (req, res, next) => {
  const report = await Report.findById(req.params.id)
    .populate('patient', 'name email phone dateOfBirth gender')
    .populate('uploadedBy', 'name email')
    .populate('doctorNotes.doctor', 'name email specialization');

  if (!report) {
    return next(new AppError('No report found with that ID', 404));
  }

  if (req.user.role === 'patient') {
    if (report.patient._id.toString() !== req.user.id) {
      return next(new AppError('You do not have permission to view this report', 403));
    }
  }

  if (req.user.role === 'doctor') {
    const hasRelationship = await Appointment.exists({
      doctor: req.user.id,
      patient: report.patient._id,
    });
    if (!hasRelationship) {
      return next(new AppError('You do not have permission to view this report', 403));
    }
  }

  if (req.user.role !== 'admin' && req.user.role !== 'doctor' && req.user.role !== 'patient') {
    return next(new AppError('You do not have permission to view this report', 403));
  }

  res.status(200).json({
    status: 'success',
    data: {
      report,
    },
  });
});

// Add doctor note to report
exports.addDoctorNote = catchAsync(async (req, res, next) => {
  if (req.user.role !== 'doctor' && req.user.role !== 'admin') {
    return next(new AppError('Only doctors can add notes to reports', 403));
  }

  const { note } = req.body;
  const report = await Report.findById(req.params.id);

  if (!report) {
    return next(new AppError('No report found with that ID', 404));
  }

  if (req.user.role === 'doctor') {
    const hasRelationship = await Appointment.exists({
      doctor: req.user.id,
      patient: report.patient,
    });

    if (!hasRelationship) {
      return next(new AppError('You do not have permission to add notes to this report', 403));
    }
  }

  report.doctorNotes.push({
    doctor: req.user.id,
    note,
  });

  await report.save();
  await report.populate('doctorNotes.doctor', 'name email specialization');

  res.status(200).json({
    status: 'success',
    data: {
      report,
    },
  });
});

// Delete report
exports.deleteReport = catchAsync(async (req, res, next) => {
  const report = await Report.findById(req.params.id);

  if (!report) {
    return next(new AppError('No report found with that ID', 404));
  }

  if (report.patient.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to delete this report', 403));
  }

  await Report.findByIdAndDelete(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

