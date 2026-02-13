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
        // Cek kelengkapan data
        const hasData = meeting.nomor_surat_anggota && meeting.nomor_surat_mitra;

        if (!hasData) {
            setModalState({ show: true, meeting: meeting, type: type });
        } else {

            const signerData = {
                signer_type: meeting.signer_type || 'ketua'
            };

            sendNotification(meeting.id, type, signerData);
        }
    }

    // Fungsi kirim notifikasi (Hanya dipanggil dari dalam Modal setelah Simpan)
    const sendNotification = (meetingId, type, signerData) => {
        const loadingToast = toast.loading("Memproses pengiriman notifikasi...");
        setSendingId(meetingId);

        router.post(route('notifications.send', meetingId), {
            type: type,
            signer_type: signerData?.signer_type || 'ketua'
        }, {
            preserveScroll: true,
            onError: (errors) => {
                toast.dismiss(loadingToast);
                toast.error(`Gagal mengirim notifikasi.`);
                setSendingId(null);
            },
            onFinish: () => {
                toast.dismiss(loadingToast);
                setSendingId(null);
            }
        });
    };

    const breadcrumbs = [
        { label: 'Kelola Notifikasi Rapat', url: null }
    ];

    return (
        <DashboardLayout
            user={auth.user}
            breadcrumbs={breadcrumbs}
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

            {/* Modal Input */}
            <ModalInputUndangan
                show={modalState.show}
                onClose={() => setModalState({ show: false, meeting: null, type: 'all' })}
                meeting={modalState.meeting}
                // Saat tombol 'Simpan & Kirim' di Modal ditekan
                onComplete={(signerData) => {
                    // Tutup modal
                    setModalState({ show: false, meeting: null, type: 'all' });
                    // Lanjut kirim ke backend
                    sendNotification(modalState.meeting.id, modalState.type, signerData);
                }}
            />
        </DashboardLayout>
    );
}