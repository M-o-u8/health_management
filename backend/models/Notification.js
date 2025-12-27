const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: [
        'appointment',
        'prescription',
        'payment',
        'ambulance',
        'system',
        'reminder',
        'other',
      ],
      default: 'system',
    },
    relatedEntity: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'relatedEntityModel',
    },
    relatedEntityModel: {
      type: String,
      enum: ['Appointment', 'Prescription', 'Payment', 'AmbulanceRequest', 'User'],
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    actionUrl: {
      type: String,
      trim: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    scheduledAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for better query performance
notificationSchema.index({ user: 1, isRead: 1 });
notificationSchema.index({ type: 1, scheduledAt: 1 });
notificationSchema.index({ createdAt: -1 });

// Static method to create a notification
notificationSchema.statics.createNotification = async function (notificationData) {
  const notification = await this.create(notificationData);
  
  // Emit real-time notification if using WebSocket
  // This would be implemented with your WebSocket server
  // Example: io.to(userId).emit('new-notification', notification);
  
  return notification;
};

// Static method to mark notifications as read
notificationSchema.statics.markAsRead = async function (notificationIds, userId) {
  return this.updateMany(
    { _id: { $in: notificationIds }, user: userId },
    { $set: { isRead: true } }
  );
};

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
