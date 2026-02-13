import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Spinner from '@/Components/Spinner';
import SelectInput from '@/Components/SelectInput';
import { FaHandshake, FaSitemap, FaXmark, FaBuildingUser, FaPhone } from 'react-icons/fa6';

export default function ModalEditMitra({ show, onClose, mitra, alatKelengkapanDewans }) {
    const modalId = 'editMitraModal';

    const { data, setData, patch, processing, errors, reset, clearErrors } = useForm({
        nama_mitra: '',
        kontak: '',
        alat_kelengkapan_dewan_id: '',
        _method: 'PATCH',
    });

    // Isi form saat modal dibuka
    useEffect(() => {
        if (show && mitra) {
            setData({
                nama_mitra: mitra.nama_mitra || '',
                kontak: mitra.kontak || '', // <-- DIGANTI
                alat_kelengkapan_dewan_id: mitra.alat_kelengkapan_dewan_id || '',
            });
            clearErrors();
        }
    }, [show, mitra]);

    const isFormValid = () => data.nama_mitra.trim() !== '' && data.alat_kelengkapan_dewan_id !== '' && data.kontak !== '';

    const submit = (e) => {
        e.preventDefault();
        patch(route('mitra.update', mitra.id), {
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
        <Modal show={show} onClose={handleClose} maxWidth="2xl" maxHeight="max-h-[90vh]">
            <div className="flex flex-col h-full">

                {/* Header Kustom */}
                <div className="flex-none sticky top-0 z-10 bg-esirad">
                    <div className="h-20 bg-esirad"></div>
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow ring-1 ring-black/5">
                                <FaBuildingUser className="text-yellow-600" />
                            </span>
                            <div>
                                <h3 className="text-lg md:text-xl font-semibold text-gray-900">Edit Mitra/Instansi</h3>
                                <p className="text-sm text-gray-700/90">Anda sedang mengedit Mitra / Instansi</p>
                            </div>
                        </div>
                        <button type="button" onClick={handleClose}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60">
                            <FaXmark className="text-lg" />
                        </button>
                    </div>
                </div>

                {/* Form (Scrollable) */}
                <form id={`${modalId}Form`} className="p-6 flex-1 overflow-y-auto space-y-5" onSubmit={submit} noValidate>
                    <div className='grid grid-cols-1 gap-5 md:grid-cols-2 mb-6'>
                        <div>
                            <InputLabel htmlFor={`${modalId}_nama_mitra`} value="Nama Mitra/Instansi *" />
                            <TextInput
                                id={`${modalId}_nama_mitra`}
                                name="nama_mitra"
                                value={data.nama_mitra}
                                onChange={e => setData('nama_mitra', e.target.value)}
                                required
                                icon={<FaBuildingUser className='text-gray-400' />}
                                isFocused={true}
                            />
                            <InputError message={errors.nama_mitra} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor={`${modalId}_kontak`} value="Kontak (Opsional)" />
                            <TextInput
                                id={`${modalId}_kontak`}
                                name="kontak"
                                type="tel"
                                value={data.kontak}
                                onChange={e => setData('kontak', e.target.value)}
                                placeholder="Cth: 08xxxxxxxxxx"
                                icon={<FaPhone className='text-gray-400' />}
                            />
                            <InputError message={errors.kontak} className="mt-2" />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor={`${modalId}_akd`} value="AKD Terkait *" />
                        <SelectInput
                            id={`${modalId}_akd`}
                            name="alat_kelengkapan_dewan_id"
                            value={data.alat_kelengkapan_dewan_id}
                            onChange={e => setData('alat_kelengkapan_dewan_id', e.target.value)}
                            required
                            icon={<FaSitemap className="text-gray-400" />}
                        >
                            <option value="">Pilih AKD...</option>
                            {alatKelengkapanDewans.map(unit => (
                                <option key={unit.id} value={unit.id}>{unit.nama}</option>
                            ))}
                        </SelectInput>
                        <InputError message={errors.alat_kelengkapan_dewan_id} className="mt-2" />
                    </div>
                </form>

                {/* Actions (Footer) */}
                <div className="flex-none p-6 mt-auto bg-gray-50 border-t border-gray-200">
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <SecondaryButton type="button" onClick={handleClose}>Batal</SecondaryButton>
                        <PrimaryButton
                            form={`${modalId}Form`}
                            type="submit"
                            className="justify-center"
                            disabled={processing || !isFormValid()}
                        >
                            {processing ? <Spinner /> : 'Simpan Perubahan'}
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </Modal>
    );
}