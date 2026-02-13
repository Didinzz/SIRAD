import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import Spinner from '@/Components/Spinner';
import {
    FaFileSignature,
    FaXmark,
    FaHashtag,
    FaRegNoteSticky,
    FaUserPen,
    FaBuildingColumns,
    FaUserTie,
    FaEye
} from 'react-icons/fa6';
import { FaCheckCircle } from 'react-icons/fa';

const IconInput = ({ icon: Icon, ...props }) => (
    <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-yellow-600 transition-colors">
            <Icon className="text-sm" />
        </div>
        <input
            {...props}
            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500 focus:bg-white text-sm shadow-sm transition-all duration-200 placeholder-gray-400"
        />
    </div>
);

export default function ModalInputUndangan({ show, onClose, meeting, onComplete }) {

    // State untuk pilihan jabatan (Hanya Jabatan, Nama di-handle di View/Backend)

    const { data, setData, patch, processing, errors, clearErrors } = useForm({
        nomor_surat_anggota: '',
        catatan_anggota: '',
        nomor_surat_mitra: '',
        catatan_mitra: '',
        signer_type: 'ketua',
    });

    // Pilihan Jabatan yang tersedia
    const SIGNER_OPTIONS = [
        { id: 'ketua', label: 'Ketua DPRD', nama: 'Irwan Hunawwa' },
        { id: 'wakil_1', label: 'Wakil Ketua 1', nama: 'Rivai Bukusu' },
        { id: 'wakil_2', label: 'Wakil Ketua 2', nama: 'Lola Junus' },
    ];

    useEffect(() => {
        if (show && meeting) {
            setData({
                nomor_surat_anggota: meeting.nomor_surat_anggota || `170/Set-DPRD/${meeting.id}`,
                catatan_anggota: meeting.catatan_anggota || '',
                nomor_surat_mitra: meeting.nomor_surat_mitra || `005/DPRD/${meeting.id}`,
                catatan_mitra: meeting.catatan_mitra || '',
                signer_type: meeting.signer_type || 'ketua',
            });
            clearErrors();
        }
    }, [show, meeting]);

    const isFormValid = () => {
        return (data.nomor_surat_anggota || '').trim() !== '' &&
            (data.nomor_surat_mitra || '').trim() !== '';
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // 1. Simpan Data Surat ke Database
        patch(route('rapat.update-undangan', meeting.id), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                // 2. Kirim Jabatan Penandatangan (Statis/On-the-fly) ke Parent
                // Nanti di backend tinggal cek: if (signer === 'ketua') { ... }
                onComplete({ signer_type: data.signer_type });
            },
        });
    };

    const getSelectedSignerName = () => {
        const signer = SIGNER_OPTIONS.find(option => option.id === data.signer_type);
        return signer ? signer.nama : '-';
    }


    // Komponen Input Kecil dengan Icon


    return (
        <Modal show={show} onClose={onClose} maxWidth="5xl">

            {/*Header Estetik */}
            <div className="sticky top-0 z-10 bg-esirad">
                <div className="h-20 bg-esirad"></div>
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow ring-1 ring-black/5">
                            <FaFileSignature className="text-yellow-600 text-lg" />
                        </span>
                        <div>
                            <h3 className="text-lg md:text-xl font-semibold text-gray-900">
                                Input Detail Undangan {meeting?.title?.split(' ').map(word => word[0].toUpperCase() + word.slice(1)).join(' ')}
                            </h3>
                            <p className="text-sm text-gray-700/90">Lengkapi administrasi surat sebelum dikirim</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60 focus:outline-none transition-colors"
                    >
                        <FaXmark className="text-lg" />
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col md:flex-row h-[75vh] md:h-auto overflow-hidden bg-gray-50">

                {/* KOLOM KIRI: ADMINISTRASI SURAT */}
                <div className="flex-1 p-6 md:p-8 overflow-y-auto bg-white border-r border-gray-200">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <span className="w-8 h-[2px] bg-yellow-500 rounded-full"></span>
                        Detail Nomor Surat
                    </h4>

                    <div className="space-y-8">
                        {/* Group 1: Internal */}
                        <div className="relative pl-4 border-l-2 border-yellow-100 hover:border-yellow-400 transition-colors duration-300">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="px-2 py-1 bg-yellow-50 text-yellow-700 text-[10px] font-bold uppercase rounded border border-yellow-100">Internal</span>
                                <h5 className="text-sm font-semibold text-gray-700">Anggota Dewan</h5>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <InputLabel value="Nomor Surat" className="mb-1 text-xs text-gray-500" />
                                    <IconInput
                                        icon={FaHashtag}
                                        value={data.nomor_surat_anggota}
                                        onChange={e => setData('nomor_surat_anggota', e.target.value)}
                                        placeholder="170/Set-DPRD/..." required
                                    />
                                    <InputError message={errors.nomor_surat_anggota} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel value="Catatan Khusus (Opsional)" className="mb-1 text-xs text-gray-500" />
                                    <div className="relative group">
                                        <FaRegNoteSticky className="absolute top-3 left-3 text-gray-400 text-sm group-focus-within:text-yellow-600 transition-colors" />
                                        <textarea
                                            value={data.catatan_anggota}
                                            onChange={e => setData('catatan_anggota', e.target.value)}
                                            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500 focus:bg-white text-sm shadow-sm transition-all duration-200 resize-none placeholder-gray-400"
                                            rows="2" placeholder="Pesan tambahan..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Group 2: Eksternal */}
                        <div className="relative pl-4 border-l-2 border-blue-100 hover:border-blue-400 transition-colors duration-300">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase rounded border border-blue-100">Eksternal</span>
                                <h5 className="text-sm font-semibold text-gray-700">Mitra & Instansi</h5>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <InputLabel value="Nomor Surat" className="mb-1 text-xs text-gray-500" />
                                    <IconInput
                                        icon={FaHashtag}
                                        value={data.nomor_surat_mitra}
                                        onChange={e => setData('nomor_surat_mitra', e.target.value)}
                                        placeholder="005/DPRD/..." required
                                    />
                                    <InputError message={errors.nomor_surat_mitra} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel value="Catatan Khusus (Opsional)" className="mb-1 text-xs text-gray-500" />
                                    <div className="relative group">
                                        <FaRegNoteSticky className="absolute top-3 left-3 text-gray-400 text-sm group-focus-within:text-blue-600 transition-colors" />
                                        <textarea
                                            value={data.catatan_mitra}
                                            onChange={e => setData('catatan_mitra', e.target.value)}
                                            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:bg-white text-sm shadow-sm transition-all duration-200 resize-none placeholder-gray-400"
                                            rows="2" placeholder="Pesan tambahan..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* KOLOM KANAN: PILIH JABATAN (VISUAL SELECTION) */}
                <div className="w-full md:w-[320px] bg-gray-50 flex flex-col border-l border-white/50">
                    <div className="p-6 flex-1 overflow-y-auto">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                            <span className="w-8 h-[2px] bg-gray-400 rounded-full"></span>
                            Penandatangan
                        </h4>

                        <div className="grid grid-cols-1 gap-3">
                            {SIGNER_OPTIONS.map((option) => (
                                <button
                                    key={option.id}
                                    type="button"
                                    // 5. Update data form saat diklik
                                    onClick={() => setData('signer_type', option.id)}
                                    className={`relative flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 text-left group
                                        ${data.signer_type === option.id // Cek berdasarkan data form
                                            ? 'bg-white border-yellow-500 shadow-md ring-1 ring-yellow-500'
                                            : 'bg-white border-gray-200 hover:border-yellow-300 hover:shadow-sm'
                                        }`}
                                >
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors
                                        ${data.signer_type === option.id ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-400 group-hover:bg-yellow-50 group-hover:text-yellow-600'}
                                    `}>
                                        <FaUserTie />
                                    </div>
                                    <div className="flex-1">
                                        <p className={`text-sm font-bold ${data.signer_type === option.id ? 'text-gray-900' : 'text-gray-600'}`}>{option.label}</p>
                                        <p className="text-[12px] text-gray-400">{option.name}</p>
                                    </div>
                                    {data.signer_type === option.id && (
                                        <div className="absolute top-3 right-3 text-yellow-500"><FaCheckCircle /></div>
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                            <p className="text-[11px] text-blue-700 leading-relaxed text-justify">
                                <strong>Info:</strong> Nama <strong>{getSelectedSignerName()}</strong> akan otomatis tercantum sebagai penandatangan pada dokumen PDF undangan.
                            </p>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-6 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                        <div className="flex flex-col gap-3">
                            <PrimaryButton
                                className="w-full justify-center py-3 text-sm font-bold shadow-yellow-500/30 hover:shadow-yellow-500/50 transition-all"
                                disabled={processing}
                            >
                                {processing ? <div className="flex items-center gap-2"><Spinner className="text-white" text='Menyimpan...' /></div> : 'Simpan & Kirim'}
                            </PrimaryButton>
                            <SecondaryButton onClick={onClose} className="w-full justify-center border-gray-200 text-gray-500 hover:text-gray-700 hover:bg-gray-50">
                                Batal
                            </SecondaryButton>
                        </div>
                    </div>
                </div>

            </form>
        </Modal>
    );
}