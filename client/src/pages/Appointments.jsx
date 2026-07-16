import React, { useState, useEffect } from 'react';
import { Menu, CalendarPlus, UserPlus, ClipboardList, FileText, CalendarDays, icons } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import SectionHeader from '../components/SectionHeader';
import AppointmentTable from '../components/AppointmentTable';
import ActionCard from '../components/ActionCard';
import PatientSearchModal from '../components/PatientSearchModal';
import api from '../axios'; // Import your API instance

const stepMap = {
    0: "Vitals",
    1: "History",
    2: "Investigation",
    3: "Diagnosis",
    4: "Completed",
};

const Appointments = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showSearchModal, setShowSearchModal] = useState(false);
    const [appointments, setAppointments] = useState([]);
    const [filteredAppointments, setFilteredAppointments] = useState([]);
    const [showTodayOnly, setShowTodayOnly] = useState(false);
    const [error, setError] = useState(null);

    const handleAddAppointment = () => {
        setShowSearchModal(true);
    };

    const handlePatientSelect = (patient) => {
        console.log("Selected patient:", patient);
        // Handle navigation to add appointment page
        // navigate(`/add-appointment/${patient.id}`);
    };

    // Filter today's appointments
    const handleTodayAppointmentsClick = () => {
        const today = new Date().toISOString().split('T')[0];
    
        if (!showTodayOnly) {
            const todayAppointments = appointments.filter(appt => {
                const apptDate = new Date(appt.date).toISOString().split('T')[0];
                return apptDate === today;
            });
            setFilteredAppointments(todayAppointments);
        } else {
            setFilteredAppointments(appointments);
        }
    
        setShowTodayOnly(!showTodayOnly);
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
            onClick: handleTodayAppointmentsClick,
        }
    ];
    




    return (
        <div className="flex flex-col lg:flex-row min-h-screen font-sans relative">
            {/* Main Content */}
            <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-8 mt-2 lg:mt-0">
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


                {/* Error state */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Appointments table */}
                {!error && (
                    <AppointmentTable
                        appointments={filteredAppointments}
                        stepMap={stepMap}
                    />

                )}
            </main>
        </div>
    );
};

export default Appointments;