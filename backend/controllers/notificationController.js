const Notification = require('../models/Notification');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Get all notifications for current user
exports.getAllNotifications = catchAsync(async (req, res, next) => {
  const { isRead, type } = req.query;
  const filter = { user: req.user.id };

  if (isRead !== undefined) {
    filter.isRead = isRead === 'true';
  }
  if (type) {
    filter.type = type;
  }

  const notifications = await Notification.find(filter)
    .sort('-createdAt')
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    user: req.user.id,
    isRead: false,
  });

  res.status(200).json({
    status: 'success',
    results: notifications.length,
    unreadCount,
    data: {
      notifications,
    },
  });
});

// Mark notifications as read
exports.markAsRead = catchAsync(async (req, res, next) => {
  const { notificationIds } = req.body;

  if (!notificationIds || !Array.isArray(notificationIds)) {
    return next(new AppError('Please provide an array of notification IDs', 400));
  }

  await Notification.markAsRead(notificationIds, req.user.id);

  res.status(200).json({
    status: 'success',
    message: 'Notifications marked as read',
  });
});

// Mark all notifications as read
exports.markAllAsRead = catchAsync(async (req, res, next) => {
  await Notification.updateMany(
    { user: req.user.id, isRead: false },
    { $set: { isRead: true } }
  );

  res.status(200).json({
    status: 'success',
    message: 'All notifications marked as read',
  });
});

// Delete notification
exports.deleteNotification = catchAsync(async (req, res, next) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return next(new AppError('No notification found with that ID', 404));
  }

  if (notification.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to delete this notification', 403));
  }

  await Notification.findByIdAndDelete(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// Create notification (for admin/system use)
exports.createNotification = catchAsync(async (req, res, next) => {
  const { userId, title, message, type, relatedEntity, relatedEntityModel, actionUrl, priority } = req.body;

  const notification = await Notification.create({
    user: userId || req.user.id,
    title,
    message,
    type: type || 'system',
    relatedEntity,
    relatedEntityModel,
    actionUrl,
    priority: priority || 'medium',
  });

  res.status(201).json({
    status: 'success',
    data: {
      notification,
    },
  });
});

