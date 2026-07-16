import React from 'react';

const ActionCard = ({ icon, title, description, onClick }) => (
  <div
    onClick={onClick}
    className="cursor-pointer group relative bg-white w-full pt-3 ps-2 rounded-2xl shadow hover:shadow-md transition-all border border-gray-200 hover:border-blue-400 flex items-center sm:items-start gap-4 justify-between sm:flex-col sm:gap-2 hover:bg-blue-50 hover:text-blue-600 hover:shadow-lg active:scale-95 active:shadow-sm active:bg-blue-100 sm:py-4 sm:px-3 sm:h-auto sm:w-full"
  >
    {/* Icon */}
    <div className="absolute top-4 left-4 bg-blue-100 text-blue-600 p-2 rounded-full group-hover:bg-blue-500 group-hover:text-white transition flex items-center justify-center sm:static sm:p-3 sm:rounded-full">
      {React.cloneElement(icon, {
        size: icon.props.size ? Math.max(icon.props.size - 8, 14) : 18,
        className: 'flex-shrink-0',
      })}
    </div>

    {/* Text Container */}
    <div className="flex flex-col sm:ml-0 sm:pt-0 ml-10 pt-2 p-2 min-w-0">
      <span
        className="font-semibold text-gray-800 group-hover:text-blue-600 transition text-sm sm:text-base md:text-lg leading-tight break-words"
      >
        {title}
      </span>
      <span
        className="text-gray-500 text-xs sm:text-sm md:text-base leading-snug break-words mt-2"
      >
        {description}
      </span>
    </div>
  </div>
);


export default ActionCard;