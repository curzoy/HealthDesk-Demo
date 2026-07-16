// ===== Imports =====
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Doctor = require('../models/Doctor.model');
const Nurse = require('../models/Nurse.model');
const { authorizeRoles } = require('../middleware/authMiddleware');
const speakeasy = require('speakeasy'); // For 2FA
const { generate2FA, verify2FA } = require('../controllers/auth2fa.controller');
const Settings = require('../models/Settings.model'); // Assuming you have a Settings model
const activityLog = require('../models/ActivityLog.model'); // Assuming you have an ActivityLog model




const MASTER_PASSWORD = process.env.MASTER_PASSWORD;

// ===== Router Setup =====
const router = express.Router();

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET // Replace in production

//router.get('/2fa/generate', generate2FA);
//router.post('/2fa/verify', verify2FA);


router.get('/check-auth', (req, res) => {
  const token = req.cookies.access_token;
  if (!token) return res.status(401).json({ loggedIn: false });

  try {
    const user = jwt.verify(token, JWT_SECRET);
    res.json({ loggedIn: true, user });
  } catch (err) {
    res.status(403).json({ loggedIn: false });
  }
});

// ===== Login (Doctor or Nurse) =====
router.post('/login', async (req, res) => {
  const { username, password, twoFactorPin } = req.body;

  console.log('Login attempt:', { username, password, twoFactorPin });

  // Check if user is a doctor
  let user = await Doctor.findOne({ username });
  let role = 'doctor';

  // If not a doctor, check if user is a nurse
  if (!user) {
    user = await Nurse.findOne({ username });
    role = 'nurse';
  }

  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ error: 'Invalid credentials' });

  /*if (user.twoFactorEnabled) {
    if (!twoFactorPin) return res.status(401).json({ error: '2FA required' });
    const pinMatch = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: twoFactorPin,
      window: 1 // Allow a small time window for clock drift
    });
    if (!pinMatch) return res.status(401).json({ error: 'Invalid 2FA pin' });
  }*/

  if (user.twoFactorEnabled) {
    // Don't log in yet — return temporary token and 2FA flag
    const tempToken = jwt.sign(
      { id: user._id, twoFA: true,role },
      process.env.JWT_SECRET,
      { expiresIn: '5m' } // short lifespan
    );
    return res.json({ twoFactorRequired: true, tempToken });
  }

  // No 2FA, proceed normally
  const token = jwt.sign({ id: user._id,username:user.username, role,licenseExpiresAt : user.licenseExpiresAt  }, process.env.JWT_SECRET, { expiresIn: '2h' });
  res.cookie('access_token', token, {
    httpOnly: true,
    secure: true,          // ✅ Required for cross-origin + SameSite=None
    sameSite: 'none',      // ✅ Required for cross-origin
  });
  await activityLog.create({
    type: 'settings',
    name: user.username,
    description: `${role.charAt(0).toUpperCase() + role.slice(1)} logged in successfully.`,
  });
  res.json({ success: true });
  
});

router.post('/logout', async (req, res) => {
  res.clearCookie('access_token');
  await activityLog.create({
    type: 'settings',
    name: 'User',
    description: `a user logged out successfully.`,
  });
  res.json({ success: true });
});

router.get('/me', async (req, res) => {
  const token = req.cookies.access_token;
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { id, role, username } = decoded;

    let user = null;

    if (role === 'doctor') {
      user = await Doctor.findById(id).select('username role profilePhoto');
    } else if (role === 'nurse') {
      user = await Nurse.findById(id).select('username role profilePhoto');
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      id: user._id,
      username: username,
      role: role,
      profilePhoto: user.profilePhoto,
    });

  } catch (err) {
    console.error('Error in /me:', err);
    res.status(401).json({ message: 'Invalid token' });
  }
});


