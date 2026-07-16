const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
    unique: true, // one settings document per doctor
  },
  consultationFee: {
    type: Number,
    default: 15000, // default if doctor never changes it
  },
});

module.exports = mongoose.model('Settings', settingsSchema);
