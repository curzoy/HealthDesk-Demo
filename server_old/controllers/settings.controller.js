const settingsService = require('../services/settings.service');
const userService = require('../services/user.service');
const activityLogService = require('../services/activityLog.service');

exports.updateSettings = async (req, res) => {
  try {
    const updated = await settingsService.updateDoctorSettings(req.user.id, req.body);
    await activityLogService.createActivityLog({
      type: 'settings',
      name: 'Consultation Fee',
      description: 'Consultation fee updated successfully.',
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
};

exports.getConsultationFee = async (req, res) => {
  try {
    const fee = await settingsService.getConsultationFee(req.user.id);
    res.json(fee);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getMyNurse = async (req, res) => {
  try {
    if (req.user.role !== 'doctor') {
      return res.status(403).json({ error: 'Access denied' });
    }
    const nurse = await userService.getAssignedNurse();
    res.json(nurse);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch nurse' });
  }
};