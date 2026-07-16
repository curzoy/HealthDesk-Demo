import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, UserCircle, Venus, Mars, Phone, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../axios';

const PatientTable = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  const ITEMS_PER_PAGE = 10;

  // debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPatients();
    }, 500); // 500ms debounce
    return () => clearTimeout(timer);
  }, [search, page]);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/patients', {
        params: { page, limit: ITEMS_PER_PAGE, search },
      });
      setPatients(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Failed to fetch patients:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (birthDate) => {
    if (!birthDate) return '';
    const today = new Date();
    const birth = new Date(birthDate);
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();
    if (days < 0) {
      months--;
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }
    return `${years} year${years !== 1 ? 's' : ''}, ${months} month${months !== 1 ? 's' : ''}, ${days} day${days !== 1 ? 's' : ''}`;
  };

  const getGenderIcon = (gender) =>
    gender?.toLowerCase() === 'male' ? <Mars className="text-blue-600" size={16} /> : <Venus className="text-pink-500" size={16} />;

  const clearSearch = () => setSearch('');

  const goToPage = (num) => {
    if (num >= 1 && num <= pagination.pages) setPage(num);
  };

  // Generate smart page numbers with ellipsis
  const getPageNumbers = () => {
    const totalPages = pagination.pages;
    if (totalPages <= 5) return [...Array(totalPages).keys()].map((n) => n + 1);
    if (page <= 3) return [1, 2, 3, '...', totalPages];
    if (page >= totalPages - 2) return [1, '...', totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', page, '...', totalPages];
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <span className="ml-4 text-gray-600">Loading patients...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search input */}
      <div className="relative w-full max-w-full mx-auto mb-4">
        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
          <Search size={18} />
        </span>
        <input
          type="search"
          placeholder="Search by name, date, or phone..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full pl-10 pr-10 py-2 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
        />
        {search && (
          <button
            onClick={clearSearch}
            className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
            type="button"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Patient Cards */}
      <div className="rounded-2xl p-2 space-y-4 min-h-[180px]">
        {patients.length === 0 ? (
          <div className="text-center text-gray-500 py-6">No patients found.</div>
        ) : (
          patients.map((p) => (
            <div
              key={p._id}
              onClick={() => navigate(`/patients/${p._id}`)}
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-gray-50 border-1 border-gray-200 hover:border-gray-100 hover:bg-gray-100 rounded-xl transition cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-700 font-bold rounded-full flex items-center justify-center uppercase shadow-inner text-lg">
                  {p.name.charAt(0)}
                </div>
                <div>
                  <p className="text-gray-900 font-semibold">{p.name}</p>
                  <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                    <Phone size={14} />
                    <span>{p.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <Calendar size={14} />
                    <span>
                      Last Visit:{' '}
                      {p?.appointments?.length
                        ? new Date(p.appointments[p.appointments.length - 1]?.createdAt).toLocaleDateString()
                        : 'No visits yet'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mt-4 sm:mt-0 text-sm text-gray-700 items-center">
                <div className="flex items-center gap-1 bg-gray-200 px-3 py-1 rounded-full">
                  <UserCircle size={16} />
                  <span>{calculateAge(p.birthDate)}</span>
                </div>
                <div className="flex items-center gap-1 bg-gray-200 px-3 py-1 rounded-full">
                  {getGenderIcon(p.gender || 'Male')}
                  <span>{p.gender}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <nav className="flex justify-center items-center space-x-3 mt-6" aria-label="Pagination">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page === 1}
            className={`p-2 rounded-md border border-gray-300 hover:bg-gray-100 ${page === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <ChevronLeft size={20} />
          </button>

          {getPageNumbers().map((num, idx) =>
            num === '...' ? (
              <span key={`dots-${idx}`} className="px-3 py-1 text-gray-500">
                ...
              </span>
            ) : (
              <button
                key={num}
                onClick={() => goToPage(num)}
                className={`px-3 py-1 rounded-md border ${page === num ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 hover:bg-gray-100'}`}
              >
                {num}
              </button>
            )
          )}

          <button
            onClick={() => goToPage(page + 1)}
            disabled={page === pagination.pages}
            className={`p-2 rounded-md border border-gray-300 hover:bg-gray-100 ${page === pagination.pages ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <ChevronRight size={20} />
          </button>
        </nav>
      )}
    </div>
  );
};

export default PatientTable;
