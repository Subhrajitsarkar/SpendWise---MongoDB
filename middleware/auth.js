// filepath: c:\Users\subhrajit\Desktop\Exp_tracker - Copy (2)\middleware\auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

exports.authenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization;
        if (!token) throw new Error("Token not provided");

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decodedToken.userId);
        if (!user) throw new Error("User not found");

        req.user = user;
        next();
    } catch (err) {
        console.error("Authentication failed:", err.message);
        res.status(401).json({ success: false, message: "Authentication failed" });
    }
};