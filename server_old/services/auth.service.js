const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const speakeasy = require('speakeasy');
const userService = require('./user.service');

exports.changePassword = async (token, currentPassword, newPassword) => {
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  const user = await userService.getUserById(payload.id, payload.role);
  
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) throw new Error('Invalid current password', 401);

  if (user.twoFactorEnabled) {
    const tempToken = jwt.sign(
      { id: user._id, role: payload.role, twoFA: true, newPassword },
      process.env.JWT_SECRET,
      { expiresIn: '5m' }
    );
    return { twoFactorRequired: true, tempToken, username: user.username };
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
  return { username: user.username };
};

exports.verify2FAForPasswordChange = async (totp, tempToken) => {
  const payload = jwt.verify(tempToken, process.env.JWT_SECRET);
  if (!payload.twoFA || !payload.newPassword) throw new Error('Invalid token', 401);

  const user = await userService.getUserById(payload.id, payload.role);
  
  const verified = speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: 'base32',
    token: totp,
  });

  if (!verified) throw new Error('Invalid 2FA code', 401);

  user.passwordHash = await bcrypt.hash(payload.newPassword, 10);
  await user.save();
};