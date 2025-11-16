import React, { useState } from 'react';
import NotificationDashboard from './Components/NotificationDashboard';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router } from '@inertiajs/react';
import ModalInputUndangan from './Components/ModalInputUndangan';
import toast from 'react-hot-toast';

export default function Index({ auth, meetings, filters }) {
    const [sendingId, setSendingId] = useState(null);
    const [modalState, setModalState] = useState({
        show: false,
        meeting: null,
        type: 'all'
    });

    const handleSendClick = (meeting, type) => {
        if (!meeting.nomor_surat_anggota || !meeting.nomor_surat_mitra) {
            setModalState({ show: true, meeting: meeting, type: type });
        } else {
            sendNotification(meeting.id, type);
        }
    }

    const sendNotification = (meetingId, type = 'all') => {
        const loadingToast = toast.loading("Memproses pengiriman notifikasi...");
        setSendingId(meetingId);

        router.post(route('notifications.send', meetingId), {
            type: type
        }, {
            preserveScroll: true,
            onError: (errors) => {
                toast.error(`Gagal mengirim notifikasi untuk "${meeting.title}". Silakan coba lagi.`);
            },
            onFinish: () => {
                toast.dismiss(loadingToast);
                setSendingId(null);
            }
        });
    };
    return (
        <DashboardLayout
            user={auth.user}
            header={<h1 className="font-semibold text-xl text-gray-800 leading-tight">Notifikasi Rapat</h1>}
        >
            <Head title="Notifikasi Rapat" />
            <div className="py-6">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
                    <NotificationDashboard
                        initialMeetings={meetings}
                        initialFilters={filters}
                        onSendClick={handleSendClick}
                        sendingId={sendingId}
                    />
                </div>
            </div>

            <ModalInputUndangan
                show={modalState.show}
                onClose={() => setModalState({ show: false, meeting: null, type: 'all' })}
                meeting={modalState.meeting}
                onComplete={() => {
                    sendNotification(modalState.meeting.id, modalState.type);
                }}
            />
        </DashboardLayout>
    );
}