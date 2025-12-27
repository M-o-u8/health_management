const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const authController = require('../controllers/authController');

const router = express.Router();

// All routes require authentication
router.use(authController.protect);

router.get('/dashboard', analyticsController.getDashboardStats);
router.get('/trends', analyticsController.getAppointmentTrends);

module.exports = router;

