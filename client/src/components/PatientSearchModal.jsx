import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import PatientTable from './PatientTable';
import api from '../axios'; // or use your preferred API client

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 }
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 30 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 30 }
};

const PatientSearchModal = ({ isOpen, onClose, onSelectPatient }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch patients when modal opens
  useEffect(() => {
    if (!isOpen) return;

    setLoading(true);
    setError(null);

    api.get('/patients')  // Adjust endpoint if needed
      .then((response) => {
        setPatients(response.data);
        setLoading(false);
      })
      .catch((err) => {
        setError('Failed to load patients');
        setLoading(false);
      });
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4 h-screen bg-black/40 backdrop-blur-sm"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={backdropVariants}
        >
          <motion.div
            className="bg-white w-full max-w-3xl rounded-xl p-6 shadow-lg relative overflow-hidden max-h-[90vh] overflow-y-auto"
            variants={modalVariants}
          >
            {/* Close Button */}
            <button onClick={onClose} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700">
              <X />
            </button>

            {/* Header */}
            <h2 className="text-xl font-bold text-gray-800 mb-4">Select a Patient</h2>

            {/* Loading, Error, or Patient Table */}
            {loading && <p className="text-center text-gray-500">Loading patients...</p>}
            {error && <p className="text-center text-red-500">{error}</p>}
            {!loading && !error && (
              <PatientTable patients={patients} onSelect={onSelectPatient} />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PatientSearchModal;
