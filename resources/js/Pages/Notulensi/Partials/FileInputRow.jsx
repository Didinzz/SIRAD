import React, { useState, useCallback } from 'react';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import Spinner from '@/Components/Spinner';
import { toast } from 'react-hot-toast';
import { FaFilePdf, FaCloudUploadAlt, FaTimes, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const FileInputRow = ({
    id,
    label,
    icon,
    required,
    file,
    previewUrl,
    onFileChange,
    onRemoveFile,
    error,
    isDragActive,
    uploadStatus = 'idle',
    existingFile = null,
    disabled = false
}) => {
    const [dragOver, setDragOver] = useState(false);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setDragOver(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setDragOver(false);

        if (disabled) return;

        const droppedFiles = e.dataTransfer.files;
        if (droppedFiles.length > 0) {
            const droppedFile = droppedFiles[0];
            if (droppedFile.type === 'application/pdf') {
                onFileChange(droppedFile);
            } else {
                toast.error('Hanya file PDF yang diizinkan');
            }
        }
    }, [onFileChange, disabled]);

    const handleFileInput = useCallback((e) => {
        if (disabled) return;
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            onFileChange(selectedFile);
        }
    }, [onFileChange, disabled]);

    const getStatusIcon = () => {
        if (existingFile && !file) {
            return <FaCheckCircle className="text-green-500 text-sm" />;
        }
        switch (uploadStatus) {
            case 'uploading':
                return <Spinner className="w-4 h-4" />;
            case 'success':
                return <FaCheckCircle className="text-green-500 text-sm" />;
            case 'error':
                return <FaExclamationTriangle className="text-red-500 text-sm" />;
            default:
                return null;
        }
    };

    const getStatusText = () => {
        if (existingFile && !file) {
            return <span className="text-xs text-green-600">File sudah diupload</span>;
        }
        switch (uploadStatus) {
            case 'uploading':
                return <span className="text-xs text-blue-600">Mengupload...</span>;
            case 'success':
                return <span className="text-xs text-green-600">Berhasil diupload</span>;
            case 'error':
                return <span className="text-xs text-red-600">Gagal upload</span>;
            default:
                return null;
        }
    };

    return (
        <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="flex items-center justify-between mb-3">
                <InputLabel htmlFor={id} className="font-semibold !text-sm mb-0">
                    <div className="flex items-center gap-2">
                        {icon}
                        {label} {required && <span className="text-red-500">*</span>}
                    </div>
                </InputLabel>
                <div className="flex items-center gap-2">
                    {getStatusIcon()}
                    {file && (
                        <>
                            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                                {file.name}
                            </span>
                            <button
                                type="button"
                                onClick={onRemoveFile}
                                className="text-red-500 hover:text-red-700 p-1"
                                disabled={uploadStatus === 'uploading' || disabled}
                            >
                                <FaTimes className="text-sm" />
                            </button>
                        </>
                    )}
                    {getStatusText()}
                </div>
            </div>

            {/* Area Drag & Drop */}
            <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200
                    ${dragOver || isDragActive
                        ? 'border-yellow-400 bg-yellow-50'
                        : file || existingFile
                            ? 'border-green-300 bg-green-50'
                            : 'border-gray-300 hover:border-gray-400'
                    } 
                    ${uploadStatus === 'uploading' || disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => (uploadStatus !== 'uploading' && !disabled) && document.getElementById(id).click()}
            >
                <input
                    type="file"
                    id={id}
                    onChange={handleFileInput}
                    className="hidden"
                    accept=".pdf"
                    disabled={uploadStatus === 'uploading' || disabled}
                />

                {(file || existingFile) ? (
                    <div className="flex flex-col items-center gap-2">
                        <FaFilePdf className="text-3xl text-red-500" />
                        <span className="text-sm font-medium text-gray-700">
                            {file ? file.name : existingFile.name}
                        </span>
                        {file && (
                            <span className="text-xs text-gray-500">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                        )}
                        <span className="text-xs text-blue-600 font-medium">
                            {uploadStatus === 'uploading' ? 'Mengupload...' : 'Klik untuk mengganti file'}
                        </span>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-3">
                        <FaCloudUploadAlt className="text-3xl text-gray-400" />
                        <div>
                            <p className="text-sm font-medium text-gray-700">
                                Drag & drop file PDF di sini
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                atau <span className="text-blue-600 font-medium">klik untuk memilih file</span>
                            </p>
                        </div>
                        <p className="text-xs text-gray-400">
                            Maks: 5MB • Hanya format PDF
                        </p>
                    </div>
                )}
            </div>

            {/* Preview PDF */}
            {previewUrl && (
                <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-100 px-3 py-2 border-b border-gray-200">
                        <p className="text-xs font-medium text-gray-700 flex items-center gap-1">
                            <FaFilePdf className="text-red-500" />
                            Preview PDF
                        </p>
                    </div>
                    <div className="h-64 bg-gray-900">
                        <iframe
                            src={previewUrl}
                            className="w-full h-full"
                            title={`Preview ${label}`}
                        />
                    </div>
                </div>
            )}

            {/* Preview untuk file yang sudah ada di server */}
            {existingFile && !file && existingFile.url && (
                <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-100 px-3 py-2 border-b border-gray-200 flex justify-between items-center">
                        <p className="text-xs font-medium text-gray-700 flex items-center gap-1">
                            <FaFilePdf className="text-red-500" />
                            File yang sudah diupload
                        </p>
                        <a
                            href={existingFile.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                            Lihat File
                        </a>
                    </div>
                    <div className="h-64 bg-gray-900">
                        <iframe
                            src={existingFile.url}
                            className="w-full h-full"
                            title={`Preview ${label}`}
                        />
                    </div>
                </div>
            )}

            <InputError message={error} className="mt-2" />
        </div>
    );
};

export default FileInputRow;