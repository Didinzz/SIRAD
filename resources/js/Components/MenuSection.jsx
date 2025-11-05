export default function MenuSection({ label, isCollapsed, children }) {
    return (
        <div className="menu-section mb-4">
            {/* Label section: disembunyikan jika collapsed */}
            <h3
                className={`px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider ${isCollapsed ? 'hidden' : 'block'
                    }`}
            >
                {label}
            </h3>
            {/* Menampilkan semua link (children) */}
            <div className="space-y-2">
                {children}
            </div>
        </div>
    );
}