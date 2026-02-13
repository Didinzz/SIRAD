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
import { FaUserTie, FaSitemap, FaEnvelope, FaIdCard, FaPhone, FaUser, FaXmark } from 'react-icons/fa6';
import FormSection from '@/Components/FormSection';

// Komponen helper

export default function ModalEditAnggota({ show, onClose, anggota, alatKelengkapanDewans }) {
    const modalId = 'editAnggotaModal';

    const { data, setData, patch, processing, errors, reset, clearErrors } = useForm({
        nama: '',
        nip: '',
        email: '',
        kontak: '',
        posisi: '',
        alat_kelengkapan_dewan_id: '',
        _method: 'PATCH',
    });

    // Isi form saat modal dibuka
    useEffect(() => {
        if (show && anggota) {
            setData({
                nama: anggota.nama || '',
                nip: anggota.nip || '',
                email: anggota.email || '',
                kontak: anggota.kontak || '',
                posisi: anggota.posisi || 'Anggota',
                alat_kelengkapan_dewan_id: anggota.alat_kelengkapan_dewan_id || '',
            });
            clearErrors();
        }
    }, [show, anggota]);

    const isFormValid = () => {
        return data.nama && data.email && data.kontak && data.posisi && data.alat_kelengkapan_dewan_id;
    };

    const submit = (e) => {
        e.preventDefault();
        patch(route('anggota.update', anggota.id), { // 'peserta.update' adalah nama route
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
                                <FaUserTie className="text-yellow-600" />
                            </span>
                            <div>
                                <h3 className="text-lg md:text-xl font-semibold text-gray-900">Edit Anggota Dewan</h3>
                                <p className="text-sm text-gray-700/90">Perbarui data anggota dewan.</p>
                            </div>
                        </div>
                        <button type="button" onClick={handleClose}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60">
                            <FaXmark className="text-lg" />
                        </button>
                    </div>
                </div>

                {/* Form (Scrollable) */}
                <form id={`${modalId}Form`} className="p-6 flex-1 overflow-y-auto" onSubmit={submit} noValidate>
                    <FormSection number="1" title="Identitas Anggota Dewan" />
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 mb-6">
                        <div>
                            <InputLabel htmlFor={`${modalId}_nama`} value="Nama Lengkap *" />
                            <TextInput id={`${modalId}_nama`} value={data.nama} onChange={e => setData('nama', e.target.value)} required
                                icon={<FaUser className='text-gray-400' />} />
                            <InputError message={errors.nama} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel htmlFor={`${modalId}_email`} value="Email *" />
                            <TextInput id={`${modalId}_email`} type="email" value={data.email} onChange={e => setData('email', e.target.value)} required
                                icon={<FaEnvelope className='text-gray-400' />} />
                            <InputError message={errors.email} className="mt-2" />
                        </div>
                        <div className='md:col-span-2'>
                            <InputLabel htmlFor={`${modalId}_kontak`} value="Kontak (HP/WA) *" />
                            <TextInput id={`${modalId}_kontak`} type="tel" value={data.kontak} onChange={e => setData('kontak', e.target.value)} required
                                icon={<FaPhone className='text-gray-400' />} />
                            <InputError message={errors.kontak} className="mt-2" />
                        </div>
                    </div>

                    <FormSection number="2" title="Posisi & Unit Kerja" />
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 mb-6">
                        <div>
                            <InputLabel htmlFor={`${modalId}_posisi`} value="Posisi *" />
                            <SelectInput
                                id={`${modalId}_posisi`}
                                value={data.posisi}
                                onChange={e => setData('posisi', e.target.value)}
                                required
                            >
                                <option value="Anggota">Anggota</option>
                                <option value="Ketua">Ketua</option>
                                <option value="Wakil Ketua">Wakil Ketua</option>
                            </SelectInput>
                            <InputError message={errors.posisi} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel htmlFor={`${modalId}_akd`} value="Alat Kelengkapan Dewan (AKD) *" />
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