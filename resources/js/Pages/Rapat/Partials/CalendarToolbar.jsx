import React from 'react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { cx } from './Utils/Utils';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa6';
import { SiGooglecalendar } from "react-icons/si";

export default function CalendarToolbar({
    title,
    currentView,
    onPrev,
    onNext,
    onToday,
    onChangeView,
    onAddClick,
    canAddEvent
}) {
    // Alternatif: Gunakan PrimaryButton untuk state aktif
    const ViewBtn = ({ id, children }) => {
        const isActive = currentView === id;

        if (isActive) {
            return (
                <PrimaryButton
                    type="button"
                    onClick={() => onChangeView?.(id)}
                    className="text-sm bg-primary hover:bg-primary/90 focus:bg-primary/90 font-semibold btn-transition"
                    aria-pressed={true}
                >
                    {children}
                </PrimaryButton>
            );
        }

        return (
            <SecondaryButton
                type="button"
                onClick={() => onChangeView?.(id)}
                className="text-sm hover:bg-[#F6C000] hover:text-gray-800 font-semibold transition-colors"
                aria-pressed={false}
            >
                {children}
            </SecondaryButton>
        );
    };

    return (
        <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between bg-white rounded-lg p-4">
            <div className="flex items-center gap-2">
                <SecondaryButton type="button" onClick={onPrev} className="text-sm" aria-label="Sebelumnya">
                    <FaArrowLeft />
                </SecondaryButton>

                <PrimaryButton
                    type="button"
                    onClick={onToday}
                    className="text-sm bg-primary hover:bg-primary/90 focus:bg-primary/90"
                >
                    Hari Ini
                </PrimaryButton>

                <SecondaryButton type="button" onClick={onNext} className="text-sm" aria-label="Berikutnya">
                    <FaArrowRight />
                </SecondaryButton>
            </div>

            <h1 className="text-xl font-semibold text-gray-900">{title || 'Kalender Rapat'}</h1>

            <div className="flex items-center gap-2">
                <ViewBtn id="dayGridMonth">Bulan</ViewBtn>
                <ViewBtn id="timeGridWeek">Minggu</ViewBtn>
                <ViewBtn id="timeGridDay">Hari</ViewBtn>

                {canAddEvent && (
                    <PrimaryButton
                        type="button"
                        onClick={onAddClick}
                        className="ml-2 text-sm bg-primary hover:bg-primary/90 focus:bg-primary/90 flex items-center gap-1 justify-center">
                        <SiGooglecalendar />  Tambah Rapat
                    </PrimaryButton>
                )}
            </div>
        </div>
    );
}
