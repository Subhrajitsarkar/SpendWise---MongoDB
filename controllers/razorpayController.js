const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/orderModel');
const { generateAccessToken } = require('./loginController');

const isValidPaymentSignature = (orderId, paymentId, signature, secret) => {
    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(`${orderId}|${paymentId}`)
        .digest();
    const receivedSignature = Buffer.from(signature, 'hex');

    return receivedSignature.length === expectedSignature.length &&
        crypto.timingSafeEqual(expectedSignature, receivedSignature);
};

exports.createOrder = async (req, res) => {
    try {
        const rzp = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const amount = 100;
        const options = {
            amount: amount * 100, // Amount in paise
            currency: 'INR',
            receipt: `order_rcptid_${new Date().getTime()}`,
        };

        const order = await rzp.orders.create(options);
        const newOrder = new Order({ orderid: order.id, status: 'PENDING', userId: req.user._id });
        await newOrder.save();

        res.status(201).json({ order, key_id: rzp.key_id });
    } catch (err) {
        console.error('Error in creating Razorpay order:', err.message);
        res.status(500).json({ message: 'Something went wrong', error: err.message });
    }
};

exports.updateTransactionStatus = async (req, res) => {
    try {
        const { payment_id, order_id, signature } = req.body;
        if (!payment_id || !order_id || !signature) {
            return res.status(400).json({ message: 'Payment details are required' });
        }
        if (!process.env.RAZORPAY_KEY_SECRET) {
            return res.status(500).json({ message: 'Payment verification is not configured' });
        }

        const order = await Order.findOne({
            orderid: order_id,
            userId: req.user._id,
            status: 'PENDING',
        });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (!isValidPaymentSignature(order_id, payment_id, signature, process.env.RAZORPAY_KEY_SECRET)) {
            return res.status(400).json({ message: 'Invalid payment signature' });
        }

        order.paymentid = payment_id;
        order.status = 'SUCCESSFUL';
        await order.save();

        req.user.ispremiumuser = true;
        await req.user.save();

        res.status(202).json({
            success: true,
            message: 'Transaction Successful',
            token: generateAccessToken(req.user._id, req.user.name, true),
        });
    } catch (err) {
        console.error('Error in updating transaction status:', err.message);
        res.status(500).json({ message: 'Something went wrong', error: err.message });
    }
};

exports.isValidPaymentSignature = isValidPaymentSignature;