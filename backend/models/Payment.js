const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded', 'partially_refunded', 'cancelled'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required'],
      enum: ['credit_card', 'debit_card', 'net_banking', 'upi', 'wallet', 'cash', 'other'],
    },
    paymentGateway: {
      type: String,
      enum: ['stripe', 'razorpay', 'paypal', 'manual', 'other'],
      required: [true, 'Payment gateway is required'],
    },
    transactionId: {
      type: String,
      required: [true, 'Transaction ID is required'],
      unique: true,
    },
    paymentDate: {
      type: Date,
    },
    gatewayResponse: {
      type: mongoose.Schema.Types.Mixed,
    },
    description: {
      type: String,
      trim: true,
    },
    invoiceNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    refunds: [
      {
        amount: {
          type: Number,
          required: true,
        },
        reason: String,
        status: {
          type: String,
          enum: ['pending', 'processed', 'failed'],
          default: 'pending',
        },
        processedAt: Date,
        gatewayResponse: mongoose.Schema.Types.Mixed,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    metadata: {
      type: Map,
      of: String,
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
paymentSchema.index({ user: 1, status: 1 });
paymentSchema.index({ transactionId: 1 }, { unique: true });
paymentSchema.index({ 'refunds.status': 1 });
paymentSchema.index({ createdAt: -1 });

// Virtual for total refunded amount
paymentSchema.virtual('totalRefunded').get(function () {
  if (!this.refunds || this.refunds.length === 0) return 0;
  return this.refunds
    .filter((refund) => refund.status === 'processed')
    .reduce((sum, refund) => sum + refund.amount, 0);
});

// Virtual for net amount (amount - refunds)
paymentSchema.virtual('netAmount').get(function () {
  return this.amount - (this.totalRefunded || 0);
});

// Pre-save hook to generate invoice number
paymentSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const count = await this.constructor.countDocuments();
    this.invoiceNumber = `INV-${Date.now()}-${count + 1}`;
  }
  next();
});

// Static method to get payment statistics
paymentSchema.statics.getPaymentStats = async function (userId) {
  const stats = await this.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        status: 'completed',
      },
    },
    {
      $group: {
        _id: null,
        totalPaid: { $sum: '$amount' },
        totalRefunded: {
          $sum: {
            $reduce: {
              input: '$refunds',
              initialValue: 0,
              in: {
                $cond: [
                  { $eq: ['$$this.status', 'processed'] },
                  { $add: ['$$value', '$$this.amount'] },
                  '$$value',
                ],
              },
            },
          },
        },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        totalPaid: 1,
        totalRefunded: 1,
        netAmount: { $subtract: ['$totalPaid', '$totalRefunded'] },
        count: 1,
      },
    },
  ]);

  return stats[0] || { totalPaid: 0, totalRefunded: 0, netAmount: 0, count: 0 };
};

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
