const Patient = require('../models/Patient.model');
const Appointment = require('../models/Appointment.model');
const ActivityLog = require('../models/ActivityLog.model');

// Helper function to get start/end of day
const getTodayRange = () => {
  const today = new Date();
  const startOfDay = new Date(today);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(today);
  endOfDay.setHours(23, 59, 59, 999);
  
  return { startOfDay, endOfDay };
};

// Calculate total income
const calculateTotalIncome = async () => {
  const result = await Appointment.aggregate([
    { $group: { _id: null, total: { $sum: "$consultationFee" } } }
  ]);
  return result[0]?.total || 0;
};

// Calculate today's income
const calculateTodaysIncome = async (startOfDay, endOfDay) => {
  const result = await Appointment.aggregate([
    { $match: { createdAt: { $gte: startOfDay, $lte: endOfDay } } },
    { $group: { _id: null, total: { $sum: "$consultationFee" } } }
  ]);
  return result[0]?.total || 0;
};

// Get all dashboard statistics
exports.getDashboardStats = async () => {
  const { startOfDay, endOfDay } = getTodayRange();
  
  // Execute all queries in parallel
  const [
    totalPatients,
    totalAppointments,
    todaysPatients,
    todaysAppointments
  ] = await Promise.all([
    Patient.countDocuments(),
    Appointment.countDocuments(),
    Patient.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay } }),
    Appointment.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay } })
  ]);
  
  // Calculate income in parallel
  const [totalIncome, todaysIncome] = await Promise.all([
    calculateTotalIncome(),
    calculateTodaysIncome(startOfDay, endOfDay)
  ]);

  return {
    totalPatients,
    totalAppointments,
    totalIncome,
    todaysPatients,
    todaysAppointments,
    todaysIncome
  };
};

// Get recent activity logs
exports.getRecentActivity = async () => {
  return ActivityLog.find()
    .sort({ date: -1 })
    .limit(20);
};