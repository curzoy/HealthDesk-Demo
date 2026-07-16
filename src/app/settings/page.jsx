"use client";

import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '@/context/AuthContext';
import {
  Lock,
  ShieldCheck,
  Image as ImageIcon,
  UserCog,
  UserPlus,
  Receipt,
  CalendarCheck,
  Settings as SettingsIcon,
  CheckCircle,
  XCircle,
} from 'lucide-react';

import PopupModal from '@/components/PopUpModal';
import NurseAccountModal from '@/components/NurseAccountModal';
import Setup2FAModal from '@/components/Setup2FAModal';
import AdminAccountModal from '@/components/AdminAccountModal';
import NurseCreateAccountModal from '@/components/NurseCreateAccountModal';
import toast from 'react-hot-toast';
import api from '@/axios';
import ProtectedRoute from '@/components/ProtectedRoutes';
import Layout from '@/components/Layout';

const ActionCard = ({ title, description, icon, onClick, disabled }) => (
  <div
    onClick={!disabled ? onClick : undefined}
    className={`border-2 rounded-2xl p-5 flex flex-col justify-between transition-transform transition-colors duration-300 ${
      disabled
        ? 'cursor-not-allowed bg-gray-100 text-gray-400 border-gray-300'
        : 'cursor-pointer border-gray-200 text-black hover:bg-black hover:text-white hover:scale-[1.03]'
    }`}
  >
    <div className="flex items-center gap-3 mb-3">
      <div className="bg-white/20 p-2 rounded-xl flex items-center gap-1">{icon}</div>
      <h2 className="text-lg font-semibold">{title}</h2>
    </div>
    <p className="text-sm">{description}</p>
  </div>
);

