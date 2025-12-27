const express = require('express');
const reportController = require('../controllers/reportController');
const authController = require('../controllers/authController');
const { uploadReport } = require('../utils/upload');

const router = express.Router();

// All routes require authentication
router.use(authController.protect);

router
  .route('/')
  .get(reportController.getAllReports)
  .post(uploadReport.single('file'), reportController.uploadReport);

router
  .route('/:id')
  .get(reportController.getReport)
  .delete(reportController.deleteReport);

router.patch('/:id/notes', reportController.addDoctorNote);

module.exports = router;

