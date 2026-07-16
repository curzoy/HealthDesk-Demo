// File: src/components/AppointmentTable.jsx
import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  IdentificationIcon,
  ClipboardDocumentCheckIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import {
  User2,
  Stethoscope,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  ShieldPlus,
  Trash2,
  X,
} from "lucide-react";
import clsx from "clsx";
import api from "../axios";
import ConfirmModal from "./ConfirmModal";

const stepIcons = {
  0: IdentificationIcon,
  1: ClipboardDocumentCheckIcon,
  2: WrenchScrewdriverIcon,
  3: ShieldPlus,
};

const stepColors = {
  0: "bg-pink-500",
  1: "bg-orange-500",
  2: "bg-blue-500",
  3: "bg-green-500",
};

const stepLabels = {
  0: "Vitals",
  1: "Medical History",
  2: "Investigation",
  3: "Diagnosis",
};

const stageToStep = {
  vital: 0,
  medicalHistory: 1,
  investigation: 2,
  diagnosisTreatment: 3,
};

const AppointmentRow = ({ appointment, onDelete }) => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const { patient, doctor, date, time, currentStage, step } = appointment;
  let currentStep = currentStage ? stageToStep[currentStage] ?? 0 : step;

  const StepIcon = stepIcons[currentStep] || IdentificationIcon;
  const colorClass = stepColors[currentStep] || "bg-gray-400";

  const handleRowClick = () => navigate(`/appointments/${appointment.id}`);

  return (
    <div
      onClick={handleRowClick}
      className="relative flex flex-row justify-between items-center p-4 border border-gray-200 hover:border-gray-100 hover:bg-gray-100 rounded-xl transition cursor-pointer"
    >
      {user.role === "doctor" && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(appointment);
          }}
          className="absolute right-2 p-2 bg-red-600 rounded-full text-white hover:text-red-600 hover:bg-red-100 transition"
          title="Delete appointment"
        >
          <Trash2 size={24} />
        </button>
      )}

      <div className="space-y-1">
        <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
          <User2 size={18} className="text-green-600" />
          <span>{patient}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Stethoscope size={16} />
          <span>{doctor}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock size={16} />
          <span>
            {date} — {time}
          </span>
        </div>
      </div>

      <div
        className={clsx(
          "w-10 h-10 flex items-center justify-center rounded-full text-white",
          colorClass,
          user.role === "doctor" ? "mr-10" : ""
        )}
        title={stepLabels[currentStep] || "Unknown Step"}
      >
        <StepIcon className="w-6 h-6" />
      </div>
    </div>
  );
};

const AppointmentTable = ( patientId ) => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(""); // ✅ debounce state
  const [page, setPage] = useState(1);
  const [appointmentToDelete, setAppointmentToDelete] = useState(null);
  const [deletingAppointment, setDeletingAppointment] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allAppointments, setAllAppointments] = useState({
    data: [],
    pagination: { total: 0, page: 1, pages: 1, limit: 10 },
  });

  const perPage = 10;


  // ✅ debounce effect
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // reset page when starting a new search
    }, 1000);

    return () => clearTimeout(handler);
  }, [search]);

  // ✅ fetch from backend whenever `page` or `debouncedSearch` changes
  useEffect(() => {
    setLoading(true);
    const fetchAppointments = async () => {
      try {
        if(!patientId.patientId){
        const res = await api.get("/appointments", {
          params: { page, limit: perPage, search: debouncedSearch },
        });
        setAllAppointments(res.data);
        setLoading(false);
      }
      else
      {
        const res = await api.get("/appointments", {
          params: { page, limit: perPage, search: debouncedSearch, patientId: patientId.patientId},
        });
        setAllAppointments(res.data);
        setLoading(false);
      }
      } catch (err) {
        console.error("Failed to fetch appointments:", err);
      }
    };
    fetchAppointments();
  }, [page, debouncedSearch]);

  const deleteAppointment = async () => {
    setDeletingAppointment(true);
    try {
      await api.delete(`/appointments/${appointmentToDelete.id}`);
      // refetch after delete
      const res = await api.get("/appointments", {
        params: { page, limit: perPage, search: debouncedSearch },
      });
      setAllAppointments(res.data);
    } catch (err) {
      console.error("Failed to delete appointment:", err);
    } finally {
      setDeletingAppointment(false);
      setAppointmentToDelete(null);
    }
  };

  const { data: appointments, pagination } = allAppointments;

  const getPageNumbers = () => {
    const totalPages = pagination.pages;
    if (totalPages <= 5) return [...Array(totalPages).keys()].map((n) => n + 1);
    if (page <= 3) return [1, 2, 3, "...", totalPages];
    if (page >= totalPages - 2)
      return [1, "...", totalPages - 2, totalPages - 1, totalPages];
    return [1, "...", page, "...", totalPages];
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <span className="ml-4 text-gray-600">Loading appointments...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 🔍 Search with clear button */}
      <div className="relative w-full">
        <Search
          size={20}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          type="text"
          placeholder="Search appointments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-10 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Appointment List */}
      <div className="rounded-2xl space-y-4">
        {appointments.length === 0 ? (
          <div className="text-center text-gray-500 py-6">
            No appointments found.
          </div>
        ) : (
          appointments.map((appointment) => (
            <AppointmentRow
              key={appointment.id}
              appointment={appointment}
              onDelete={setAppointmentToDelete}
            />
          ))
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <nav className="flex justify-center items-center gap-2 mt-4 select-none">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="p-2 rounded hover:bg-blue-100 disabled:opacity-40 transition"
            aria-label="Previous Page"
          >
            <ChevronLeft size={20} />
          </button>

          {getPageNumbers().map((num, idx) =>
            num === "..." ? (
              <span key={`dots-${idx}`} className="px-3 py-1 text-gray-500">
                ...
              </span>
            ) : (
              <button
                key={num}
                onClick={() => setPage(num)}
                className={`px-4 py-1 rounded-full font-semibold transition ${
                  num === page
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-blue-100"
                }`}
              >
                {num}
              </button>
            )
          )}

          <button
            onClick={() => setPage((p) => Math.min(p + 1, pagination.pages))}
            disabled={page === pagination.pages}
            className="p-2 rounded hover:bg-blue-100 disabled:opacity-40 transition"
            aria-label="Next Page"
          >
            <ChevronRight size={20} />
          </button>
        </nav>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        open={!!appointmentToDelete}
        title="Delete Appointment"
        message={
          deletingAppointment
            ? "Deleting appointment, please wait..."
            : "Are you sure you want to delete this appointment?"
        }
        onCancel={() => !deletingAppointment && setAppointmentToDelete(null)}
        onConfirm={deleteAppointment}
        confirmButtonDisabled={deletingAppointment}
      />
    </div>
  );
};

export default AppointmentTable;
