import React, { useState } from 'react';

const PrintableLabInvoice = ({ patient, investigation, clinicDetails }) => {
  const [logoLoaded, setLogoLoaded] = useState(false);
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const checkedLabTests = investigation.labTests || [];
  const checkedImages = investigation.images?.filter(image => image.checked) || [];

  // Show a loading placeholder until logo loads
  if (!logoLoaded) {
    return (
      <div className="flex justify-center items-center h-full" style={{ minHeight: '297mm', width: '210mm', margin: '0 auto' }}>
        <p>Loading invoice...</p>
        {/* Hidden image to trigger onLoad */}
        <img
          src={clinicDetails.logo}
          alt="Clinic Logo"
          style={{ display: 'none' }}
          onLoad={() => setLogoLoaded(true)}
          onError={() => setLogoLoaded(true)} // avoid stuck if error
        />
      </div>
    );
  }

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

      {/* Spacer to push lab info downward */}
      <div style={{ flexGrow: 1 }} />

      {/* Bottom: Lab Tests and Notes */}
      <div className="mb-6">
        {/* Lab Tests */}
        <div className="mb-10">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">LAB TESTS REQUESTED</h3>
          {checkedLabTests.length > 0 ? (
            <ul className="list-disc pl-5 text-sm">
              {checkedLabTests.map((test, index) => (
                <li key={index} className="mb-1">
                  <span className="font-medium">{test}</span>
                  {test.note && <span> - {test.note}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No lab tests requested</p>
          )}
        </div>

        {/* Notes */}
        {investigation.notes && (
          <div className='mb-5'>
            <h3 className="text-lg font-semibold text-gray-800 mb-5">ADDITIONAL NOTES</h3>
            <p className="text-sm whitespace-pre-line">{investigation.notes}</p>
          </div>
        )}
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

export default PrintableLabInvoice;
