const express = require('express');
const { getBooks, getBookById } = require('../controllers/book.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All book routes are protected

router.get('/', getBooks);
router.get('/:bookId', getBookById);

module.exports = router;
