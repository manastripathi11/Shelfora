const Borrow = require('../models/Borrow');
const Payment = require('../models/Payment');
const books = require('../data/books');
const { catchAsync, AppError } = require('../utils/error');
const { sendResponse } = require('../utils/response');
const { BORROW_STATUS, PAYMENT_STATUS } = require('../constants');

const MAX_BORROW_DAYS = 30;

// Helper to calculate days between two dates
const calculateDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Reset time to midnight to calculate pure days
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

// Validate if user can borrow
exports.validateBorrow = catchAsync(async (req, res, next) => {
  const { bookId } = req.body;

  // Check if book exists
  const book = books.find((b) => b.id === bookId);
  if (!book) {
    return next(new AppError('Book not found', 404));
  }

  // Check if user already has an active borrow
  // Prevent multiple active borrows
  const activeBorrow = await Borrow.findOne({
    userId: req.user._id,
    status: BORROW_STATUS.ACTIVE,
  });

  if (activeBorrow) {
    return next(new AppError('You can only borrow one book at a time', 400));
  }

  // Check if user has unpaid debt
  const unpaidPayments = await Payment.findOne({
    userId: req.user._id,
    status: PAYMENT_STATUS.PENDING,
  });

  if (unpaidPayments) {
    return next(new AppError('You have unpaid debt. Please clear it before borrowing.', 400));
  }

  sendResponse(res, 200, 'User is eligible to borrow', { eligible: true, book });
});

exports.calculateCost = catchAsync(async (req, res, next) => {
  const { bookId, days } = req.body;

  if (!days || days <= 0) {
    return next(new AppError('Invalid number of days', 400));
  }

  if (days > MAX_BORROW_DAYS) {
    return next(new AppError(`Maximum borrow limit is ${MAX_BORROW_DAYS} days`, 400));
  }

  const book = books.find((b) => b.id === bookId);
  if (!book) {
    return next(new AppError('Book not found', 404));
  }

  const totalCost = book.pricePerDay * days;

  sendResponse(res, 200, 'Cost calculated', { totalCost, days, pricePerDay: book.pricePerDay });
});

exports.borrowBook = catchAsync(async (req, res, next) => {
  const { bookId, days } = req.body;

  if (!days || days <= 0 || days > MAX_BORROW_DAYS) {
    return next(new AppError('Invalid days for borrowing', 400));
  }

  const book = books.find((b) => b.id === bookId);
  if (!book) {
    return next(new AppError('Book not found', 404));
  }

  // Re-run validations
  const activeBorrow = await Borrow.findOne({
    userId: req.user._id,
    status: BORROW_STATUS.ACTIVE,
  });

  if (activeBorrow) {
    return next(new AppError('You can only borrow one book at a time', 400));
  }

  const unpaidDebt = await Payment.findOne({
    userId: req.user._id,
    status: PAYMENT_STATUS.PENDING,
  });

  if (unpaidDebt) {
    return next(new AppError('Unpaid debt exists', 400));
  }

  const borrowDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(borrowDate.getDate() + days);

  const totalCost = book.pricePerDay * days;

  const borrow = await Borrow.create({
    userId: req.user._id,
    bookId,
    borrowDate,
    dueDate,
    totalCost,
  });

  sendResponse(res, 201, 'Book borrowed successfully', borrow);
});

exports.getActiveBorrows = catchAsync(async (req, res, next) => {
  const borrows = await Borrow.find({
    userId: req.user._id,
    status: BORROW_STATUS.ACTIVE,
  });

  // Attach book details
  const borrowsWithBooks = borrows.map(borrow => {
    const book = books.find(b => b.id === borrow.bookId);
    return { ...borrow.toObject(), book };
  });

  sendResponse(res, 200, 'Active borrows fetched', borrowsWithBooks);
});

exports.getBorrowSummary = catchAsync(async (req, res, next) => {
  const { borrowId } = req.params;
  const { returnDate } = req.query; // Add support for dynamic return date simulation
  const borrow = await Borrow.findOne({ _id: borrowId, userId: req.user._id });

  if (!borrow) {
    return next(new AppError('Borrow record not found', 404));
  }

  const book = books.find(b => b.id === borrow.bookId);
  
  // Calculate potential overdue based on provided date or today
  const targetDate = returnDate ? new Date(returnDate) : new Date();
  
  let overdueCost = 0;
  let overdueDays = 0;

  // Calculate actual days kept, minimum 1 day
  let actualDaysKept = calculateDays(borrow.borrowDate, targetDate);
  if (actualDaysKept === 0) actualDaysKept = 1;

  if (targetDate > borrow.dueDate) {
    overdueDays = calculateDays(borrow.dueDate, targetDate);
    overdueCost = overdueDays * (book.overduePerDay || book.pricePerDay * 2);
  }

  // Adjust base cost
  let baseCost = borrow.totalCost;
  if (targetDate <= borrow.dueDate) {
    baseCost = actualDaysKept * book.pricePerDay;
  }

  const finalAmount = baseCost + overdueCost;

  // Temporarily attach baseCost so the frontend shows it correctly
  const updatedBorrow = { ...borrow.toObject(), totalCost: baseCost };

  sendResponse(res, 200, 'Borrow summary', {
    borrow: updatedBorrow,
    book,
    overdueDays,
    overdueCost,
    finalAmount
  });
});

exports.submitBorrow = catchAsync(async (req, res, next) => {
  const { borrowId } = req.params;
  const { returnDate } = req.body; // Mocked return date from frontend

  if (!returnDate) {
    return next(new AppError('Return date is required', 400));
  }

  const borrow = await Borrow.findOne({
    _id: borrowId,
    userId: req.user._id,
    status: BORROW_STATUS.ACTIVE,
  });

  if (!borrow) {
    return next(new AppError('Active borrow record not found', 404));
  }

  const book = books.find((b) => b.id === borrow.bookId);
  const actualReturnDate = new Date(returnDate);

  let overdueCost = 0;
  let overdueDays = 0;

  // Calculate actual days kept, minimum 1 day
  let actualDaysKept = calculateDays(borrow.borrowDate, actualReturnDate);
  if (actualDaysKept === 0) actualDaysKept = 1;

  if (actualReturnDate > borrow.dueDate) {
    overdueDays = calculateDays(borrow.dueDate, actualReturnDate);
    // Use overduePerDay if exists, else double the standard price
    overdueCost = overdueDays * (book.overduePerDay || book.pricePerDay * 2);
  }

  // Adjust base cost to actual days kept if returned early or on time
  let baseCost = borrow.totalCost;
  if (actualReturnDate <= borrow.dueDate) {
    baseCost = actualDaysKept * book.pricePerDay;
  }

  borrow.returnDate = actualReturnDate;
  borrow.overdueCost = overdueCost;
  borrow.finalAmount = baseCost + overdueCost;
  borrow.status = BORROW_STATUS.RETURNED;

  await borrow.save();

  // Create payment record
  await Payment.create({
    userId: req.user._id,
    borrowId: borrow._id,
    amount: borrow.finalAmount,
    status: PAYMENT_STATUS.PENDING,
  });

  sendResponse(res, 200, 'Book returned successfully', borrow);
});

exports.getBorrowHistory = catchAsync(async (req, res, next) => {
  const history = await Borrow.find({
    userId: req.user._id,
    status: BORROW_STATUS.RETURNED,
  }).sort({ returnDate: -1 });

  const historyWithBooks = history.map(borrow => {
    const book = books.find(b => b.id === borrow.bookId);
    return { ...borrow.toObject(), book };
  });

  sendResponse(res, 200, 'Borrow history fetched', historyWithBooks);
});
