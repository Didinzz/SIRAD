import React from 'react';
import { FaLock } from 'react-icons/fa6';

export default function CalendarLegend() {
    const items = [
        {
            label: 'Draft',
            bg: 'rgba(156, 163, 175, 0.9)',
            border: 'rgba(156, 163, 175, 0.9)',
            desc: 'Masih rencana, belum final'
        },
        {
            label: 'Terjadwal',
            bg: 'rgba(246, 192, 0, 0.9)',
            border: 'rgba(246, 192, 0, 0.9)',
            desc: 'Sudah disetujui & siap dilaksanakan'
        },
        {
            label: 'Selesai',
            bg: 'rgba(22, 163, 74, 0.9)',
            border: 'rgba(22, 163, 74, 0.9)',
            desc: 'Rapat telah terlaksana'
        },
        {
            label: 'Dibatalkan',
            bg: 'rgba(220, 38, 38, 0.9)',
            border: 'rgba(220, 38, 38, 0.9)',
            desc: 'Rapat batal dilaksanakan',
            isCoret: true
        },
    ];

    return (
        <div className="bg-white p-3 rounded-lg border border-gray-200 mb-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Keterangan:</span>

                {items.map((item, index) => (
                    <div key={index} className="flex items-center gap-2" title={item.desc}>
                        <span
                            className="w-3 h-3 rounded-sm shadow-sm"
                            style={{ backgroundColor: item.bg, border: `1px solid ${item.border}` }}
                        ></span>
                        <span className={`text-xs font-medium text-gray-700 ${item.isCoret ? 'line-through decoration-red-500' : ''}`}>
                            {item.label}
                        </span>
                    </div>
                ))}
            </div>

            <div className="flex items-center gap-2 border-l pl-4 border-gray-200">
                <span className="text-[13px] text-gray-400">Info:</span>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                    <span>Tanggal kemarin</span>
                    <span>= Terkunci / Read Only</span>
                </div>
            </div>
        </div>
    );
}