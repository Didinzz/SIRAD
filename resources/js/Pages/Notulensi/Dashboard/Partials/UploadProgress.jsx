import React from 'react';
import { FaFileAlt, FaUsers, FaChartBar, FaCamera, FaPaperclip, FaCheck, FaTimes } from 'react-icons/fa';

const UploadProgress = ({ rapat }) => {
    const requiredDocuments = [
        {
            key: 'path_notulensi',
            label: 'Notulensi Rapat',
            icon: <FaFileAlt className="text-yellow-600" />,
            description: 'Dokumen hasil notulensi rapat',
            required: true
        },
        {
            key: 'path_daftar_hadir',
            label: 'Daftar Hadir',
            icon: <FaUsers className="text-yellow-600" />,
            description: 'Daftar peserta yang hadir',
            required: true
        },
        {
            key: 'path_laporan',
            label: 'Laporan',
            icon: <FaChartBar className="text-yellow-600" />,
            description: 'Laporan lengkap rapat',
            required: true
        },
        {
            key: 'path_foto',
            label: 'Dokumentasi Foto',
            icon: <FaCamera className="text-yellow-600" />,
            description: 'Foto kegiatan rapat',
            required: true
        }
    ];

    const optionalDocuments = [
        {
            key: 'path_lampiran_lain',
            label: 'Lampiran Lainnya',
            icon: <FaPaperclip className="text-yellow-600" />,
            description: 'Dokumen pendukung lainnya (opsional)',
            required: false
        }
    ];

    // Hitung progress hanya berdasarkan dokumen wajib
    const uploadedRequiredCount = requiredDocuments.filter(doc => rapat[doc.key]).length;
    const totalRequiredCount = requiredDocuments.length;
    const progress = (uploadedRequiredCount / totalRequiredCount) * 100;

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Progress Upload Dokumen</h3>
                    <p className="text-sm text-gray-600">Kelengkapan dokumen untuk rapat: <strong>{rapat.title}</strong></p>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">{uploadedRequiredCount}/{totalRequiredCount}</div>
                    <div className="text-sm text-gray-500">Dokumen wajib terupload</div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <span>Progress Upload (Dokumen Wajib)</span>
                    <span>{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                        className={`h-3 rounded-full ${progress === 100 ? 'bg-yellow-500' :
                            progress >= 50 ? 'bg-yellow-400' :
                                progress > 0 ? 'bg-yellow-300' : 'bg-red-400'
                            } transition-all duration-500`}
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
            </div>

            {/* Dokumen Wajib */}
            <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-4">Dokumen Wajib</h4>
                <div className="space-y-4">
                    {requiredDocuments.map((doc, index) => {
                        const isUploaded = !!rapat[doc.key];

                        return (
                            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center border border-yellow-200">
                                        {doc.icon}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{doc.label}</p>
                                        <p className="text-sm text-gray-500">{doc.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    {isUploaded ? (
                                        <>
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                                                <FaCheck className="text-xs" />
                                                Terupload
                                            </span>
                                            <button className="text-yellow-600 hover:text-yellow-800 text-sm font-medium">
                                                Lihat
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                                                <FaTimes className="text-xs" />
                                                Belum
                                            </span>
                                            <button className="text-yellow-600 hover:text-yellow-800 text-sm font-medium">
                                                Upload
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Dokumen Opsional */}
            <div>
                <h4 className="font-semibold text-gray-900 mb-4">Dokumen Opsional</h4>
                <div className="space-y-4">
                    {optionalDocuments.map((doc, index) => {
                        const isUploaded = !!rapat[doc.key];

                        return (
                            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-200">
                                        {doc.icon}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{doc.label}</p>
                                        <p className="text-sm text-gray-500">{doc.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    {isUploaded ? (
                                        <>
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                                                <FaCheck className="text-xs" />
                                                Terupload
                                            </span>
                                            <button className="text-yellow-600 hover:text-yellow-800 text-sm font-medium">
                                                Lihat
                                            </button>
                                        </>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                                            Opsional
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {progress === 100 && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2 text-green-800">
                        <FaCheck className="text-lg" />
                        <span className="font-semibold">Selamat! Semua dokumen wajib telah terupload lengkap.</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UploadProgress;