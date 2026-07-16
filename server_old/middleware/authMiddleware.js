const jwt = require('jsonwebtoken');
const Doctor = require('../models/Doctor.model');
const Nurse = require('../models/Nurse.model');

const JWT_SECRET = process.env.JWT_SECRET;

// Middleware to authorize based on allowed roles
const authorizeRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    const token = req.cookies.access_token;

    if (!token) {
      return res.status(401).json({ error: 'Token missing from cookies' });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);

      // Validate user exists based on role
      let user;
      if (decoded.role === 'doctor') {
        user = await Doctor.findById(decoded.id);
      } else if (decoded.role === 'nurse') {
        user = await Nurse.findById(decoded.id);
      }

      if (!user || !allowedRoles.includes(decoded.role)) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Attach to request
      req.user = { id: user._id, role: decoded.role };
      next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
};

module.exports = {
  authorizeRoles
};
