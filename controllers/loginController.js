const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

function generateAccessToken(id, name, ispremiumuser) {
    return jwt.sign({ userId: id, name, ispremiumuser }, process.env.JWT_SECRET);
}

exports.generateAccessToken = generateAccessToken;

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password)
            throw new Error('All fields are required');

        const user = await User.findOne({ email });
        if (!user)
            return res.status(404).json({ message: 'User not found' });

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (isPasswordValid) {
            res.status(200).json({
                message: 'Logged in successfully',
                token: generateAccessToken(user._id, user.name, user.ispremiumuser),
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (err) {
        console.error("Login failed:", err);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
};