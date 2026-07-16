const twoFactorService = require('../services/twoFactor.service');
const activityLogService = require('../services/activityLog.service');

exports.generate2FA = async (req, res) => {
  try {
    const result = await twoFactorService.generate2FASecret(
      req.user.id, 
      req.user.role
    );
    
    if (result.alreadyEnabled) {
      return res.json({ alreadyEnabled: true });
    }
    
    res.json({
      qrCode: result.qrCode,
      secret: result.secret
    });
  } catch (error) {
    if (error.message === 'Invalid user role') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Error generating 2FA:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.setup2FA = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await twoFactorService.verify2FASetup(
      req.user.id, 
      req.user.role, 
      token
    );
    
    await activityLogService.createActivityLog({
      type: 'settings',
      name: user.username,
      description: '2FA has been enabled.',
    });
    
    res.json({ success: true, message: '2FA enabled successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.disable2FA = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await twoFactorService.disable2FA(
      req.user.id, 
      req.user.role, 
      token
    );
    
    await activityLogService.createActivityLog({
      type: 'settings',
      name: user.username,
      description: '2FA has been disabled.',
    });
    
    res.json({ success: true, message: '2FA disabled successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.verify2FAToken = async (req, res) => {
  try {
    const { token, tempToken } = req.body;
    const authToken = await twoFactorService.verify2FAToken(token, tempToken);
    
    res.cookie('access_token', authToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
    });
    
    res.json({ success: true });
  } catch (error) {
    const status = error.status || 401;
    res.status(status).json({ error: error.message });
  }
};