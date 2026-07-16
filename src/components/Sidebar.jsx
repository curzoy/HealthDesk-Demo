"use client";

import { useEffect, useState, useContext } from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Settings,
  LogOut,
  X,
  Activity,
  HeartPulse,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AuthContext } from '../context/AuthContext';
import api from '../axios';

const Sidebar = ({ isOpen, onClose }) => {
  const [me, setMe] = useState(null);
  const { user: authUser } = useContext(AuthContext);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    api.post('/auth/logout').then(() => {
      router.push('/login');
    }).catch((err) => {
      console.error('Logout failed:', err);
    });
  };

  useEffect(() => {
    if (authUser) {
      setMe(authUser);
    }
  }, [authUser]);

  function capitalizeFirstLetter(string) {
    if (!string) return '';
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  const isActive = (path) => pathname === path;

  const userProfile = {
    name: me ? me.username : 'Loading...',
    role: me ? capitalizeFirstLetter(me.role) : 'Loading...',
    avatar: me?.profilePhoto
      ? me.profilePhoto
      : `https://ui-avatars.com/api/?name=${me ? me.username : "ud"}&background=3b82f6&color=fff`,
  };

  return (
    <>
      {/* Overlay (mobile only) */}
      <div
        className={`fixed inset-0 bg-slate-950/60 z-30 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      ></div>

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 w-64 h-screen bg-white text-slate-700 z-40 flex flex-col justify-between border-r border-slate-200 transform transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 shadow-sm ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Top Header with logo + close */}
          <div className="p-6 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-500/30">
                <HeartPulse size={22} className="animate-pulse" />
              </div>
              <span className="text-slate-800 text-xl font-bold tracking-tight">
                HealthDesk
              </span>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X size={24} />
            </button>
          </div>



          {/* Navigation Links */}
          <nav className="space-y-6 px-4">
            <div>
              <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                Core
              </span>
              <Link
                href="/dashboard"
                onClick={onClose}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive('/dashboard')
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/10'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-1'
                }`}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </Link>
            </div>

            <div>
              <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                Patient Records
              </span>
              <div className="space-y-1">
                <Link
                  href="/patients"
                  onClick={onClose}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive('/patients')
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/10'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-1'
                  }`}
                >
                  <Users size={18} />
                  <span>Patients</span>
                </Link>

                <Link
                  href="/appointments"
                  onClick={onClose}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive('/appointments')
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/10'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-1'
                  }`}
                >
                  <CalendarDays size={18} />
                  <span>Appointments</span>
                </Link>
              </div>
            </div>

            <div>
              <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                Preferences
              </span>
              <Link
                href="/settings"
                onClick={onClose}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive('/settings')
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/10'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-1'
                }`}
              >
                <Settings size={18} />
                <span>Settings</span>
              </Link>
            </div>
          </nav>
        </div>

        {/* Bottom Section: Profile & Logout */}
        <div className="p-4 border-t border-slate-200 flex flex-col space-y-3 bg-slate-50/50">
          {/* User Profile info card */}
          <div className="flex items-center space-x-3 p-2 rounded-2xl">
            <img
              src={userProfile.avatar}
              alt="Avatar"
              className="w-10 h-10 rounded-full ring-2 ring-slate-200 object-cover"
            />
            <div className="overflow-hidden flex-1">
              <h2 className="text-sm font-semibold text-slate-800 truncate">
                {userProfile.name}
              </h2>
              <span className={`inline-flex items-center px-2 py-0.5 mt-0.5 text-[10px] font-bold rounded-full border ${
                me?.role === 'doctor'
                  ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                  : 'bg-amber-50 text-amber-600 border-amber-200'
              }`}>
                {userProfile.role}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 text-slate-600 hover:text-red-600 hover:bg-red-50 px-3 py-2.5 rounded-xl w-full transition-all duration-200"
          >
            <LogOut size={18} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
