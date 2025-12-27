const express = require('express');
const {
  getAvailableDoctors,
  updateAvailability,
  getAvailability,
} = require('../controllers/availabilityController');
const authController = require('../controllers/authController');

const router = express.Router();

router.get('/available', getAvailableDoctors);
router.get('/:doctorId', getAvailability);
router.put('/', authController.protect, authController.restrictTo('doctor'), updateAvailability);

module.exports = router;
