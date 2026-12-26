const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    price: {
        type: Number,
        required: true,
    },
    product: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    date: {
        type: Date,
        required: true,
        default: Date.now, // Automatically set the current timestamp if not provided
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Reference to the User model
        required: true,
    },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);