const path = require('path');
const fs = require('fs').promises;
const { getUserById } = require('./user.service'); // Import user service method

// Define upload directories
const UPLOAD_DIRS = {
  profile: 'profile_photos',
  patient: 'photos'
};

// Internal function to delete files
const deleteFile = async (filePath) => {
  if (!filePath) return;
  
  try {
    const fullPath = path.join(process.cwd(), filePath);
    await fs.unlink(fullPath);
  } catch (error) {
    if (error.code !== 'ENOENT') { // Ignore "file not found" errors
      console.error(`Failed to delete file: ${filePath}`, error);
      throw new Error('Failed to delete file from storage');
    }
  }
};

// Ensure upload directory exists
const ensureUploadDir = async (type) => {
  const dirPath = path.join(__dirname, '../uploads', UPLOAD_DIRS[type]);
  try {
    await fs.mkdir(dirPath, { recursive: true });
    return dirPath;
  } catch (err) {
    console.error(`Error creating ${type} upload directory:`, err);
    throw new Error(`Failed to create ${type} upload directory`);
  }
};

// Handle profile photo upload
const handleProfileUpload = async (userId, userRole, filePath) => {
  const user = await getUserById(userId, userRole);
  if (!user) throw { message: 'User not found', status: 404 };

  // Delete old photo if exists
  if (user.profilePhoto && user.profilePhoto !== filePath) {
    await deleteFile(user.profilePhoto); // Use internal deleteFile
  }

  // Update user profile
  user.profilePhoto = filePath;
  await user.save();

  return { filePath, username: user.username };
};

// Handle patient photo upload
const handlePatientUpload = async (patientId, filePath) => {
  const Patient = require('../models/Patient.model');
  const patient = await Patient.findById(patientId);
  if (!patient) throw { message: 'Patient not found', status: 404 };

  // Add photo to patient's photos array
  patient.photos = patient.photos || [];
  patient.photos.push(filePath);
  await patient.save();

  return { filePath, patientId };
};

// Handle file upload for different types
exports.handleFileUpload = async (type, id, role, file) => {
  if (!file) throw { message: 'No file uploaded', status: 400 };
  
  // Ensure directory exists
  await ensureUploadDir(type);
  
  // Get file path
  const filePath = `/uploads/${UPLOAD_DIRS[type]}/${file.filename}`;

  // Handle different upload types
  switch (type) {
    case 'profile':
      return handleProfileUpload(id, role, filePath);
    case 'patient':
      return handlePatientUpload(id, filePath);
    default:
      throw { message: 'Invalid upload type', status: 400 };
  }
};

// Export deleteFile for external use
exports.deleteFile = deleteFile;

// Initialize directories on startup
(async () => {
  try {
    const keys = Object.keys(UPLOAD_DIRS);
    await Promise.all(keys.map(key => ensureUploadDir(key)));
  } catch (err) {
    console.error('Error initializing upload directories:', err);
  }
})();