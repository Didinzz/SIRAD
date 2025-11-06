import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Spinner from '@/Components/Spinner';
import { FaExclamationTriangle } from 'react-icons/fa';

export default function ModalHapusMitra({ show, onClose, mitra }) {

    // 1. Gunakan hook useForm untuk menangani state 'processing'
    // 'delete' adalah alias untuk 'destroy'
    const { delete: destroy, processing } = useForm();

    // 2. Fungsi submit yang memanggil route 'destroy'
    const submitDelete = (e) => {
        e.preventDefault();
        if (!mitra) return;

        destroy(route('mitra.destroy', mitra.id), {
            preserveScroll: true,
            // 3. Tutup modal secara otomatis saat sukses
            onSuccess: () => onClose(),
            // onError: (errors) => { 
            //     // Error akan ditangani oleh 'flash' toast di DashboardLayout
            // }
        });
    };

    // 4. Pastikan modal reset saat ditutup (jika diperlukan)
    const handleClose = () => {
        onClose();
    };

    return (
        // Gunakan 'maxWidth="md"' agar modal tidak terlalu besar
        <Modal show={show} onClose={handleClose} maxWidth="md">

            {/* Form akan menangani submit */}
            <form onSubmit={submitDelete} className="p-6 text-center">

                {/* Ikon Header */}
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaExclamationTriangle className="text-red-600 text-3xl" />
                </div>

                {/* Judul */}
                <h3 className="text-lg font-semibold text-gray-900">
                    Hapus Mitra Eksternal
                </h3>

                {/* Peringatan */}
                <p className="text-gray-600 my-4">
                    Apakah Anda yakin ingin menghapus <br />
                    <strong className="font-bold">{mitra?.nama}</strong>?
                    <br /> Tindakan ini tidak dapat dibatalkan.
                </p>

                {/* Tombol Aksi */}
                <div className="flex justify-center gap-3 mt-6">
                    <SecondaryButton
                        type="button"
                        onClick={handleClose}
                        disabled={processing} // Nonaktifkan saat memproses
                    >
                        Batal
                    </SecondaryButton>

                    <PrimaryButton
                        // Gunakan Tailwind murni untuk mengganti warna tombol
                        className="justify-center !bg-red-600 hover:!bg-red-700 focus:!ring-red-500/50 text-white"
                        disabled={processing} // Nonaktifkan saat memproses
                    >
                        {processing ? <Spinner text='menghapus...'/> : 'Ya, Hapus'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}