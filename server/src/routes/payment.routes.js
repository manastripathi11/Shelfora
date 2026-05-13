const express = require('express');
const { getPaymentHistory, payPayment } = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/history', getPaymentHistory);
router.post('/:paymentId/pay', payPayment);

module.exports = router;
