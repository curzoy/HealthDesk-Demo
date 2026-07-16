// models/ActivityLog.js
const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  type: { type: String, enum: ['patient', 'appointment', 'settings'], required: true },
  name: { type: String, required: true },            // e.g. patient or appointment name
  description: { type: String, required: true },     // action description
  date: { type: Date, default: Date.now },           // timestamp of the activity
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);
