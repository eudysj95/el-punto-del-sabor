const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: [true, 'Account is required'],
  },
  type: {
    type: String,
    required: [true, 'Transaction type is required'],
    enum: {
      values: ['charge', 'payment'],
      message: '{VALUE} is not a valid transaction type',
    },
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  items: [{
    product: { type: String, trim: true },
    quantity: { type: Number, min: 1 },
    unitPrice: { type: Number, min: 0 },
  }],
}, {
  timestamps: true,
});

// Ensure amount sign matches transaction type on save
// charge (debt) = negative, payment (credit) = positive
transactionSchema.pre('validate', function (next) {
  if (this.type === 'charge' && this.amount > 0) {
    this.amount = Math.abs(this.amount) * -1;
  }
  if (this.type === 'payment' && this.amount < 0) {
    this.amount = Math.abs(this.amount);
  }
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
