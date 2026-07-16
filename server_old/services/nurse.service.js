const bcrypt = require('bcryptjs');
const Nurse = require('../models/Nurse.model');

exports.checkNurseExists = async (doctorId) => {
  const nurse = await Nurse.findOne({ doctor: doctorId });
  return !!nurse;
};

exports.createNurse = async (doctorId, username, password) => {
  // Check if nurse already exists
  const existingNurse = await Nurse.findOne({ doctor: doctorId });
  if (existingNurse) {
    const error = new Error('This doctor already has a nurse assigned');
    error.status = 400;
    throw error;
  }

  // Create new nurse
  const passwordHash = await bcrypt.hash(password, 10);
  const nurse = new Nurse({
    username,
    passwordHash,
    doctor: doctorId
  });

  return nurse.save();
};

exports.updateNurse = async (doctorId, username, password) => {
  const nurse = await Nurse.findOne({ doctor: doctorId });
  if (!nurse) {
    const error = new Error('Nurse not found');
    error.status = 404;
    throw error;
  }

  // Update username if provided
  if (username) {
    nurse.username = username;
  }

  // Update password if provided
  if (password) {
    nurse.passwordHash = await bcrypt.hash(password, 10);
  }

  return nurse.save();
};