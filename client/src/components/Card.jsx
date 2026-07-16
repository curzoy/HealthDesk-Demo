import React from 'react';

const Card = ({ title, value, icon, bgColor = "bg-white" }) => {
  return (
    <div className={`relative overflow-hidden ${bgColor} shadow-lg rounded-2xl p-6 flex items-center justify-between transition-all hover:shadow-xl`}>
      
      {/* Decorative Curly Lines - Positioned at bottom */}
      <div className="absolute -bottom-2 left-0 right-0 h-24 opacity-10 pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path
            d="M0,100 C50,150 150,50 200,100 C250,150 350,50 400,100"
            stroke="white"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M0,130 C60,180 140,80 200,130 C260,180 340,80 400,130"
            stroke="white"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M0,160 C70,210 130,110 200,160 C270,210 330,110 400,160"
            stroke="white"
            strokeWidth="1"
            fill="none"
          />
        </svg>
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        <h4 className="text-gray-100 text-sm mb-1">{title}</h4>
        <div className="text-3xl font-extrabold text-white">{value}</div>
      </div>

      <div className="relative z-10 text-white bg-white/20 p-3 rounded-full">
        {icon}
      </div>
    </div>
  );
};

export default Card;
