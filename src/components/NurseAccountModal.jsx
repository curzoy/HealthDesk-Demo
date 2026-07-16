import React, { useEffect, useState } from 'react';
import {
  X,
  UserCog,
  User,
  AlertTriangle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../axios';

const NurseAccountModal = ({
  isOpen,
  onClose,
  username,
  setUsername,
  password,
  setPassword,
  onRemove2FA,
}) => {
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [currentUsername, setCurrentUsername] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setLoading(true);
      setConfirmPassword('');
      setConfirmRemove(false);

      api
        .get('/settings/my-nurse', { withCredentials: true })
        .then((res) => {
          setCurrentUsername(res.data.username || 'N/A');
          setTwoFactorEnabled(res.data.twoFactorEnabled || false);
        })
        .catch(() => {
          setError('Failed to load nurse info.');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen]);

  const handleSave = async () => {
    setError('');

    if (!username) {
      setError('Username cannot be empty.');
      return;
    }

    // Only validate passwords if either field is filled (optional password change)
    if (password || confirmPassword) {
      if (!password || !confirmPassword) {
        setError('Both password fields are required if you want to change password.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    try {
      setLoading(true);
      // Adjust endpoint & method as per your backend API (POST, PUT, PATCH)
      const res = await api.post('/nurse/update', 
        { username, password: password || undefined }, // Send password only if changed
        { withCredentials: true }
      );

      if (res.status >= 200 && res.status < 300) {
        onClose(); // close modal on success
      } else {
        setError(res.data.error || 'Failed to update nurse account.');
      }
    } catch (err) {
      setError('Failed to update nurse account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 h-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white rounded-2xl p-8 max-w-sm w-full shadow-xl"
            >
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mx-auto mb-4 w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <UserCog className="text-blue-600 w-8 h-8" />
              </div>

              <h2 className="text-center text-lg font-semibold mb-2">
                Update Nurse Account
              </h2>
              <p className="text-center text-sm text-gray-500 mb-4">
                Change the nurse&apos;s username and password.
              </p>

              {error && (
                <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="bg-gray-100 p-4 rounded-lg mb-4 flex justify-center items-center">
                  <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="ml-2 text-sm text-gray-500">Loading...</span>
                </div>
              ) : (
                <div className="bg-gray-100 p-4 rounded-lg mb-4">
                  <div className="flex items-center gap-2 mb-2 text-sm text-gray-700">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>
                      Current Username: <strong>{currentUsername}</strong>
                    </span>
                  </div>
                </div>
              )}

              <input
                type="text"
                placeholder="New Username"
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <input
                type="password"
                placeholder="New Password"
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <input
                type="password"
                placeholder="Confirm New Password"
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              {twoFactorEnabled && (
                <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6">
                  <div className="flex items-start gap-3 text-sm text-red-600">
                    <AlertTriangle className="w-5 h-5 mt-1" />
                    <div>
                      <strong>Remove Two-Factor Authentication</strong>
                      <p>This will make the account less secure.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (!confirmRemove) {
                        setConfirmRemove(true);
                      } else {
                        onRemove2FA();
                        setConfirmRemove(false);
                      }
                    }}
                    className={`mt-3 w-full py-2 rounded-lg text-sm font-semibold transition ${
                      confirmRemove
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                    }`}
                  >
                    {confirmRemove ? 'Click again to confirm' : 'Remove 2FA'}
                  </button>
                </div>
              )}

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

export default NurseAccountModal;