// ===== Doctor Change Password =====
router.put('/doctor/change-password', authorizeRoles("doctor"), async (req, res) => {
  const { currentPassword, newPassword, twoFactorPin } = req.body;
  const doctor = await Doctor.findById(req.user.id);

  const match = await bcrypt.compare(currentPassword, doctor.passwordHash);
  if (!match) return res.status(401).json({ error: 'Incorrect current password' });

  if (doctor.twoFactorEnabled) {
    if (!twoFactorPin) return res.status(401).json({ error: '2FA required' });
    const pinMatch = await bcrypt.compare(twoFactorPin, doctor.twoFactorPin);
    if (!pinMatch) return res.status(401).json({ error: 'Invalid 2FA pin' });
  }

  doctor.passwordHash = await bcrypt.hash(newPassword, 10);
  await doctor.save();
  await activityLog.create({
    type: 'settings',
    name: doctor.username,
    description: 'Doctor password changed successfully.',
  });

  res.json({ success: true });
});

// ===== Enable/Disable Doctor 2FA =====
router.put('/doctor/2fa', authorizeRoles("doctor"), async (req, res) => {
  const { enabled, pin } = req.body;
  const doctor = await Doctor.findById(req.user.id);

  if (enabled) {
    if (!pin) return res.status(400).json({ error: '2FA pin required' });
    doctor.twoFactorEnabled = true;
    doctor.twoFactorPin = await bcrypt.hash(pin, 10);
  } else {
    doctor.twoFactorEnabled = false;
    doctor.twoFactorPin = undefined;
  }

  await doctor.save();
  await activityLog.create({
    type: 'settings',
    name: doctor.username,
    description: `Two-factor authentication ${enabled ? 'enabled' : 'disabled'} successfully.`,
  });
  res.json({ success: true, twoFactorEnabled: doctor.twoFactorEnabled });
});

// ===== Add Nurse =====
router.post('/nurses', authorizeRoles("doctor"), async (req, res) => {
  const { username, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 10);

  const nurse = new Nurse({ username, passwordHash });
  await nurse.save();
  await activityLog.create({
    type: 'settings',
    name: nurse.username,
    description: 'New nurse created and assigned to the doctor.',
  });
  res.status(201).json(nurse);
});

// ===== Update Nurse =====
router.put('/nurses/:id', authorizeRoles("doctor"), async (req, res) => {
  const { username, password } = req.body;
  const update = {};
  if (username) update.username = username;
  if (password) update.passwordHash = await bcrypt.hash(password, 10);

  const updated = await Nurse.findByIdAndUpdate(req.params.id, update, { new: true });
  await activityLog.create({
    type: 'settings',
    name: updated.username,
    description: 'Nurse details updated successfully.',
  });
  res.json(updated);
});

// ===== Disable Nurse 2FA =====
router.put('/nurses/:id/2fa', authorizeRoles("doctor"), async (req, res) => {
  const { enabled } = req.body;
  const nurse = await Nurse.findById(req.params.id);
  if (!nurse) return res.status(404).json({ error: 'Nurse not found' });

  nurse.twoFactorEnabled = !!enabled;
  await nurse.save();
  await activityLog.create({
    type: 'settings',
    name: nurse.username,
    description: `Two-factor authentication ${enabled ? 'enabled' : 'disabled'} successfully.`,
  });
  res.json({ success: true, twoFactorEnabled: nurse.twoFactorEnabled });
});


// ===== Create Doctor (Protected by Master Password) =====
router.post('/create-doctor', async (req, res) => {
  const { username, password, masterPassword } = req.body;

  if (masterPassword !== MASTER_PASSWORD) {
    return res.status(403).json({ error: 'Unauthorized: Invalid master password' });
  }

  const existing = await Doctor.findOne({ username });
  if (existing) return res.status(400).json({ error: 'Doctor already exists' });

  const passwordHash = await bcrypt.hash(password, 10);
  const doctor = new Doctor({ username, passwordHash });


  const settings = new Settings({
    doctor: doctor._id, // this should be a valid ObjectId
    consultationFee: 15000,
  });

  await settings.save();

  await doctor.save();
  res.status(201).json({ success: true, doctorId: doctor._id });
});
  

module.exports = router;
