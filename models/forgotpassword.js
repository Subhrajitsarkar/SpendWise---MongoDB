const mongoose = require('mongoose');

const forgotPasswordSchema = new mongoose.Schema({
    _id: {
        type: String, // Explicitly define _id as a String to store UUID
        required: true,
    },
    active: {
        type: Boolean,
        required: true,
    },
    expiresby: {
        type: Date,
        required: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, { timestamps: true });

module.exports = mongoose.model('ForgotPassword', forgotPasswordSchema);