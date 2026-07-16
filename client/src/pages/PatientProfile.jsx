import React, { useState, useEffect, useContext } from 'react';
import AppointmentTable from '../components/AppointmentTable';
import { useParams, useNavigate } from 'react-router-dom';
import { BASE_URL } from '../config';
import {
    Phone,
    CalendarCheck,
    FileText,
    ImageIcon,
    Home,
    BookOpen,
    Droplet,
    Cigarette,
    Plus,
    Cake,
    CalendarDays,
    FolderDown,
    Trash,
    MoreVertical
} from 'lucide-react';
import api from '../axios';
import { AuthContext } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';


// Skeleton component
const Skeleton = ({ className = '' }) => (
    <div className={`bg-gray-200 animate-pulse rounded ${className}`} />
);

const stageToStep = {
    'Vitals': 0,
    'Medical History': 1,
    'Investigation': 2,
    'Diagnosis': 3,
};

const tabs = [
    { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
    { id: 'photos', label: 'Photos & documents', icon: ImageIcon },
];

const infoItems = [
    { label: 'Address', valueKey: 'address', Icon: Home },
    { label: 'Field of Study', valueKey: 'field', Icon: BookOpen },
    { label: 'Blood Type', valueKey: 'bloodType', Icon: Droplet },
    { label: 'Smoking', valueKey: 'smoking', Icon: Cigarette },
];

const PatientProfile = () => {
    const { id } = useParams(); // Get patient ID from URL
    const [activeTab, setActiveTab] = useState('appointments');
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);
    const [images, setImages] = useState([]); // State to hold patient images
    const [modalImage, setModalImage] = useState(null);
    const navigate = useNavigate();
    const [uploading, setUploading] = useState(false);
    const fileInputRef = React.useRef();
    const [showConfirm, setShowConfirm] = useState(false);
    const [imageToDelete, setImageToDelete] = useState(null);
    const [deletingImage, setDeletingImage] = useState(false);
    const [loadingAppointments, setLoadingAppointments] = useState(true);





    const confirmDelete = async () => {
        try {
            await api.delete(`/patients/${id}`);
            navigate('/patients');
        } catch (err) {
            console.error('Failed to delete patient:', err);
            alert('Failed to delete patient.');
        }
    };



    const handlePhotoUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('photo', file);

        try {
            setUploading(true);
            const res = await api.post(`/patients/${id}/upload-photos`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (res.data?.photoPath) {
                setImages(prev => [
                    ...prev,
                    {
                        url: res.data.photoPath,
                        source: 'manual',
                    },
                ]);
            }
        } catch (err) {
            console.error('Upload failed:', err);
        } finally {
            setUploading(false);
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
          days += prevMonth.getDate(); // number of days in previous month
        }
      
        if (months < 0) {
          years--;
          months += 12;
        }
      
        return `${years} year${years !== 1 ? 's' : ''}, ${months} month${months !== 1 ? 's' : ''}, ${days} day${days !== 1 ? 's' : ''}`;
      };
      
      


    useEffect(() => {

        const fetchPatient = async () => {
            try {
                const res = await api.get(`/patients/${id}`);
                setPatient(res.data);
                setLoadingAppointments(false);

                // Extract photos from appointments
                const appointmentPhotos = res.data.appointments
                    .filter(app => app.investigation && Array.isArray(app.investigation.images))
                    .flatMap(app =>
                        app.investigation.images.map(img => ({
                            url: img,
                            source: 'appointment',
                            appointmentId: app._id,
                            appointmentDate: new Date(app.createdAt).toLocaleDateString(),
                        }))
                    );

                // Extract photos from patient.photos
                const manualPhotos = (res.data.photos || []).map(photo => ({
                    url: photo,
                    source: 'manual',
                }));

                // Combine both arrays
                const allPhotos = [...manualPhotos, ...appointmentPhotos];

                setImages(allPhotos);
            } catch (err) {
                console.error('Error fetching patient:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchPatient();
    }, [id]);




    const animationClasses = 'transition-opacity duration-500 ease-in-out';

    return (
        <div className="bg-white rounded-2xl shadow p-6 space-y-8">
            {/* Profile Info */}
            <div className="flex sm:flex-row sm:items-center space-x-8">
                {user?.role === 'doctor' && (
                    <div className="absolute right-0 top-10">
                        <button
                            onClick={() => setShowConfirm(prev => prev === 'menu' ? false : 'menu')}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-2 rounded-full shadow-sm transition-all absolute right-0"
                        >
                            <MoreVertical size={18} />
                        </button>

                        {showConfirm === 'menu' && (
                            <div className="absolute right-0 mt-10 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                                <button
                                    onClick={() => setShowConfirm('delete')}
                                    className="flex w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 text-sm"
                                >
                                    <Trash size={18} />&nbsp;&nbsp; Delete Patient
                                </button>
                            </div>
                        )}
                    </div>
                )}


                {loading ? (
                    <Skeleton className="w-24 h-24 rounded-full" />
                ) : (
                    <img
                        src={`https://ui-avatars.com/api/?name=${patient?.name}&background=3b82f6&color=fff`}
                        alt={patient?.name}
                        className="w-24 h-24 rounded-full shadow-md mb-4 sm:mb-0"
                    />
                )}

                <div className="flex-1 space-y-2">
                    <h1 className="text-2xl font-semibold text-gray-900">
                        {loading ? <Skeleton className="h-6 w-1/2" /> : patient?.name}
                    </h1>

                    <div className="flex items-center text-gray-600 space-x-2">
                        <Phone size={16} />
                        {loading ? <Skeleton className="h-4 w-1/3" /> : <span>{patient?.phone}</span>}
                    </div>

                    <div className="flex items-center text-gray-600 space-x-2">
                        <Cake size={16} />
                        {loading ? <Skeleton className="h-4 w-1/4" /> : <span>{calculateAge(patient?.birthDate)} old</span>}
                    </div>
                </div>
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-gray-700">
                {infoItems.map(({ label, valueKey, Icon }) => (
                    <div key={label} className="flex items-center space-x-3">
                        <Icon className="text-blue-600" size={20} />
                        <div>
                            <h3 className="font-semibold text-gray-900">{label}</h3>
                            {loading ? <Skeleton className="h-4 w-2/3" /> : <p>
                                {valueKey === 'smoking'
                                    ? patient[valueKey] ? 'Yes' : 'No'
                                    : patient[valueKey]}
                            </p>}
                        </div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <nav className="flex border-b border-gray-200">
                {tabs.map(({ id, label, icon: TabIcon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`flex items-center space-x-1 px-4 py-2 -mb-px text-sm font-semibold border-b-2 transition-colors ${activeTab === id
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-blue-600'
                            }`}
                    >
                        <TabIcon size={18} />
                        <span>{label}</span>
                    </button>
                ))}
            </nav>
            {/* Tab Content */}
            <div key={activeTab} className={`${animationClasses} opacity-100`}>
                <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-semibold capitalize text-gray-900">{activeTab}</span>
                    {(user?.role === 'doctor' || activeTab === 'appointments') && (
                        <button
                            type="button"
                            className="relative w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md hover:bg-blue-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-transform transform hover:scale-110 active:scale-95"
                            onClick={() => {
                                if (activeTab === 'photos') {
                                    fileInputRef.current.click();
                                } else {
                                    navigate(`/patients/${id}/appointments/new`);
                                }
                            }}
                            aria-label="Add New"
                        >
                            <Plus size={20} />
                        </button>
                    )}
                </div>

                {/* Hidden file input for photo upload */}
                <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                />


{activeTab === 'appointments' && (
    <div className="mt-6">
        {loadingAppointments ? (
            <div className="flex items-center justify-center py-10">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        ) : (
            <AppointmentTable
                patientId={id}
            />
        )}
    </div>
)}


                {activeTab === 'photos' && (
                    <div className="p-4">
                        {images && images.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                {images.map((img, idx) => (
                                    <div
                                        key={idx}
                                        className="relative group rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-gradient-to-br from-white via-blue-50 to-white backdrop-blur-sm"
                                    >
                                        {/* Image */}
                                        {img.url.match(/\.(jpeg|jpg|png|gif|bmp|webp)$/i) ? (
                                            <img
                                                src={`${BASE_URL+img.url}`}
                                                alt={`Patient Image ${idx + 1}`}
                                                className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                                                onClick={() => setModalImage(`${BASE_URL+img.url}`)}
                                            />
                                        ) : (
                                            <div
                                                onClick={() => window.open(`${BASE_URL+img.url}`, '_blank')}
                                                className="w-full h-48 flex items-center justify-center bg-gray-100 text-gray-800 text-sm font-medium cursor-pointer hover:bg-gray-200 transition"
                                            >
                                                <FileText className="w-6 h-6 mr-2" />
                                                {img.url.split('/').pop()}
                                            </div>
                                        )}


                                        {/* Download Button */}
                                        <button
                                            className="absolute top-2 right-2 bg-white/80 hover:bg-white text-blue-600 p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                                            onClick={async (e) => {
                                                e.stopPropagation();

                                                try {
                                                    const response = await fetch(`${BASE_URL+img.url}`, {
                                                        method: 'GET',
                                                        headers: {
                                                            // add auth headers if needed
                                                        },
                                                    });
                                                    if (!response.ok) throw new Error('Network response was not ok');

                                                    const blob = await response.blob();
                                                    const url = window.URL.createObjectURL(blob);
                                                    const link = document.createElement('a');
                                                    link.href = url;
                                                    link.download = img.url.split('/').pop() || 'image.jpg';
                                                    document.body.appendChild(link);
                                                    link.click();
                                                    link.remove();
                                                    window.URL.revokeObjectURL(url);
                                                } catch (err) {
                                                    console.error('Download failed:', err);
                                                }
                                            }}
                                            title="Download Image"
                                        >
                                            <FolderDown className="w-5 h-5" />
                                        </button>

                                        {/* Remove Button */}
                                        {user?.role === 'doctor' && (
                                            <button
                                                className="absolute top-2 left-2 bg-red-600 hover:bg-red-700 text-white py-[3px] px-2 rounded-full shadow-lg border-2 transition-all"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setImageToDelete(img);
                                                }}

                                                title="Remove Image"
                                            >
                                                ✕
                                            </button>
                                        )}



                                        {/* Info Overlay */}
                                        <div className="absolute bottom-0 w-full bg-white/70 backdrop-blur-sm p-3 text-sm">
                                            {img.source === 'appointment' ? (
                                                <div className="text-blue-800 flex flex-col gap-1">
                                                    <div className="flex items-center gap-2 font-semibold">
                                                        <CalendarDays className="w-4 h-4 text-blue-600" />
                                                        From Appointment
                                                    </div>
                                                    <div className="text-xs font-mono text-gray-600">
                                                        <div
                                                            onClick={() => navigate(`/appointments/${img.appointmentId}`)}
                                                            className="cursor-pointer underline hover:text-blue-700"
                                                        >
                                                            click here to view appointment
                                                        </div>
                                                    </div>
                                                    {img.appointmentDate && (
                                                        <div className="text-xs text-gray-500">
                                                            Date: {new Date(img.appointmentDate).toLocaleString()}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="text-green-700 flex items-center gap-2 font-semibold">
                                                    <ImageIcon className="w-4 h-4 text-green-600" />
                                                    Uploaded by the doctor
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-600 text-center text-lg py-10">No patient photos or scans available.</p>
                        )}
                    </div>
                )}




            </div>
            {modalImage && (
                <div
                    onClick={() => setModalImage(null)}
                    className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 cursor-pointer"
                >
                    <img
                        src={modalImage}
                        alt="Enlarged"
                        className="max-w-[90vw] max-h-[90vh] rounded-lg shadow-lg"
                        onClick={e => e.stopPropagation()} // prevent modal close on image click
                    />
                </div>
            )}
            <ConfirmModal
                open={showConfirm === 'delete'}
                title="Delete Patient"
                message={`Are you sure you want to delete ${patient?.name}? This action cannot be undone.`}
                onCancel={() => setShowConfirm(false)}
                onConfirm={confirmDelete}
            />
            <ConfirmModal
                open={!!imageToDelete}
                title="Delete Image"
                message={
                    deletingImage
                        ? 'Deleting image, please wait...'
                        : 'Are you sure you want to permanently delete this image?'
                }
                onCancel={() => {
                    if (!deletingImage) {
                        setImageToDelete(null);
                    }
                }}
                onConfirm={async () => {
                    setDeletingImage(true); // show loader

                    try {
                        await api.delete(`/patients/${id}/remove-photo`, {
                            data: { path: imageToDelete.url },
                        });
                        setImages(prev => prev.filter(image => image.url !== imageToDelete.url));
                    } catch (err) {
                        console.error('Failed to delete image:', err);
                    } finally {
                        setDeletingImage(false); // hide loader
                        setImageToDelete(null);
                    }
                }}
                confirmButtonDisabled={deletingImage}
            />
        </div>
    );

};

export default PatientProfile;
