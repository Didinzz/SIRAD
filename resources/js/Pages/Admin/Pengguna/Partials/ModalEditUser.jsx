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
import SelectInput from '@/Components/SelectInput';
import {  FaUserShield, FaSitemap, FaEyeSlash, FaEye } from 'react-icons/fa';
import { FaEnvelope, FaIdCard, FaLock, FaPhone, FaUser, FaUserPen, FaXmark } from 'react-icons/fa6';

// Komponen helper
const FormSection = ({ number, title }) => (
    <div className="flex items-center gap-2 mb-3">
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-esirad text-esirad-text text-xs font-semibold">
            {number}
        </span>
        <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
    </div>
);

export default function ModalEditUser({ show, onClose, user, unitKerjas }) {
    const modalId = 'editUserModal';
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [passwordConfirmationVisible, setPasswordConfirmationVisible] = useState(false);
    const [passwordConfirmationError, setPasswordConfirmationError] = useState('');

    const { data, setData, patch, processing, errors, reset, clearErrors } = useForm({
        name: '',
        email: '',
        nip: '',
        phone: '',
        role: '',
        unit_kerja_id: '',
        password: '',
        password_confirmation: '',
        active: false,
        _method: 'PATCH', // Penting untuk form update
    });

    // 1. Isi Form saat modal dibuka (prop 'user' berubah)
    useEffect(() => {
        if (show && user) {
            setData({
                name: user.name || '',
                email: user.email || '',
                nip: user.nip || '',
                phone: user.phone || '',
                role: user.role || 'notulis',
                unit_kerja_id: user.unit_kerja_id || '',
                active: user.is_active,
                password: '', // Selalu kosongkan password
                password_confirmation: '',
            });
            // Hapus error validasi lama
            clearErrors();
            setPasswordConfirmationError('');
        }
    }, [show, user]); // Awasi perubahan 'show' dan 'user'

    useEffect(() => {
        if (data.role !== 'notulis') {
            setData('unit_kerja_id', '');
        }
    }, [data.role]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (data.password || data.password_confirmation) {
                if (data.password !== data.password_confirmation) {
                    setPasswordConfirmationError('Konfirmasi password tidak cocok.');
                } else {
                    setPasswordConfirmationError('');
                }
            } else {
                setPasswordConfirmationError('');
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [data.password, data.password_confirmation]);

    // 4. Submit form
    const submit = (e) => {
        e.preventDefault();
        patch(route('pengguna.update', user.id), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    // 5. Tutup modal (reset state)
    const handleClose = () => {
        onClose();
        reset();
        clearErrors();
        setPasswordVisible(false);
        setPasswordConfirmationVisible(false);
        setPasswordConfirmationError('');
    };

    const isFormValid = () => {
        if (!data.name || !data.email || !data.nip || !data.phone || !data.role) {
            return false;
        }
        if (data.role === 'notulis' && !data.unit_kerja_id) {
            return false;
        }
        if (data.password && data.password !== data.password_confirmation) {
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
                            <FaUserPen className="text-yellow-600" />
                        </span>
                        <div>
                            <h3 className="text-lg md:text-xl font-semibold text-gray-900">Edit Pengguna</h3>
                            <p className="text-sm text-gray-700/90">Perbarui data pengguna. Password opsional.</p>
                        </div>
                    </div>
                    <button type="button" onClick={handleClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-esirad">
                        <i className="fa-solid fa-xmark text-lg"></i>
                        <FaXmark className="text-lg" />
                    </button>
                </div>
            </div>

            {/* Form */}
            <form id="editUserForm" className="p-6" onSubmit={submit} noValidate>
                {/* Section 1: Informasi Akun */}
                <FormSection number="1" title="Informasi Akun" />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 mb-6">
                    <div>
                        <InputLabel htmlFor={`${modalId}_editName`} value="Nama Lengkap *" />
                        <TextInput id={`${modalId}_editName`} name="name" value={data.name} onChange={e => setData('name', e.target.value)} required
                            icon={<FaUser className='text-gray-400' />} />
                        <InputError message={errors.name} className="mt-2" />
                    </div>
                    <div>
                        <InputLabel htmlFor={`${modalId}_editEmail`} value="Email *" />
                        <TextInput id={`${modalId}_editEmail`} name="email" type="email" value={data.email} onChange={e => setData('email', e.target.value)} required
                            icon={<FaEnvelope className='text-gray-400' />} />
                        <InputError message={errors.email} className="mt-2" />
                    </div>
                </div>

                <div className="my-6 border-t border-[#E5E7EB]"></div>

                {/* Section 2: Identitas */}
                <FormSection number="2" title="Identitas" />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 mb-6">
                    <div>
                        <InputLabel htmlFor={`${modalId}_editNip`} value="NIP *" />
                        <TextInput id={`${modalId}_editNip`} name="nip" value={data.nip} onChange={e => setData('nip', e.target.value)} required
                            icon={<FaIdCard className="text-gray-400" />} />
                        <InputError message={errors.nip} className="mt-2" />
                    </div>
                    <div>
                        <InputLabel htmlFor={`${modalId}_editPhone`} value="Nomor HP *" />
                        <TextInput id={`${modalId}_editPhone`} name="phone" type="tel" value={data.phone} onChange={e => setData('phone', e.target.value)} required
                            icon={<FaPhone className='text-gray-400' />} />
                        <InputError message={errors.phone} className="mt-2" />
                    </div>
                </div>

                <div className="my-6 border-t border-[#E5E7EB]"></div>


                {/* Section 3: Peran & Unit Kerja */}
                <FormSection number="3" title="Peran & Unit Kerja" />
                <div className={`grid grid-cols-1 gap-5 md:grid-cols-${data.role === 'notulis' ? '2' : '1'} mb-6`}>
                    <div>
                        <InputLabel htmlFor={`${modalId}_editRole`} value="Role *" />
                        <SelectInput
                            id={`${modalId}_editRole`}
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

                    {data.role === 'notulis' && (
                        <div>
                            <InputLabel htmlFor={`${modalId}_editUnitKerja`} value="Unit Kerja *" />
                            <SelectInput
                                id={`${modalId}_editUnitKerja`}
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
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800 mb-5">
                    <i className="fa-solid fa-circle-info mr-2"></i>
                    Kosongkan password jika tidak ingin mengubahnya.
                </div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 mb-6">
                    <div>
                        <InputLabel htmlFor={`${modalId}_editPassword`} value="Password Baru (Opsional)" />
                        <div className="relative">
                            <TextInput
                                id={`${modalId}_editPassword`}
                                name="password"
                                type={passwordVisible ? 'text' : 'password'}
                                value={data.password}
                                onChange={e => setData('password', e.target.value)}
                                autoComplete="new-password"
                                icon={<FaLock className="text-gray-400" />}
                                className="pr-10"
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
                        <InputLabel htmlFor={`${modalId}_editConfirmPassword`} value="Konfirmasi Password" />
                        <div className="relative">
                            <TextInput
                                id={`${modalId}_editConfirmPassword`}
                                name="password_confirmation"
                                type={passwordConfirmationVisible ? 'text' : 'password'}
                                value={data.password_confirmation}
                                onChange={e => setData('password_confirmation', e.target.value)}
                                autoComplete="new-password"
                                icon={<FaLock className="text-gray-400" />}
                                className="pr-10"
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
                                id={`${modalId}_editActive`}
                                name="active"
                                checked={data.active}
                                onChange={e => setData('active', e.target.checked)}
                            />
                            <span className="text-sm text-gray-700">Pengguna aktif</span>
                        </label>
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <SecondaryButton type="button" onClick={handleClose}>Batal</SecondaryButton>
                    <PrimaryButton className="justify-center" disabled={processing || !isFormValid()}>
                        {processing ? <Spinner /> : 'Simpan Perubahan'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}