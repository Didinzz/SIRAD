// resources/js/Pages/Rapat/Partials/Components/ConfirmationModal.jsx
import React from 'react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Spinner from '@/Components/Spinner';
import { FaCalendarAlt } from 'react-icons/fa';
import { FaXmark } from 'react-icons/fa6';

export default function ConfirmationModal({
    show,
    onClose,
    onConfirm,
    eventData,
    isLoading = false
}) {
    if (!eventData) return null;

    const { title, oldTime, newTime, oldDate, newDate } = eventData;

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-esirad">
                <div className="h-20 bg-esirad"></div>
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow ring-1 ring-black/5">
                            <FaCalendarAlt className="text-yellow-600" />
                        </span>
                        <div>
                            <h3 className="text-lg md:text-xl font-semibold text-gray-900">Konfirmasi Perubahan Jadwal</h3>
                            <p className="text-sm text-gray-700/90">Pastikan perubahan jadwal sudah benar.</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-esirad"
                    >
                        <FaXmark className="text-lg" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="p-6">
                <div className="space-y-4 mb-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="font-medium text-gray-900 mb-2">Rapat:</div>
                        <div className="text-lg font-semibold text-gray-800">{title}</div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                            <div className="font-medium text-red-800 mb-3 flex items-center gap-2">
                                <span className="text-sm bg-red-100 px-2 py-1 rounded">Dari</span>
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="font-semibold text-gray-700">{oldDate}</div>
                                <div className="text-gray-600">{oldTime}</div>
                            </div>
                        </div>

                        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                            <div className="font-medium text-green-800 mb-3 flex items-center gap-2">
                                <span className="text-sm bg-green-100 px-2 py-1 rounded">Ke</span>
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="font-semibold text-gray-700">{newDate}</div>
                                <div className="text-gray-600">{newTime}</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <div className="flex items-center gap-2 text-blue-800">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm font-medium">Pastikan jadwal baru tidak bentrok dengan rapat lainnya</span>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                    <SecondaryButton
                        onClick={onClose}
                        disabled={isLoading}
                        className="px-6"
                    >
                        Batal
                    </SecondaryButton>

                    <PrimaryButton
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="justify-center px-6"
                    >
                        {isLoading ? <Spinner text='menyimpan...' /> : 'Konfirmasi Perubahan'}
                    </PrimaryButton>
                </div>
            </div>
        </Modal>
    );
}