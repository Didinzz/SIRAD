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
import { FaXmark } from 'react-icons/fa6';
import { GiNotebook } from 'react-icons/gi';

export default function ModalUploadNotulensi({ show, onClose, meeting, user }) {
    if (!meeting) return null;

    const [uploading, setUploading] = useState(null);
    const [completing, setCompleting] = useState(false);
    const [dragActive, setDragActive] = useState(null); // Track which field is in drag state
    const fileInputRefs = useRef({});

    const isAuthorized = user.role === 'notulis' && user.id === meeting.notulis_id;

    // Handle drag events for specific field
    const handleDrag = useCallback((field, e) => {
        e.preventDefault();
        e.stopPropagation();

        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(field);
        } else if (e.type === "dragleave") {
            setDragActive(null);
        }
    }, []);

    // Handle drop for specific field
    const handleDrop = useCallback((field, e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(null);

        if (!isAuthorized) {
            toast.error('Anda tidak memiliki akses');
            return;
        }

        const files = e.dataTransfer?.files;
        if (files && files[0]) {
            handleFileSelect(field, files[0]);
        }
    }, [isAuthorized]);

    // Handle file selection (both drag & drop and click)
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

        // Immediately upload the file
        handleUpload(field, file);
    };

    const handleUpload = (field, file) => {
        setUploading(field);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('field', field);


        router.post(route('notulensi.upload.document', meeting.id), formData, {
            preserveScroll: true,
            onSuccess: () => {
                setUploading(null);
                router.reload();
            },
            onError: (errors) => {
                if (errors.file) {
                    toast.error(errors.file);
                } else if (errors.error) {
                    toast.error(errors.error);
                } else {
                    toast.error('Gagal upload dokumen');
                }
                setUploading(null);
            }
        });
    };

    const handleComplete = () => {
        if (!isAuthorized) {
            toast.error('Anda tidak memiliki akses');
            return;
        }

        setCompleting(true);

        router.patch(route('notulensi.complete.meeting', meeting.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                router.reload();
            },
            onError: () => {
                toast.error('Gagal menyelesaikan rapat');
                setCompleting(false);
            }
        });
    };

    const isComplete = meeting.path_notulensi && meeting.path_daftar_hadir &&
        meeting.path_laporan && meeting.path_foto;

    const documents = [
        {
            field: 'path_notulensi',
            label: 'Hasil Notulensi',
            icon: <FaFilePdf className="text-red-500" />,
            required: true,
            uploaded: !!meeting.path_notulensi,
            description: 'Upload hasil notulensi rapat dalam format PDF'
        },
        {
            field: 'path_daftar_hadir',
            label: 'Daftar Hadir',
            icon: <FaUsers className="text-blue-500" />,
            required: true,
            uploaded: !!meeting.path_daftar_hadir,
            description: 'Upload daftar hadir peserta rapat dalam format PDF'
        },
        {
            field: 'path_laporan',
            label: 'Laporan Kegiatan',
            icon: <FaFileWord className="text-sky-500" />,
            required: true,
            uploaded: !!meeting.path_laporan,
            description: 'Upload laporan kegiatan rapat dalam format PDF'
        },
        {
            field: 'path_foto',
            label: 'Foto Dokumentasi',
            icon: <FaFileImage className="text-green-500" />,
            required: true,
            uploaded: !!meeting.path_foto,
            description: 'Upload foto dokumentasi rapat dalam format PDF'
        },
        {
            field: 'path_lampiran_lain',
            label: 'Lampiran Lainnya',
            icon: <FaLink className="text-gray-500" />,
            required: false,
            uploaded: !!meeting.path_lampiran_lain,
            description: 'Upload lampiran tambahan (opsional) dalam format PDF'
        }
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
                            <h3 className="text-lg font-semibold text-gray-900">{sudahLengkap ? 'Lihat Dokumen Notulensi' : 'Upload Dokumen Notulensi'}</h3>
                            <p className="text-sm text-gray-700">{meeting.title}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/60 rounded-xl">
                        <FaXmark className="text-lg" />
                    </button>
                </div>
            </div>

            {/* Body */}
            <div className="max-h-[70vh] overflow-y-auto p-6">
                {!isAuthorized && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-700 text-sm flex items-center gap-2">
                            <FaExclamationTriangle />
                            Anda tidak memiliki akses untuk mengupload dokumen
                        </p>
                    </div>
                )}

                <div className="space-y-6">
                    {documents.map((doc) => (
                        <div key={doc.field} className="border border-gray-200 rounded-lg p-5 bg-white shadow-sm">
                            {/* Header Document */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    {doc.icon}
                                    <div>
                                        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                                            {doc.label}
                                            {doc.required && <span className="text-red-500 text-sm">*</span>}
                                        </h4>
                                        {!sudahLengkap && (
                                            <p className="text-sm text-gray-500 mt-1">{doc.description}</p>
                                        )}
                                    </div>
                                </div>
                                {!sudahLengkap && (
                                    <div className="flex items-center gap-2">
                                        {doc.uploaded ? (
                                            <div className="flex items-center gap-2 text-green-600">
                                                <FaCheckCircle />
                                                <span className="text-sm font-medium">Terupload</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-yellow-600">
                                                <FaExclamationTriangle />
                                                <span className="text-sm font-medium">Belum</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                            </div>

                            {/* Drag & Drop Area */}
                            {!sudahLengkap && (
                                <div
                                    className={`relative border-2 border-dashed rounded-lg p-6 transition-all duration-200 ${dragActive === doc.field
                                        ? 'border-blue-400 bg-blue-50'
                                        : doc.uploaded
                                            ? 'border-green-300 bg-green-50'
                                            : 'border-gray-300 hover:border-gray-400'
                                        } ${uploading === doc.field ? 'opacity-50' : ''}`}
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
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                handleFileSelect(doc.field, file);
                                            }
                                        }}
                                        disabled={!isAuthorized || uploading}
                                        className="hidden"
                                    />

                                    {uploading === doc.field ? (
                                        <div className="text-center">
                                            <Spinner className="w-8 h-8 mx-auto mb-3 text-blue-600" />
                                            <p className="text-blue-600 font-medium">Mengupload file...</p>
                                            <p className="text-sm text-gray-500 mt-1">Harap tunggu</p>
                                        </div>
                                    ) : doc.uploaded ? (
                                        <div className="text-center">
                                            <FaCheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                                            <p className="text-green-600 font-medium">File sudah diupload</p>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Klik atau drop file baru untuk mengganti
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="text-center">
                                            <FaCloudUploadAlt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                            <p className="text-gray-700 font-medium mb-2">
                                                Drag & drop file PDF di sini
                                            </p>
                                            <p className="text-sm text-gray-500 mb-3">
                                                atau <span className="text-blue-600 font-medium">klik untuk memilih file</span>
                                            </p>
                                            <div className="text-xs text-gray-400 space-y-1">
                                                <p>• Maksimal ukuran: 5MB</p>
                                                <p>• Format file: PDF</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}


                            {/* Preview for uploaded files */}
                            {doc.uploaded && meeting[doc.field] && (
                                <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
                                    <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                                        <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                            Preview Dokumen
                                        </span>
                                        <a
                                            href={`/storage/${meeting[doc.field]}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                        >
                                            Lihat Fullscreen
                                        </a>
                                    </div>
                                    <div className="h-64 bg-gray-900">
                                        <iframe
                                            src={`/storage/${meeting[doc.field]}`}
                                            className="w-full h-full"
                                            title={`Preview ${doc.label}`}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Status Kelengkapan */}
                <div className="mt-8 p-5 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-3 text-sm">Status Kelengkapan Dokumen Wajib</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        {documents.filter(doc => doc.required).map((doc) => (
                            <div key={doc.field} className="flex items-center gap-2">
                                {doc.uploaded ? (
                                    <FaCheckCircle className="text-green-500 text-sm" />
                                ) : (
                                    <FaExclamationTriangle className="text-yellow-500 text-sm" />
                                )}
                                <span className={`font-medium ${doc.uploaded ? 'text-green-700' : 'text-yellow-700'}`}>
                                    {doc.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-6">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm">
                        {isComplete ? (
                            <span className="text-green-600 font-semibold flex items-center gap-2">
                                <FaCheckCircle />
                                Semua dokumen wajib sudah lengkap
                            </span>
                        ) : (
                            <span className="text-yellow-600 flex items-center gap-2">
                                <FaExclamationTriangle />
                                Lengkapi semua dokumen wajib terlebih dahulu
                            </span>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <SecondaryButton
                            onClick={onClose}
                            className="px-6 py-2"
                        >
                            Tutup
                        </SecondaryButton>
                        {!sudahLengkap && (
                            <PrimaryButton
                                onClick={handleComplete}
                                disabled={!isComplete || completing || !isAuthorized}
                                className="px-6 py-2"
                            >
                                {completing ? (
                                    <div className="flex items-center gap-2">
                                        <Spinner className="w-4 h-4" text='menyelesaikan...' />
                                    </div>
                                ) : (
                                    'Selesaikan Rapat'
                                )}
                            </PrimaryButton>
                        )}
                    </div>
                </div>
            </div>
        </Modal>
    );
}