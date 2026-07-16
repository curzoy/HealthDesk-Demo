const mongoose = require('mongoose');

const nurseSchema = new mongoose.Schema({
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      unique: true, // one settings document per doctor
    },
  username: String,
  passwordHash: String,
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: String,  // store the TOTP secret here
  profilePhoto: String, // URL or path to the profile photo

});

module.exports = mongoose.model('Nurse', nurseSchema);
