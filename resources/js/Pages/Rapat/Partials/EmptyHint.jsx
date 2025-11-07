import React from 'react';

export default function EmptyHint({ show }) {
    if (!show) return null;
    return (
        <div className="mt-3 rounded-lg border bg-amber-50 p-3 text-sm text-amber-900">
            Kalender siap. Tambahkan rapat dengan tombol <b>+ Tambah Rapat</b> atau isi via controller.
        </div>
    );
}
