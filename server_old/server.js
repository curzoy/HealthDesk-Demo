require('dotenv').config();
const cookieParser = require('cookie-parser');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require("./config/database");
const patientRoutes = require('./routes/patients.route');
const appointmentRoutes = require('./routes/appointment.route');
const settingsRoutes = require('./routes/settings.route');
const authRoutes = require('./routes/auth.route'); // ✅ Import your auth route
const twoFactorRoutes = require('./routes/twoFactor.route'); // ✅ Import your 2FA route
const nurseRoutes = require('./routes/nurse.route'); // ✅ Import your nurse route
const licenseRoutes = require('./routes/license.route'); // ✅ Import your license route
const dashboardRoutes = require('./routes/dashboard.route'); // ✅ Import your dashboard route
const path = require('path');
const app = express();
connectDB();

// Middleware
app.use(cors({
  origin: 'https://healthdesk-1.onrender.com',
  credentials: true
}));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser()); // Needed to read cookies

app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/auth',authRoutes);
app.use('/api/2fa', twoFactorRoutes); // ✅ Import your 2FA route
app.use('/api/nurse',nurseRoutes);
app.use('/api/license',licenseRoutes); // ✅ Import your license route
app.use('/api/info',dashboardRoutes); // ✅ Import your dashboard routed
app.use('/uploads/photos', express.static('uploads/photos', {
  setHeaders: (res, path) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  }
}));
app.use('/uploads/profile_photos', express.static('uploads/profile_photos', {
  setHeaders: (res, path) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  }
}));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
