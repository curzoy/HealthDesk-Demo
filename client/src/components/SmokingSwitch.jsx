import React from 'react';

const SmokingSwitch = ({ value, onChange }) => {
  const translateX = value ? 24 : 0;

  return (
    <label className="flex items-center cursor-pointer select-none space-x-3">
      <div
        role="switch"
        onClick={() => onChange(!value)}
        className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${
          value ? 'bg-green-600' : 'bg-gray-300'
        }`}
      >
        <span
          className="block w-4.5 h-4.5 bg-white rounded-full absolute top-0.75 left-0.75 transition-transform duration-300"
          style={{ transform: `translateX(${translateX}px)` }}
        />
      </div>
      <span className="text-gray-600">{value ? 'Yes' : 'No'}</span>
    </label>
  );
};

export default SmokingSwitch;
