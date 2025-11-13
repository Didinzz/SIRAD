import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';
import {
    FaCalendarCheck,
    FaClock,
    FaMapMarkerAlt,
    FaInfoCircle,
    FaPaperPlane,
    FaHistory,
    FaCheckCircle,
    FaClock as FaClockIcon
} from 'react-icons/fa';

export default function MeetingCard({ meeting }) {
    const [sending, setSending] = useState(false);
    const [notificationHistory, setNotificationHistory] = useState(meeting.notification_logs || []);

    const hasSentNotifications = notificationHistory.length > 0;
    const lastNotification = hasSentNotifications ? notificationHistory[0] : null;

    const sendNotification = async (type = 'all') => {
        if (sending) return;

        setSending(true);
        const loadingToast = toast.loading(`Mengirim notifikasi untuk "${meeting.judul}"...`);

        try {
            const response = await router.post(route('notifications.send', meeting.id), {
                type: type
            });

            if (response.props.flash.success) {
                toast.success(`Notifikasi "${meeting.judul}" berhasil dikirim!`, { id: loadingToast });

                // Update local state dengan log baru
                const newLog = {
                    id: Date.now(), // temporary ID
                    type: type === 'all' ? 'Semua' : type === 'participants' ? 'Peserta' : 'Notulis',
                    sent_at: new Date().toISOString(),
                    total_recipients: type === 'all' ? meeting.total_peserta :
                        type === 'participants' ? (meeting.total_peserta - 1) : 1,
                    success_count: type === 'all' ? meeting.total_peserta :
                        type === 'participants' ? (meeting.total_peserta - 1) : 1,
                    failed_count: 0,
                    sent_by: { name: 'Anda' }
                };

                setNotificationHistory([newLog, ...notificationHistory]);
            } else {
                throw new Error(response.props.flash.error || 'Gagal mengirim notifikasi');
            }
        } catch (error) {
            toast.error(error.message, { id: loadingToast });
        } finally {
            setSending(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatDateTime = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 hover:border-yellow-400 overflow-hidden flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 p-4 border-b border-yellow-500">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FaCalendarCheck className="text-gray-900 text-sm" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-gray-900 font-bold text-sm truncate">{meeting.title}</h3>
                            <p className="text-gray-900 text-opacity-85 text-xs truncate">
                                {formatDate(meeting.formatted_start_date)}
                            </p>
                        </div>
                    </div>

                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${hasSentNotifications
                        ? 'bg-green-100 text-green-800 border border-green-300'
                        : 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                        }`}>
                        {hasSentNotifications ? <FaCheckCircle /> : <FaClockIcon />}
                        {hasSentNotifications ? 'Terkirim' : 'Belum Terkirim'}
                    </span>
                </div>
            </div>

            {/* Body */}
            <div className="p-4 flex-1 flex flex-col">
                {/* Meeting Info */}
                <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                        <FaClock className="text-yellow-500 flex-shrink-0" />
                        <span>{new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date(meeting.start_at))} - {new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date(meeting.end_at))}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                        <FaMapMarkerAlt className="text-yellow-500 flex-shrink-0" />
                        <span className="truncate">{meeting.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                        <FaInfoCircle className="text-yellow-500 flex-shrink-0" />
                        <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium border border-blue-200">
                            {meeting.jenis}
                        </span>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-2 mb-4">
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-center">
                        <p className="text-xl font-bold text-orange-600">{meeting.total_peserta}</p>
                        <p className="text-xs text-orange-600 font-medium">Total</p>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-center">
                        <p className="text-xl font-bold text-orange-600">{meeting.jumlah_anggota}</p>
                        <p className="text-xs text-orange-600 font-medium">Anggota</p>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-center">
                        <p className="text-xl font-bold text-orange-600">{meeting.jumlah_mitra}</p>
                        <p className="text-xs text-orange-600 font-medium">Mitra</p>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-center">
                        <p className="text-xl font-bold text-orange-600">{meeting.jumlah_notulis}</p>
                        <p className="text-xs text-orange-600 font-medium">Notulis</p>
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-auto space-y-3">
                    <button
                        onClick={() => sendNotification('all')}
                        disabled={sending}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {sending ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <FaPaperPlane className="text-sm" />
                        )}
                        <span>Kirim Notifikasi</span>
                        <span className="bg-white bg-opacity-25 text-white px-1.5 py-0.5 rounded text-xs">
                            {meeting.total_peserta}
                        </span>
                    </button>

                    {/* History */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <p className="flex items-center gap-1 text-xs font-semibold text-gray-700 mb-2">
                            <FaHistory className="text-green-500" />
                            Riwayat Pengiriman
                        </p>

                        {notificationHistory.length > 0 ? (
                            <div className="space-y-2">
                                {notificationHistory.slice(0, 2).map((log) => (
                                    <div key={log.id} className="flex items-center justify-between text-xs text-gray-600 border-t border-green-100 pt-2 first:border-t-0 first:pt-0">
                                        <span>
                                            <strong>{log.type}</strong> ke {log.total_recipients} penerima
                                        </span>
                                        <span>{formatDateTime(log.sent_at)}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-gray-500 text-center italic py-1">
                                Belum ada riwayat pengiriman
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}