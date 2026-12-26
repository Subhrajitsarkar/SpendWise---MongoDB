const User = require('../models/userModel');

const getUserLeaderBoard = async (req, res) => {
    if (!req.user.ispremiumuser) {
        return res.status(403).json({ message: 'Premium membership is required' });
    }

    try {
        const leaderboardOfUsers = await User.find().sort({ totalExpenses: -1 });
        res.status(200).json(leaderboardOfUsers);
    } catch (err) {
        console.error("Error fetching leaderboard:", err.message);
        res.status(500).json(err);
    }
};

module.exports = {
    getUserLeaderBoard,
};