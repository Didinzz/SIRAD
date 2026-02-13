import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Spinner from '@/Components/Spinner';
import { FaExclamationTriangle } from 'react-icons/fa';

export default function ModalHapusJenis({ show, onClose, data }) {
    const { delete: destroy, processing } = useForm();

    const submitDelete = (e) => {
        e.preventDefault();
        if (!data) return;

        // Perhatikan nama route-nya sesuai web.php
        destroy(route('jenis-rapat.destroy', data.id), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <form onSubmit={submitDelete} className="p-6 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaExclamationTriangle className="text-red-600 text-3xl" />
                </div>

                <h3 className="text-lg font-semibold text-gray-900">
                    Hapus Jenis Rapat
                </h3>

                <p className="text-gray-600 my-4">
                    Apakah Anda yakin ingin menghapus <br />
                    <strong className="font-bold">{data?.nama}</strong>?
                    <br /> <span className="text-xs text-red-500">Semua relasi ke AKD akan ikut terhapus.</span>
                </p>

                <div className="flex justify-center gap-3 mt-6">
                    <SecondaryButton type="button" onClick={onClose} disabled={processing}>
                        Batal
                    </SecondaryButton>

                    <PrimaryButton
                        className="justify-center !bg-red-600 hover:!bg-red-700 focus:!ring-red-500/50 text-white"
                        disabled={processing}
                    >
                        {processing ? <Spinner text='menghapus...' /> : 'Ya, Hapus'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}