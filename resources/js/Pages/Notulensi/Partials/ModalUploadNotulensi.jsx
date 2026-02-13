import { useState, useCallback, useRef } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Spinner from '@/Components/Spinner';
import { toast } from 'react-hot-toast';
import {
    FaFilePdf,
    FaUsers,
    FaFileWord,
    FaFileImage,
    FaLink,
    FaCheckCircle,
    FaExclamationTriangle,
    FaCloudUploadAlt
} from 'react-icons/fa';
import { FaTrash, FaXmark } from 'react-icons/fa6';
import { GiNotebook } from 'react-icons/gi';

export default function ModalUploadNotulensi({ show, onClose, meeting, user }) {
    // Jika meeting null, return null (tapi parent harusnya menghandle ini agar animasi jalan)
    if (!meeting) return null;

    const [uploading, setUploading] = useState(null);
    const [completing, setCompleting] = useState(false);
    const [dragActive, setDragActive] = useState(null);

    // State untuk Hapus
    const [deleteTarget, setDeleteTarget] = useState(null); // Menyimpan nama field (misal: 'path_notulensi')
    const [isDeleting, setIsDeleting] = useState(null); // Menyimpan nama field yang sedang proses hapus

    const fileInputRefs = useRef({});
    const isAuthorized = user.role === 'notulis' && user.id === meeting.notulis_id;

    // [Diagram alur state penghapusan]
    // 1. User klik icon sampah -> setDeleteTarget('path_x') -> Modal Konfirmasi Muncul
    // 2. User klik "Ya" -> executeDelete() dipanggil -> setIsDeleting('path_x') -> Request API
    // 3. Sukses -> Reset semua state -> Toast Muncul

    // --- DRAG & DROP HANDLERS (Sama seperti sebelumnya) ---
    const handleDrag = useCallback((field, e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(field);
        } else if (e.type === "dragleave") {
            setDragActive(null);
        }
    }, []);

    const handleDrop = useCallback((field, e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(null);
        if (!isAuthorized) {
            toast.error('Anda tidak memiliki akses');
            return;
        }
        const files = e.dataTransfer?.files;
        if (files && files[0]) handleFileSelect(field, files[0]);
    }, [isAuthorized]);

    const handleFileSelect = (field, file) => {
        if (!isAuthorized) {
            toast.error('Anda tidak memiliki akses');
            return;
        }
        if (file.type !== 'application/pdf') {
            toast.error('Hanya file PDF yang diizinkan');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Ukuran file maksimal 5MB');
            return;
        }
        handleUpload(field, file);
    };

    const handleUpload = (field, file) => {
        setUploading(field);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('field', field);

        router.post(route('notulensi.upload.document', meeting.id), formData, {
            preserveScroll: true,
            onSuccess: () => setUploading(null),
            onError: (errors) => {
                toast.error(errors.file || errors.error || 'Gagal upload dokumen');
                setUploading(null);
            }
        });
    };

    const handleComplete = () => {
        if (!isAuthorized) return toast.error('Anda tidak memiliki akses');
        setCompleting(true);
        router.patch(route('notulensi.complete.meeting', meeting.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                // Tidak perlu reload manual, Inertia handle ini
            },
            onError: () => {
                toast.error('Gagal menyelesaikan rapat');
                setCompleting(false);
            }
        });
    };

    // --- LOGIKA HAPUS YANG DIPERBAIKI ---

    // 1. Trigger Konfirmasi
    const confirmDelete = (field) => {
        setDeleteTarget(field);
    };

    // 2. Eksekusi Hapus (Perbaikan Utama Disini)
    const executeDelete = () => {
        // Ambil target dari state, jangan dari parameter function
        if (!deleteTarget) return;

        setIsDeleting(deleteTarget); // Set loading indicator

        router.delete(route('notulensi.delete.document', { id: meeting.id, field: deleteTarget }), {
            preserveScroll: true,
            onSuccess: () => {
                setIsDeleting(null);
                setDeleteTarget(null); // Tutup modal konfirmasi
            },
            onError: () => {
                setIsDeleting(null);
                toast.error('Gagal menghapus dokumen');
            }
        });
    };

    const cancelDelete = () => {
        if (!isDeleting) setDeleteTarget(null);
    };

    const isComplete = meeting.path_notulensi && meeting.path_daftar_hadir && meeting.path_laporan && meeting.path_foto;

    const documents = [
        { field: 'path_notulensi', label: 'Hasil Notulensi', icon: <FaFilePdf className="text-red-500" />, required: true, uploaded: !!meeting.path_notulensi, description: 'Upload hasil notulensi rapat PDF' },
        { field: 'path_daftar_hadir', label: 'Daftar Hadir', icon: <FaUsers className="text-blue-500" />, required: true, uploaded: !!meeting.path_daftar_hadir, description: 'Upload daftar hadir peserta PDF' },
        { field: 'path_laporan', label: 'Laporan Kegiatan', icon: <FaFileWord className="text-sky-500" />, required: true, uploaded: !!meeting.path_laporan, description: 'Upload laporan kegiatan PDF' },
        { field: 'path_foto', label: 'Foto Dokumentasi', icon: <FaFileImage className="text-green-500" />, required: true, uploaded: !!meeting.path_foto, description: 'Upload foto dokumentasi PDF' },
        { field: 'path_lampiran_lain', label: 'Lampiran Lainnya', icon: <FaLink className="text-gray-500" />, required: false, uploaded: !!meeting.path_lampiran_lain, description: 'Upload lampiran tambahan PDF' }
    ];

    const sudahLengkap = meeting.status === 'selesai';

    return (
        <Modal show={show} onClose={onClose} maxWidth="3xl">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-esirad">
                <div className="h-20 bg-esirad"></div>
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow">
                            <GiNotebook className="text-yellow-600 text-xl" />
                        </span>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                {sudahLengkap ? 'Lihat Dokumen Notulensi' : 'Upload Dokumen Notulensi'}
                            </h3>
                            <p className="text-sm text-gray-700">{meeting.title}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/60 rounded-xl transition-colors">
                        <FaXmark className="text-lg" />
                    </button>
                </div>
            </div>

            {/* Body */}
            <div className="max-h-[70vh] overflow-y-auto p-6">
                {!isAuthorized && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-700 text-sm flex items-center gap-2">
                            <FaExclamationTriangle /> Anda tidak memiliki akses.
                        </p>
                    </div>
                )}

                <div className="space-y-6">
                    {documents.map((doc) => (
                        <div key={doc.field} className="border border-gray-200 rounded-lg p-5 bg-white shadow-sm">
                            {/* Card Header */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    {doc.icon}
                                    <div>
                                        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                                            {doc.label} {doc.required && <span className="text-red-500 text-sm">*</span>}
                                        </h4>
                                        {!sudahLengkap && <p className="text-sm text-gray-500 mt-1">{doc.description}</p>}
                                    </div>
                                </div>
                                {!sudahLengkap && (
                                    <div className={`flex items-center gap-2 ${doc.uploaded ? 'text-green-600' : 'text-yellow-600'}`}>
                                        {doc.uploaded ? <FaCheckCircle /> : <FaExclamationTriangle />}
                                        <span className="text-sm font-medium">{doc.uploaded ? 'Terupload' : 'Belum'}</span>
                                    </div>
                                )}
                            </div>

                            {/* Upload Area */}
                            {!sudahLengkap && (
                                <div
                                    className={`relative border-2 border-dashed rounded-lg p-6 transition-all duration-200 
                                    ${dragActive === doc.field ? 'border-blue-400 bg-blue-50' : doc.uploaded ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-gray-400'} 
                                    ${uploading === doc.field ? 'opacity-50 cursor-wait' : ''}`}
                                    onDragEnter={(e) => handleDrag(doc.field, e)}
                                    onDragOver={(e) => handleDrag(doc.field, e)}
                                    onDragLeave={(e) => handleDrag(doc.field, e)}
                                    onDrop={(e) => handleDrop(doc.field, e)}
                                    onClick={() => !uploading && fileInputRefs.current[doc.field]?.click()}
                                >
                                    <input
                                        ref={el => fileInputRefs.current[doc.field] = el}
                                        type="file"
                                        accept=".pdf"
                                        onChange={(e) => e.target.files[0] && handleFileSelect(doc.field, e.target.files[0])}
                                        disabled={!isAuthorized || uploading}
                                        className="hidden"
                                    />

                                    {uploading === doc.field ? (
                                        <div className="text-center">
                                            <Spinner className="w-8 h-8 mx-auto mb-3 text-blue-600" />
                                            <p className="text-blue-600 font-medium">Mengupload...</p>
                                        </div>
                                    ) : doc.uploaded ? (
                                        <div className="text-center cursor-pointer">
                                            <FaCheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                                            <p className="text-green-600 font-medium">File sudah diupload</p>
                                            <p className="text-sm text-gray-500 mt-1">Klik untuk mengganti</p>
                                        </div>
                                    ) : (
                                        <div className="text-center cursor-pointer">
                                            <FaCloudUploadAlt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                            <p className="text-gray-700 font-medium mb-2">Drag & drop PDF di sini</p>
                                            <p className="text-sm text-gray-500 mb-3">atau <span className="text-blue-600 font-medium">klik untuk memilih</span></p>
                                            <p className="text-xs text-gray-400">Maks: 5MB • PDF</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Preview & Actions */}
                            {doc.uploaded && meeting[doc.field] && (
                                <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
                                    <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                                        <span className="text-sm font-medium text-gray-700">Preview Dokumen</span>
                                        <div className="flex items-center gap-3">
                                            <a href={`/storage/${meeting[doc.field]}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                                                Lihat Fullscreen
                                            </a>
                                            {isAuthorized && !sudahLengkap && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        confirmDelete(doc.field);
                                                    }}
                                                    disabled={isDeleting === doc.field}
                                                    type="button"
                                                    className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-1 disabled:opacity-50"
                                                >
                                                    {isDeleting === doc.field ? <Spinner className="w-3 h-3" /> : <><FaTrash className="text-xs" /> Hapus</>}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="h-64 bg-gray-100">
                                        <iframe src={`/storage/${meeting[doc.field]}`} className="w-full h-full" title={`Preview ${doc.label}`} />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Status Footer */}
                <div className="mt-8 p-5 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-3 text-sm">Status Kelengkapan</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        {documents.filter(d => d.required).map(d => (
                            <div key={d.field} className="flex items-center gap-2">
                                {d.uploaded ? <FaCheckCircle className="text-green-500" /> : <FaExclamationTriangle className="text-yellow-500" />}
                                <span className={d.uploaded ? 'text-green-700 font-medium' : 'text-yellow-700 font-medium'}>{d.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer Buttons */}
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-sm">
                    {isComplete ? (
                        <span className="text-green-600 font-semibold flex items-center gap-2"><FaCheckCircle /> Dokumen wajib lengkap</span>
                    ) : (
                        <span className="text-yellow-600 flex items-center gap-2"><FaExclamationTriangle /> Lengkapi dokumen wajib</span>
                    )}
                </div>
                <div className="flex gap-3">
                    <SecondaryButton onClick={onClose}>Tutup</SecondaryButton>
                    {!sudahLengkap && (
                        <PrimaryButton onClick={handleComplete} disabled={!isComplete || completing || !isAuthorized}>
                            {completing ? <div className="flex items-center gap-2"><Spinner text='menyelesaikan...' /></div> : 'Selesaikan Rapat'}
                        </PrimaryButton>
                    )}
                </div>
            </div>

            {/* MODAL KONFIRMASI HAPUS */}
            <Modal show={!!deleteTarget} onClose={cancelDelete} maxWidth="sm">
                <div className="p-6 text-center">
                    <div className="w-14 h-14 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaExclamationTriangle className="text-2xl" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Hapus Dokumen?</h3>
                    <p className="text-sm text-gray-600 mb-6">Tindakan ini tidak dapat dibatalkan.</p>
                    <div className="flex justify-center gap-3">
                        <SecondaryButton onClick={cancelDelete} disabled={!!isDeleting}>Batal</SecondaryButton>
                        <PrimaryButton
                            className="bg-red-600 hover:bg-red-700 focus:ring-red-500 border-transparent"
                            // Perbaikan: Panggil executeDelete tanpa argumen
                            onClick={executeDelete}
                            disabled={!!isDeleting}
                        >
                            {isDeleting ? <div className="flex items-center text-white"><Spinner  text='menghapus...' /></div> : 'Ya, Hapus'}
                        </PrimaryButton>
                    </div>
                </div>
            </Modal>
        </Modal>
    );
}