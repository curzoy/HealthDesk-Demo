const userService = require('../services/user.service');
const authService = require('../services/auth.service');
const activityLogService = require('../services/activityLog.service');

exports.changePassword = async (req, res) => {
  try {
    const result = await authService.changePassword(
      req.cookies.access_token,
      req.body.currentPassword,
      req.body.newPassword
    );

    if (result.twoFactorRequired) {
      return res.json(result);
    }

    await activityLogService.createActivityLog({
      type: 'settings',
      name: result.username,
      description: 'Password changed successfully.',
    });

    res.json({ success: true });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

exports.verify2FAForPasswordChange = async (req, res) => {
  try {
    await authService.verify2FAForPasswordChange(req.body.token, req.body.tempToken);
    res.json({ success: true });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};