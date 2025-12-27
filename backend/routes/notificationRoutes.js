const express = require('express');
const notificationController = require('../controllers/notificationController');
const authController = require('../controllers/authController');

const router = express.Router();

// All routes require authentication
router.use(authController.protect);

router
  .route('/')
  .get(notificationController.getAllNotifications)
  .post(notificationController.createNotification);

router.patch('/mark-read', notificationController.markAsRead);
router.patch('/mark-all-read', notificationController.markAllAsRead);

router
  .route('/:id')
  .delete(notificationController.deleteNotification);

module.exports = router;

