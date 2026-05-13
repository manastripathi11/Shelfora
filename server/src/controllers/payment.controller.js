const Payment = require('../models/Payment');
const Borrow = require('../models/Borrow');
const books = require('../data/books');
const { catchAsync, AppError } = require('../utils/error');
const { sendResponse } = require('../utils/response');
const { PAYMENT_STATUS } = require('../constants');

exports.getPaymentHistory = catchAsync(async (req, res, next) => {
  const payments = await Payment.find({ userId: req.user._id })
    .populate('borrowId')
    .sort({ createdAt: -1 });

  // Attach book title to payment for better UI
  const formattedPayments = payments.map(payment => {
    const borrow = payment.borrowId;
    let bookTitle = 'Unknown Book';
    if (borrow) {
      const book = books.find(b => b.id === borrow.bookId);
      if (book) bookTitle = book.title;
    }

    return {
      _id: payment._id,
      amount: payment.amount,
      status: payment.status,
      createdAt: payment.createdAt,
      bookTitle,
    };
  });

  sendResponse(res, 200, 'Payment history fetched', formattedPayments);
});

// Mock endpoint to simulate payment
exports.payPayment = catchAsync(async (req, res, next) => {
  const { paymentId } = req.params;

  const payment = await Payment.findOne({ _id: paymentId, userId: req.user._id });
  if (!payment) {
    return next(new AppError('Payment not found', 404));
  }

  if (payment.status === PAYMENT_STATUS.PAID) {
    return next(new AppError('Payment already completed', 400));
  }

  payment.status = PAYMENT_STATUS.PAID;
  await payment.save();

  sendResponse(res, 200, 'Payment successful', payment);
});
