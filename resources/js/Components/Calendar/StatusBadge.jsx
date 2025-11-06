export default function StatusBadge({ status }) {
    const statusConfig = {
        draft: {
            label: 'Draft',
            class: 'bg-gray-200/70 text-gray-700',
            icon: '●'
        },
        terjadwal: {
            label: 'Terjadwal',
            class: 'bg-[#F6C000]/30 text-[#b58900]',
            icon: '●'
        },
        selesai: {
            label: 'Selesai',
            class: 'bg-green-200/70 text-green-700',
            icon: '✓'
        },
        dibatalkan: {
            label: 'Dibatalkan',
            class: 'bg-red-200/70 text-red-700 line-through',
            icon: '✕'
        },
    };

    const config = statusConfig[status] || statusConfig.draft;

    return (
        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${config.class}`}>
            <span className="text-xs mr-1.5">{config.icon}</span>
            {config.label}
        </span>
    );
}