import React, { useRef, useState } from "react";
import { X, Lock } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../axios";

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
    transition: { type: "spring", stiffness: 300, damping: 25 },
  },
  exit: { opacity: 0, scale: 0.95, y: 30 },
};

const AdminAccountModal = ({ isOpen, onClose }) => {
  const [currentPassInput, setCurrentPassInput] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [codeDigits, setCodeDigits] = useState(["", "", "", "", "", ""]);
  const [tempToken, setTempToken] = useState(null);
  const [show2FA, setShow2FA] = useState(false);
  const [loading, setLoading] = useState(false);

  const inputsRef = useRef([]);

  const handleClose = () => {
    setShow2FA(false);
    setTempToken(null);
    setCodeDigits(["", "", "", "", "", ""]);
    setCurrentPassInput("");
    setNewPassword("");
    onClose();
  };

  const handleCodeChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...codeDigits];
    newDigits[index] = value.slice(-1);
    setCodeDigits(newDigits);
    if (value && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleCodeKeyDown = (index, e) => {
    if (e.key === "Backspace" && !codeDigits[index] && index > 0) {
      const newDigits = [...codeDigits];
      newDigits[index - 1] = "";
      setCodeDigits(newDigits);
      inputsRef.current[index - 1]?.focus();
      e.preventDefault();
    }
  };

  const handleSave = async () => {
    setLoading(true);

    if (!show2FA) {
      try {
        const res = await api.post("/settings/change-password", {
          currentPassword: currentPassInput,
          newPassword,
        });

        if (res.data.twoFactorRequired) {
          setTempToken(res.data.tempToken);
          setShow2FA(true);
        } else {
          toast.success("Password changed successfully!");
          handleClose();
        }
      } catch (err) {
        toast.error("Invalid current password.");
      }
    } else {
      const token = codeDigits.join("");
      try {
        const res = await api.post("/settings/verify-2fa-password-change", {
          tempToken,
          token,
          newPassword,
        });

        if (res.data.success) {
          toast.success("Password changed successfully!");
          handleClose();
        } else {
          toast.error("Invalid 2FA code.");
        }
      } catch (err) {
        toast.error("2FA verification failed.");
      }
    }

    setLoading(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 h-screen"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={handleClose}
          />

          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white rounded-2xl p-8 max-w-sm w-full shadow-xl"
            >
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mx-auto mb-4 w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <Lock className="text-blue-600 w-8 h-8" />
              </div>

              <h2 className="text-center text-lg font-semibold mb-2">
                Change Account Password
              </h2>

              <p className="text-center text-sm text-gray-500 mb-4">
                {show2FA
                  ? "Enter your 6-digit 2FA code to confirm."
                  : "Enter your current and new password."}
              </p>

              {!show2FA && (
                <>
                  <input
                    type="password"
                    className="w-full border-gray-200 border-2 rounded-lg px-4 py-2 mb-3"
                    placeholder="Current Password"
                    value={currentPassInput}
                    onChange={(e) => setCurrentPassInput(e.target.value)}
                  />
                  <input
                    type="password"
                    className="w-full border-gray-200 border-2 rounded-lg px-4 py-2 mb-6"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </>
              )}

              {show2FA && (
                <>
                  <span className="text-sm text-gray-500 mb-2 block">
                    Enter the 6-digit code from your authenticator app.
                  </span>
                  <div className="flex justify-center gap-2 mb-6">
                    {codeDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        ref={(el) => (inputsRef.current[idx] = el)}
                        className="w-11 h-12 text-center border-2 border-gray-200 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={digit}
                        onChange={(e) => handleCodeChange(idx, e.target.value)}
                        onKeyDown={(e) => handleCodeKeyDown(idx, e)}
                      />
                    ))}
                  </div>
                </>
              )}

              <div className="flex justify-between gap-2">
                <button
                  onClick={handleClose}
                  className="flex-1 border border-gray-300 rounded-lg py-2 text-gray-600 hover:bg-gray-100"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 bg-blue-500 text-white rounded-lg py-2 hover:bg-blue-600 transition"
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Save"}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AdminAccountModal;
