import React from 'react';
import NotificationDashboard from './Components/NotificationDashboard';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';

export default function Index({ auth, meetings, filters }) {
    return (
        <DashboardLayout
            user={auth.user}
            header={<h1 className="font-semibold text-xl text-gray-800 leading-tight">Notifikasi Rapat</h1>}
        >
            <Head title="Notifikasi Rapat" />
            <div className="py-6">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
                    <NotificationDashboard
                        initialMeetings={meetings}
                        initialFilters={filters}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}