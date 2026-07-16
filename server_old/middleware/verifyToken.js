const jwt = require('jsonwebtoken');
const Doctor = require('../models/Doctor.model'); // adjust path/model name

const verifyToken = (options = {}) => {
  return async (req, res, next) => {
    const token = req.cookies?.access_token; // from HTTP-only cookie

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      if (options.checkLicense) {
        // Fetch doctor license info from DB
        const doctor = await Doctor.findById(decoded.id);
        if (!doctor) {
          return res.status(404).json({ message: 'Doctor not found' });
        }

        // Check license expiration (assuming doctor.licenseExpiry is a Date)
        if (doctor.licenseExpiry && doctor.licenseExpiry < new Date()) {
          return res.status(403).json({ message: 'License expired. Please renew.' });
        }
      }

      next();
    } catch (error) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
  };
};

module.exports = verifyToken;
