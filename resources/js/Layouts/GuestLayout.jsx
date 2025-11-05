import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import toast, { Toaster } from 'react-hot-toast';

export default function GuestLayout({ children }) {
    const { flash } = usePage().props;

    // Monitor 'flash' message dari Laravel dan tampilkan toast
    useEffect(() => {
        if (flash && flash.success) {
            toast.success(flash.success);
        }
        if (flash && flash.error) {
            toast.error(flash.error);
        }

    }, [flash]);

    return (
        // Terapkan bg-pattern dari app.css
        <div className="bg-pattern min-h-screen flex items-center justify-center p-4">
            {/* 1. Komponen Toaster (untuk notifikasi) */}
            <Toaster position="top-right" reverseOrder={false} />

            {/* 2. Login Card (menggantikan .login-card) */}
            <div className="login-card w-full max-w-md rounded-2xl shadow-xl p-8 relative z-10 
                           backdrop-blur-lg bg-white/95 border border-gray-200/80">

                {/* Logo dan Header */}
                <div className="text-center mb-8">
                    <div className=" flex items-center justify-center mb-2">
                        <ApplicationLogo className="w-20 h-20" />
                    </div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                        E-SIRAD <br /> DPRD Kota Gorontalo
                    </h1>
                    <p className="text-sm text-gray-600">Sistem Informasi Rapat & Dokumentasi</p>
                </div>

                {/* 3. Konten Halaman (di sinilah Login.jsx akan masuk) */}
                {children}

                {/* Footer */}
                <div className="text-center mt-8">
                    <p className="text-xs text-gray-500">
                        Hak Cipta © {new Date().getFullYear()} DPRD Kota Gorontalo
                    </p>
                </div>
            </div>
        </div>
    );
}