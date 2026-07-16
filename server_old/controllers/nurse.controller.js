const nurseService = require('../services/nurse.service');
const activityLogService = require('../services/activityLog.service');

exports.checkNurse = async (req, res) => {
  try {
    const exists = await nurseService.checkNurseExists(req.user.id);
    res.json({ exists });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check nurse' });
  }
};

exports.createNurse = async (req, res) => {
  try {
    const { username, password } = req.body;
    const nurse = await nurseService.createNurse(req.user.id, username, password);
    
    await activityLogService.createActivityLog({
      type: 'settings',
      name: nurse.username,
      description: 'New nurse created and assigned to the doctor.'
    });
    
    res.status(201).json(nurse);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

exports.updateNurse = async (req, res) => {
  try {
    const { username, password } = req.body;
    const updatedNurse = await nurseService.updateNurse(req.user.id, username, password);
    
    await activityLogService.createActivityLog({
      type: 'settings',
      name: updatedNurse.username,
      description: 'Nurse details updated successfully.'
    });
    
    res.json({ message: 'Nurse updated successfully' });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};