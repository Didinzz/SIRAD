import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Select from 'react-select';
import { FaXmark, FaAlignLeft, FaPenToSquare } from 'react-icons/fa6';
import FormSection from '@/Components/FormSection';
import Spinner from '@/Components/Spinner';
import { FaInfoCircle } from 'react-icons/fa';
import { RiPresentationFill } from 'react-icons/ri';

export default function ModalEditJenis({ show, onClose, data: jenis, akds }) {
    const modalId = 'editJenisModal';

    const { data, setData, put, processing, errors, reset, clearErrors } = useForm({
        nama: '',
        deskripsi: '',
        akd_ids: []
    });

    const akdOptions = akds.map(akd => ({ value: akd.id, label: akd.nama }));

    // Populate Data saat Modal Dibuka
    useEffect(() => {
        if (jenis && show) {
            setData({
                nama: jenis.nama,
                deskripsi: jenis.deskripsi || '',
                // Mapping relasi AKD yang sudah ada ke array ID
                akd_ids: jenis.akds ? jenis.akds.map(a => a.id) : []
            });
            clearErrors();
        }
    }, [jenis, show]);

    const isFormValid = () => data.nama.trim() !== '';

    const submit = (e) => {
        e.preventDefault();
        put(route('jenis-rapat.update', jenis.id), {
            preserveScroll: true,
            onSuccess: () => { onClose(); } // Tidak perlu reset karena data tergantung props
        });
    };

    const handleClose = () => { onClose(); reset(); clearErrors(); };

    // Filter opsi terpilih untuk React-Select value prop (Sync ID ke Object)
    const selectedOptions = akdOptions.filter(opt => data.akd_ids.includes(opt.value));

    // Custom Style agar React-Select mirip TextInput Inertia
    const customSelectStyles = {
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

                {/* --- HEADER STICKY --- */}
                <div className="flex-none sticky top-0 z-10 bg-esirad">
                    <div className="h-20 bg-esirad"></div>
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow ring-1 ring-black/5">
                                <FaPenToSquare className="text-yellow-600" />
                            </span>
                            <div>
                                <h3 className="text-lg md:text-xl font-semibold text-gray-900">Edit Jenis Rapat</h3>
                                <p className="text-sm text-gray-700/90">Perbarui data master.</p>
                            </div>
                        </div>
                        <button onClick={handleClose} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60">
                            <FaXmark className="text-lg" />
                        </button>
                    </div>
                </div>

                {/* --- BODY SCROLLABLE --- */}
                <form id={`${modalId}Form`} className="p-6 flex-1 overflow-y-auto" onSubmit={submit}>

                    {/* Section 1: Informasi Dasar */}
                    <FormSection number="1" title="Informasi Dasar" />
                    <div className="space-y-5 mb-6">
                        <div>
                            <InputLabel htmlFor={`${modalId}_nama`} value="Nama Jenis Rapat *" />
                            <TextInput
                                id={`${modalId}_nama`}
                                value={data.nama}
                                onChange={e => setData('nama', e.target.value)}
                                className="w-full"
                                required
                                icon={<RiPresentationFill className="text-gray-400" />}
                            />
                            <InputError message={errors.nama} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor={`${modalId}_deskripsi`} value="Deskripsi (Opsional)" />
                            <TextInput
                                id={`${modalId}_deskripsi`}
                                value={data.deskripsi}
                                onChange={e => setData('deskripsi', e.target.value)}
                                className="w-full"
                                icon={<FaAlignLeft className="text-gray-400" />}
                            />
                        </div>
                    </div>

                    {/* Section 2: Relasi AKD */}
                    <FormSection number="2" title="Alat Kelengkapan Dewan" />
                    <div className="mt-4 mb-2">
                        <InputLabel value="Siapa AKD yang terikat dalam rapat" />
                        <div className="mt-1">
                            <Select
                                id={`${modalId}_akds`}
                                isMulti
                                options={akdOptions}
                                value={selectedOptions} // Bind value agar pre-selected muncul
                                onChange={(selected) => setData('akd_ids', selected.map(s => s.value))}
                                placeholder="Pilih AKD..."
                                className="text-sm"
                                styles={customSelectStyles}
                            />
                        </div>

                        <p className="text-xs text-gray-500 mt-2 flex items-start gap-1.5">
                            <FaInfoCircle className="text-blue-500 mt-0.5 shrink-0" />
                            <span>Jika dikosongkan, jenis rapat ini akan tersedia untuk <strong>SEMUA</strong> Alat Kelengkapan Dewan.</span>
                        </p>
                    </div>

                </form>

                {/* --- FOOTER FIXED --- */}
                <div className="flex-none p-6 mt-auto bg-gray-50 border-t border-gray-200">
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <SecondaryButton type="button" onClick={handleClose}>Batal</SecondaryButton>
                        <PrimaryButton
                            form={`${modalId}Form`}
                            type="submit"
                            className="justify-center"
                            disabled={processing || !isFormValid()}
                        >
                            {processing ? <Spinner text='Menyimpan...' /> : 'Simpan Perubahan'}
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </Modal>
    );
}