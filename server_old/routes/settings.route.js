const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settings.controller');
const authController = require('../controllers/auth.controller');
const profileController = require('../controllers/profile.controller');
const uploadMiddleware = require('../middleware/upload.middleware');
const verifyToken = require('../middleware/verifyToken');

// Settings routes
router.put('/',verifyToken(), settingsController.updateSettings);
router.get('/fee',verifyToken(), settingsController.getConsultationFee);

// Auth routes
router.post('/change-password',verifyToken(), authController.changePassword);
router.post('/verify-2fa-password-change',verifyToken(), authController.verify2FAForPasswordChange);

// Nurse routes
router.get('/my-nurse',verifyToken(), settingsController.getMyNurse);

// Profile routes
router.post('/profile-photo', verifyToken(), uploadMiddleware.profileUpload.single('profilePhoto'), profileController.uploadProfilePhoto);
module.exports = router;