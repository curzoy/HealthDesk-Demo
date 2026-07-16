const Doctor = require('../models/Doctor.model');
const Nurse = require('../models/Nurse.model');

exports.getAssignedNurse = async () => {
  const nurse = await Nurse.findOne();
  if (!nurse) throw new Error('Nurse not found', 404);
  return {
    id: nurse.id,
    username: nurse.username,
    twoFactorEnabled: nurse.twoFactorEnabled
  };
};

exports.getUserById = async (userId, role) => {
  const Model = role === 'nurse' ? Nurse : Doctor;
  return await Model.findById(userId);
};