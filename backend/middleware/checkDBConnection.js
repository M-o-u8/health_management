const mongoose = require('mongoose');
const AppError = require('../utils/appError');

// Middleware to check if MongoDB is connected
const checkDBConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new AppError(
        'Database connection is not available. Please ensure MongoDB is running.',
        503
      )
    );
  }
  next();
};

module.exports = checkDBConnection;

