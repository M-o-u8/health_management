const mongoose = require('mongoose');
const User = require('./User');

const doctorSchema = new mongoose.Schema(
  {
    specialization: {
      type: String,
      required: [true, 'Please provide your specialization'],
      trim: true,
    },
    qualifications: [
      {
        degree: String,
        institute: String,
        year: Number,
      },
    ],
    experience: {
      type: Number,
      default: 0,
    },
    consultationFee: {
      type: Number,
      required: [true, 'Please provide consultation fee'],
      min: 0,
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot be more than 500 characters'],
    },
    services: [String],
    education: [
      {
        degree: String,
        institute: String,
        year: Number,
      },
    ],
    hospitalAffiliation: [
      {
        name: String,
        position: String,
        from: Date,
        to: Date,
        current: Boolean,
      },
    ],
    availability: {
      workingHours: [
        {
          day: {
            type: String,
            enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
          },
          start: String, // HH:MM
          end: String,   // HH:MM
        },
      ],
      unavailableBlocks: [
        {
          start: Date,
          end: Date,
          reason: String,
        },
      ],
      slotDurationMinutes: {
        type: Number,
        default: 30,
      },
    },
    schedule: {
      days: [
        {
          day: {
            type: String,
            enum: [
              'monday',
              'tuesday',
              'wednesday',
              'thursday',
              'friday',
              'saturday',
              'sunday',
            ],
          },
          slots: [
            {
              startTime: String, // Format: "HH:MM"
              endTime: String,   // Format: "HH:MM"
              isAvailable: {
                type: Boolean,
                default: true,
              },
            },
          ],
        },
      ],
    },
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    documents: [
      {
        name: String,
        url: String,
        type: {
          type: String,
          enum: ['license', 'certificate', 'id_proof', 'other'],
        },
        verified: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  { timestamps: true, discriminatorKey: 'role' }
);

// Create Doctor model that extends User
const Doctor = User.discriminator('Doctor', doctorSchema);

module.exports = Doctor;
