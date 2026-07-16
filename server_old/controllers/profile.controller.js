const fileService = require('../services/file.service');
const activityLogService = require('../services/activityLog.service');

exports.uploadProfilePhoto = async (req, res) => {
  try {
    const { filePath, username } = await fileService.handleFileUpload(
      'profile',
      req.user.id,
      req.user.role,
      req.file
    );
    
    await activityLogService.createActivityLog({
      type: 'settings',
      name: username,
      description: 'Profile photo updated successfully.',
    });

    res.json({ success: true, filePath });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};