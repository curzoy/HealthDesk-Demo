const multer = require('multer');
const path = require('path');

// Configure storage for different types
const storageConfigs = {
  profile: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads/profile_photos');
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const userId = req.user?.id;
      const timestamp = Date.now();
      cb(null, `${timestamp}-${userId}${ext}`);
    }
  }),
  
  patient: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads/photos');
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, uniqueName);
    }
  })
};

module.exports = {
  profileUpload: multer({ 
    storage: storageConfigs.profile,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
  }),
  
  patientPhoto: multer({ 
    storage: storageConfigs.patient,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
  })
};