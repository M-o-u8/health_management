const express = require('express');
const appointmentController = require('../controllers/appointmentController');
const authController = require('../controllers/authController');

const router = express.Router();

// Public route for getting available slots (before booking) - no auth required
router.get(
  '/available-slots',
  appointmentController.getAvailableSlots
);

// All other routes require authentication
router.use(authController.protect);

// Appointment CRUD
router
  .route('/')
  .get(appointmentController.getAllAppointments)
  .post(appointmentController.createAppointment);

router.get('/stats', appointmentController.getAppointmentStats);

router
  .route('/:id')
  .get(appointmentController.getAppointment)
  .patch(appointmentController.updateAppointment)
  .delete(appointmentController.deleteAppointment);

module.exports = router;

