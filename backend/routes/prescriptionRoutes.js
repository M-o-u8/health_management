const express = require('express');
const prescriptionController = require('../controllers/prescriptionController');
const authController = require('../controllers/authController');

const router = express.Router();

// All routes require authentication
router.use(authController.protect);

router
  .route('/')
  .get(prescriptionController.getAllPrescriptions)
  .post(prescriptionController.createPrescription);

router
  .route('/:id')
  .get(prescriptionController.getPrescription)
  .patch(prescriptionController.updatePrescription)
  .delete(prescriptionController.deletePrescription);

module.exports = router;

