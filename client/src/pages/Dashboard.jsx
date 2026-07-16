import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext'; // adjust path if needed
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import AddPatientCard from '../components/AddPatientCard';
import RecentActivity from '../components/RecentActivity';
import { User, CalendarDays, DollarSign } from 'lucide-react';
import api from '../axios'; // Make sure this is your Axios instance with baseURL & auth config

const Dashboard = () => {
  const { user } = useContext(AuthContext);  // get user info including role
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState('today'); // 'today' or 'all'
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalAppointments: 0,
    totalIncome: 0,
    todaysPatients: 0,
    todaysAppointments: 0,
    todaysIncome: 0
  });
  const [loading, setLoading] = useState(true); // <-- Add loading state

  const handleAddPatient = () => {
    navigate('/patients/new');
  };

  const toggleTimeRange = () => {
    setTimeRange(prev => (prev === 'today' ? 'all' : 'today'));
  };

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get('/info/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Loading spinner component (can be reused)
  const LoadingSpinner = () => (
    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white mx-auto" />
  );

  // Function to render card values or loading spinner
  const renderValue = (value) => {
    if (loading) return <LoadingSpinner />;
    if (typeof value === 'number') return value.toLocaleString();
    return value; // for strings like "15000 IQD"
  };

  return (
    <div className="flex flex-col lg:flex-row bg-gray-50 min-h-screen font-sans relative">
      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-8 bg-gray-50 mt-2 lg:mt-0">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
            Dashboard
          </h1>
          {/* Toggle Switch */}
          <div className="flex items-center space-x-2">
            <span className={`text-sm font-medium ${timeRange === 'today' ? 'text-blue-600' : 'text-gray-500'}`}>
              Today
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={timeRange === 'all'}
                onChange={toggleTimeRange}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer dark:bg-gray-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
            </label>
            <span className={`text-sm font-medium ${timeRange === 'all' ? 'text-blue-600' : 'text-gray-500'}`}>
              All Time
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card
            title="Patients"
            value={renderValue(timeRange === 'today' ? stats.todaysPatients : stats.totalPatients)}
            icon={<User size={24} />}
            bgColor="bg-blue-600"
          />
          <Card
            title="Appointments"
            value={renderValue(timeRange === 'today' ? stats.todaysAppointments : stats.totalAppointments)}
            icon={<CalendarDays size={24} />}
            bgColor="bg-purple-600"
          />
{user?.role !== 'nurse' && (
            <Card
              title="Total Income"
              value={
                loading
                  ? <LoadingSpinner />
                  : (timeRange === 'today'
                    ? `${stats.todaysIncome.toLocaleString()} IQD`
                    : `${stats.totalIncome.toLocaleString()} IQD`)
              }
              icon={<DollarSign size={24} />}
              bgColor="bg-green-600"
            />
          )}
          <AddPatientCard onClick={handleAddPatient} className={user?.role !== 'nurse' ? '' : 'col-span-2'} />
        </div>
        <img src='/assets/logo.png' alt='logo' className='w-80 h-auto mx-auto mb-4' />
      </main>
    </div>
  );
};

export default Dashboard;
