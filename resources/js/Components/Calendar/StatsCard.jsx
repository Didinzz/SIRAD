export default function StatsCard({ label, value, color = 'gray' }) {
    const colorClasses = {
        blue: 'bg-blue-50/70 text-blue-700 border-blue-200',
        green: 'bg-green-50/70 text-green-700 border-green-200',
        gray: 'bg-gray-50/70 text-gray-700 border-gray-200',
        yellow: 'bg-yellow-50/70 text-yellow-700 border-yellow-200',
        red: 'bg-red-50/70 text-red-700 border-red-200',
    };

    return (
        <div className={`p-4 rounded-xl border ${colorClasses[color]}`}>
            <div className="text-sm font-medium opacity-75">{label}</div>
            <div className="text-2xl font-bold mt-1">{value}</div>
        </div>
    );
}