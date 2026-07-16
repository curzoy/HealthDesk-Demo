const express = require('express');
const router = express.Router();
const licenseController = require('../controllers/license.controller');
const verifyToken = require('../middleware/verifyToken');

router.get('/status', verifyToken(), licenseController.checkLicenseStatus);

module.exports = router;