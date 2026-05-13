const express = require('express');
const {
  validateBorrow,
  calculateCost,
  borrowBook,
  getActiveBorrows,
  getBorrowSummary,
  submitBorrow,
  getBorrowHistory
} = require('../controllers/borrow.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// Validation & Calculation
router.post('/validate', validateBorrow);
router.post('/calculate', calculateCost);

// Borrow Action
router.post('/', borrowBook);

// Active Borrows
router.get('/active', getActiveBorrows);

// History
router.get('/history', getBorrowHistory);

// Specific Borrow
router.get('/:borrowId/summary', getBorrowSummary);
router.post('/:borrowId/submit', submitBorrow);

module.exports = router;
