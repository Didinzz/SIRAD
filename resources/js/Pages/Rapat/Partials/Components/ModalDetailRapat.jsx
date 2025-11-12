import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { FaMapMarkerAlt, FaFileAlt } from 'react-icons/fa';
import { FaXmark,   FaUser, FaClock, FaUsers } from 'react-icons/fa6';
import { SiGooglecalendar } from 'react-icons/si';

export default function ModalDetailRapat({
    show,
    onClose,
    event
}) {
    if (!event) return null;

    const formatDateTime = (date) => {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatTime = (date) => {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'draft': return 'bg-gray-100 text-gray-800';
            case 'terjadwal': return 'bg-yellow-100 text-yellow-800';
            case 'selesai': return 'bg-green-100 text-green-800';
            case 'dibatalkan': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getConfidentialityText = (confidentiality) => {
        switch (confidentiality) {
            case 'terbuka': return 'Terbuka untuk Umum';
            case 'terbatas': return 'Terbatas (Peserta Tertentu)';
            case 'rahasia': return 'Rahasia';
            default: return confidentiality;
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-esirad">
                <div className="h-16 bg-esirad"></div>
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 shadow ring-1 ring-black/5">
                            <SiGooglecalendar className="text-yellow-600 text-xl" />
                        </span>
                        <div>
                            <h3 className="text-base md:text-lg font-semibold text-gray-900">Detail Rapat</h3>
                            <p className="text-xs text-gray-700/90">Informasi lengkap rapat.</p>
                        </div>
                    </div>
                    <button type="button" onClick={onClose}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-700 hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-esirad">
                        <FaXmark className="text-base" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="p-5 max-h-[calc(100vh-8rem)] overflow-y-auto">
                {/* Informasi Utama */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h2>
                    <div className="flex flex-wrap gap-2 mb-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(event.extendedProps?.status)}`}>
                            {event.extendedProps?.status || 'draft'}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-medium">
                            {event.extendedProps?.jenis || 'Rapat'}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-medium">
                            {getConfidentialityText(event.extendedProps?.confidentiality)}
                        </span>
                    </div>
                    {event.extendedProps?.description && (
                        <p className="text-gray-600 text-sm mt-2">{event.extendedProps.description}</p>
                    )}
                </div>

                {/* Grid Informasi */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {/* Waktu */}
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <FaClock className="text-gray-500" />
                            <h4 className="font-semibold text-gray-900">Waktu Rapat</h4>
                        </div>
                        <div className="space-y-2">
                            <div>
                                <p className="text-sm text-gray-600">Mulai</p>
                                <p className="font-medium">{formatDateTime(event.start)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Selesai</p>
                                <p className="font-medium">{event.end ? formatDateTime(event.end) : '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Durasi</p>
                                <p className="font-medium">
                                    {event.end ?
                                        `${Math.round((new Date(event.end) - new Date(event.start)) / (1000 * 60))} menit`
                                        : '-'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Lokasi & Notulis */}
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <FaMapMarkerAlt className="text-gray-500" />
                            <h4 className="font-semibold text-gray-900">Lokasi & Notulis</h4>
                        </div>
                        <div className="space-y-2">
                            <div>
                                <p className="text-sm text-gray-600">Lokasi</p>
                                <p className="font-medium flex items-center gap-2">
                                    <FaMapMarkerAlt className="text-gray-400 text-sm" />
                                    {event.extendedProps?.location || '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Notulis</p>
                                <p className="font-medium flex items-center gap-2">
                                    <FaUser className="text-gray-400 text-sm" />
                                    {event.extendedProps?.notulis_name || 'Belum ditentukan'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Peserta Rapat */}
                {event.extendedProps?.peserta_groups && event.extendedProps.peserta_groups.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <FaUsers className="text-gray-500" />
                            <h4 className="font-semibold text-gray-900">Peserta Rapat</h4>
                        </div>
                        <div className="space-y-3">
                            {event.extendedProps.peserta_groups.map((group, index) => (
                                <div key={index} className="border-l-4 border-esirad pl-3">
                                    <p className="font-medium text-sm text-gray-700">
                                        {group.alat_kelengkapan_dewan_name || 'Kelompok Peserta'}
                                    </p>
                                    {(group.anggota_names && group.anggota_names.length > 0) && (
                                        <div className="mt-1">
                                            <p className="text-xs text-gray-600">Anggota Dewan:</p>
                                            <ul className="text-sm text-gray-700 ml-2">
                                                {group.anggota_names.map((nama, idx) => (
                                                    <li key={idx}>• {nama}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {(group.mitra_names && group.mitra_names.length > 0) && (
                                        <div className="mt-1">
                                            <p className="text-xs text-gray-600">Mitra Eksternal:</p>
                                            <ul className="text-sm text-gray-700 ml-2">
                                                {group.mitra_names.map((nama, idx) => (
                                                    <li key={idx}>• {nama}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="mt-6 flex justify-end">
                    <SecondaryButton onClick={onClose}>
                        Tutup
                    </SecondaryButton>
                </div>
            </div>
        </Modal>
    );
}