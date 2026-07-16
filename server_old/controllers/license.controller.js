const licenseService = require('../services/license.service');

exports.checkLicenseStatus = async (req, res) => {
  try {
    // Verify user is a doctor
    if (req.user.role !== 'doctor') {
      return res.status(403).json({ error: 'Only doctors can check license status' });
    }

    const licenseStatus = await licenseService.getLicenseStatus(req.user.id);
    res.json(licenseStatus);
  } catch (error) {
    console.error('Error checking license status:', error);
    const status = error.status || 500;
    const message = error.message || 'Failed to check license status';
    res.status(status).json({ error: message });
  }
};