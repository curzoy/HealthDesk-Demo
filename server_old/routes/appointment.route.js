const express = require('express');
const appointmentController = require('../controllers/appointment.controller');
const { authorizeRoles } = require('../middleware/authMiddleware');
const verifyToken = require('../middleware/verifyToken');
const multer = require('multer');
const router = express.Router();
const path = require('path');
const Appointment = require('../models/Appointment.model');

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/photos/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const appointmentId = req.params.id;
    const extension = path.extname(file.originalname); // preserve original file extension
    cb(null, `${uniqueSuffix}-${appointmentId}${extension}`);
  },
});
const upload = multer({ storage });

const fs = require('fs');
const fsPromises = fs.promises;

router.post('/:id/upload-photo', upload.single('photo'), async (req, res) => {
  try {
    const appointmentId = req.params.id;
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Ensure investigation object exists
    if (!appointment.investigation) {
      appointment.investigation = {
        labTests: [],
        notes: '',
        images: []
      };
    }

    // Add uploaded image to appointment
    const imagePath = `/uploads/photos/${req.file.filename}`;
    appointment.investigation.images.unshift(imagePath);
    await appointment.save();

    // Clean up orphaned files with same appointment ID
    const allFiles = await fsPromises.readdir('uploads/photos/');
    const validFilenames = appointment.investigation.images.map(img => path.basename(img)); // keep only filenames

    const orphanFiles = allFiles.filter(filename =>
      filename.endsWith(`${appointmentId}${path.extname(filename)}`) &&
      !validFilenames.includes(filename)
    );

    for (const file of orphanFiles) {
      const fullPath = path.join('uploads/photos', file);
      try {
        await fsPromises.unlink(fullPath);
        console.log(`Deleted orphan file: ${file}`);
      } catch (err) {
        console.error(`Failed to delete orphan file: ${file}`, err);
      }
    }

    res.json({ message: 'Photo uploaded successfully', file: imagePath });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// routes/appointments.js
router.delete('/:id', verifyToken(), authorizeRoles('doctor'), async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await Appointment.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Appointment not found' });

    res.status(200).json({ message: 'Appointment deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/:patientId',verifyToken(), appointmentController.createAppointment);
router.get('/',verifyToken(), appointmentController.getAllAppointments);
router.get('/:id',verifyToken(), appointmentController.getAppointmentById);
router.put('/:id', verifyToken(),appointmentController.updateAppointment);

module.exports = router;
