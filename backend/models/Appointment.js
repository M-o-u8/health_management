const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient is required'],
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Doctor is required'],
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'],
      default: 'pending',
    },
    type: {
      type: String,
      enum: ['in-person', 'video', 'phone'],
      default: 'in-person',
    },
    priority: {
      type: String,
      enum: ['routine', 'urgent', 'follow-up'],
      default: 'routine',
    },
    reason: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    payment: {
      status: {
        type: String,
        enum: ['pending', 'paid', 'refunded', 'failed'],
        default: 'pending',
      },
      amount: {
        type: Number,
        default: 0,
      },
      method: {
        type: String,
        enum: ['credit_card', 'debit_card', 'net_banking', 'upi', 'wallet', 'cash'],
      },
      transactionId: String,
      paymentDate: Date,
    },
    meetingLink: {
      type: String,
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
appointmentSchema.index({ doctor: 1, date: 1, startTime: 1 });
appointmentSchema.index({ patient: 1, date: 1 });
appointmentSchema.index({ status: 1 });

// Virtual for appointment duration
appointmentSchema.virtual('duration').get(function () {
  const start = new Date(`1970-01-01T${this.startTime}Z`);
  const end = new Date(`1970-01-01T${this.endTime}Z`);
  return (end - start) / (1000 * 60); // Duration in minutes
});

// Pre-save hook to set end time if not provided
appointmentSchema.pre('save', function (next) {
  if (!this.endTime && this.startTime) {
    // Default to 30-minute appointments if end time is not provided
    const [hours, minutes] = this.startTime.split(':').map(Number);
    const startDate = new Date(1970, 0, 1, hours, minutes);
    const endDate = new Date(startDate.getTime() + 30 * 60000); // Add 30 minutes
    this.endTime = endDate.toTimeString().slice(0, 5); // Format as HH:MM
  }
  next();
});

// Static method to check slot availability
appointmentSchema.statics.isSlotAvailable = async function (doctorId, date, startTime, endTime, excludeAppointmentId = null) {
  const query = {
    doctor: doctorId,
    date: new Date(date),
    $or: [
      // New appointment starts during an existing one
      {
        startTime: { $lt: endTime },
        endTime: { $gt: startTime },
      },
    ],
    status: { $in: ['pending', 'confirmed'] },
  };

  if (excludeAppointmentId) {
    query._id = { $ne: excludeAppointmentId };
  }

  const count = await this.countDocuments(query);
  return count === 0;
};

const Appointment = mongoose.model('Appointment', appointmentSchema);

module.exports = Appointment;
