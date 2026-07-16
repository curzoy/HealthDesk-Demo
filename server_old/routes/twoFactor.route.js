const express = require('express');
const router = express.Router();
const twoFactorController = require('../controllers/twoFactor.controller');
const verifyToken = require('../middleware/verifyToken');

// In routes
const rateLimit = require('express-rate-limit');

const twoFALimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per window
  message: 'Too many attempts, please try again later'
});

router.post('/setup', verifyToken(), twoFALimiter, twoFactorController.setup2FA);
router.post('/disable', verifyToken(), twoFALimiter, twoFactorController.disable2FA);
router.post('/verify', twoFALimiter, twoFactorController.verify2FAToken);

router.get('/generate', verifyToken(), twoFactorController.generate2FA);
router.post('/verify',twoFALimiter, twoFactorController.verify2FAToken);

module.exports = router;