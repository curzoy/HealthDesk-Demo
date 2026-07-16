import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import api from '../axios';
import { motion } from 'framer-motion';

const ProtectedRoute = ({ children }) => {
  const [auth, setAuth] = useState({ loading: true, loggedIn: false });
  const location = useLocation(); // Track current route

  useEffect(() => {
    setAuth({ loading: true, loggedIn: false }); // Reset state before each check

    api.get('/auth/check-auth')
      .then(() => setAuth({ loading: false, loggedIn: true }))
      .catch(() => setAuth({ loading: false, loggedIn: false }));
  }, [location.pathname]); // Re-run auth check when route changes

  if (auth.loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <motion.div
          className="w-16 h-16 border-4 border-blue-500 border-dashed rounded-full"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        />
      </div>
    );
  }

  if (!auth.loggedIn) return <Navigate to="/login" replace />;

  return children;
};

export default ProtectedRoute;
