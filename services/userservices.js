const Expense = require('../models/expenseModel');

const getExpenses = async (userId, filter = {}) => {
    try {
        // Fetch expenses for the user with optional filters
        return await Expense.find({ userId, ...filter });
    } catch (err) {
        console.error('Error fetching expenses:', err);
        throw err;
    }
};

module.exports = {
    getExpenses
};