"use client";

import React, { useState } from 'react';
import { CalendarPlus, UserPlus, CalendarDays } from 'lucide-react';
import SectionHeader from '@/components/SectionHeader';
import AppointmentTable from '@/components/AppointmentTable';
import ActionCard from '@/components/ActionCard';
import PatientSearchModal from '@/components/PatientSearchModal';
import ProtectedRoute from '@/components/ProtectedRoutes';
import Layout from '@/components/Layout';
import { useRouter } from 'next/navigation';

function AppointmentsContent() {
    const [showSearchModal, setShowSearchModal] = useState(false);
    const [showTodayOnly, setShowTodayOnly] = useState(false);
    const router = useRouter();

    const handleAddAppointment = () => {
        setShowSearchModal(true);
    };

    const handlePatientSelect = (patient) => {
        setShowSearchModal(false);
        const pId = patient.id || patient._id;
        router.push(`/patients/${pId}/appointments/new`);
    };

    const cards = [
        {
            title: "New Appointment",
            icon: <UserPlus size={22} />,
            description: "Schedule a new patient appointment.",
            onClick: handleAddAppointment
        },
        {
            title: showTodayOnly ? "All Appointments" : "Today’s Appointments",
            icon: <CalendarDays size={22} />,
            description: showTodayOnly
                ? "Showing only today's appointments. Click to view all."
                : "View appointments scheduled for today.",
            onClick: () => setShowTodayOnly(!showTodayOnly),
        }
    ];
    return (
        <div className="space-y-8 p-2 sm:p-4 md:p-6 w-full">
            <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-3 rounded-full">
                    <CalendarPlus className="text-blue-600" size={28} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Appointments</h1>
                    <p className="text-sm text-gray-500">
                        Manage patient appointments, view schedules, and track progress.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 gap-3 mb-6">
                {cards.map((card, idx) => (
                    <ActionCard
                        key={idx}
                        title={card.title}
                        icon={card.icon}
                        description={card.description}
                        onClick={card.onClick}
                    />
                ))}
            </div>

            <PatientSearchModal
                isOpen={showSearchModal}
                onClose={() => setShowSearchModal(false)}
                onSelectPatient={handlePatientSelect}
            />

            <AppointmentTable patientId={{}} />
        </div>
    );
}

export default function AppointmentsPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <AppointmentsContent />
      </Layout>
    </ProtectedRoute>
  );
}
