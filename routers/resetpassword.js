const express = require('express');
const resetpasswordController = require('../controllers/resetpassword');
const router = express.Router();

// Route to handle forgot password (POST request)
router.post('/forgotpassword', resetpasswordController.forgotpassword);

// Route to render the reset password form (GET request)
router.get('/resetpassword/:id', resetpasswordController.resetpassword);

// Route to handle updating the password (POST request)
router.post('/updatepassword/:resetpasswordid', resetpasswordController.updatepassword);

module.exports = router;