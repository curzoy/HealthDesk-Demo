const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
  name: String,
  phone: String,
  gender: String,
  birthDate: Date, // date of birth
  field: String, // field of study
  bloodType: String,
  smoking: Boolean, // true if the patient smokes, false otherwise
  address: String,
  photos: [String], // could be URLs or file paths
  appointments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' }],
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);
