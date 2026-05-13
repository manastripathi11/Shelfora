const books = require('../data/books');
const { catchAsync, AppError } = require('../utils/error');
const { sendResponse } = require('../utils/response');

exports.getBooks = catchAsync(async (req, res, next) => {
  sendResponse(res, 200, 'Books fetched successfully', books);
});

exports.getBookById = catchAsync(async (req, res, next) => {
  const book = books.find((b) => b.id === req.params.bookId);

  if (!book) {
    return next(new AppError('Book not found', 404));
  }

  sendResponse(res, 200, 'Book fetched successfully', book);
});
