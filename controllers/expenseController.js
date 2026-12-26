const Expense = require('../models/expenseModel');
const User = require('../models/userModel');
const UserServices = require('../services/userservices');
const S3service = require('../services/S3services');

exports.addExpense = async (req, res) => {
    try {
        const { price, product, category } = req.body;
        if (!price || !product || !category)
            return res.status(400).json({ success: false, message: 'All fields are required' });

        const expense = new Expense({
            price,
            product,
            category,
            date: new Date(),
            userId: req.user._id,
        });
        await expense.save();

        req.user.totalExpenses += Number(price);
        await req.user.save();

        res.status(201).json({ success: true, data: expense });
    } catch (err) {
        res.status(500).json({ success: false, err });
    }
};

exports.getExpense = async (req, res) => {
    try {
        const expenses = await Expense.find({ userId: req.user._id }).sort({ createdAt: -1 }).select('id price product category date');
        res.json({ data: expenses });
    } catch (err) {
        res.status(500).json({ success: false, err });
    }
};

exports.deleteExpense = async (req, res) => {
    try {
        const id = req.params.id;
        if (!id) return res.status(400).json({ message: 'Expense ID is required' });

        // Find the expense by ID and ensure it belongs to the authenticated user
        const expense = await Expense.findOne({ _id: id, userId: req.user._id });
        if (!expense) return res.status(404).json({ success: false, message: "Expense not found or does not belong to the user" });

        // Delete the expense
        await Expense.deleteOne({ _id: id });

        // Update the user's total expenses
        req.user.totalExpenses -= Number(expense.price);
        await req.user.save();

        res.status(200).json({ success: true, message: "Expense deleted successfully" });
    } catch (err) {
        console.error('Error deleting expense:', err.message);
        res.status(500).json({ success: false, message: 'Failed to delete expense', error: err.message });
    }
};

exports.downloadExpenses = async (req, res) => {
    if (!req.user.ispremiumuser) {
        return res.status(403).json({ success: false, message: 'Premium membership is required' });
    }

    try {
        const expenses = await UserServices.getExpenses(req.user._id);

        if (!expenses || expenses.length === 0) {
            return res.status(404).json({ success: false, message: 'No expenses found' });
        }

        // Convert expenses to CSV format
        const expensesCSV = expenses.map(expense => {
            return `${expense.date},${expense.price},${expense.product},${expense.category}\n`;
        }).join('');

        const userId = req.user._id;
        const filename = `Expense${userId}/${Date.now()}.csv`; // Use a valid filename
        const fileURL = await S3service.uploadToS3(expensesCSV, filename);

        res.status(200).json({ fileURL, success: true });
    } catch (err) {
        console.error('Error downloading expenses:', err.message);
        res.status(500).json({ success: false, message: 'Failed to download expenses', error: err.message });
    }
};