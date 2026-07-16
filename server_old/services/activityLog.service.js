const ActivityLog = require('../models/ActivityLog.model');

exports.createActivityLog = async (logData) => {
  return await ActivityLog.create(logData);
};