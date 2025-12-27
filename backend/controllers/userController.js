const User = require('../models/User');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Filter out unwanted fields that are not allowed to be updated
const filterObj = (obj, ...allowedFields) => {
  const newObj = {};
  Object.keys(obj).forEach(el => {
    if (allowedFields.includes(el)) newObj[el] = obj[el];
  });
  return newObj;
};

// Get current user's profile
exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};

// Get user by ID
exports.getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new AppError('No user found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});

// Update user profile
exports.updateMe = catchAsync(async (req, res, next) => {
  // 1) Create error if user POSTs password data
  if (req.body.password || req.body.passwordConfirm) {
    return next(
      new AppError(
        'This route is not for password updates. Please use /update-password.',
        400
      )
    );
  }

  // 2) Filtered out unwanted fields names that are not allowed to be updated
  const filteredBody = filterObj(
    req.body,
    'name',
    'email',
    'phone',
    'dateOfBirth',
    'gender',
    'address',
    'profileImage',
    'bloodGroup',
    'height',
    'weight',
    'allergies',
    'emergencyContact',
    'bio',
    'specialization',
    'qualifications',
    'experience',
    'consultationFee',
    'googleCalendarId'
  );

  // 3) If user is a doctor, handle doctor-specific fields
  if (req.user.role === 'doctor') {
    if (req.body.qualifications && Array.isArray(req.body.qualifications)) {
      filteredBody.qualifications = req.body.qualifications;
    }
  }

  // 4) Update user document
  const updatedUser = await User.findByIdAndUpdate(req.user.id, filteredBody, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    status: 'success',
    data: {
      user: updatedUser
    }
  });
});

// Delete user account (set active to false)
exports.deleteMe = catchAsync(async (req, res, next) => {
  await User.findByIdAndUpdate(req.user.id, { isActive: false });

  res.status(204).json({
    status: 'success',
    data: null
  });
});

// Get all doctors
exports.getAllDoctors = catchAsync(async (req, res, next) => {
  const doctors = await User.find({ role: 'doctor', isActive: true })
    .select('-__v -passwordChangedAt -passwordResetToken -passwordResetExpires')
    .sort('name');

  res.status(200).json({
    status: 'success',
    results: doctors.length,
    data: {
      doctors
    }
  });
});

// Get doctor by ID
exports.getDoctor = catchAsync(async (req, res, next) => {
  const doctor = await User.findOne({ _id: req.params.id, role: 'doctor', isActive: true })
    .select('-__v -passwordChangedAt -passwordResetToken -passwordResetExpires');

  if (!doctor) {
    return next(new AppError('No doctor found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      doctor
    }
  });
});

// Add medical history (for patients)
exports.addMedicalHistory = catchAsync(async (req, res, next) => {
  const { condition, diagnosisDate, status, notes } = req.body;
  
  const user = await User.findByIdAndUpdate(
    req.user.id,
    {
      $push: {
        medicalHistory: {
          condition,
          diagnosisDate: diagnosisDate || Date.now(),
          status: status || 'active',
          notes
        }
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});

// Update profile image
exports.uploadProfileImage = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload an image file', 400));
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { profileImage: req.file.filename },
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});

// Get all users (Admin only)
exports.getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find({ isActive: true })
    .select('-password -passwordChangedAt -passwordResetToken -passwordResetExpires')
    .sort('name');

  res.status(200).json({
    status: 'success',
    results: users.length,
    data: {
      users
    }
  });
});

// Update user (Admin only)
exports.updateUser = catchAsync(async (req, res, next) => {
  // Don't allow password updates through this route
  if (req.body.password) {
    return next(new AppError('This route is not for password updates', 400));
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  if (!updatedUser) {
    return next(new AppError('No user found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user: updatedUser
    }
  });
});

// Delete user (Admin only)
exports.deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!user) {
    return next(new AppError('No user found with that ID', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null
  });
});