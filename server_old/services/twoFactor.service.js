const speakeasy = require('speakeasy');
const jwt = require('jsonwebtoken');
const Doctor = require('../models/Doctor.model');
const Nurse = require('../models/Nurse.model');
const qrcode = require('qrcode');

// Get user model based on role
const getUserModel = (role) => {
  if (role === 'doctor') return Doctor;
  if (role === 'nurse') return Nurse;
  throw new Error('Invalid user role');
};

// Get user by ID and role
const getUser = async (id, role) => {
  const Model = getUserModel(role);
  const user = await Model.findById(id);
  if (!user) throw new Error(`${role.charAt(0).toUpperCase() + role.slice(1)} not found`);
  return user;
};

// Generate 2FA secret (updated to match your implementation)
exports.generate2FASecret = async (userId, userRole) => {
  const user = await getUser(userId, userRole);
  
  // Check if 2FA is already enabled
  if (user.twoFactorEnabled) {
    return { alreadyEnabled: true };
  }

  // Generate secret
  const secret = speakeasy.generateSecret({
    name: `DrAssist (${user.username})`,
    length: 20
  });

  // Generate QR code
  const qrCode = await qrcode.toDataURL(secret.otpauth_url);

  // Save secret temporarily (not enabled yet)
  user.twoFactorSecret = secret.base32;
  await user.save();

  return {
    qrCode,
    secret: secret.base32,
    alreadyEnabled: false
  };
};

// ... rest of the service functions remain the same ...

// Verify 2FA setup token
exports.verify2FASetup = async (userId, userRole, token) => {
  const user = await getUser(userId, userRole);
  
  if (!user.twoFactorSecret) {
    throw new Error('2FA secret not generated');
  }
  
  const verified = speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: 'base32',
    token: token,
    window: 1
  });
  
  if (!verified) throw new Error('Invalid 2FA code');
  
  // Enable 2FA for the user
  user.twoFactorEnabled = true;
  await user.save();
  
  return user;
};

// Disable 2FA
exports.disable2FA = async (userId, userRole, token) => {
  const user = await getUser(userId, userRole);
  
  if (!user.twoFactorEnabled || !user.twoFactorSecret) {
    throw new Error('2FA not enabled');
  }
  
  const verified = speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: 'base32',
    token: token,
    window: 1
  });
  
  if (!verified) throw new Error('Invalid 2FA code');
  
  // Disable 2FA and clear secret
  user.twoFactorEnabled = false;
  user.twoFactorSecret = null;
  await user.save();
  
  return user;
};

// Verify 2FA token during login
exports.verify2FAToken = async (token, tempToken) => {
  let payload;
  try {
    payload = jwt.verify(tempToken, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw { message: 'Temporary token expired', status: 401 };
    }
    throw { message: 'Invalid token', status: 401 };
  }
  
  if (!payload.twoFA) throw { message: 'Invalid token', status: 401 };
  
  const user = await getUser(payload.id, payload.role);
  
  if (!user.twoFactorSecret || !user.twoFactorEnabled) {
    throw { message: '2FA not enabled', status: 401 };
  }
  
  const verified = speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: 'base32',
    token: token
  });
  
  if (!verified) throw { message: 'Invalid 2FA code', status: 401 };
  
  // Generate final auth token
  return jwt.sign(
    { id: user._id, role: payload.role, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
};