function SettingsContent() {
  const { user, refreshUser } = useContext(AuthContext);
  const userRole = user?.role || '';

  const [isLicenseActive, setIsLicenseActive] = useState(false);
  const [isTaxModalOpen, setTaxModalOpen] = useState(false);
  const [isNurseModalOpen, setNurseModalOpen] = useState(false);
  const [nurseUsername, setNurseUsername] = useState('');
  const [nursePassword, setNursePassword] = useState('');
  const [isModalOpen, setModalOpen] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [is2FAModalOpen, set2FAModalOpen] = useState(false);
  const [nurseExists, setNurseExists] = useState(false);
  const [isCreateNurseModalOpen, setCreateNurseModalOpen] = useState(false);

  const fileInputRef = useRef(null);

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);
  const open2FAModal = () => set2FAModalOpen(true);
  const close2FAModal = () => set2FAModalOpen(false);
  const openNurseModal = () => setNurseModalOpen(true);
  const closeNurseModal = () => setNurseModalOpen(false);
  const openTaxModal = () => setTaxModalOpen(true);
  const closeTaxModal = () => setTaxModalOpen(false);
  const openCreateNurseModal = () => setCreateNurseModalOpen(true);
  const closeCreateNurseModal = () => setCreateNurseModalOpen(false);

  const onNurseCreated = () => {
    setNurseExists(true);
    closeCreateNurseModal();
  };

  const handleSaveNurse = () => {
    closeNurseModal();
  };

  const handleProfileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append('profilePhoto', file);

      await api.post('/settings/profile-photo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      });

      refreshUser();
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Failed to upload photo.');
    }
  };

  const checkNurseExistence = async () => {
    try {
      const res = await api.get('/nurse/check', { withCredentials: true });
      setNurseExists(res.data.exists);
    } catch (err) {
      console.error('Failed to check nurse existence:', err);
    }
  };

  const checkLicenseStatus = async () => {
    try {
      const res = await api.get('/license/status', { withCredentials: true });
      setIsLicenseActive(res.data.active);
    } catch (err) {
      console.error('Failed to check license status:', err);
    }
  };

  useEffect(() => {
    if (user) {
      setIs2FAEnabled(!!user.twoFactorEnabled);
    }
  }, [user]);

  useEffect(() => {
    checkNurseExistence();
    checkLicenseStatus();
  }, []);

  const settingsSections = [
    {
      title: 'Account Settings',
      items: [
        {
          title: 'Change Password',
          icon: <Lock size={20} />,
          description: 'Update your current password securely.',
          onClick: openModal,
        },
        {
          title: 'Two-Factor Authentication',
          icon: <ShieldCheck size={20} />,
          description: is2FAEnabled
            ? '2FA is enabled. Click to disable.'
            : 'Enable Two-Factor Authentication for your account.',
          onClick: () => {
            if (is2FAEnabled) {
              setIs2FAEnabled(false);
              console.log('2FA disabled');
            } else {
              open2FAModal();
            }
          },
        },
        {
          title: 'Profile Picture',
          icon: <ImageIcon size={20} />,
          description: 'Upload or change your profile image.',
          onClick: handleProfileClick,
        },
      ],
    },
    ...(userRole !== 'nurse'
      ? [
          {
            title: 'Clinic Settings',
            items: [
              {
                title: 'Consultation Fee',
                icon: <Receipt size={20} />,
                description: 'Set consultation fee for your appointments.',
                onClick: openTaxModal,
              },
              {
                title: 'Edit Nurse Account',
                icon: <UserCog size={20} />,
                description: 'Change nurse account name and password.',
                onClick: openNurseModal,
                disabled: !nurseExists,
              },
              {
                title: 'Create Nurse Account',
                icon: <UserPlus size={20} />,
                description: nurseExists
                  ? 'Disabled – Nurse account has already been created.'
                  : 'Create a nurse account for your clinic.',
                onClick: nurseExists ? () => {} : openCreateNurseModal,
                disabled: nurseExists,
              },
              {
                title: isLicenseActive ? 'License Active' : 'Renew License',
                icon: (
                  <div className="relative flex items-center">
                    <CalendarCheck size={20} />
                    {isLicenseActive ? (
                      <CheckCircle
                        size={16}
                        className="ml-2 text-green-500 animate-pulse"
                        title="License Active"
                      />
                    ) : (
                      <XCircle
                        size={16}
                        className="ml-2 text-red-500 animate-pulse"
                        title="License Expired"
                      />
                    )}
                  </div>
                ),
                description: isLicenseActive
                  ? 'Your license is currently active and up to date.'
                  : 'Your license has expired. Click to renew.',
                onClick: isLicenseActive ? null : () => toast('Redirect to renewal page', { icon: '🔄' }),
                disabled: isLicenseActive,
              },
            ],
          },
        ]
      : []),
  ];

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center gap-4">
        <div className="bg-blue-100 p-3 rounded-full">
          <SettingsIcon className="text-blue-600" size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
          <p className="text-sm text-gray-500">Manage your account, clinic, and license preferences.</p>
        </div>
      </div>

      {settingsSections.map((section, idx) => (
        <div key={idx} className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-700">{section.title}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {section.items.map((card, index) => (
              <ActionCard key={index} {...card} />
            ))}
          </div>
        </div>
      ))}

      <AdminAccountModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={({ currentPassword, twoFactorCode, newPassword }) => {
          closeModal();
        }}
        currentPassword="******"
      />

      <Setup2FAModal
        isOpen={is2FAModalOpen}
        onClose={close2FAModal}
        onEnable2FA={(code) => {
          setIs2FAEnabled(true);
          close2FAModal();
        }}
        secret="NB2W45DFOIZA===="
        qrCodeUrl="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=otpauth://totp/YourApp:Nurse123?secret=NB2W45DFOIZA====&issuer=YourApp"
      />

      <NurseAccountModal
        isOpen={isNurseModalOpen}
        onClose={closeNurseModal}
        onSave={handleSaveNurse}
        username={nurseUsername}
        setUsername={setNurseUsername}
        password={nursePassword}
        setPassword={setNursePassword}
        currentUsername="nurse123"
        currentPassword="******"
        onRemove2FA={() => console.log('2FA removed for nurse')}
      />

      <NurseCreateAccountModal
        isOpen={isCreateNurseModalOpen}
        onClose={closeCreateNurseModal}
        onCreateSuccess={onNurseCreated}
      />

      <PopupModal isOpen={isTaxModalOpen} onClose={closeTaxModal} />

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <SettingsContent />
      </Layout>
    </ProtectedRoute>
  );
}
