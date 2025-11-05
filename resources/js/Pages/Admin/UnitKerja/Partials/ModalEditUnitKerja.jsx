import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Spinner from '@/Components/Spinner';
import { FaSitemap, FaXmark } from 'react-icons/fa6';

export default function ModalEditUnitKerja({ show, onClose, unitKerja }) {

    const { data, setData, patch, processing, errors, reset, clearErrors } = useForm({
        nama: '',
        _method: 'PATCH',
    });

    // Isi form saat modal dibuka
    useEffect(() => {
        if (show && unitKerja) {
            setData('nama', unitKerja.nama || '');
            clearErrors();
        }
    }, [show, unitKerja]);

    const isFormValid = () => data.nama.trim() !== '';

    const submit = (e) => {
        e.preventDefault();
        patch(route('unit-kerja.update', unitKerja.id), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    const handleClose = () => {
        onClose();
        reset();
        clearErrors();
    };

    return (
        <Modal show={show} onClose={handleClose} maxWidth="xl">
            <div className="flex flex-col h-full">

                {/* Header Kustom */}
                <div className="flex-none sticky top-0 z-10 bg-esirad">
                    <div className="h-20 bg-esirad"></div>
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow ring-1 ring-black/5">
                                <FaSitemap className="text-yellow-600" />
                            </span>
                            <div>
                                <h3 className="text-lg md:text-xl font-semibold text-gray-900">Edit Unit Kerja</h3>
                                <p className="text-sm text-gray-700/90">Perbarui nama unit kerja.</p>
                            </div>
                        </div>
                        <button type="button" onClick={handleClose}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60">
                            <FaXmark className="text-lg" />
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form id="editUnitKerjaForm" className="p-6 flex-1 overflow-y-auto" onSubmit={submit} noValidate>
                    <div>
                        <InputLabel htmlFor="editUnitNama" value="Nama Unit Kerja *" />
                        <TextInput
                            id="editUnitNama"
                            name="nama"
                            value={data.nama}
                            onChange={e => setData('nama', e.target.value)}
                            required
                            icon={<FaSitemap className='text-gray-400' />}
                        />
                        <InputError message={errors.nama} className="mt-2" />
                    </div>
                </form>

                {/* Actions (Footer) */}
                <div className="flex-none p-6 mt-auto bg-gray-50 border-t border-gray-200">
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <SecondaryButton type="button" onClick={handleClose}>Batal</SecondaryButton>
                        <PrimaryButton
                            form="editUnitKerjaForm"
                            type="submit"
                            className="justify-center"
                            disabled={processing || !isFormValid()}
                        >
                            {processing ? <Spinner text={'Menyimpan...'}/> : 'Simpan Perubahan'}
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </Modal>
    );
}