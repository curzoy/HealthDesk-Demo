const mongoose = require('mongoose');

const MedicationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  dosage: { type: String, required: true, trim: true },
  usage: { type: String, required: true, trim: true },
}, { _id: false });

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  date: { type: Date, required: true },
  currentStage: {
    type: String,
    enum: ['vital', 'medicalHistory', 'investigation', 'diagnosisTreatment'],
    default: 'vital'
  },
  consultationFee: {
    type: Number,
    required: true,
    min: 0,
  },
  vital: {
    height: { type: Number, min: 0 },
    weight: { type: Number, min: 0 },
    bloodPressure: { type: String, trim: true },
    pulse: { type: Number, min: 0 },  // renamed from pulse
    temperature: { type: Number, min: 0 },
    oxygenRate: { type: Number, min: 0 },
  },
  medicalHistory: {
    type: {
      chiefComplain: { type: String, trim: true },
      historyOfPresentIllness: { type: String, trim: true },
      physicalExamination: { type: String, trim: true },
      pmh: { type: String, trim: true },
      psh: { type: String, trim: true },
      dh: { type: String, trim: true },
      familyHistory: { type: String, trim: true },
      socialHistory: { type: String, trim: true },
    },
    default: undefined // prevent auto-creation
  },
  investigation: {
    type: {
      labTests: [{ type: String, trim: true }],
      notes: { type: String, trim: true },
      images: [{ type: String, trim: true }],
    },
    default: undefined
  },
  diagnosisTreatment: {
    type: {
      diagnosis: { type: String, trim: true },
      // removed treatment field as per your request
      medications: { type: [MedicationSchema], default: [] }
    },
    default: undefined
  }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
