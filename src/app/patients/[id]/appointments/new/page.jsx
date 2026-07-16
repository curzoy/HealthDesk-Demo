"use client";

import React, { useState, useEffect, useContext } from 'react';
import { useRouter, useParams } from 'next/navigation';
import InvestigationStep from '@/components/InvestigationStep';
import api from '@/axios';
import { AuthContext } from '@/context/AuthContext';
import PrintableLabInvoice from '@/components/PrintableLabInvoice';
import PrintableDiagnosisInvoice from '@/components/PrintableDiagnosisInvoice'; 
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoutes';
import Layout from '@/components/Layout';

import {
  LockClosedIcon,
  IdentificationIcon,
  ClipboardDocumentCheckIcon,
  WrenchScrewdriverIcon,
  CurrencyDollarIcon,
  ArrowLeftIcon,
  UserIcon,
  HeartIcon,
  CloudIcon,
  SparklesIcon,
  ClipboardDocumentListIcon,
  CalendarIcon,
  PencilIcon,
  ArrowRightIcon,
  PrinterIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

import { motion } from 'framer-motion';
import { Phone, ThermometerSun, Ruler, Cake, HeartPulse, ShieldPlus, Save, Printer, Pill, Stethoscope, PlusCircle } from 'lucide-react';

const steps = ['Vitals', 'Medical History', 'Investigation', 'Diagnosis & Treatment'];

const stepIcons = {
  0: IdentificationIcon,
  1: ClipboardDocumentCheckIcon,
  2: WrenchScrewdriverIcon,
  3: ShieldPlus,
};

const stepColors = {
  0: 'pink',
  1: 'orange',
  2: 'blue',
  3: 'green',
};

const getColorClasses = (color) => {
  switch (color) {
    case 'pink':
      return {
        ring: 'focus:ring-pink-500',
        border: 'focus:border-pink-500',
        bg: 'bg-pink-500',
        text: 'text-pink-600',
        bar: 'bg-pink-500',
        hover: 'hover:bg-pink-600',
        button: 'bg-pink-600 hover:bg-pink-700',
      };
    case 'orange':
      return {
        ring: 'focus:ring-orange-500',
        border: 'focus:border-orange-500',
        bg: 'bg-orange-500',
        text: 'text-orange-600',
        bar: 'bg-orange-500',
        hover: 'hover:bg-orange-600',
        button: 'bg-orange-600 hover:bg-orange-700',
      };
    case 'blue':
      return {
        ring: 'focus:ring-blue-500',
        border: 'focus:border-blue-500',
        bg: 'bg-blue-500',
        text: 'text-blue-600',
        bar: 'bg-blue-500',
        hover: 'hover:bg-blue-600',
        button: 'bg-blue-600 hover:bg-blue-700',
      };
    case 'green':
      return {
        ring: 'focus:ring-green-500',
        border: 'focus:border-green-500',
        bg: 'bg-green-500',
        text: 'text-green-600',
        bar: 'bg-green-500',
        hover: 'hover:bg-green-600',
        button: 'bg-green-600 hover:bg-green-700',
      };
    default:
      return {
        ring: '',
        border: '',
        bg: 'bg-gray-300',
        text: 'text-gray-500',
        bar: '',
        hover: '',
        button: '',
      };
  }
};

const AddAppointment = () => {
  const { user } = useContext(AuthContext);
  const { id } = useParams();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [appointmentId, setAppointmentId] = useState(null);
  const [errors, setErrors] = useState({});
  const [showValidationError, setShowValidationError] = useState(false);
  
  // Medication management state
  const [medications, setMedications] = useState([]);
  const [newMedication, setNewMedication] = useState({
    name: '',
    dosage: '',
    usage: ''
  });
  
  const clinicDetails = {
    name: "MediCare Clinic",
    logo: "/assets/logo.png",
    address: "سەنتەری سۆز بەرامبەر فریاکەوتنی کۆن ",
    phone: "0750 219 0311",
    phone2: "0750 887 9232",
  };

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const response = await api.get(`/patients/${id}`);
        const data = response.data;
        setPatient(data);
        
        // Initialize medications if existing data
        if (data.appointment) {
          setFormData(data.appointment);
          
          // Parse existing medications if available
          if (data.appointment.medications) {
            setMedications(data.appointment.medications);
          } else if (data.appointment.Treatment) {
            // Convert old treatment format to new medications array
            setMedications([{ 
              name: 'Treatment', 
              dosage: '', 
              usage: data.appointment.Treatment 
            }]);
          }
        } else {
          // Initialize with empty array if no existing data
          setMedications([]);
        }
      } catch (error) {
        console.error('Error fetching patient:', error);
      toast.error('Failed to load patient data');
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id]);

  const validateStep = () => {
    const newErrors = {};
    
    switch (step) {
      case 0:
        if (!formData.Weight) newErrors.Weight = 'Weight is required';
        if (!formData.Height) newErrors.Height = 'Height is required';
        if (!formData.Temperature) newErrors.Temperature = 'Temperature is required';
        if (!formData['Heart rate']) newErrors['Heart rate'] = 'Heart rate is required';
        if (!formData['Blood Pressure']) newErrors['Blood Pressure'] = 'Blood Pressure is required';
        if (!formData['Oxygen rate']) newErrors['Oxygen rate'] = 'Oxygen Rate is required';
        break;
        
      case 1:
        if (!formData['Cheif Complain']) newErrors['Cheif Complain'] = 'Chief Complain is required';
        if (!formData['History of Present Illness']) newErrors['History of Present Illness'] = 'History is required';
        if (!formData['Physical Examination']) newErrors['Physical Examination'] = 'Physical Examination is required';
        if (!formData.PMH) newErrors.PMH = 'Past Medical History is required';
        if (!formData.PSH) newErrors.PSH = 'Past Surgical History is required';
        if (!formData['Family History']) newErrors['Family History'] = 'Family History is required';
        if (!formData['Social History']) newErrors['Social History'] = 'Social History is required';
        if (!formData.DH) newErrors.DH = 'Drug History is required';
        break;
        
      case 3:
        if (!formData.Diagnosis) newErrors.Diagnosis = 'Diagnosis is required';
        if (medications.length === 0) newErrors.Medications = 'At least one medication is required';
        break;
        
      default:
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  

  const saveFormData = async () => {
    setSaving(true);
    setShowValidationError(false);
  
    const stageMap = {
      0: 'vital',
      1: 'medicalHistory',
      2: 'investigation',
      3: 'diagnosisTreatment',
    };
    const currentStage = stageMap[step] || 'vital';
  
    const sanitized = { ...formData };
  
    if (sanitized.investigation?.images) {
      sanitized.investigation.images = sanitized.investigation.images.filter((img) =>
        typeof img === 'string'
      );
    }
    sanitized.diagnosisTreatment = {
      ...(sanitized.diagnosisTreatment || {}),
      diagnosis: sanitized.Diagnosis || '',  // add diagnosis from root or empty string
      medications: medications,
    };
    
    const payload = {
      ...sanitized,
      currentStage,
    };
  
    try {
      let response;
      if (!appointmentId) {
        response = await api.post(`/appointments/${id}`, payload);
        setAppointmentId(response.data._id);
      } else {
        response = await api.put(`/appointments/${appointmentId}`, payload);
      }
  
      return response.data;
    } catch (error) {
      console.error('Save failed:', error);
      toast.error('Failed to save data');
    } finally {
      setSaving(false);
    }
  };
  
  const handleNext = async () => {
    if ((user.role === "nurse") && step >= 1) {
      toast.error("You don't have permission to proceed beyond the Vitals step.");
      return;
    }
    
    setShowValidationError(false);

    // Save data before proceeding
    setSaving(true);
    try {
      const savedData = await saveFormData();
      
      // Upload photos if in investigation step
      if (step === 2) {
        const investigationImages = formData?.investigation?.images || [];
        const photoFiles = investigationImages.filter(img => img instanceof File);
        const appointmentID = savedData?._id || appointmentId;
        
        if (photoFiles.length > 0 && appointmentID) {
          for (const photoFile of photoFiles) {
            const photoForm = new FormData();
            photoForm.append('photo', photoFile);
            await api.post(`/appointments/${appointmentID}/upload-photo`, photoForm, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
          }
        }
      }
      
      // Proceed to next step or complete
      if (user.role === 'nurse') {
        router.push(`/patients/${id}`);
      } else if (step < steps.length - 1) {
        setStep(step + 1);
      } else {
        router.push(`/patients/${id}`);
      }
    } catch (error) {
      console.error('Error saving data:', error);
      toast.error('Failed to save data');
    } finally {
      setSaving(false);
    }
  };

  const colorClasses = getColorClasses(stepColors[step]);

  const handleInvestigationChange = (data) => {
    setFormData(prev => ({
      ...prev,
      investigation: data
    }));
  };

  // Medication management functions
  const handleMedicationChange = (e) => {
    const { name, value } = e.target;
    setNewMedication(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addMedication = () => {
    if (!newMedication.name.trim()) {
      return;
    }
    
    setMedications(prev => [...prev, newMedication]);
    setNewMedication({
      name: '',
      dosage: '',
      usage: ''
    });
  };

  const removeMedication = (index) => {
    setMedications(prev => prev.filter((_, i) => i !== index));
  };

  function calculateAge(dateString) {
    const birthDate = new Date(dateString);
    const today = new Date();
  
    let age = today.getFullYear() - birthDate.getFullYear();
  
    // Adjust if the birthday hasn't occurred yet this year
    const hasHadBirthdayThisYear =
      today.getMonth() > birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
  
    if (!hasHadBirthdayThisYear) {
      age--;
    }
  
    return age;
  }
  
  

  const printHTMLInIframe = (html) => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
  
    const frameDoc = iframe.contentWindow.document;
    frameDoc.open();
    frameDoc.write(html);
    frameDoc.close();
  
    iframe.onload = () => {
      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1000);
      }, 500); // wait for images/styles to load
    };
  };

  const generateDiagnosisInvoiceHTML = (patient, diagnosis, medications, clinicDetails) => {
    const medsHTML = medications.map((med, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${med.name}</td>
        <td>${med.dosage}</td>
        <td>${med.usage}</td>
      </tr>
    `).join('');
  
    const today = new Date().toLocaleDateString();
  
    return `
      <html lang="en">
        <head>
          <title>Lab Invoice</title>
          <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic&family=Roboto&display=swap" rel="stylesheet">
          <style>
            body {
              font-family: 'Roboto', sans-serif;
              padding: 20px;
              margin: 0;
              color: #1f2937;
              background: white;
              width: 148mm;
              min-height: 210mm;
              box-sizing: border-box;
              position: relative;
            }
  
            @font-face {
              font-family: 'Rabar_021';
              src: url('./fonts/Rabar_021.woff') format('woff');
              font-weight: normal;
              font-style: normal;
            }
  
            .kurdish-text {
              font-family: 'Rabar_021';
            }
  
            .header {
              text-align: center;
              margin-bottom: 0px;
              border-bottom: 1px solid #ccc;
            }
  
            .header h1 {
              font-size: 16px;
              margin-bottom: 4px;
              color: #1e3a8a;
              line-height: 1.4;
              
            }
  
            .title {
              font-size: 18px;
              font-weight: bold;
              color: #1e3a8a;
              margin: 0;
            }
  
            .subtitle {
              font-size: 13px;
              color: #4b5563;
              margin: 0;
              margin-top: 4px;
            }
  
            .section-title {
              font-size: 14px;
              font-weight: bold;
              margin-bottom: 8px;
              margin-top: 5px;
              color: #1f2937;
              border-bottom: 1px solid #ccc;
              padding-bottom: 2px;
            }
  
            .patient-info {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px;
              background: #f9fafb;
              padding: 10px;
              border: 1px solid #e5e7eb;
              border-radius: 4px;
              font-size: 12px;
              page-break-inside: avoid;
            }
  
            .lab-tests table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              font-size: 16px;
              box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            }
  
            .lab-tests th {
              background-color: #1e3a8a;
              color: white;
              font-weight: 600;
              text-align: left;
              padding: 6px 10px;
              border: 1px solid #1a3377;
            }
  
            .lab-tests td {
              padding: 6px 10px;
              border: 1px solid #e5e7eb;
            }
  
            .lab-tests tr:nth-child(even) {
              background-color: #f8fafc;
            }
  
            .lab-tests tr:hover {
              background-color: #f1f5f9;
            }
  
            .lab-tests tr {
              page-break-inside: avoid;
            }
  
            .notes {
              font-size: 12px;
              margin-top: 8px;
              white-space: pre-wrap;
              padding: 10px;
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              border-radius: 4px;
            }
  
            .footer-date {
              z-index: 100;
              position: absolute;
              bottom: 50px;
              right: 20px;
              color: #1f2937;
              font-size: 10px;
              text-align: right;
              background: white;
            }

            .address{
              font-size: 10px;
              color: #4b5563;
              text-align: center;
              position: absolute;
              top: 150px;
              right:40px;
              padding: 0 10px;
              box-sizing: border-box;
              z-index: 1000;
              }
              .addressIcon{
              position: absolute;
              width: 20px;
              height: 20px;
              bottom: -88px;
              right: 160px;
              z-index:100;
              }
  
.footer-contact {
  display: flex;
  justify-content: space-between; /* space between items */
  align-items: center;            /* vertical centering */
  border-top: 1px solid rgb(0, 0, 0);
  position: fixed;
  bottom: -96px;                      /* stick to bottom of page */
  padding: 10px;
  font-size: 10px;
  width: 100%;
  background: white;
  z-index: 10;
  color: #1f2937;
}

            .powered-by {
              position: fixed;
              top: 90%;
              left: 0;
              transform: translateY(-50%) rotate(-90deg);
              transform-origin: left top;
              color: rgb(0, 0, 0);
              font-size: 7px;
              text-align: center;
              z-index: 20000;
              padding: 2px 6px;
              background: transparent;
            }
  
            .top-left-logo {
              position: absolute;
              top: 0px;
              left: 20px;
              width: 110px;
              height: auto;
              z-index: 10;
            }
  
            .watermark {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-30deg);
              opacity: 0.05;
              width: 80%;
              height: auto;
              z-index: 0;
              pointer-events: none;
            }
  
            @media print {
              body {
                width: 148mm;
                height: 210mm;
                overflow: hidden;
              }
  
              .lab-tests tr,
              .patient-info {
                page-break-inside: avoid;
              }
  
              .footer-date,
              .footer-contact {
                position: absolute !important;
              }
            }
          </style>
        </head>
        <body>
          <img src="${clinicDetails.logo}" class="watermark" alt="Watermark">
  
          <div class="print-container">
            <img src="${clinicDetails.logo}" class="top-left-logo" alt="Clinic Logo">
  
            <div class="header">
              <h3 class="kurdish-text subtitle" style="font-size:24px">دکتۆر</h3>
              <h1 class="kurdish-text title" style="font-size:32px">ریڤان نا‌صڕ باڵەکی</h1>
              <h3 class="kurdish-text subtitle">
                دکۆرا (بۆرد) لە نەخۆشیەکانی هەناو و سینگ و دڵ و شەکرە و کوێرە ڕژێنەکان و بەرزی پەستانی خوێن<br>
                M.B.Ch.B (HMU), F.K.H.C.M.S (Internist)<br>
              </h3>
            </div>

            <div class="address">
              <p class="kurdish-text">${today}</p>
            </div>
            <svg class="addressIcon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 12C13.1046 12 14 11.1046 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10C10 11.1046 10.8954 12 12 12Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>

            <div class="section-title">PATIENT INFORMATION</div>
            <div class="patient-info">
              <div>
                <p><strong>Name:</strong> ${patient.name}</p>
                <p><strong>Gender:</strong> ${patient.gender || 'Not specified'}</p>
              </div>
              <div>
                <p><strong>Phone:</strong> ${patient.phone}</p>
                <p><strong>Age:</strong> ${calculateAge(patient.birthDate)} years</p>
              </div>
            </div>
            <div class="section-title">
            Diagnosis
            </div>
            <div class="patient-info">
            ${diagnosis}
            </div>
  
            <div class="section-title"><img style="width:50px" src="/assets/rx_logo.jpg"/></div>
            <div class="lab-tests">
              <table>
                <thead>
                  <tr>
                    <th style="width:2px;">#</th>
                    <th>Medicine</th>
                    <th>Dosage</th>
                    <th style="">Usage</th>
                  </tr>
                </thead>
                <tbody>
                  ${medsHTML}
                </tbody>
              </table>
            </div>
            
  
          <div class="footer-contact">
            <span class="kurdish-text">phone: ${clinicDetails.phone}</span>
            <span class="kurdish-text">${clinicDetails.address}</span>
            <span class="kurdish-text">phone: ${clinicDetails.phone2}</span>
          </div>
  
          <div class="powered-by">
            <p>Powered by ZAGROS SOLUTIONS</p>
          </div>
        </body>
      </html>
    `;
  };
  
  const generateLabInvoiceHTML = (patient, investigation, clinicDetails) => {
    const labTestsHTML = (investigation.labTests || []).map((test, idx) => `
      <tr><td>${idx + 1}</td><td>${test}</td></tr>
    `).join('') || '<tr><td>0</td><td>No lab tests requested</td></tr>';
  
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  
    return `
      <html lang="en">
        <head>
          <title>Lab Invoice</title>
          <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic&family=Roboto&display=swap" rel="stylesheet">
          <style>
            body {
              font-family: 'Roboto', sans-serif;
              padding: 20px;
              margin: 0;
              color: #1f2937;
              background: white;
              width: 148mm;
              min-height: 210mm;
              box-sizing: border-box;
              position: relative;
            }
  
            @font-face {
              font-family: 'Rabar_021';
              src: url('./fonts/Rabar_021.woff') format('woff');
              font-weight: normal;
              font-style: normal;
            }
  
            .kurdish-text {
              font-family: 'Rabar_021';
            }
  
            .header {
              text-align: center;
              margin-bottom: 0px;
              border-bottom: 1px solid #ccc;
            }
  
            .header h1 {
              font-size: 16px;
              margin-bottom: 4px;
              color: #1e3a8a;
              line-height: 1.4;
              
            }
  
            .title {
              font-size: 18px;
              font-weight: bold;
              color: #1e3a8a;
              margin: 0;
            }
  
            .subtitle {
              font-size: 13px;
              color: #4b5563;
              margin: 0;
              margin-top: 4px;
            }
  
            .section-title {
              font-size: 14px;
              font-weight: bold;
              margin-bottom: 8px;
              margin-top: 20px;
              color: #1f2937;
              border-bottom: 1px solid #ccc;
              padding-bottom: 2px;
            }
  
            .patient-info {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px;
              background: #f9fafb;
              padding: 10px;
              border: 1px solid #e5e7eb;
              border-radius: 4px;
              font-size: 12px;
              page-break-inside: avoid;
            }
  
            .lab-tests table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              font-size: 16px;
              box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            }
  
            .lab-tests th {
              background-color: #1e3a8a;
              color: white;
              font-weight: 600;
              text-align: left;
              padding: 6px 10px;
              border: 1px solid #1a3377;
            }
  
            .lab-tests td {
              padding: 6px 10px;
              border: 1px solid #e5e7eb;
            }
  
            .lab-tests tr:nth-child(even) {
              background-color: #f8fafc;
            }
  
            .lab-tests tr:hover {
              background-color: #f1f5f9;
            }
  
            .lab-tests tr {
              page-break-inside: avoid;
            }
  
            .notes {
              font-size: 12px;
              margin-top: 8px;
              white-space: pre-wrap;
              padding: 10px;
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              border-radius: 4px;
            }
  
            .footer-date {
              z-index: 100;
              position: absolute;
              bottom: 50px;
              right: 20px;
              color: #1f2937;
              font-size: 10px;
              text-align: right;
              background: white;
            }

            .address{
              font-size: 10px;
              color: #4b5563;
              text-align: center;
              position: absolute;
              top: 150px;
              right:40px;
              padding: 0 10px;
              box-sizing: border-box;
              z-index: 1000;
              }
              .addressIcon{
              position: absolute;
              width: 20px;
              height: 20px;
              bottom: -88px;
              right: 160px;
              z-index:100;
              }
  
.footer-contact {
  display: flex;
  justify-content: space-between; /* space between items */
  align-items: center;            /* vertical centering */
  border-top: 1px solid rgb(0, 0, 0);
  position: fixed;
  bottom: -96px;                      /* stick to bottom of page */
  padding: 10px;
  font-size: 10px;
  width: 100%;
  background: white;
  z-index: 10;
  color: #1f2937;
}

            .powered-by {
              position: fixed;
              top: 80%;
              left: 0;
              transform: translateY(-50%) rotate(-90deg);
              transform-origin: left top;
              color: rgb(0, 0, 0);
              font-size: 7px;
              text-align: center;
              z-index: 20000;
              padding: 2px 6px;
              background: transparent;
            }
  
            .top-left-logo {
              position: absolute;
              top: 0px;
              left: 20px;
              width: 110px;
              height: auto;
              z-index: 10;
            }
  
            .watermark {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-30deg);
              opacity: 0.05;
              width: 80%;
              height: auto;
              z-index: 0;
              pointer-events: none;
            }
  
            @media print {
              body {
                width: 148mm;
                height: 210mm;
                overflow: hidden;
              }
  
              .lab-tests tr,
              .patient-info {
                page-break-inside: avoid;
              }
  
              .footer-date,
              .footer-contact {
                position: absolute !important;
              }
            }
          </style>
        </head>
        <body>
          <img src="${clinicDetails.logo}" class="watermark" alt="Watermark">
  
          <div class="print-container">
            <img src="${clinicDetails.logo}" class="top-left-logo" alt="Clinic Logo">
  
            <div class="header">
              <h3 class="kurdish-text subtitle" style="font-size:24px">دکتۆر</h3>
              <h1 class="kurdish-text title" style="font-size:32px">ریڤان نا‌صڕ باڵەکی</h1>
              <h3 class="kurdish-text subtitle">
                دکۆرا (بۆرد) لە نەخۆشیەکانی هەناو و سینگ و دڵ و شەکرە و کوێرە ڕژێنەکان و بەرزی پەستانی خوێن<br>
                M.B.Ch.B (HMU), F.K.H.C.M.S (Internist)<br>
              </h3>
            </div>

            <div class="address">
              <p class="kurdish-text">${today}</p>
            </div>
            <svg class="addressIcon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 12C13.1046 12 14 11.1046 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10C10 11.1046 10.8954 12 12 12Z" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>

            <div class="section-title">PATIENT INFORMATION</div>
            <div class="patient-info">
              <div>
                <p><strong>Name:</strong> ${patient.name}</p>
                <p><strong>Age:</strong> ${calculateAge(patient.birthDate)} years</p>
                <p><strong>Gender:</strong> ${patient.gender || 'Not specified'}</p>
              </div>
              <div>
                <p><strong>Phone:</strong> ${patient.phone}</p>
                <p><strong>Blood Type:</strong> ${patient.bloodType || 'Unknown'}</p>
              </div>
            </div>
  
            <div class="section-title">LAB TESTS REQUESTED</div>
            <div class="lab-tests">
              <table>
                <thead>
                  <tr>
                    <th style="width:2px;">#</th>
                    <th>Test Name</th>
                  </tr>
                </thead>
                <tbody>
                  ${labTestsHTML}
                </tbody>
              </table>
            </div>
  
            ${investigation.notes
              ? `
                <div class="section-title">ADDITIONAL LAB TESTS REQUESTED BY THE DOCTOR</div>
                <div class="lab-tests">
                  <table>
                    <thead>
                      <tr>
                        <th style="width:2px;">#</th>
                        <th >Test Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${
                        investigation.notes
                          .split(/[\n,]+/)
                          .filter(item => item.trim())
                          .map((note, idx) => `
                            <tr>
                              <td>${idx + 1}</td>
                              <td>${note.trim()}</td>
                            </tr>
                          `)
                          .join('')
                      }
                    </tbody>
                  </table>
                </div>
              `
              : ''
            }
            
  
          <div class="footer-contact">
            <span class="kurdish-text">phone: ${clinicDetails.phone}</span>
            <span class="kurdish-text">${clinicDetails.address}</span>
            <span class="kurdish-text">phone: ${clinicDetails.phone2}</span>
          </div>
  
          <div class="powered-by">
            <p>Powered by ZAGROS SOLUTIONS</p>
          </div>
        </body>
      </html>
    `;
  };

  const handlePrintInvoice = () => {
    if (!patient) return;

    if (step === 2) {
      const html = generateLabInvoiceHTML(
        patient,
        formData.investigation || { labTests: [], notes: '' },
        clinicDetails
      );
      printHTMLInIframe(html);
    } else if (step === 3) {
      const html = generateDiagnosisInvoiceHTML(
        patient,
        formData.Diagnosis || '',
        medications,
        clinicDetails
      );
      printHTMLInIframe(html);
    }
  };

  const fieldIcons = {
    Weight: <Ruler className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`} />,
    Height: <UserIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`} />,
    Temperature: <ThermometerSun className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    'Heart rate': <HeartIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    'Oxygen rate': <CloudIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    'Blood Pressure': <HeartPulse className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    'Cheif Complain': <ClipboardDocumentListIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    'History of Present Illness': <ClipboardDocumentListIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    'Physical Examination': <ClipboardDocumentListIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    PMH: <ClipboardDocumentListIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    PSH: <ClipboardDocumentListIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    'Family History': <ClipboardDocumentListIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    'Social History': <ClipboardDocumentListIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    DH: <ClipboardDocumentListIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    Diagnosis : <Stethoscope className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
    Photos: <IdentificationIcon className={`w-5 h-5 inline-block mr-1 ${colorClasses.text}`}  />,
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    setPhotoFile(file);
    setFormData((prev) => ({ ...prev, Photos: file ? file.name : '' }));
  };

  const currentColor = stepColors[step];

  const renderStep = () => {
    const inputClass = `mt-1 block w-full rounded-md border border-gray-300 focus:outline-none ${colorClasses.border} ${colorClasses.ring} px-3 py-2 transition-all duration-300`;

    let fields = [];
    switch (step) {
      case 0:
        fields = [
          { name: 'Weight', label: 'Weight (kg)' },
          { name: 'Height', label: 'Height (cm)' },
          { name: 'Temperature', label: 'Temperature (°C)' },
          { name: 'Heart rate', label: 'Heart Rate (bpm)' },
          { name: 'Oxygen rate', label: 'Oxygen Rate (%)' },
          { name: 'Blood Pressure', label: 'Blood Pressure (mmHg)' },
        ];
        break;
      case 1:
        // All Medical History fields as text areas in a single column
        fields = [
          { name: 'Cheif Complain', label: 'Chief Complain', textarea: true },
          { name: 'History of Present Illness', label: 'History of Present Illness', textarea: true },
          { name: 'PMH', label: 'Past Medical History (PMH)', textarea: true },
          { name: 'PSH', label: 'Past Surgical History (PSH)', textarea: true },
          { name: 'DH', label: 'Drug History (DH)', textarea: true },
          { name: 'Family History', label: 'Family History', textarea: true },
          { name: 'Social History', label: 'Social History', textarea: true },
          { name: 'Physical Examination', label: 'Physical Examination', textarea: true },
        ];
        break;
      case 2:
        fields = []; // Handled by InvestigationStep component
        break;
      case 3:
        fields = [
          { name: 'Diagnosis', label: 'Diagnosis', textarea: true },
        ];
        break;
      default:
        fields = [];
    }

    if (step === 2) {
      return (
        <InvestigationStep
          formData={formData}
          setFormData={setFormData}
          photoFile={photoFile}
          setPhotoFile={setPhotoFile}
          handlePhotoChange={handlePhotoChange}
          fieldIcons={fieldIcons}
          onChange={handleInvestigationChange}
        />
      );
    }

    return (
      <div>
        {showValidationError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-700 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
              Please fill in all required fields
            </p>
          </div>
        )}
        
        {/* Single column for Medical History and Diagnosis, two columns for others */}
        <div className={`grid ${step === 1 || step === 3 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4`}>
          {fields.map((fieldObj) => {
            const field = fieldObj.name;
            const label = fieldObj.label;
            const isTextarea = fieldObj.textarea;

            const isRequired = (
              (step === 0) || 
              (step === 1) || // All Medical History fields are required
              (step === 3)    // All Diagnosis fields are required
            );
            
            if (field === 'Photos') {
              return (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 select-none flex items-center">
                    {fieldIcons[field]} {label}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4
                      file:rounded-md file:border-0
                      file:text-sm file:font-semibold
                      file:bg-blue-50 file:text-blue-700
                      hover:file:bg-blue-100"
                  />
                  {photoFile && <p className="mt-1 text-sm text-gray-600">Selected file: {photoFile.name}</p>}
                </div>
              );
            }

            return (
              <div key={field} className={step === 1 || step === 3 ? 'mb-4' : ''}>
                <label className="block text-sm font-medium text-gray-700 select-none">
                  {fieldIcons[field]} {label}
                  {isRequired && <span className="text-red-500 ml-1">*</span>}
                </label>
                
                {isTextarea ? (
                  <textarea
                    className={`${inputClass} ${errors[field] ? 'border-red-300' : ''} resize-y`}
                    rows={4}
                    value={formData[field] || ''}
                    onChange={(e) => handleChange(field, e.target.value)}
                  />
                ) : (
                  <input
                    className={`${inputClass} ${errors[field] ? 'border-red-300' : ''}`}
                    type={field.toLowerCase().includes('date') ? 'date' : 'text'}
                    value={formData[field] || ''}
                    onChange={(e) => handleChange(field, e.target.value)}
                  />
                )}
                
                {errors[field] && (
                  <p className="mt-1 text-sm text-red-600">{errors[field]}</p>
                )}
              </div>
            );
          })}
          
          {/* Medication section for step 3 */}
          {step === 3 && (
            <div className="col-span-full">
              <label className="block text-sm font-medium text-gray-700 select-none mb-4">
                <Pill className="w-5 h-5 inline-block mr-1 text-green-600" />
                Medications
                <span className="text-red-500 ml-1">*</span>
              </label>
              
              {/* Medication list */}
              <div className="mb-6 border rounded-lg divide-y">
                {medications.length > 0 ? (
                  medications.map((med, index) => (
                    <div key={index} className="p-4 flex justify-between items-center hover:bg-gray-50">
                      <div>
                        <div className="font-medium text-gray-900">{med.name}</div>
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Dosage:</span> {med.dosage || 'Not specified'}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">Usage:</span> {med.usage}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMedication(index)}
                        className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-500 italic">
                    No medications added yet
                  </div>
                )}
              </div>
              
              {errors.Medications && (
                <p className="mt-1 text-sm text-red-600">{errors.Medications}</p>
              )}
              
              {/* Add medication form */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Add New Medication</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase">Medicine Name</label>
                    <input
                      name="name"
                      value={newMedication.name}
                      onChange={handleMedicationChange}
                      className={`${inputClass} text-sm`}
                      placeholder="e.g., Amoxicillin"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase">Dosage</label>
                    <input
                      name="dosage"
                      value={newMedication.dosage}
                      onChange={handleMedicationChange}
                      className={`${inputClass} text-sm`}
                      placeholder="e.g., 500mg"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase">Usage Instructions</label>
                    <input
                      name="usage"
                      value={newMedication.usage}
                      onChange={handleMedicationChange}
                      className={`${inputClass} text-sm`}
                      placeholder="e.g., Twice daily after meals"
                    />
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={addMedication}
                  disabled={!newMedication.name.trim()}
                  className={`mt-4 flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                    newMedication.name.trim() 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                >
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Add Medication
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6 max-w-5xl mx-auto flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading patient data...</p>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="p-6 max-w-5xl mx-auto text-center py-20">
        <div className="text-red-500 mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Patient Not Found</h2>
        <p className="text-gray-600 mb-6">The patient with ID {id} could not be found</p>
        <button 
          onClick={() => router.push('/patients')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Back to Patients List
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <button 
        onClick={() => router.push(`/patients/${id}`)} 
        className="flex items-center mb-6 text-gray-600 hover:text-gray-900 transition"
      >
        <ArrowLeftIcon className="w-5 h-5 mr-2" />
        Back
      </button>

      <div className="flex sm:flex-row sm:items-center space-x-8 mb-10">
        <img src={`https://ui-avatars.com/api/?name=${(patient.name ? (patient.name):"uf")}&background=3b82f6&color=fff`} alt={patient.name} className="w-24 h-24 rounded-full shadow-md mb-4 sm:mb-0" />
        <div className="flex-1 space-y-2">
          <h1 className="text-2xl font-semibold text-gray-900">{patient.name}</h1>
          <p className="flex items-center text-gray-600 space-x-2">
            <Phone size={16} />
            <span>{patient.phone}</span>
          </p>
          <p className="flex items-center text-gray-600 space-x-2">
            <Cake size={16} />
            <span>{patient.age} years old</span>
          </p>
        </div>
      </div>

      <div className="mb-10">
        <div className="flex items-center justify-between text-center relative">
          {steps.map((label, index) => {
            const Icon = stepIcons[index];
            const isCompleted = index < step;
            const isActive = index === step;
            const isLocked = (user.role === "nurse")  && index > 0;
            const color = stepColors[index];
            const circleColor = isCompleted || isActive ? `bg-${color}-500` : 'bg-gray-300';
            const textColor = isCompleted || isActive ? `text-${color}-600` : 'text-gray-500';
            const iconColor = 'text-white';

            return (
              <React.Fragment key={index}>
                <div className="flex flex-col items-center z-10 w-24">
                  <div className={`w-10 h-10 flex items-center justify-center rounded-full ${circleColor}`}>
                    {isLocked ? (
                      <LockClosedIcon className="w-5 h-5 text-white" />
                    ) : (
                      <Icon className={`w-5 h-5 ${iconColor}`} />
                    )}
                  </div>
                  <span className={`mt-1 text-xs font-medium ${textColor}`}>{label}</span>
                </div>

                {index < steps.length - 1 && (
                  <div className="flex-1 mx-2 h-1 rounded-full bg-gray-300 relative overflow-hidden">
                    <div className={`absolute top-0 left-0 h-full transition-all duration-500 ease-in-out rounded-full ${index < step ? `bg-${color}-500 w-full` : 'bg-transparent w-0'}`} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl p-6 border-gray-200"
      >
        {renderStep()}
      </motion.div>

      <div className="mt-10 flex justify-between items-center">
        <button
          onClick={() => setStep((prev) => Math.max(0, prev - 1))}
          disabled={step === 0 || saving}
          className={`flex items-center gap-2 px-6 py-2 rounded-xl font-medium transition text-sm ${
            step === 0 || saving
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back
        </button>

        <div className="flex gap-3 items-center">
          {(step === 2 || step === 3) && (
            <button
              onClick={handlePrintInvoice}
              disabled={saving}
              className={`flex items-center gap-2 text-white text-sm font-semibold py-2 px-5 rounded-xl shadow transition ${
                step === 2 ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-purple-500 hover:bg-purple-600'
              } ${saving ? 'opacity-75 cursor-not-allowed' : ''}`}
            >
              <Printer className="w-4 h-4" />
              {step === 2 ? 'Print Lab Invoice' : 'Print Diagnosis Invoice'}
            </button>
          )}

          <button
            onClick={handleNext}
            disabled={saving}
            className={`flex items-center gap-2 ${
              saving ? 'bg-gray-500' : colorClasses.button
            } text-white text-sm font-semibold py-2 px-6 rounded-xl shadow transition`}
          >
            {saving ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                {user.role === 'nurse' ? 'Save' : (step === steps.length - 1 ? 'Complete' : 'Next')}
                {user.role !== 'nurse' && <ArrowRightIcon className="w-4 h-4" />}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function AddAppointmentPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <AddAppointment />
      </Layout>
    </ProtectedRoute>
  );
}