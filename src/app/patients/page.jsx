"use client";

import React, { useState, useEffect } from 'react';
import { UserPlus, HeartPulse } from 'lucide-react';
import { useRouter } from 'next/navigation';
import PatientTable from '@/components/PatientTable';
import ActionCard from '@/components/ActionCard';
import api from '@/axios';
import ProtectedRoute from '@/components/ProtectedRoutes';
import Layout from '@/components/Layout';

function PatientsContent() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const actionCards = [
    {
      title: "New Patient",
      icon: <UserPlus size={22} />,
      description: "Register a new patient in the system.",
      onClick: () => router.push('/patients/new'),
    }
  ];

  const fetchPatients = async () => {
    try {
      const res = await api.get('/patients', { withCredentials: true });
      setPatients(res.data.data || res.data); // Handle populated format or direct array
    } catch (err) {
      console.error('Failed to fetch patients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const PatientCardSkeleton = () => (
    <div className="animate-pulse flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-gray-50 border border-gray-200 rounded-xl">
      <div className="flex items-center gap-4 w-full">
        <div className="w-12 h-12 bg-gray-200 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-3 bg-gray-200 rounded w-1/2" />
          <div className="h-3 bg-gray-200 rounded w-2/5" />
        </div>
      </div>
      <div className="flex gap-4 mt-4 sm:mt-0 w-full sm:w-auto">
        <div className="h-6 w-20 bg-gray-200 rounded-full" />
        <div className="h-6 w-20 bg-gray-200 rounded-full" />
      </div>
    </div>
  );
  return (
    <div className="space-y-6 p-2 sm:p-4 md:p-6 w-full">
      <div className="flex items-center gap-4">
        <div className="bg-blue-100 p-3 rounded-full">
          <HeartPulse className="text-blue-600" size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Patients</h1>
          <p className="text-sm text-gray-500">
            Manage patient records, appointments, and medical history.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 gap-3 mb-6">
        {actionCards.map((card, idx) => (
          <ActionCard key={idx} {...card} />
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <PatientCardSkeleton key={i} />
          ))}
        </div>
      ) : (
          <PatientTable patients={patients} />
      )}
    </div>
  );
}

export default function PatientsPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <PatientsContent />
      </Layout>
    </ProtectedRoute>
  );
}
