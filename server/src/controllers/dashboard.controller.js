const Borrow = require('../models/Borrow');
const Payment = require('../models/Payment');
const { catchAsync } = require('../utils/error');
const { sendResponse } = require('../utils/response');
const { BORROW_STATUS, PAYMENT_STATUS } = require('../constants');

exports.getDashboardSummary = catchAsync(async (req, res, next) => {
  const userId = req.user._id;

  const activeBorrows = await Borrow.countDocuments({
    userId,
    status: BORROW_STATUS.ACTIVE,
  });

  const historyCount = await Borrow.countDocuments({
    userId,
    status: BORROW_STATUS.RETURNED,
  });

  // Calculate pending payment amount
  const pendingPayments = await Payment.find({
    userId,
    status: PAYMENT_STATUS.PENDING,
  });

  const totalAmountDue = pendingPayments.reduce(
    (acc, payment) => acc + payment.amount,
    0
  );

  sendResponse(res, 200, 'Dashboard summary fetched', {
    activeBorrows,
    historyCount,
    totalAmountDue,
  });
});
