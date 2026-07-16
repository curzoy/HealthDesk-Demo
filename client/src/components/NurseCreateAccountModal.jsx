import React, { useState,useEffect } from 'react';
import { X, UserCog } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../axios';

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 25 },
  },
  exit: { opacity: 0, scale: 0.95, y: 30 },
};

const NurseCreateAccountModal = ({ isOpen, onClose,onCreateSuccess  }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setUsername('');
      setPassword('');
      setConfirmPassword('');
      setError('');
      setLoading(false);
    }
  }, [isOpen]);

  const handleSave = async () => {
    setError('');

    // Validate inputs
    if (!username || !password || !confirmPassword) {
      return setError('All fields are required.');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }

    try {
      setLoading(true);

      const res = await api.post('/nurse/create', {
        username,
        password,
      }, {
        withCredentials: true, // Needed if using cookies for auth
      });

      const data = res.data;
      setLoading(false);

      if (!res.status || res.status >= 400) {
        setError(data.error || 'Something went wrong');
      } else {
        onCreateSuccess?.();  // Notify parent about success
        onClose(); // Close modal on success
      }
    } catch (err) {
      setLoading(false);
      setError('Failed to create account. Please try again.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="h-screen fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={backdropVariants}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={modalVariants}
          >
            <div
              className="relative bg-white rounded-2xl p-8 max-w-sm w-full shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Icon */}
              <div className="mx-auto mb-4 w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <UserCog className="text-blue-600 w-8 h-8" />
              </div>

              {/* Title */}
              <h2 className="text-center text-lg font-semibold mb-2">
                Create Account
              </h2>
              <p className="text-center text-sm text-gray-500 mb-6">
                Set username and password for the account.
              </p>

              {/* Error */}
              {error && (
                <p className="text-red-500 text-sm text-center mb-4">{error}</p>
              )}

              {/* Username */}
              <input
                type="text"
                placeholder="Username"
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              {/* Password */}
              <input
                type="password"
                placeholder="Password"
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {/* Confirm Password */}
              <input
                type="password"
                placeholder="Confirm Password"
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              {/* Buttons */}
              <div className="flex justify-between gap-2">
                <button
                  onClick={onClose}
                  className="flex-1 border border-gray-300 rounded-lg py-2 text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex-1 bg-blue-500 text-white rounded-lg py-2 hover:bg-blue-600 transition disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NurseCreateAccountModal;
