import React, { useEffect, useState } from 'react';
import { X, HandCoins } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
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

const PopupModal = ({ isOpen, onClose }) => {
  const [taxRate, setTaxRate] = useState(0);
  const [loading, setLoading] = useState(false);

  // Fetch current fee when modal opens
  useEffect(() => {
    if (isOpen) {
      api
        .get('/settings/fee')
        .then((res) => setTaxRate(res.data.consultationFee || 0))
        .catch((err) => {
          console.error('Failed to load fee:', err);
        });
    }
  }, [isOpen]);

  // Handle save
  const handleSave = async () => {
    try {
      setLoading(true);
      await api.put('/settings', { consultationFee: taxRate });
      onClose(); // Close modal on success
    } catch (err) {
      console.error('Failed to save fee:', err);
      toast.error('Failed to save consultation fee.');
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
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={backdropVariants}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={modalVariants}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white rounded-2xl p-8 max-w-sm w-full shadow-xl"
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Icon */}
              <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <HandCoins className="text-green-600" />
              </div>

              {/* Title */}
              <h2 className="text-center text-lg font-semibold mb-2">
                Update Consultation Fee
              </h2>

              {/* Description */}
              <p className="text-center text-sm text-gray-500 mb-6">
                Set the consultation fee for your appointments. This will be used to calculate the total cost for patients.
              </p>

              {/* Current Fee */}
              <div className="flex items-center justify-center text-md text-gray-700 font-medium mb-4 gap-2">
                <span>
                  Current Fee: <span className="font-semibold text-green-600">{taxRate?.toLocaleString()} IQD</span>
                </span>
              </div>

              {/* Input */}
              <input
                type="number"
                step={250}
                min={250}
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 mb-6 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                placeholder="Enter Consultation Fee (IQD)"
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
                  className={`flex-1 bg-green-500 text-white rounded-lg py-2 hover:bg-green-600 transition ${
                    loading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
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

export default PopupModal;
