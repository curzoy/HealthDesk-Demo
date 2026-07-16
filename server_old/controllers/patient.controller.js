const patientService = require('../services/patient.service');
const fileService = require('../services/file.service');
const Nurse = require('../models/Nurse.model');

exports.getAllPatients = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search ? req.query.search.trim() : '';

    const result = await patientService.getAllPatients({ page, limit, search });

    res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.createPatient = async (req, res) => {
  try {
    let doctorId;
    
    // Determine doctor ID based on user role
    if (req.user.role === 'doctor') {
      doctorId = req.user.id;
    } else if (req.user.role === 'nurse') {
      // Get nurse's doctor ID
      const nurse = await Nurse.findById(req.user.id);
      if (!nurse || !nurse.doctor) {
        return res.status(403).json({ message: 'Nurse not assigned to a doctor' });
      }
      doctorId = nurse.doctor;
    } else {
      return res.status(403).json({ message: 'Unauthorized role' });
    }

    // Create patient with doctor ID
    const patientData = {
      ...req.body,
      doctor: doctorId
    };
    
    const patient = await patientService.createPatient(patientData);
    res.status(201).json(patient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getPatientById = async (req, res) => {
  try {
    const patient = await patientService.getPatientById(req.params.id);
    patient ? res.json(patient) : res.status(404).json({ message: 'Patient not found' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deletePatient = async (req, res) => {
  try {
    await patientService.deletePatient(req.params.id);
    res.status(200).json({ message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

exports.uploadPatientPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const { filePath } = await fileService.handleFileUpload(
      'patient',
      req.params.id,
      null, // No role needed for patients
      req.file
    );
    
    res.status(200).json({ filePath });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.removePatientPhoto = async (req, res) => {
  try {
    const { path: photoPath } = req.body;
    if (!photoPath) {
      return res.status(400).json({ message: 'Photo path is required' });
    }
    
    await patientService.removePatientPhoto(req.params.id, photoPath);
    await fileService.deleteFile(photoPath);
    
    res.status(200).json({ message: 'Photo removed successfully' });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};