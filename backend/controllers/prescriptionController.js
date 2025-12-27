const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Create prescription
exports.createPrescription = catchAsync(async (req, res, next) => {
  const { appointment, diagnosis, medications, tests, notes, followUpDate } = req.body;

  // Verify appointment exists and belongs to this doctor
  const apt = await Appointment.findById(appointment);
  if (!apt) {
    return next(new AppError('Appointment not found', 404));
  }

  if (apt.doctor.toString() !== req.user.id) {
    return next(new AppError('You can only create prescriptions for your own appointments', 403));
  }

  // Check if prescription already exists
  const existingPrescription = await Prescription.findOne({ appointment });
  if (existingPrescription) {
    return next(new AppError('Prescription already exists for this appointment', 400));
  }

  const prescription = await Prescription.create({
    appointment,
    doctor: req.user.id,
    patient: apt.patient,
    diagnosis,
    medications: medications || [],
    tests: tests || [],
    notes,
    followUpDate,
  });

  await prescription.populate('patient', 'name email phone');
  await prescription.populate('doctor', 'name email specialization');
  await prescription.populate('appointment', 'date startTime endTime');

  res.status(201).json({
    status: 'success',
    data: {
      prescription,
    },
  });
});

// Get all prescriptions
exports.getAllPrescriptions = catchAsync(async (req, res, next) => {
  const filter = {};
  
  if (req.user.role === 'patient') {
    filter.patient = req.user.id;
  } else if (req.user.role === 'doctor') {
    filter.doctor = req.user.id;
  }

  const prescriptions = await Prescription.find(filter)
    .populate('patient', 'name email phone profileImage')
    .populate('doctor', 'name email specialization profileImage')
    .populate('appointment', 'date startTime endTime status')
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: prescriptions.length,
    data: {
      prescriptions,
    },
  });
});

// Get prescription by ID
exports.getPrescription = catchAsync(async (req, res, next) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate('patient', 'name email phone dateOfBirth gender bloodGroup')
    .populate('doctor', 'name email specialization qualifications')
    .populate('appointment', 'date startTime endTime reason');

  if (!prescription) {
    return next(new AppError('No prescription found with that ID', 404));
  }

  // Check permissions
  if (
    req.user.role !== 'admin' &&
    prescription.patient._id.toString() !== req.user.id &&
    prescription.doctor._id.toString() !== req.user.id
  ) {
    return next(new AppError('You do not have permission to view this prescription', 403));
  }

  res.status(200).json({
    status: 'success',
    data: {
      prescription,
    },
  });
});

// Update prescription
exports.updatePrescription = catchAsync(async (req, res, next) => {
  const prescription = await Prescription.findById(req.params.id);

  if (!prescription) {
    return next(new AppError('No prescription found with that ID', 404));
  }

  // Only doctor who created it can update
  if (prescription.doctor.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to update this prescription', 403));
  }

  const updatedPrescription = await Prescription.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    }
  )
    .populate('patient', 'name email phone')
    .populate('doctor', 'name email specialization')
    .populate('appointment', 'date startTime endTime');

  res.status(200).json({
    status: 'success',
    data: {
      prescription: updatedPrescription,
    },
  });
});

// Delete prescription
exports.deletePrescription = catchAsync(async (req, res, next) => {
  const prescription = await Prescription.findById(req.params.id);

  if (!prescription) {
    return next(new AppError('No prescription found with that ID', 404));
  }

  if (prescription.doctor.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to delete this prescription', 403));
  }

  await Prescription.findByIdAndDelete(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

