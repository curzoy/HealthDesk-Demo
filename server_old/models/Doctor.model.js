const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    username: String,
    passwordHash: String,
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: {type: String, default:""},
    licenseExpiresAt: { type: Date, required: true,default: () => {
      const now = new Date();
      now.setFullYear(now.getFullYear() + 1);
      return now; }},
    profilePhoto: String, // URL or path to the profile photo
  });
  
module.exports = mongoose.model('Doctor', doctorSchema);
