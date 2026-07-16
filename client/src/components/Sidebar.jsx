import { useEffect, useState,useContext } from 'react';
import {
  LayoutDashboard,
  User,
  CalendarDays,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../axios'; // Import your API client
import {BASE_URL} from '../config'; // Import your base URL if needed


const Sidebar = ({ isOpen, onClose }) => {
  const [me, setMe] = useState(null);
  const { user: authUser } = useContext(AuthContext);
  

  const handleLogout = () => {
    api.post('/auth/logout').then(() => {
      window.location.href = '/login'; // Redirect to login after logout
    }).catch((err) => {
      console.error('Logout failed:', err);
    }
  );
  }

  useEffect(() => {
    if (authUser) {
      setMe(authUser); // ✅ use user data from AuthContext
    }
  }, [authUser]);

  const location = useLocation();

  function capitalizeFirstLetter(string) {
    if (!string) return '';
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  const isActive = (path) => location.pathname === path;
  const userProfile = {
    name: me ? me.username : 'Loading...',
    email: me ? capitalizeFirstLetter(me.role) : 'Loading...',
    avatar: me?.profilePhoto
      ? BASE_URL + me.profilePhoto   // prepend backend URL to relative path
      : `https://ui-avatars.com/api/?name=${me ? me.username : "ud"}&background=3b82f6&color=fff`,
  };
  

  return (
    <>
      {/* Overlay (mobile only) */}
      <div
        className={`fixed inset-0 bg-black/40 z-30 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      ></div>

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 w-64 h-full bg-white z-40 flex flex-col justify-between transform transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Top Header with logo + close */}
          <div className="p-6 flex justify-between items-center lg:block">
            <div className="text-blue-600 text-2xl font-bold tracking-tight">
              HealthDesk
            </div>
            <button
              onClick={onClose}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>

          {/* User Profile */}
          <div className="px-6 pb-6">
            <div className="flex items-center space-x-4">
              <img
                src={userProfile.avatar}
                alt="Avatar"
                className="w-12 h-12 rounded-full shadow-sm object-cover"
              />
              <div>
                <h2 className="text-md font-semibold text-gray-800">
                  {userProfile.name}
                </h2>
                <p className="text-sm text-gray-500">{userProfile.email}</p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-6 px-6">
            <Link
              to="/dashboard"
              onClick={onClose}
              className={`flex items-center space-x-3 font-semibold cursor-pointer ${
                isActive('/dashboard')
                  ? 'text-blue-600'
                  : 'text-gray-700 hover:text-blue-600'
              }`}
            >
              <LayoutDashboard size={22} />
              <span>Dashboard</span>
            </Link>

            <Link
              to="/patients"
              onClick={onClose}
              className={`flex items-center space-x-3 font-semibold cursor-pointer ${
                isActive('/patients')
                  ? 'text-blue-600'
                  : 'text-gray-700 hover:text-blue-600'
              }`}
            >
              <User size={22} />
              <span>Patients</span>
            </Link>

            <Link
              to="/appointments"
              onClick={onClose}
              className={`flex items-center space-x-3 font-semibold cursor-pointer ${
                isActive('/appointments')
                  ? 'text-blue-600'
                  : 'text-gray-700 hover:text-blue-600'
              }`}
            >
              <CalendarDays size={22} />
              <span>Appointments</span>
            </Link>

            <Link
              to="/settings"
              onClick={onClose}
              className={`flex items-center space-x-3 font-semibold cursor-pointer ${
                isActive('/settings')
                  ? 'text-blue-600'
                  : 'text-gray-700 hover:text-blue-600'
              }`}
            >
              <Settings size={22} />
              <span>Settings</span>
            </Link>
          </nav>
        </div>

        {/* Logout Button */}
        <div className="py-4">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 text-red-600 hover:bg-red-50 px-3 py-2 rounded w-full"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
