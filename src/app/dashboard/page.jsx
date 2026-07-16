"use client";

import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/Card';
import { 
  User, 
  CalendarDays, 
  DollarSign, 
  UserPlus, 
  CalendarCheck, 
  ChevronRight, 
  Clock, 
  Settings, 
  Activity, 
  Users,
  BriefcaseMedical
} from 'lucide-react';
import api from '@/axios';
import ProtectedRoute from '@/components/ProtectedRoutes';
import Layout from '@/components/Layout';

function DashboardContent() {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const [timeRange, setTimeRange] = useState('today'); // 'today' or 'all'
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalAppointments: 0,
    totalIncome: 0,
    todaysPatients: 0,
    todaysAppointments: 0,
    todaysIncome: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [recentPatients, setRecentPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch stats
      const statsRes = await api.get('/info/dashboard');
      setStats(statsRes.data);

      // Fetch recent appointments (last 5)
      const appointmentsRes = await api.get('/appointments', { params: { limit: 5 } });
      if (appointmentsRes.data && appointmentsRes.data.data) {
        setRecentAppointments(appointmentsRes.data.data);
      }

      // Fetch recent patients (last 5)
      const patientsRes = await api.get('/patients', { params: { limit: 5 } });
      if (patientsRes.data && patientsRes.data.data) {
        setRecentPatients(patientsRes.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleAddPatient = () => {
    router.push('/patients/new');
  };

  const handleAddAppointment = () => {
    router.push('/appointments');
  };

  const toggleTimeRange = () => {
    setTimeRange(prev => (prev === 'today' ? 'all' : 'today'));
  };

  // Helper to calculate age from birthDate
  const getAge = (birthDateStr) => {
    if (!birthDateStr) return 'N/A';
    const birthDate = new Date(birthDateStr);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const LoadingSpinner = () => (
    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mx-auto" />
  );

  const renderValue = (value) => {
    if (loading) return <LoadingSpinner />;
    if (typeof value === 'number') return value.toLocaleString();
    return value;
  };

  const stageLabels = {
    vital: "Vitals",
    medicalHistory: "Medical History",
    investigation: "Investigation",
    diagnosisTreatment: "Complete"
  };

  const stageColorClasses = {
    vital: "bg-pink-100 text-pink-700 border-pink-200",
    medicalHistory: "bg-orange-100 text-orange-700 border-orange-200",
    investigation: "bg-blue-100 text-blue-700 border-blue-200",
    diagnosisTreatment: "bg-green-100 text-green-700 border-green-200"
  };

  // Compute stage distribution for appointments
  const stageCounts = recentAppointments.reduce((acc, appt) => {
    const stage = appt.currentStage || 'vital';
    acc[stage] = (acc[stage] || 0) + 1;
    return acc;
  }, { vital: 0, medicalHistory: 0, investigation: 0, diagnosisTreatment: 0 });

  const totalApptsCount = recentAppointments.length || 1;
  const stagePercentages = {
    vital: Math.round((stageCounts.vital / totalApptsCount) * 100),
    medicalHistory: Math.round((stageCounts.medicalHistory / totalApptsCount) * 100),
    investigation: Math.round((stageCounts.investigation / totalApptsCount) * 100),
    diagnosisTreatment: Math.round((stageCounts.diagnosisTreatment / totalApptsCount) * 100)
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="space-y-8 p-2 sm:p-4 md:p-6 w-full max-w-[1600px] mx-auto">
      {/* Premium Welcome Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-blue-500/10">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none hidden md:block">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0,100 C30,40 70,60 100,0 L100,100 Z" fill="white" />
          </svg>
        </div>
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-2 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">
            <Activity size={14} className="animate-pulse" />
            <span>Clinic Live Overview</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user ? user.username : 'User'}!
          </h1>
          <p className="text-blue-100 text-sm max-w-xl">
            Today is {todayFormatted}. Here is a summary of the clinic activities and updates.
          </p>
        </div>
      </div>

      {/* Stats Toggle & Title */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <BriefcaseMedical className="text-blue-600" size={22} />
          Key Metrics
        </h2>
        <div className="flex items-center space-x-2 bg-white border border-gray-200/80 p-1 rounded-xl shadow-sm">
          <button
            onClick={() => setTimeRange('today')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              timeRange === 'today'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-blue-600'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => setTimeRange('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              timeRange === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-blue-600'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card
          title={timeRange === 'today' ? "Today's Registered Patients" : "Total Patients"}
          value={renderValue(timeRange === 'today' ? stats.todaysPatients : stats.totalPatients)}
          icon={<User size={24} />}
          bgColor="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <Card
          title={timeRange === 'today' ? "Today's Appointments" : "Total Appointments"}
          value={renderValue(timeRange === 'today' ? stats.todaysAppointments : stats.totalAppointments)}
          icon={<CalendarDays size={24} />}
          bgColor="bg-gradient-to-br from-indigo-500 to-indigo-600"
        />
        {user?.role !== 'nurse' ? (
          <Card
            title={timeRange === 'today' ? "Today's Income" : "Total Income"}
            value={
              loading
                ? <LoadingSpinner />
                : (timeRange === 'today'
                  ? `${stats.todaysIncome.toLocaleString()} IQD`
                  : `${stats.totalIncome.toLocaleString()} IQD`)
            }
            icon={<DollarSign size={24} />}
            bgColor="bg-gradient-to-br from-emerald-500 to-teal-600"
          />
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-md flex items-center justify-between">
            <div>
              <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider block mb-1">Clinic Access</span>
              <span className="text-lg font-bold text-gray-800">Nurse Station Locked</span>
              <p className="text-xs text-gray-500 mt-1">Income reports are restricted to Doctors and Admins.</p>
            </div>
            <div className="bg-amber-50 text-amber-500 p-3 rounded-full">
              <Settings size={24} />
            </div>
          </div>
        )}
      </div>

      {/* Main Double Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Recent Appointments & Quick Actions (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Quick Actions Panel */}
          <div className="bg-white border border-gray-100/80 rounded-3xl p-6 shadow-md shadow-slate-100/50">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Launcher</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={handleAddPatient}
                className="flex items-center space-x-3 p-4 bg-blue-50/50 hover:bg-blue-50 border border-blue-100/50 hover:border-blue-200 rounded-2xl transition text-left group"
              >
                <div className="bg-blue-600 text-white p-2.5 rounded-xl group-hover:scale-110 transition-transform">
                  <UserPlus size={18} />
                </div>
                <div>
                  <span className="text-sm font-bold text-blue-950 block">New Patient</span>
                  <span className="text-xs text-blue-700/80 block mt-0.5">Register file</span>
                </div>
              </button>

              <button
                onClick={handleAddAppointment}
                className="flex items-center space-x-3 p-4 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100/50 hover:border-indigo-200 rounded-2xl transition text-left group"
              >
                <div className="bg-indigo-600 text-white p-2.5 rounded-xl group-hover:scale-110 transition-transform">
                  <CalendarCheck size={18} />
                </div>
                <div>
                  <span className="text-sm font-bold text-indigo-950 block">Book Visit</span>
                  <span className="text-xs text-indigo-700/80 block mt-0.5">Find & schedule</span>
                </div>
              </button>

              <Link
                href="/settings"
                className="flex items-center space-x-3 p-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/50 rounded-2xl transition text-left group"
              >
                <div className="bg-slate-600 text-white p-2.5 rounded-xl group-hover:scale-110 transition-transform">
                  <Settings size={18} />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-950 block">Preferences</span>
                  <span className="text-xs text-slate-600 block mt-0.5">System settings</span>
                </div>
              </Link>
            </div>
          </div>

          {/* Recent Appointments List */}
          <div className="bg-white border border-gray-100/80 rounded-3xl p-6 shadow-md shadow-slate-100/50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-800">Recent Appointments</h3>
                <p className="text-xs text-gray-400 mt-0.5">Track patient progress through workflow stages</p>
              </div>
              <button 
                onClick={() => router.push('/appointments')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
              >
                <span>View All</span>
                <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse h-16 bg-gray-50 border border-gray-100 rounded-2xl" />
                ))}
              </div>
            ) : recentAppointments.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-400 text-sm">No recent appointments found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentAppointments.map((appt) => (
                  <div
                    key={appt.id}
                    onClick={() => router.push(`/appointments/${appt.id}`)}
                    className="flex items-center justify-between p-4 border border-gray-100 hover:border-blue-100 hover:bg-blue-50/20 rounded-2xl transition cursor-pointer group"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                        {appt.patient && typeof appt.patient === 'object' 
                          ? appt.patient.name.charAt(0).toUpperCase()
                          : (appt.patientName ? appt.patientName.charAt(0).toUpperCase() : 'P')
                        }
                      </div>
                      <div>
                        <span className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors block">
                          {appt.patient && typeof appt.patient === 'object' ? appt.patient.name : (appt.patientName || 'Patient')}
                        </span>
                        <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                          <Clock size={12} />
                          <span>{appt.date} • {appt.time || 'Scheduled'}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${
                        stageColorClasses[appt.currentStage || 'vital'] || 'bg-slate-100 text-slate-700'
                      }`}>
                        {stageLabels[appt.currentStage || 'vital'] || 'Vitals'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Analytics & Recently Registered Patients (5 Cols) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Custom SVG Charts Analytics Card */}
          <div className="bg-white border border-gray-100/80 rounded-3xl p-6 shadow-md shadow-slate-100/50">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Stage Analytics</h3>
            <p className="text-xs text-gray-400 mb-6">Patient distribution of recent visits</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
              {/* Donut Chart SVG */}
              <div className="relative w-36 h-36">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  {/* Background Circle */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                  
                  {/* Vitals Circle segment */}
                  <circle 
                    cx="18" cy="18" r="15.915" fill="none" stroke="#ec4899" strokeWidth="3.2" 
                    strokeDasharray={`${stagePercentages.vital} ${100 - stagePercentages.vital}`}
                    strokeDashoffset="0"
                  />
                  {/* History Circle segment */}
                  <circle 
                    cx="18" cy="18" r="15.915" fill="none" stroke="#f97316" strokeWidth="3.2" 
                    strokeDasharray={`${stagePercentages.medicalHistory} ${100 - stagePercentages.medicalHistory}`}
                    strokeDashoffset={-stagePercentages.vital}
                  />
                  {/* Investigation segment */}
                  <circle 
                    cx="18" cy="18" r="15.915" fill="none" stroke="#3b82f6" strokeWidth="3.2" 
                    strokeDasharray={`${stagePercentages.investigation} ${100 - stagePercentages.investigation}`}
                    strokeDashoffset={-(stagePercentages.vital + stagePercentages.medicalHistory)}
                  />
                  {/* Diagnosis/Complete segment */}
                  <circle 
                    cx="18" cy="18" r="15.915" fill="none" stroke="#22c55e" strokeWidth="3.2" 
                    strokeDasharray={`${stagePercentages.diagnosisTreatment} ${100 - stagePercentages.diagnosisTreatment}`}
                    strokeDashoffset={-(stagePercentages.vital + stagePercentages.medicalHistory + stagePercentages.investigation)}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-extrabold text-slate-800">{recentAppointments.length}</span>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Visits</span>
                </div>
              </div>

              {/* Legend */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-xs font-semibold text-slate-600">
                  <div className="w-3 h-3 bg-pink-500 rounded-full" />
                  <span>Vitals ({stagePercentages.vital}%)</span>
                </div>
                <div className="flex items-center space-x-2 text-xs font-semibold text-slate-600">
                  <div className="w-3 h-3 bg-orange-500 rounded-full" />
                  <span>History ({stagePercentages.medicalHistory}%)</span>
                </div>
                <div className="flex items-center space-x-2 text-xs font-semibold text-slate-600">
                  <div className="w-3 h-3 bg-blue-500 rounded-full" />
                  <span>Lab ({stagePercentages.investigation}%)</span>
                </div>
                <div className="flex items-center space-x-2 text-xs font-semibold text-slate-600">
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                  <span>Done ({stagePercentages.diagnosisTreatment}%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recently Registered Patients */}
          <div className="bg-white border border-gray-100/80 rounded-3xl p-6 shadow-md shadow-slate-100/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">New Patients</h3>
              <button 
                onClick={() => router.push('/patients')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
              >
                <span>View All</span>
                <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse h-12 bg-gray-50 border border-gray-100 rounded-xl" />
                ))}
              </div>
            ) : recentPatients.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-gray-400 text-sm">No recently added patients</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentPatients.map((pat) => (
                  <div
                    key={pat.id}
                    onClick={() => router.push(`/patients/${pat.id}`)}
                    className="flex items-center justify-between p-3 border border-gray-100 hover:border-blue-100 hover:bg-blue-50/20 rounded-xl transition cursor-pointer group"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 font-bold text-xs flex items-center justify-center">
                        {pat.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors block">
                          {pat.name}
                        </span>
                        <span className="text-xs text-gray-400 block">{pat.gender} • {getAge(pat.birthDate)} yrs</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        {pat.bloodType || 'N/A'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <DashboardContent />
      </Layout>
    </ProtectedRoute>
  );
}
