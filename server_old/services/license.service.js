const Doctor = require('../models/Doctor.model');

exports.getLicenseStatus = async (doctorId) => {
  const doctor = await Doctor.findById(doctorId);
  
  if (!doctor) {
    const error = new Error('Doctor not found');
    error.status = 404;
    throw error;
  }

  const currentDate = new Date();
  const licenseExpiresAt = new Date(doctor.licenseExpiresAt);
  
  const hasLicense = doctor.licenseExpiresAt && licenseExpiresAt > currentDate;
  
  if (!hasLicense) {
    const error = new Error('License expired or not found');
    error.status = 403;
    throw error;
  }

  return { active: true, expiresAt: licenseExpiresAt };
};