const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const verifyToken = require('../middleware/verifyToken');

router.get('/dashboard', verifyToken(), dashboardController.getDashboardStats);
router.get('/recent-activity', verifyToken(), dashboardController.getRecentActivity);

module.exports = router;