import StatusBadge from '@/Components/Calendar/StatusBadge';
import { router } from '@inertiajs/react';

export default function DetailModal({ event, isAdmin, onClose }) {
    const formatDateTime = (date) => {
        return new Date(date).toLocaleString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleEdit = () => {
        router.visit(route('admin.rapat.edit', event.id));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex-1">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                {event.title}
                            </h3>
                            <div className="flex items-center gap-3">
                                <StatusBadge status={event.status} label={event.status} />
                                <span className="text-sm text-gray-500">
                                    {formatDateTime(event.start)}
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 text-xl p-1"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Content */}
                    <div className="space-y-4">
                        <InfoRow label="Lokasi" value={event.location} />
                        <InfoRow label="Jenis Rapat" value={event.jenis} />
                        <InfoRow label="Tingkat Kerahasiaan" value={event.confidentiality} />
                        <InfoRow label="Notulis" value={event.notulis_name || 'Belum ditentukan'} />

                        {event.description && (
                            <InfoRow label="Deskripsi">
                                <p className="text-gray-700 whitespace-pre-line mt-1">
                                    {event.description}
                                </p>
                            </InfoRow>
                        )}

                        {/* Participants Summary */}
                        {(event.total_participants > 0 || event.total_akd > 0) && (
                            <div className="pt-2">
                                <label className="text-sm font-semibold text-gray-700">
                                    Peserta
                                </label>
                                <div className="flex gap-4 mt-2 text-sm">
                                    {event.total_participants > 0 && (
                                        <span className="text-gray-600">
                                            👥 {event.total_participants} Anggota/Mitra
                                        </span>
                                    )}
                                    {event.total_akd > 0 && (
                                        <span className="text-gray-600">
                                            🏛️ {event.total_akd} AKD
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    {isAdmin && (
                        <div className="flex gap-3 pt-6 mt-6 border-t border-gray-200">
                            <button
                                onClick={handleEdit}
                                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                            >
                                Edit Rapat
                            </button>
                            <button
                                onClick={onClose}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Tutup
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Helper component for modal rows
function InfoRow({ label, value, children }) {
    return (
        <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">
                {label}
            </label>
            {children || <p className="text-gray-900">{value || '—'}</p>}
        </div>
    );
}