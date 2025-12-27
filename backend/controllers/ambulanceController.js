const AmbulanceRequest = require('../models/AmbulanceRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const emailService = require('../utils/emailService');

// Create ambulance request
exports.createAmbulanceRequest = catchAsync(async (req, res, next) => {
  const {
    pickupAddress,
    destination,
    location,
    emergencyContact,
    patientCondition,
    priority,
    notes,
  } = req.body;

  const ambulanceRequest = await AmbulanceRequest.create({
    patient: req.user.id,
    requestedBy: req.user.id,
    pickupAddress,
    destination,
    location: location || {
      type: 'Point',
      coordinates: [0, 0], // Default coordinates
      address: pickupAddress,
    },
    emergencyContact,
    patientCondition,
    priority: priority || 'medium',
    notes,
    status: 'pending',
  });

  await ambulanceRequest.populate('patient', 'name email phone');
  await ambulanceRequest.populate('requestedBy', 'name email phone');

  try {
    await Notification.create({
      user: ambulanceRequest.patient._id,
      title: 'Ambulance request created',
      message: 'Your ambulance request has been received and is being processed.',
      type: 'ambulance',
      relatedEntity: ambulanceRequest._id,
      relatedEntityModel: 'AmbulanceRequest',
      actionUrl: '/patient/ambulance',
      priority: 'high',
    });
  } catch (e) {
    // ignore
  }

  try {
    if (ambulanceRequest.patient?.email) {
      await emailService.sendAmbulanceConfirmation(ambulanceRequest, ambulanceRequest.patient);
    }
  } catch (e) {
    // ignore
  }

  res.status(201).json({
    status: 'success',
    data: {
      ambulanceRequest,
    },
  });
});

// Get all ambulance requests
exports.getAllAmbulanceRequests = catchAsync(async (req, res, next) => {
  const filter = {};
  
  if (req.user.role === 'patient') {
    filter.patient = req.user.id;
  }
  // Admin and doctors can see all requests

  const { status, priority } = req.query;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const requests = await AmbulanceRequest.find(filter)
    .populate('patient', 'name email phone')
    .populate('requestedBy', 'name email phone')
    .populate('driver', 'name email phone')
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: requests.length,
    data: {
      requests,
    },
  });
});

// Get ambulance request by ID
exports.getAmbulanceRequest = catchAsync(async (req, res, next) => {
  const request = await AmbulanceRequest.findById(req.params.id)
    .populate('patient', 'name email phone dateOfBirth gender bloodGroup emergencyContact')
    .populate('requestedBy', 'name email phone')
    .populate('driver', 'name email phone');

  if (!request) {
    return next(new AppError('No ambulance request found with that ID', 404));
  }

  if (
    req.user.role !== 'admin' &&
    request.patient._id.toString() !== req.user.id
  ) {
    return next(new AppError('You do not have permission to view this request', 403));
  }

  res.status(200).json({
    status: 'success',
    data: {
      request,
    },
  });
});

// Update ambulance request status
exports.updateAmbulanceRequest = catchAsync(async (req, res, next) => {
  const request = await AmbulanceRequest.findById(req.params.id);

  if (!request) {
    return next(new AppError('No ambulance request found with that ID', 404));
  }

  // Only admin or assigned driver can update status
  if (req.user.role !== 'admin' && request.driver?.toString() !== req.user.id) {
    return next(new AppError('You do not have permission to update this request', 403));
  }

  const updatedRequest = await AmbulanceRequest.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    }
  )
    .populate('patient', 'name email phone')
    .populate('requestedBy', 'name email phone')
    .populate('driver', 'name email phone');

  res.status(200).json({
    status: 'success',
    data: {
      request: updatedRequest,
    },
  });
});

// Cancel ambulance request
exports.cancelAmbulanceRequest = catchAsync(async (req, res, next) => {
  const request = await AmbulanceRequest.findById(req.params.id);

  if (!request) {
    return next(new AppError('No ambulance request found with that ID', 404));
  }

  if (request.patient.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to cancel this request', 403));
  }

  if (['completed', 'cancelled'].includes(request.status)) {
    return next(new AppError('Cannot cancel a completed or already cancelled request', 400));
  }

  request.status = 'cancelled';
  await request.save();

  res.status(200).json({
    status: 'success',
    data: {
      request,
    },
  });
});

