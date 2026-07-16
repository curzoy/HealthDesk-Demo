const Appointment = require('../models/Appointment.model');
const Patient = require('../models/Patient.model');
const Settings = require('../models/Settings.model');
const Nurse = require('../models/Nurse.model');
const DoctorModel = require('../models/Doctor.model');
const ActivityLog = require('../models/ActivityLog.model');



exports.createAppointment = async (req, res) => {
  try {
    const model = (req.user.role === 'nurse')
      ? (await Nurse.findById(req.user.id).populate('doctor')).doctor._id
      : req.user.id;

    const { patientId } = req.params;

    let settings = await Settings.findOne({ doctor: model });
    if (!settings) {
      settings = await Settings.create({ consultationFee: 15000 });
    }

    const { currentStage, ...formData } = req.body;

    const appointmentData = {
      patient: patientId,
      consultationFee: settings.consultationFee,
      currentStage: currentStage || 'vital'
    };

    switch (currentStage) {
      case 'vital':
        appointmentData.vital = formData.vital || {
          height: Number(formData.Height),
          weight: Number(formData.Weight),
          temperature: Number(formData.Temperature),
          pulse: Number(formData["Heart rate"]),
          bloodPressure: formData["Blood Pressure"],
          oxygenRate: Number(formData["Oxygen rate"]) || 0
        };
        break;

      case 'medicalHistory':
        appointmentData.medicalHistory = formData.medicalHistory || {
          chiefComplain: formData["Chief Complain"],
          historyOfPresentIllness: formData["History of Present Illness"],
          physicalExamination: formData["Physical Examination"],
          pmh: formData.PMH,
          psh: formData.PSH,
          dh: formData.DH,
          familyHistory: formData["Family History"],
          socialHistory: formData["Social History"]
        };
        break;

      case 'investigation':
        appointmentData.investigation = formData.investigation || {
          labTests: formData.labTests || [],
          notes: formData.notes || '',
          images: formData.images || []
        };
        break;

      case 'diagnosisTreatment':
        appointmentData.diagnosisTreatment = formData.diagnosisTreatment || {
          diagnosis: formData.Diagnosis,
          medications: formData.medications || [], // expecting array of {name, dosage, usage}
        };
        break;

      default:
        appointmentData.vital = {
          height: Number(formData.Height),
          weight: Number(formData.Weight),
          temperature: Number(formData.Temperature),
          pulse: Number(formData["Heart rate"]),
          bloodPressure: formData["Blood Pressure"],
          oxygenRate: Number(formData["Oxygen rate"]) || 0
        };
    }

    appointmentData.date = formData.date ? new Date(formData.date) : new Date();
    const newAppointment = new Appointment(appointmentData);
    
    await newAppointment.save();

    await Patient.findByIdAndUpdate(patientId, {
      $push: { appointments: newAppointment._id }
    });

    await ActivityLog.create({
      type: 'appointment',
      name: newAppointment.patient, // Consider joining with patient for a full name if needed
      description: 'Appointment created.',
    });

    res.status(201).json(newAppointment.toObject());
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(400).json({ 
      error: error.message,
      ...(error.name === 'ValidationError' && { errors: error.errors })
    });
  }
};

exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate('patient');
    if (!appointment) return res.status(404).json({ error: 'Not found' });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


