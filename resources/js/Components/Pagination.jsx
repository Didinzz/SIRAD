import { Link } from '@inertiajs/react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

function cleanLabel(label) {
    return label.replace(/&laquo;|s&raquo;/g, '').trim();
}

function PaginationButton({ href, disabled = false, children }) {
    return (
        <Link
            href={href || '#'}
            as="button"
            disabled={disabled}
            className={`
                inline-flex items-center justify-center w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200
                border border-gray-300 text-gray-700
                ${disabled
                    ? 'text-gray-400 cursor-not-allowed bg-gray-50'
                    : 'hover:bg-gray-100 hover:border-gray-400'
                }
            `}
        >
            {children}
        </Link>
    );
}

/**
 * Komponen Nomor Halaman Modular
 */
function PageNumber({ href, active = false, children }) {
    if (active) {
        return (
            // Tombol Aktif
            <button
                disabled
                className="w-9 h-9 rounded-lg text-sm font-bold bg-esirad text-esirad-text cursor-default"
            >
                {children}
            </button>
        );
    }
    return (
        // Tombol Angka Normal
        <Link
            href={href}
            as="button"
            className="w-9 h-9 rounded-lg text-sm font-medium text-gray-700 hover:bg-yellow-50"
        >
            {children}
        </Link>
    );
}

/**
 * Komponen Paginasi Utama
 */
export default function Pagination({ links = [], meta = {}, from = 0, to = 0, total = 0 }) {
    // Jika tidak ada link atau hanya ada prev/next, jangan tampilkan
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <div className="flex items-center justify-between">
            {/* Kiri: Info "Menampilkan X sampai Y dari Z" */}
            <div className="hidden sm:block text-sm text-gray-700">
                Menampilkan
                <span className="font-semibold text-gray-900"> {from} </span>
                sampai  
                <span className="font-semibold text-gray-900"> {to} </span>
                dari
                <span className="font-semibold text-gray-900"> {total} </span>
                hasil
            </div>

            {/* Kanan: Link Paginasi */}
            <nav role="navigation" aria-label="Pagination">
                <div className="pagination flex items-center gap-2">

                    {links.map((link, index) => {

                        // 1. Render Tombol "Previous" (Link pertama)
                        if (index === 0) {
                            return (
                                <PaginationButton
                                    key="prev"
                                    href={link.url}
                                    disabled={!link.url}
                                >
                                    <FaChevronLeft className="w-3 h-3" />
                                </PaginationButton>
                            );
                        }

                        // 2. Render Tombol "Next" (Link terakhir)
                        if (index === links.length - 1) {
                            return (
                                <PaginationButton
                                    key="next"
                                    href={link.url}
                                    disabled={!link.url}
                                >
                                    <FaChevronRight className="w-3 h-3" />
                                </PaginationButton>
                            );
                        }

                        // 3. Render Elipsis "..."
                        if (link.label === '...') {
                            return <span key={`dots-${index}`} className="pagination-dots w-9 h-9 flex items-center justify-center text-gray-400">…</span>;
                        }

                        // 4. Render Tombol Angka
                        return (
                            <PageNumber
                                key={link.label}
                                href={link.url}
                                active={link.active}
                            >
                                {link.label}
                            </PageNumber>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}