const express = require('express');
const ambulanceController = require('../controllers/ambulanceController');
const authController = require('../controllers/authController');

const router = express.Router();

// All routes require authentication
router.use(authController.protect);

router
  .route('/')
  .get(ambulanceController.getAllAmbulanceRequests)
  .post(ambulanceController.createAmbulanceRequest);

router
  .route('/:id')
  .get(ambulanceController.getAmbulanceRequest)
  .patch(ambulanceController.updateAmbulanceRequest);

router.patch('/:id/cancel', ambulanceController.cancelAmbulanceRequest);

module.exports = router;

