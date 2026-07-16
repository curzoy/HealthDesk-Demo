const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patient.controller');
const verifyToken = require('../middleware/verifyToken');
const { authorizeRoles } = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/upload.middleware');

router.get('/',verifyToken(), patientController.getAllPatients);
router.get('/:id',verifyToken(), patientController.getPatientById);
router.post('/', verifyToken(), patientController.createPatient);
router.post(
  '/:id/upload-photos',
  verifyToken(),
  uploadMiddleware.patientPhoto.single('photo'),
  patientController.uploadPatientPhoto
);
router.delete('/:id', verifyToken(), authorizeRoles('doctor'), patientController.deletePatient);
router.delete('/:id/remove-photo', verifyToken(), authorizeRoles('doctor'), patientController.removePatientPhoto);

module.exports = router;