const Patient = require('../models/Patient.model');
const Appointment = require('../models/Appointment.model');
const fileService = require('./file.service');

exports.getAllPatients = async ({ page = 1, limit = 10, search = '' }) => {
  const skip = (page - 1) * limit;

  // Build query
  let query = {};
  if (search) {
    query = {
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ],
    };
  }

  const total = await Patient.countDocuments(query);

  const patients = await Patient.find(query)
    .populate('appointments')
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    data: patients,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
      limit,
    },
  };
};

exports.createPatient = async (patientData) => {
  const patient = new Patient(patientData);
  return patient.save();
};

exports.getPatientById = async (id) => {
  return Patient.findById(id).populate('appointments');
};

exports.addPhotoToPatient = async (patientId, photoPath) => {
  const patient = await Patient.findById(patientId);
  if (!patient) throw { message: 'Patient not found', status: 404 };
  
  patient.photos = patient.photos || [];
  patient.photos.push(photoPath);
  
  return patient.save();
};

exports.deletePatient = async (patientId) => {
  const deletedPatient = await Patient.findByIdAndDelete(patientId);
  if (!deletedPatient) {
    throw { message: 'Patient not found', status: 404 };
  }
  return deletedPatient;
};

exports.removePatientPhoto = async (patientId, photoPath) => {
  const patient = await Patient.findById(patientId);
  if (!patient) throw { message: 'Patient not found', status: 404 };

  let photoRemoved = false;

  // Remove from patient's photos
  if (patient.photos?.includes(photoPath)) {
    patient.photos = patient.photos.filter(p => p !== photoPath);
    photoRemoved = true;
  }

  // Remove from appointments
  const appointments = await Appointment.find({ _id: { $in: patient.appointments } });
  for (const appointment of appointments) {
    if (appointment.investigation?.images?.includes(photoPath)) {
      appointment.investigation.images = appointment.investigation.images.filter(
        img => img !== photoPath
      );
      await appointment.save();
      photoRemoved = true;
    }
  }

  if (!photoRemoved) {
    throw { message: 'Photo not found in patient or appointments', status: 404 };
  }

  await patient.save();
  await fileService.deleteFile(photoPath);
};