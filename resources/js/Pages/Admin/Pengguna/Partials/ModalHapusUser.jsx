import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import  ondaryButton from '@/Components/SecondaryButton';
import Spinner from '@/Components/Spinner';
import { FaExclamationTriangle } from 'react-icons/fa';
import SecondaryButton from '@/Components/SecondaryButton';

export default function ModalHapusUser({ show, onClose, user }) {

    const { delete: destroy, processing } = useForm();

    const submitDelete = (e) => {
        e.preventDefault();
        if (!user) return;

        destroy(route('pengguna.destroy', user.id), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    const handleClose = () => {
        onClose();
    };

    return (
        <Modal show={show} onClose={handleClose} maxWidth="md">

            <form onSubmit={submitDelete} className="p-6 text-center">

                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaExclamationTriangle className="text-red-600 text-3xl" />
                </div>

                <h3 className="text-lg font-semibold text-gray-900">
                    Hapus Pengguna
                </h3>

                <p className="text-gray-600 my-4">
                    Apakah Anda yakin ingin menghapus pengguna <br />
                    <strong className="font-bold">{user?.name}</strong>?
                    <br /> Tindakan ini tidak dapat dibatalkan.
                </p>

                <div className="flex justify-center gap-3 mt-6">
                    <SecondaryButton
                        type="button"
                        onClick={handleClose}
                        disabled={processing} // Nonaktifkan saat memproses
                    >
                        Batal
                    </SecondaryButton>

                    <PrimaryButton
                        className="justify-center !bg-red-600 hover:!bg-red-700 focus:!ring-red-500/50 text-white"
                        disabled={processing} // Nonaktifkan saat memproses
                    >
                        {processing ? <Spinner text='menghapus...' /> : 'Ya, Hapus'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}