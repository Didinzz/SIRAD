import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Spinner from '@/Components/Spinner';
import FormSection from '@/Components/FormSection'; // <-- Import komponen
import { FaFileSignature, FaXmark } from 'react-icons/fa6'; // <-- Import ikon

export default function ModalInputUndangan({ show, onClose, meeting, onComplete }) {
    const modalId = 'undanganDetailsModal';

    const { data, setData, patch, processing, errors, reset, clearErrors } = useForm({
        nomor_surat_anggota: '',
        catatan_anggota: '',
        nomor_surat_mitra: '',
        catatan_mitra: '',
    });

    // Isi form saat modal dibuka
    useEffect(() => {
        if (show && meeting) {
            setData({
                nomor_surat_anggota: meeting.nomor_surat_anggota || `170/Set-DPRD/${meeting.id}`,
                catatan_anggota: meeting.catatan_anggota || '',
                nomor_surat_mitra: meeting.nomor_surat_mitra || `005/DPRD/${meeting.id}`,
                catatan_mitra: meeting.catatan_mitra || '',
            });
            clearErrors();
        }
    }, [show, meeting]);

    const submit = (e) => {
        e.preventDefault();
        patch(route('rapat.update-undangan', meeting.id), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                onComplete(); // Panggil 'onComplete' untuk Memicu Pengiriman Notifikasi
            },
        });
    };

    const handleClose = () => {
        onClose();
        // Jangan reset() di sini agar data tersimpan jika pengguna tidak sengaja menutup
    };

    // Validasi Sisi Klien (Client-side)
    const isFormValid = () => {
        // Hanya cek field yang wajib
        return data.nomor_surat_anggota && data.nomor_surat_mitra;
    };

    return (
        // --- 1. Gunakan 'maxWidth="xl"' (sama seperti ModalTambahUser) ---
        <Modal show={show} onClose={handleClose} maxWidth="xl">

            {/* --- 2. Header Kuning Kustom (Sama seperti ModalTambahUser) --- */}
            <div className="sticky top-0 z-10 bg-esirad">
                <div className="h-20 bg-esirad"></div>
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow ring-1 ring-black/5">
                            <FaFileSignature className="text-yellow-600" />
                        </span>
                        <div>
                            <h3 className="text-lg md:text-xl font-semibold text-gray-900">Input Detail Undangan</h3>
                            <p className="text-sm text-gray-700/90">Data ini diperlukan untuk PDF undangan.</p>
                        </div>
                    </div>
                    <button type="button" onClick={handleClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-esirad">
                        <FaXmark className="text-lg" />
                    </button>
                </div>
            </div>

            {/* --- 3. Form (dengan FormSection dan Divider) --- */}
            <form id={`${modalId}Form`} className="p-6" onSubmit={submit} noValidate>

                {/* Section 1: Undangan Anggota */}
                <FormSection number="1" title="Undangan Anggota Dewan (Internal)" />
                <div className="grid grid-cols-1 gap-5 mb-6">
                    <div>
                        <InputLabel htmlFor={`${modalId}_no_anggota`} value="Nomor Surat (Internal) *" />
                        <TextInput
                            id={`${modalId}_no_anggota`}
                            value={data.nomor_surat_anggota}
                            onChange={e => setData('nomor_surat_anggota', e.target.value)}
                            required
                            placeholder="Cth: 170/Set-DPRD/123/A"
                            isFocused={true}
                        />
                        <InputError message={errors.nomor_surat_anggota} className="mt-2" />
                    </div>
                    <div>
                        <InputLabel htmlFor={`${modalId}_catatan_anggota`} value="Catatan (Internal)" />
                        <textarea
                            id={`${modalId}_catatan_anggota`}
                            value={data.catatan_anggota}
                            onChange={e => setData('catatan_anggota', e.target.value)}
                            className="w-full border-gray-300 focus:border-esirad focus:ring-esirad rounded-xl shadow-sm"
                            rows="2"
                            placeholder="Catatan tambahan untuk PDF Anggota..."
                        ></textarea>
                        <InputError message={errors.catatan_anggota} className="mt-2" />
                    </div>
                </div>

                {/* Garis Pemisah */}
                <div className="my-6 border-t border-[#E5E7EB]"></div>

                {/* Section 2: Undangan Mitra */}
                <FormSection number="2" title="Undangan Mitra Eksternal" />
                <div className="grid grid-cols-1 gap-5 mb-6">
                    <div>
                        <InputLabel htmlFor={`${modalId}_no_mitra`} value="Nomor Surat (Eksternal) *" />
                        <TextInput
                            id={`${modalId}_no_mitra`}
                            value={data.nomor_surat_mitra}
                            onChange={e => setData('nomor_surat_mitra', e.target.value)}
                            required
                            placeholder="Cth: 170/Set-DPRD/123/M"
                        />
                        <InputError message={errors.nomor_surat_mitra} className="mt-2" />
                    </div>
                    <div>
                        <InputLabel htmlFor={`${modalId}_catatan_mitra`} value="Catatan (Eksternal)" />
                        <textarea
                            id={`${modalId}_catatan_mitra`}
                            value={data.catatan_mitra}
                            onChange={e => setData('catatan_mitra', e.target.value)}
                            className="w-full border-gray-300 focus:border-esirad focus:ring-esirad rounded-xl shadow-sm"
                            rows="2"
                            placeholder="Catatan tambahan untuk PDF Mitra..."
                        ></textarea>
                        <InputError message={errors.catatan_mitra} className="mt-2" />
                    </div>
                </div>

                {/* Actions (Di dalam form) */}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <SecondaryButton type="button" onClick={handleClose}>Batal</SecondaryButton>
                    <PrimaryButton className="justify-center" disabled={processing || !isFormValid()}>
                        {processing ? <Spinner /> : 'Simpan & Kirim Notifikasi'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}