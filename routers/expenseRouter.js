const express = require('express');
const userauthentication = require('../middleware/auth');
const expenseController = require('../controllers/expenseController');

const router = express.Router();

router.post('/add-expense', userauthentication.authenticate, expenseController.addExpense);
router.get('/get-expense', userauthentication.authenticate, expenseController.getExpense);
router.delete('/delete-expense/:id', userauthentication.authenticate, expenseController.deleteExpense);
router.get('/download', userauthentication.authenticate, expenseController.downloadExpenses)


module.exports = router;