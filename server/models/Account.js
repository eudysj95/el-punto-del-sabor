const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Account name is required'],
    trim: true,
  },
  type: {
    type: String,
    required: [true, 'Account type is required'],
    enum: {
      values: ['client', 'worker'],
      message: '{VALUE} is not a valid account type',
    },
  },
  phone: {
    type: String,
    trim: true,
    default: '',
  },
  active: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Account', accountSchema);
