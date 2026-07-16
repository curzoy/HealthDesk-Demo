// File: src/components/SectionHeader.jsx
import React from 'react';

const SectionHeader = ({ title, buttonText, onButtonClick, icon }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
    {buttonText && (
      <button
        onClick={onButtonClick}
        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-xl transition-all flex items-center gap-2"
      >
        {icon}
        <span>{buttonText}</span>
      </button>
    )}
  </div>
);

export default SectionHeader;
