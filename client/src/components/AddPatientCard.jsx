// File: src/components/AddPatientCard.jsx
import React from 'react';
import { UserPlus } from 'lucide-react';

const AddPatientCard = ({ onClick,className = '' }) => {
  return (
    <button
      onClick={onClick}
      className={`w-full h-full bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl shadow-lg flex flex-col items-center justify-center p-6 transition-all hover:shadow-xl hover:scale-[1.02] active:scale-95 ${className}`}
    >
      <div className="bg-white/20 p-4 rounded-full mb-3">
        <UserPlus size={28} />
      </div>
      <span className="text-lg font-semibold">Add Patient</span>
    </button>
  );
};

export default AddPatientCard;
