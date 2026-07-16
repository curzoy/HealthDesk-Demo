const express = require('express');
const router = express.Router();
const nurseController = require('../controllers/nurse.controller');
const verifyToken = require('../middleware/verifyToken');

router.get('/check', verifyToken(), nurseController.checkNurse);
router.post('/create', verifyToken({ checkLicense: true }), nurseController.createNurse);
router.post('/update', verifyToken(), nurseController.updateNurse);

module.exports = router;