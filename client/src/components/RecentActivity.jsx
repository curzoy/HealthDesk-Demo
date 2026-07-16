import React, { useState, useEffect } from 'react';
import api from '../axios';
import {
  UserPlus,
  CalendarCheck2,
  Settings,
  ShieldPlus,
  MoreHorizontal
} from 'lucide-react';

import {
  IdentificationIcon,
  ClipboardDocumentCheckIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';

const stepColors = {
  0: 'bg-pink-500',
  1: 'bg-orange-500',
  2: 'bg-blue-500',
  3: 'bg-green-500',
};

const stepIcons = {
  0: IdentificationIcon,
  1: ClipboardDocumentCheckIcon,
  2: WrenchScrewdriverIcon,
  3: ShieldPlus,
};

const RecentActivity = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        setLoading(true);
        const response = await api.get('/info/recent-activity');
        setData(response.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.error || err.message || 'Failed to fetch recent activity');
        setData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
  }, []);

  const renderIcon = (type) => {
    switch (type) {
      case 'patient':
        return <UserPlus className="text-blue-600" size={20} />;
      case 'appointment':
        return <CalendarCheck2 className="text-purple-600" size={20} />;
      case 'settings':
        return <Settings className="text-gray-600" size={20} />;
      default:
        return null;
    }
  };

  const renderStepIcon = (step) => {
    if (step === undefined) return null;
    const Icon = stepIcons[step];
    const color = stepColors[step];
    return (
      <div className={`w-8 h-8 flex items-center justify-center rounded-full ${color}`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
    );
  };

  if (loading) return <div className="p-4">Loading recent activity...</div>;
  if (error) return <div className="p-4 text-red-600">Error: {error}</div>;

  return (
    <div className="bg-white shadow-lg rounded-2xl p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">Recent Activity</h3>
        <button className="text-sm text-blue-600 hover:underline">View all</button>
      </div>
      <div className="divide-y divide-gray-100 max-h-[400px] overflow-auto">
        {data.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No recent activity found.</p>
        ) : (
          data.map((entry, i) => (
            <div key={i} className="flex items-center justify-between py-4">
              <div className="flex items-start gap-3">
                <div className="mt-1">{renderIcon(entry.type)}</div>
                <div>
                  <p className="text-gray-900 font-medium text-sm">{entry.name}</p>
                  <p className="text-gray-500 text-xs">{entry.description}</p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    {new Date(entry.date).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {renderStepIcon(entry.step)}
                <button className="text-gray-400 hover:text-gray-600">
                  <MoreHorizontal size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentActivity;
