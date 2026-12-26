const express = require('express');
const razorpayController = require('../controllers/razorpayController');
const userauthentication = require('../middleware/auth');
const router = express.Router();
// Razorpay routes
router.get('/premiummembership', userauthentication.authenticate, razorpayController.createOrder);
router.post('/updatetransactionstatus', userauthentication.authenticate, razorpayController.updateTransactionStatus);
module.exports = router;