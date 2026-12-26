const express = require('express');
const premiumFeatureController = require('../controllers/premiumFeatute');
const authenticateMiddleware = require('../middleware/auth');
const router = express.Router();
router.get('/showLeaderBoard', authenticateMiddleware.authenticate, premiumFeatureController.getUserLeaderBoard);
module.exports = router;