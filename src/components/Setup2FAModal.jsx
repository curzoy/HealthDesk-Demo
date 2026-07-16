import React, { useEffect, useRef, useState } from 'react';
import { X, ShieldCheck, ShieldOff, QrCode, ClipboardCopy, ClipboardCheck } from 'lucide-react';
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

const Setup2FAModal = ({ isOpen, onClose, onEnable2FA, onDisable2FA }) => {
  const [is2FAModalOpen, set2FAModalOpen] = useState(false);
  const [codeDigits, setCodeDigits] = useState(["", "", "", "", "", ""]);
  const [secret, setSecret] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState(null);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const inputRefs = useRef([]);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (secret) {
      navigator.clipboard.writeText(secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Fetch 2FA setup info when modal opens
  useEffect(() => {
    if (isOpen) {
      api.get('/2fa/generate')
        .then(res => {
          if (res.data.alreadyEnabled) {
            // 2FA is already enabled - show removal UI
            setIs2FAEnabled(true);
          } else {
            // 2FA is not enabled - show setup UI
            setIs2FAEnabled(false);
            setSecret(res.data.secret);
            setQrCodeUrl(res.data.qrCode);
          }
        })
        .catch(err => {
          console.error('Error generating 2FA secret:', err);
        });
    } else {
      // Reset state when closed
      setCodeDigits(["", "", "", "", "", ""]);
      setSecret(null);
      setQrCodeUrl(null);
      setIs2FAEnabled(false);
    }
  }, [isOpen]);

  const handleChange = (e, index) => {
    const val = e.target.value;
    if (!/^\d*$/.test(val)) return;

    const newCode = [...codeDigits];
    newCode[index] = val;
    setCodeDigits(newCode);

    if (val && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && codeDigits[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    const code = codeDigits.join("");
    try {

      if (!is2FAEnabled) {
      const res = await api.post('/2fa/setup', { token: code });
  
      if (res.status === 200) {
        console.log('2FA enabled successfully'); // optional toast
        onClose();
      }
    } else {
      const res = await api.post('/2fa/disable', { token: code });
  
      if (res.status === 200) {
        console.log('2FA disabled successfully'); // optional toast
        onClose();
      }
    }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to enable 2FA';
      console.error('2FA enable error:', err);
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
              className={`relative bg-white rounded-2xl p-6 max-w-md w-full shadow-xl ${
                is2FAEnabled ? 'border-t-4 border-red-500' : 'border-t-4 border-green-500'
              }`}
            >
              {/* Close */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Icon */}
              <div 
                className={`mx-auto mb-4 w-16 h-16 rounded-full flex items-center justify-center ${
                  is2FAEnabled ? 'bg-red-100' : 'bg-green-100'
                }`}
              >
                {is2FAEnabled ? (
                  <ShieldOff className="w-8 h-8 text-red-600" />
                ) : (
                  <ShieldCheck className="w-8 h-8 text-green-600" />
                )}
              </div>

              {/* Title */}
              <h2 className="text-center text-lg font-semibold mb-2">
                {is2FAEnabled 
                  ? 'Disable Two-Factor Authentication' 
                  : 'Set Up Two-Factor Authentication'}
              </h2>

              {/* Instructions */}
              <p className="text-sm text-gray-500 text-center mb-4">
                {is2FAEnabled
                  ? 'Enter your 6-digit authentication code to disable 2FA.'
                  : 'Scan the QR code below using Google Authenticator or any 2FA app, then enter the 6-digit code to activate.'}
              </p>

              {/* QR Code Section - Only shown for setup */}
              {!is2FAEnabled && (
                <div className="flex items-center justify-center mb-4">
                  {qrCodeUrl ? (
                    <img src={qrCodeUrl} alt="QR Code" className="w-40 h-40" />
                  ) : (
                    <div className="w-40 h-40 bg-gray-100 flex items-center justify-center rounded-md">
                      <QrCode className="text-gray-400 w-10 h-10" />
                    </div>
                  )}
                </div>
              )}

              {/* Secret - Only shown for setup */}
              {!is2FAEnabled && (
                <div className="text-xs text-gray-400 mb-2 text-center">
                  {secret ? (
                    <button
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1 font-mono bg-gray-100 px-2 py-1 rounded text-gray-700 hover:bg-gray-200 transition-all duration-200 group"
                      title="Click to copy"
                    >
                      {secret}
                      {copied ? (
                        <ClipboardCheck className="w-4 h-4 text-green-500 transition-opacity duration-300" />
                      ) : (
                        <ClipboardCopy className="w-4 h-4 text-gray-500 group-hover:text-gray-700 transition-opacity duration-300" />
                      )}

                      <AnimatePresence>
                        {copied && (
                          <motion.span
                            key="copied"
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="ml-2 text-green-600 text-xs font-semibold"
                          >
                            Copied!
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  ) : (
                    <span className="font-mono text-gray-500">loading...</span>
                  )}
                </div>
              )}

              {/* 6-digit input */}
              <div className="flex justify-center gap-2 mb-3">
                {codeDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength="1"
                    className={`w-11 h-12 text-center text-xl border-2 rounded-md focus:outline-none focus:ring-2 focus:border-0 ${
                      is2FAEnabled
                        ? 'border-red-200 focus:ring-red-500'
                        : 'border-green-200 focus:ring-green-500'
                    }`}
                    value={digit}
                    onChange={(e) => handleChange(e, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                  />
                ))}
              </div>

              {/* Buttons */}
              <div className="flex justify-between gap-2">
                <button
                  onClick={onClose}
                  className="flex-1 border border-gray-300 rounded-lg py-2 text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className={`flex-1 text-white rounded-lg py-2 hover:opacity-90 transition ${
                    is2FAEnabled 
                      ? 'bg-red-500 hover:bg-red-600' 
                      : 'bg-green-500 hover:bg-green-600'
                  }`}
                >
                  {is2FAEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Setup2FAModal;