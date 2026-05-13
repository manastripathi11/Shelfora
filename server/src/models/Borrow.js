const mongoose = require('mongoose');
const { BORROW_STATUS } = require('../constants');

const borrowSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bookId: {
      type: String,
      required: true,
    },
    borrowDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    returnDate: {
      type: Date,
    },
    totalCost: {
      type: Number,
      required: true,
    },
    overdueCost: {
      type: Number,
      default: 0,
    },
    finalAmount: {
      type: Number, // totalCost + overdueCost
    },
    status: {
      type: String,
      enum: Object.values(BORROW_STATUS),
      default: BORROW_STATUS.ACTIVE,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Borrow', borrowSchema);
