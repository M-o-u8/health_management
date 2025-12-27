const mongoose = require('mongoose');

const ambulanceRequestSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient is required'],
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requested by is required'],
    },
    pickupAddress: {
      type: String,
      required: [true, 'Pickup address is required'],
      trim: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, 'Location coordinates are required'],
      },
      address: String,
    },
    emergencyContact: {
      name: {
        type: String,
        required: [true, 'Emergency contact name is required'],
        trim: true,
      },
      phone: {
        type: String,
        required: [true, 'Emergency contact phone is required'],
        match: [/^[0-9]{10,15}$/, 'Please provide a valid phone number'],
      },
      relation: {
        type: String,
        trim: true,
      },
    },
    patientCondition: {
      type: String,
      required: [true, 'Patient condition is required'],
      trim: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'dispatched', 'in_transit', 'completed', 'cancelled'],
      default: 'pending',
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    estimatedArrivalTime: Date,
    actualArrivalTime: Date,
    completionTime: Date,
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot be more than 1000 characters'],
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

// Geospatial index for location-based queries
ambulanceRequestSchema.index({ location: '2dsphere' });

// Indexes for better query performance
ambulanceRequestSchema.index({ patient: 1, status: 1 });
ambulanceRequestSchema.index({ status: 1, priority: -1 });

// Pre-save hook to set completion time when status changes to 'completed'
ambulanceRequestSchema.pre('save', function (next) {
  if (this.isModified('status') && this.status === 'completed' && !this.completionTime) {
    this.completionTime = new Date();
  }
  next();
});

const AmbulanceRequest = mongoose.model('AmbulanceRequest', ambulanceRequestSchema);

module.exports = AmbulanceRequest;
