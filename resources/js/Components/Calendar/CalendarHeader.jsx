import StatsCard from './StatsCard';

export default function CalendarHeader({ currentYear, stats, isAdmin }) {
    return (
        <div className="flex items-center justify-between">
            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                Jadwal Rapat {currentYear}
            </h2>
            <div className="flex gap-2">
                <StatsCard
                    label="Total Rapat"
                    value={stats.total}
                    color="blue"
                />
                <StatsCard
                    label="Terjadwal"
                    value={stats.scheduled}
                    color="green"
                />
                <StatsCard
                    label="Selesai"
                    value={stats.completed}
                    color="gray"
                />
                {isAdmin && (
                    <StatsCard
                        label="Draft"
                        value={stats.draft}
                        color="yellow"
                    />
                )}
            </div>
        </div>
    );
}