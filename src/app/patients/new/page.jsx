"use client";

import React, { useState } from 'react';
import {
  User,
  Phone,
  Cake,
  MapPin,
  BookOpen,
  Droplet,
  Save,
  ArrowLeft,
  Cigarette,
} from 'lucide-react';
import api from '@/axios';
import toast from 'react-hot-toast';
import SmokingSwitch from '@/components/SmokingSwitch';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoutes';
import Layout from '@/components/Layout';

function AddPatientContent() {
  const [patient, setPatient] = useState({
    name: '',
    phone: '',
    birthDate: '',
    gender: '',
    address: '',
    field: '',
    bloodType: '',
    smoking: false,
  });
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPatient({
      ...patient,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const validate = () => {
    const {
      name, phone, birthDate, gender, address, field, bloodType,
    } = patient;
    if (!name.trim()) return 'Name is required.';
    if (!phone.trim()) return 'Phone number is required.';
    if (!birthDate) return 'Birth date is required.';
    if (!gender.trim()) return 'Gender is required.';
    if (!address.trim()) return 'Address is required.';
    if (!field.trim()) return 'Field of study is required.';
    if (!bloodType.trim()) return 'Blood type is required.';
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    try {
      const res = await api.post('/patients', patient);
      toast.success('Patient added successfully!');
      router.push(`/patients/${res.data._id}`);
    } catch (err) {
      console.error(err);
      toast.error('Error adding patient. Please try again.');
    }
  };

  const handleSmokingChange = (newVal) => {
    setPatient((prev) => ({ ...prev, smoking: newVal }));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-2"
        aria-label="Go Back"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="flex flex-col min-h-screen font-sans p-6 max-w-4xl space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-full">
            <User className="text-blue-600" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Add New Patient</h1>
            <p className="text-sm text-gray-500">
              Enter patient details and medical information below.
            </p>
          </div>
        </div>

        {/* Personal Information Section */}
        <section className="space-y-1 bg-white rounded-lg p-3">
          <div className="flex items-center text-xl font-semibold text-gray-700 mb-2">
            <User className="mr-2 text-blue-600" size={20} />
            Personal Information
          </div>
          <p className="text-gray-500 mb-4">
            Basic patient details like full name, phone, age, and gender.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <div className="relative">
              <User className="absolute top-3 left-3 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                name="name"
                value={patient.name}
                onChange={handleChange}
                placeholder="Full Name"
                className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="relative">
              <Phone className="absolute top-3 left-3 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="tel"
                name="phone"
                value={patient.phone}
                onChange={handleChange}
                placeholder="Phone Number"
                className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="relative">
              <Cake className="absolute top-3 left-3 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="date"
                name="birthDate"
                value={patient.birthDate}
                onChange={handleChange}
                placeholder="Birth Date"
                className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="relative">
              <User className="absolute top-3 left-3 w-5 h-5 text-gray-400 pointer-events-none" />
              <select
                id="gender"
                name="gender"
                value={patient.gender}
                onChange={handleChange}
                className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </section>

        {/* Medical Details Section */}
        <section className="space-y-1 bg-white rounded-lg p-3">
          <div className="flex items-center text-xl font-semibold text-gray-700 mb-2">
            <BookOpen className="mr-2 text-green-600" size={20} />
            Medical Details
          </div>
          <p className="text-gray-500 mb-4">
            Additional info about field of study, blood type, and smoking habits.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
            <div className="relative">
              <BookOpen className="absolute top-3 left-3 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                name="field"
                value={patient.field}
                onChange={handleChange}
                placeholder="Field of Study"
                className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div className="relative">
              <Droplet className="absolute top-3 left-3 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                name="bloodType"
                value={patient.bloodType}
                onChange={handleChange}
                placeholder="Blood Type (e.g., O+)"
                className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div className="flex items-center gap-3">
              <Cigarette className="text-gray-400" size={20} />
              <span className="text-gray-700 font-semibold">Smoking:</span>
              <SmokingSwitch value={patient.smoking} onChange={handleSmokingChange} />
            </div>
          </div>
        </section>

        {/* Address Section */}
        <section className="space-y-1 bg-white rounded-lg p-3">
          <div className="flex items-center text-xl font-semibold text-gray-700 mb-2">
            <MapPin className="mr-2 text-purple-600" size={20} />
            Address
          </div>
          <p className="text-gray-500 mb-4">Patient's current residential address.</p>
          <textarea
            name="address"
            value={patient.address}
            onChange={handleChange}
            rows={3}
            placeholder="123 Health St, Erbil, Iraq"
            className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
            required
          />
        </section>

        {/* Save Button */}
        <button
          onClick={handleSubmit}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition"
        >
          <Save className="w-5 h-5" />
          Save Patient
        </button>
      </div>
    </div>
  );
}

export default function AddPatientPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <AddPatientContent />
      </Layout>
    </ProtectedRoute>
  );
}
