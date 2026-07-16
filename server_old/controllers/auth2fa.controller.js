const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const Doctor = require('../models/Doctor.model');
const Nurse = require('../models/Nurse.model');
const ActivityLog = require('../models/ActivityLog.model');

exports.generate2FA = async (req, res) => {
  try {
    const user = req.user;

    // Select model based on role
    let Model;
    if (user.role === 'doctor') {
      Model = Doctor;
    } else if (user.role === 'nurse') {
      Model = Nurse;
    } else {
      return res.status(400).json({ message: 'Invalid user role' });
    }

    // Find user document
    const dbUser = await Model.findById(user.id);
    if (!dbUser) {
      return res.status(404).json({ message: `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} not found` });
    }

    // If 2FA is already enabled, respond accordingly
    if (dbUser.twoFactorEnabled) {
      return res.json({ alreadyEnabled: true });
    }

    // Generate 2FA secret
    const secret = speakeasy.generateSecret({
      name: `Health Desk (${user.username})`,
    });

    // Generate QR code data URL
    const qrCodeDataUrl = await qrcode.toDataURL(secret.otpauth_url);

    // Save secret to user
    dbUser.twoFactorSecret = secret.base32;
    await dbUser.save();

    // Respond with QR code and secret
    res.json({ qrCode: qrCodeDataUrl, secret: secret.base32 });
  } catch (error) {
    console.error('Error generating 2FA:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.verify2FA = async (req, res) => {
  const { token } = req.body;

  if (req.user.role === 'doctor') {
    user = await Doctor.findById(req.user.id);
  } else if (req.user.role === 'nurse') {
    user = await Nurse.findById(req.user.id);
  } else {
    return res.status(400).json({ message: 'Invalid user role' });
  }

  const verified = speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: 'base32',
    token,
    window: 1
  });

  if (!verified) return res.status(400).json({ message: 'Invalid token' });

  user.twoFactorEnabled = true;
  await user.save();
  await ActivityLog.create({
    type: 'settings',
    name: user.username,
    description: 'Two-factor authentication enabled successfully.'
  });

  res.json({ success: true });
};
