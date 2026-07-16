import React from 'react';

const PrintableDiagnosisInvoice = ({ patient, diagnosis, treatment, clinicDetails }) => {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div
      className="print-container bg-white text-black px-10 py-10"
      style={{
        width: '210mm',
        minHeight: '297mm',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        fontFamily: 'sans-serif',
        margin: '0 auto',
      }}
    >
      {/* Logo Header with divider */}
      <div className="flex flex-col items-center mb-10">
        <img
          src={clinicDetails.logo}
          alt="Clinic Logo"
          style={{ height: '120px', objectFit: 'contain' }}
        />
        <div className="w-full border-t border-gray-300 mt-4 pt-2" />
      </div>

      {/* Top-fixed: Patient Info */}
      <div className="mb-10">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">PATIENT INFORMATION</h3>
        <div className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm bg-gray-50 p-5 rounded-md border border-gray-200">
          <div>
            <p className="mb-2"><span className="font-semibold text-gray-700">Name:</span> {patient.name}</p>
            <p className="mb-2"><span className="font-semibold text-gray-700">Age:</span> {patient.age} years</p>
            <p><span className="font-semibold text-gray-700">Gender:</span> {patient.gender || 'Not specified'}</p>
          </div>
          <div>
            <p className="mb-2"><span className="font-semibold text-gray-700">Patient ID:</span> {patient._id}</p>
            <p className="mb-2"><span className="font-semibold text-gray-700">Phone:</span> {patient.phone}</p>
            <p><span className="font-semibold text-gray-700">Blood Type:</span> {patient.bloodType || 'Unknown'}</p>
          </div>
        </div>
      </div>

      {/* Spacer to push content downward */}
      <div style={{ flexGrow: 1 }} />

      {/* Diagnosis and Treatment Sections */}
      <div className="mt-2">
        {/* Diagnosis */}
        <div className="mb-10">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">DIAGNOSIS</h3>
          {diagnosis ? (
            <div className="text-sm p-5">
              <p className="whitespace-pre-line">{diagnosis}</p>
            </div>
          ) : (
            <p className="text-gray-500">No diagnosis provided</p>
          )}
        </div>

        {/* Treatment */}
        <div className="mb-10">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">TREATMENT PLAN</h3>
          {treatment ? (
            <div className="text-sm p-5">
              <textarea className="w-full h-full" value={treatment}></textarea>
            </div>
          ) : (
            <p className="text-gray-500">No treatment plan provided</p>
          )}
        </div>
      </div>

      {/* Footer with Date and Clinic contact */}
      <div>
        <div className="text-right text-sm text-gray-600 mb-4">
          <p><strong>Date:</strong> {currentDate}</p>
        </div>
        <div className="pt-4 border-t border-gray-300 text-center text-sm text-gray-600 space-y-1">
          <p>This is an electronically generated invoice and does not require a physical signature</p>
          <p>{clinicDetails.phone}</p>
          <p>{clinicDetails.address}</p>
          {clinicDetails.website && <p>{clinicDetails.website}</p>}
        </div>
      </div>
    </div>
  );
};

export default PrintableDiagnosisInvoice;