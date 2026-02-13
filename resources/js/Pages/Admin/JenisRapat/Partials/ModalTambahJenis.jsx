import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Spinner from '@/Components/Spinner';
import Select from 'react-select';
import { FaSitemap, FaAlignLeft, FaXmark } from 'react-icons/fa6';
import FormSection from '@/Components/FormSection'; // Pastikan komponen ini ada
import { FaInfoCircle } from 'react-icons/fa';
import { RiPresentationFill } from 'react-icons/ri';

export default function ModalTambahJenis({ show, onClose, akds }) {
    const modalId = 'addJenisModal';

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        nama: '',
        deskripsi: '',
        akd_ids: []
    });

    const akdOptions = akds.map(akd => ({ value: akd.id, label: akd.nama }));

    const isFormValid = () => data.nama.trim() !== '';

    const submit = (e) => {
        e.preventDefault();
        post(route('jenis-rapat.store'), {
            preserveScroll: true,
            onSuccess: () => { onClose(); reset(); },
        });
    };

    const handleClose = () => {
        onClose();
        reset();
        clearErrors();
    };

    // Style Custom untuk React-Select agar mirip TextInput
    const customStyles = {
        control: (base, state) => ({
            ...base,
            minHeight: '42px',
            borderRadius: '0.5rem',
            borderColor: state.isFocused ? '#EAB308' : '#D1D5DB', // Yellow-500 focus
            boxShadow: state.isFocused ? '0 0 0 1px #EAB308' : 'none',
            '&:hover': { borderColor: '#EAB308' }
        }),
        menu: (base) => ({ ...base, zIndex: 9999 })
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
                                <RiPresentationFill className="text-yellow-600" />
                            </span>
                            <div>
                                <h3 className="text-lg md:text-xl font-semibold text-gray-900">Tambah Jenis Rapat</h3>
                                <p className="text-sm text-gray-700/90">Kolom bertanda * wajib diisi.</p>
                            </div>
                        </div>
                        <button type="button" onClick={handleClose}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60">
                            <FaXmark className="text-lg" />
                        </button>
                    </div>
                </div>

                {/* Form Scrollable */}
                <form id={`${modalId}Form`} className="p-6 flex-1 overflow-y-auto" onSubmit={submit} noValidate>

                    <FormSection number="1" title="Informasi Dasar" />
                    <div className="space-y-5 mb-6">
                        <div>
                            <InputLabel htmlFor={`${modalId}_nama`} value="Nama Jenis Rapat *" />
                            <TextInput
                                id={`${modalId}_nama`}
                                value={data.nama}
                                onChange={e => setData('nama', e.target.value)}
                                required
                                placeholder="Contoh: Rapat Paripurna"
                                icon={<RiPresentationFill className='text-gray-400 text-xl' />}
                            />
                            <InputError message={errors.nama} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor={`${modalId}_deskripsi`} value="Deskripsi (Opsional)" />
                            <TextInput
                                id={`${modalId}_deskripsi`}
                                value={data.deskripsi}
                                onChange={e => setData('deskripsi', e.target.value)}
                                placeholder="Keterangan singkat..."
                                icon={<FaAlignLeft className='text-gray-400' />}
                            />
                        </div>
                    </div>

                    <FormSection number="2" title="Alat Kelengkapan Dewan" />
                    <div className="space-y-5 mb-2">
                        <div>
                            <InputLabel value="Siapa AKD yang terikat dalam rapat" />
                            <div className="mt-1 relative">
                                <Select
                                    id={`${modalId}_akds`}
                                    isMulti
                                    options={akdOptions}
                                    onChange={(selected) => setData('akd_ids', selected.map(s => s.value))}
                                    placeholder="Pilih AKD..."
                                    className="text-sm"
                                    styles={customStyles}
                                />
                                {/* Icon Absolute untuk React Select (Visual Hack) */}
                                <div className="absolute top-3 left-[-28px] text-gray-400 pointer-events-none hidden md:block">
                                    {/* (Opsional) Jika ingin icon di luar input, tapi react-select agak tricky */}
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 flex items-start gap-1.5">
                                <FaInfoCircle className="text-blue-500 mt-0.5 shrink-0" />
                                <span>Jika dikosongkan, jenis rapat ini akan tersedia untuk <strong>SEMUA</strong> Alat Kelengkapan Dewan.</span>
                            </p>
                        </div>
                    </div>

                </form>

                {/* Footer Fixed */}
                <div className="flex-none p-6 mt-auto bg-gray-50 border-t border-gray-200">
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <SecondaryButton type="button" onClick={handleClose}>Batal</SecondaryButton>
                        <PrimaryButton
                            form={`${modalId}Form`}
                            type="submit"
                            className="justify-center"
                            disabled={processing || !isFormValid()}
                        >
                            {processing ? <Spinner text='Menyimpan...' /> : 'Simpan Data'}
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </Modal>
    );
}