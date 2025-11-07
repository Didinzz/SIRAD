import React from 'react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { cx } from './utils';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa6';

export default function CalendarToolbar({
    title,
    currentView,
    onPrev,
    onNext,
    onToday,
    onChangeView,
    onAddClick,
}) {
    const ViewBtn = ({ id, children }) => (
        <SecondaryButton
            type="button"
            onClick={() => onChangeView?.(id)}
            className={cx(
                'text-sm',
                currentView === id ? ' text-gray-600 border-transparent' : 'hover:bg-[#F6C000] hover:text-gray-600'
            )}
            aria-pressed={currentView === id}
        >
            {children}
        </SecondaryButton>
    );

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

                <PrimaryButton
                    type="button"
                    onClick={onAddClick}
                    className="ml-2 text-sm bg-primary hover:bg-primary/90 focus:bg-primary/90"
                >
                    + Tambah Rapat
                </PrimaryButton>
            </div>
        </div>
    );
}
