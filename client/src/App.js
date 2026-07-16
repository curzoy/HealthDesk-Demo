// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

import Dashboard from './pages/Dashboard';
import Appointments from './pages/Appointments';
import Patients from './pages/Patients';
import PatientProfile from './pages/PatientProfile';
import AddAppointment from './pages/AddAppointment';
import Settings from './pages/Settings';
import AddPatient from './pages/AddPatient';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoutes'; // note: singular, match your filename
import ViewEditAppointment from './pages/ViewEditAppointment';
import { AuthProvider } from './context/AuthContext';


function App() {
  return (
    <AuthProvider>
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        {/* Wrap each page with Layout */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/appointments"
          element={
            <ProtectedRoute>
              <Layout>
                <Appointments />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients"
          element={
            <ProtectedRoute>
              <Layout>
                <Patients />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <PatientProfile />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/:id/appointments/new"
          element={
            <ProtectedRoute>
              <Layout>
                <AddAppointment />
              </Layout>
            </ProtectedRoute>
          }
        />

<Route
          path="/appointments/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <ViewEditAppointment />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/patients/new"
          element={
            <ProtectedRoute>
              <Layout>
                <AddPatient />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout>
                <Settings />
              </Layout>
            </ProtectedRoute>
          }
        />

      </Routes>
    </Router>
    </AuthProvider>
  );
}

export default App;
