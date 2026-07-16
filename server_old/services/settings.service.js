const Settings = require('../models/Settings.model');

exports.updateDoctorSettings = async (doctorId, updateData) => {
  return await Settings.findOneAndUpdate(
    { doctor: doctorId },
    { $set: updateData },
    { upsert: true, new: true }
  );
};

exports.getConsultationFee = async (doctorId) => {
  const settings = await Settings.findOne({ doctor: doctorId });
  if (!settings) throw new Error('Settings not found', 404);
  return { consultationFee: settings.consultationFee };
};