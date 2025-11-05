import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Checkbox from '@/Components/Checkbox';
import Spinner from '@/Components/Spinner';
import SelectInput from '@/Components/SelectInput'; // Komponen baru
import { FaUserPlus, FaUserShield, FaSitemap, FaEyeSlash, FaEye } from 'react-icons/fa';
import { FaEnvelope, FaIdCard, FaLock, FaPhone, FaUser, FaXmark } from 'react-icons/fa6';

// Komponen helper kecil untuk header section
const FormSection = ({ number, title }) => (
    <div className="flex items-center gap-2 mb-3">
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-esirad text-esirad-text text-xs font-semibold">
            {number}
        </span>
        <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
    </div>
);

export default function ModalTambahUser({ show, onClose, unitKerjas }) {
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [passwordConfirmationVisible, setPasswordConfirmationVisible] = useState(false);
    const [passwordConfirmationError, setPasswordConfirmationError] = useState('');

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        name: '',
        email: '',
        nip: '',
        phone: '',
        role: 'notulis', // Default ke notulis
        unit_kerja_id: '',
        password: '',
        password_confirmation: '',
        active: true,
    });

    useEffect(() => {
        if (data.role !== 'notulis') {
            setData('unit_kerja_id', '');
        }
    }, [data.role]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (data.password_confirmation && data.password !== data.password_confirmation) {
                setPasswordConfirmationError('Konfirmasi password tidak cocok.');
            } else {
                setPasswordConfirmationError('');
            }
        }, 200); // 500ms delay

        return () => {
            clearTimeout(timer);
        };
    }, [data.password, data.password_confirmation]);

    const submit = (e) => {
        e.preventDefault();
        post(route('pengguna.store'), {
            preserveScroll: true,
            onSuccess: () => {
                onClose(); // Tutup modal
                reset(); // Reset form
            },
        });
    };

    const handleClose = () => {
        onClose();
        reset(); // Reset form & error saat modal ditutup
        clearErrors();
    };

    const isFormValid = () => {
        if (!data.name || !data.email || !data.nip || !data.phone || !data.password || !data.password_confirmation) {
            return false;
        }

        if (data.role === 'notulis' && !data.unit_kerja_id) {
            return false;
        }

        if (data.password !== data.password_confirmation) {
            return false;
        }

        return true;
    };

    return (
        <Modal show={show} onClose={handleClose} maxWidth="xl">
            {/* Header Kuning Kustom */}

            <div className="sticky top-0 z-10 bg-esirad">
                <div className="h-20 bg-esirad"></div>
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow ring-1 ring-black/5">
                            <FaUserPlus className="text-yellow-600" />
                        </span>
                        <div>
                            <h3 className="text-lg md:text-xl font-semibold text-gray-900">Tambah Pengguna Baru</h3>
                            <p className="text-sm text-gray-700/90">Kolom bertanda * wajib diisi.</p>
                        </div>
                    </div>
                    <button type="button" onClick={handleClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-esirad">
                        {/* <i className="fa-solid fa-xmark text-lg"></i> */}
                        <FaXmark className="text-lg" />
                    </button>
                </div>
            </div>

            {/* Form */}
            <form id="addUserForm" className="p-6" onSubmit={submit} noValidate>
                {/* Section 1: Informasi Akun */}
                <FormSection number="1" title="Informasi Akun" />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 mb-6">
                    <div>
                        <InputLabel htmlFor="addName" value="Nama Lengkap *" />
                        <TextInput id="addName" name="name" value={data.name} onChange={e => setData('name', e.target.value)} required placeholder="masukkan nama lengkap"
                            icon={<FaUser className='text-gray-400' />} />
                        <InputError message={errors.name} className="mt-2" />
                    </div>
                    <div>
                        <InputLabel htmlFor="addEmail" value="Email *" />
                        <TextInput id="addEmail" name="email" type="email" value={data.email} onChange={e => setData('email', e.target.value)} required placeholder="nama@gmail.com" autoComplete="email"
                            icon={<FaEnvelope className='text-gray-400' />} />
                        <InputError message={errors.email} className="mt-2" />
                    </div>
                </div>
                
                <div className="my-6 border-t border-[#E5E7EB]"></div>

                {/* Section 2: Identitas */}
                <FormSection number="2" title="Identitas" />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 mb-6">
                    <div>
                        <InputLabel htmlFor="addNip" value="NIP *" />
                        <TextInput id="addNip" name="nip" value={data.nip} onChange={e => setData('nip', e.target.value)} required placeholder="masukkan nip"
                            icon={<FaIdCard className="text-gray-400" />} />
                        <InputError message={errors.nip} className="mt-2" />
                    </div>
                    <div>
                        <InputLabel htmlFor="addPhone" value="Nomor HP *" />
                        <TextInput id="addPhone" name="phone" type="tel" value={data.phone} onChange={e => setData('phone', e.target.value)} required placeholder="08xxxxxxxxxx"
                            icon={<FaPhone className='text-gray-400' />} />
                        <InputError message={errors.phone} className="mt-2" />
                    </div>
                </div>
                <div className="my-6 border-t border-[#E5E7EB]"></div>

                {/* Section 3: Peran & Unit Kerja */}
                <FormSection number="3" title="Peran & Unit Kerja" />
                <div className={`grid grid-cols-1 gap-5 md:grid-cols-${data.role === 'notulis' ? '2' : '1'} mb-6`}>
                    <div>
                        <InputLabel htmlFor="addRole" value="Role *" />
                        <SelectInput
                            id="addRole"
                            name="role"
                            value={data.role}
                            onChange={e => setData('role', e.target.value)}
                            required
                            icon={<FaUserShield className="text-gray-400" />}
                        >
                            <option value="admin">Admin</option>
                            <option value="notulis">Notulis</option>
                        </SelectInput>
                        <InputError message={errors.role} className="mt-2" />
                    </div>

                    {/* Logika Kondisional: Tampil HANYA jika role = 'notulis' */}
                    {data.role === 'notulis' && (
                        <div>
                            <InputLabel htmlFor="addUnitKerja" value="Unit Kerja *" />
                            <SelectInput
                                id="addUnitKerja"
                                name="unit_kerja_id"
                                value={data.unit_kerja_id}
                                onChange={e => setData('unit_kerja_id', e.target.value)}
                                required={data.role === 'notulis'}
                                icon={<FaSitemap className="text-gray-400" />}
                            >
                                <option value="">Pilih unit kerja...</option>
                                {unitKerjas.map(unit => (
                                    <option key={unit.id} value={unit.id}>{unit.nama}</option>
                                ))}
                            </SelectInput>
                            <InputError message={errors.unit_kerja_id} className="mt-2" />
                        </div>
                    )}
                </div>

                <div className="my-6 border-t border-[#E5E7EB]"></div>

                
                {/* Section 4: Keamanan */}
                <FormSection number="4" title="Keamanan" />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 mb-6">
                    <div>
                        <InputLabel htmlFor="addPassword" value="Password *" />
                        <div className="relative">
                            <TextInput
                                id="addPassword"
                                name="password"
                                type={passwordVisible ? 'text' : 'password'} // Tipe dinamis
                                value={data.password}
                                onChange={e => setData('password', e.target.value)}
                                required
                                placeholder="*********"
                                autoComplete="new-password"
                                icon={<FaLock className="text-gray-400" />}
                                className="pr-10" // Tambah padding untuk tombol
                            />
                            <button
                                type="button"
                                onClick={() => setPasswordVisible(!passwordVisible)}
                                className="absolute inset-y-0 right-2 my-1 px-3 rounded-lg text-gray-600 hover:bg-gray-100"
                            >
                                {passwordVisible ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                        <InputError message={errors.password} className="mt-2" />
                    </div>
                    <div>
                        <InputLabel htmlFor="addConfirmPassword" value="Konfirmasi Password *" />
                        <div className="relative">
                            <TextInput
                                id="addConfirmPassword"
                                name="password_confirmation"
                                type={passwordConfirmationVisible ? 'text' : 'password'} // Tipe dinamis
                                value={data.password_confirmation}
                                onChange={e => setData('password_confirmation', e.target.value)}
                                required
                                placeholder="*********"
                                autoComplete="new-password"
                                icon={<FaLock className="text-gray-400" />}
                                className="pr-10" // Tambah padding untuk tombol
                            />
                            <button
                                type="button"
                                onClick={() => setPasswordConfirmationVisible(!passwordConfirmationVisible)}
                                className="absolute inset-y-0 right-2 my-1 px-3 rounded-lg text-gray-600 hover:bg-gray-100"
                            >
                                {passwordConfirmationVisible ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                        <InputError message={passwordConfirmationError || errors.password_confirmation} className="mt-2" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="inline-flex items-center gap-3">
                            <Checkbox
                                id="addActive"
                                name="active"
                                checked={data.active}
                                onChange={e => setData('active', e.target.checked)}
                            />
                            <span className="text-sm text-gray-700">Aktifkan pengguna setelah dibuat</span>
                        </label>
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <SecondaryButton type="button" onClick={handleClose}>Batal</SecondaryButton>
                    <PrimaryButton className="justify-center" disabled={processing || !isFormValid()}>
                        {processing ? <Spinner text='Menyimpan...' /> : 'Simpan Pengguna'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}