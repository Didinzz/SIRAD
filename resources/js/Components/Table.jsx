import React from 'react';

// Komponen Pembungkus Utama (Wrapper)
export function TableWrapper({ children }) {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {children}
        </div>
    );
}

// Komponen Isi Tabel (termasuk overflow-x)
export function Table({ children }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse">
                {children}
            </table>
        </div>
    );
}

// Komponen Header Tabel
export function TableHead({ children }) {
    return <thead>{children}</thead>;
}

// Komponen Baris Header
export function TableHeadRow({ children }) {
    return <tr>{children}</tr>;
}

// Komponen Sel Header (th)
export function TableHeadCell({ children, className = '' }) {
    return (
        <th className={`p-4 text-left text-sm font-semibold text-gray-600 border-b border-gray-200 whitespace-nowrap uppercase tracking-wider ${className}`}
            style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)' }}
        >
            {children}
        </th>
    );
}

// Komponen Body Tabel
export function TableBody({ children }) {
    return <tbody className="divide-y divide-gray-100">{children}</tbody>;
}

// Komponen Baris Body
export function TableBodyRow({ children, className = '' }) {
    return <tr className={`hover:bg-gray-50 ${className}`}>{children}</tr>;
}

// Komponen Sel Body (td)
export function TableBodyCell({ children, className = '', colSpan }) {
    return <td colSpan={colSpan} className={`p-4 align-middle  ${className}`}>{children}</td>;
}

// Komponen Tombol Aksi (Tindakan)
export function ActionButton({ onClick, title, className, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            className={`p-2 w-8 h-8 rounded-lg transition-all duration-200 inline-flex items-center justify-center ${className}`}
        >
            {children}
        </button>
    );
}