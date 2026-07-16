const dashboardService = require('../services/dashboard.service');

exports.getDashboardStats = async (req, res) => {
  try {
    const stats = await dashboardService.getDashboardStats();
    res.status(200).json(stats);
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.getRecentActivity = async (req, res) => {
  try {
    const activities = await dashboardService.getRecentActivity();
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};