exports.updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentStage, ...formData } = req.body;

    const updateData = {
      currentStage: currentStage || 'vital'
    };

    switch (currentStage) {
      case 'vital':
        updateData.vital = formData.vital || {
          height: Number(formData.Height),
          weight: Number(formData.Weight),
          temperature: Number(formData.Temperature),
          pulse: Number(formData["Heart rate"]),
          bloodPressure: formData["Blood Pressure"],
          oxygenRate: formData["Oxygen rate"] || 0
        };
        break;

      case 'medicalHistory':
        updateData.medicalHistory = formData.medicalHistory || {
          chiefComplain: formData["Cheif Complain"],
          historyOfPresentIllness: formData["History of Present Illness"],
          physicalExamination: formData["Physical Examination"],
          pmh: formData.PMH,
          psh: formData.PSH,
          dh: formData.DH,
          familyHistory: formData["Family History"],
          socialHistory: formData["Social History"]
        };
        break;

      case 'investigation':
        updateData.investigation = formData.investigation || {
          labTests: formData.labTests || [],
          notes: formData.notes || '',
          images: formData.images || []
        };
        break;

        case 'diagnosisTreatment':
          updateData.diagnosisTreatment = formData.diagnosisTreatment || {
            diagnosis: formData.Diagnosis,
            medications: formData.medications || [], // expecting array of {name, dosage, usage}
          };
          break;        

      default:
        return res.status(400).json({ error: 'Invalid stage provided.' });
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedAppointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }
    await ActivityLog.create({
      type: 'appointment',
      name: updatedAppointment.patient, // or join with patient collection for name
      description: `Appointment moved to step ${updatedAppointment.currentStage}.`,
    });
    res.status(200).json(updatedAppointment);
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ 
      error: error.message,
      ...(error.name === 'ValidationError' && { errors: error.errors })
    });
  }
};

exports.getAllAppointments = async (req, res) => {
  try {
    const stageMap = {
      vital: 0,
      medicalHistory: 1,
      investigation: 2,
      diagnosisTreatment: 3,
    };

    // pagination params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // query params
    const search = req.query.search ? req.query.search.trim() : "";
    const patientId = req.query.patientId || null;

    // Build query
    let query = {};

    if (patientId) {
      // ✅ Direct filter by patientId
      query.patient = patientId;
    } else if (search) {
      // 🔍 Search by patient name or phone
      const matchingPatients = await Patient.find({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ],
      }).select("_id");

      const patientIds = matchingPatients.map((p) => p._id);
      query.patient = { $in: patientIds };
    }

    // get total count
    const total = await Appointment.countDocuments(query);

    // fetch data
    const appointments = await Appointment.find(query)
      .populate({
        path: "patient",
        select: "name avatar phone doctor",
        populate: {
          path: "doctor",
          select: "username name",
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // format response
    const formattedAppointments = appointments.map((appt) => {
      const date = new Date(appt.createdAt);
      return {
        id: appt._id.toString(),
        patient: appt.patient?.name || "Unknown Patient",
        date: date.toISOString().split("T")[0],
        time: date.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
        doctor:
          appt.patient?.doctor?.username ||
          appt.patient?.doctor?.name ||
          "Unknown Doctor",
        step: stageMap[appt.currentStage] || 0,
        patientDetails: {
          avatar: appt.patient?.avatar,
          phone: appt.patient?.phone,
        },
      };
    });

    res.status(200).json({
      data: formattedAppointments,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching appointments:", error);
    res.status(500).json({ error: error.message });
  }
};



/*exports.getAppointmentByPatientId = async (req, res) => {
  try {
    const stageMap = {
      vital: 0,
      medicalHistory: 1,
      investigation: 2,
      diagnosisTreatment: 3,
    };

    // pagination params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { patientId } = req.params;

    // build query
    const query = { patient: patientId };

    // get total count
    const total = await Appointment.countDocuments(query);

    // fetch appointments
    const appointments = await Appointment.find(query)
      .populate({
        path: "patient",
        select: "name avatar phone doctor",
        populate: {
          path: "doctor",
          select: "username name",
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // format response like getAllAppointments
    const formattedAppointments = appointments.map((appt) => {
      const date = new Date(appt.createdAt);
      return {
        id: appt._id.toString(),
        patient: appt.patient?.name || "Unknown Patient",
        date: date.toISOString().split("T")[0],
        time: date.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
        doctor:
          appt.patient?.doctor?.username ||
          appt.patient?.doctor?.name ||
          "Unknown Doctor",
        step: stageMap[appt.currentStage] || 0,
        patientDetails: {
          avatar: appt.patient?.avatar,
          phone: appt.patient?.phone,
        },
      };
    });

    res.status(200).json({
      data: formattedAppointments,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching appointments by patient:", error);
    res.status(500).json({ error: error.message });
  }
};

*/