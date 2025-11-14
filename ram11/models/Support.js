const mongoose = require('mongoose');

const supportSchema = new mongoose.Schema({
  bankName: {
    type: String,
    required: true,
    default: 'Union Bank'
  },
  accountNumber: {
    type: String,
    required: true
  },
  accountName: {
    type: String,
    required: true,
    default: 'SSSU-JU Student Union'
  },
  branch: {
    type: String,
    default: 'Jimma Branch'
  },
  swiftCode: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Support', supportSchema);