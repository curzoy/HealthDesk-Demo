const Disable2FAConfirmModal = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;
    return (
      <>
        <div
          onClick={onClose}
          className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40`}
        />
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-xs w-full shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Disable Two-Factor Authentication?</h3>
            <p className="mb-6 text-gray-600">
              Disabling 2FA will make your account less secure. Are you sure you want to proceed?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                Disable 2FA
              </button>
            </div>
          </div>
        </div>
      </>
    );
  };
  

  export default Disable2FAConfirmModal;