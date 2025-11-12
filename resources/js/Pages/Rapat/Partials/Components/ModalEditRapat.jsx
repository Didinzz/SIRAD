import { useEffect, useState } from 'react';
import { useForm, router } from '@inertiajs/react';
import Select from 'react-select';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Spinner from '@/Components/Spinner';
import SelectInput from '@/Components/SelectInput';
import { FaXmark, FaPlus, FaTrash  } from 'react-icons/fa6';
import { FaMapMarkerAlt, FaFileAlt, FaExclamationTriangle, FaHeading } from 'react-icons/fa';
import FormSection from '@/Components/FormSection';
import toast from 'react-hot-toast';
import { SiGooglecalendar } from 'react-icons/si';

export default function ModalEditRapat({
    show,
    onClose,
    event,
    alatKelengkapanDewans,
    anggotaDewans,
    mitraEksternals,
    notulis,
    auth
}) {
    // Mapping jenis rapat ke AKD yang sesuai
    const jenisRapatMapping = {
        'Rapat Paripurna DPRD': null,
        'Rapat Banmus': ['Banmus'],
        'Rapat Banggar': ['Banggar'],
        'Rapat Bapemperda': ['Bapemperda'],
        'Rapat Konsultasi': null,
        'Rapat Komisi 1': ['Komisi 1'],
        'Rapat Komisi 2': ['Komisi 2'],
        'Rapat Komisi 3': ['Komisi 3'],
        'Rapat Gabungan Komisi': ['Komisi 1', 'Komisi 2', 'Komisi 3'],
        'Rapat Pansus dan Panja': null,
        'Rapat Badan Kehormatan': ['Badan Kehormatan'],
        'Rapat Pimpinan': ['Pimpinan']
    };

    const { data, setData, put, processing, errors, reset, clearErrors } = useForm({
        title: '',
        description: '',
        jenis: '',
        status: '',
        confidentiality: '',
        start_at: '',
        end_at: '',
        location: '',
        notulis_id: '',
        peserta_groups: []
    });

    const [filteredAkd, setFilteredAkd] = useState([]);
    const [filteredAnggota, setFilteredAnggota] = useState({});
    const [filteredMitra, setFilteredMitra] = useState({});
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Fungsi helper untuk format tanggal
    const formatToDateTimeLocal = (date) => {
        if (!date || isNaN(date.getTime())) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    // Validasi waktu seperti di ModalTambahRapat
    const getMinStartDateTime = () => {
        const now = new Date();
        const currentHour = now.getHours();

        // Jika sudah lewat jam 16:00 (4 PM), set ke besok jam 08:00
        if (currentHour >= 16) {
            now.setDate(now.getDate() + 1);
            now.setHours(8, 0, 0, 0);
        } else {
            // Jika sebelum jam 08:00, set ke hari ini jam 08:00
            if (currentHour < 8) {
                now.setHours(8, 0, 0, 0);
            }
            // Jika antara 08:00 - 16:00, bisa pilih waktu sekarang
        }

        return formatToDateTimeLocal(now);
    };

    const getMinEndDateTime = () => {
        if (!data.start_at) return '';

        try {
            const startDate = new Date(data.start_at);
            if (isNaN(startDate.getTime())) return '';

            // End time minimal 30 menit setelah start time
            startDate.setMinutes(startDate.getMinutes() + 30);

            return formatToDateTimeLocal(startDate);
        } catch (error) {
            console.error('Error in getMinEndDateTime:', error);
            return '';
        }
    };

    // Validasi waktu mulai
    const handleStartDateChange = (value) => {
        if (!value) {
            setData('start_at', '');
            return;
        }

        try {
            const selectedDate = new Date(value);
            if (isNaN(selectedDate.getTime())) {
                setData('start_at', '');
                return;
            }

            const selectedHour = selectedDate.getHours();
            const selectedMinutes = selectedDate.getMinutes();

            // Validasi jam harus antara 08:00 - 16:00
            if (selectedHour < 8) {
                // Jika sebelum jam 08:00, set ke 08:00
                selectedDate.setHours(8, 0, 0, 0);
                const formatted = formatToDateTimeLocal(selectedDate);
                setData('start_at', formatted);
                toast.error('Waktu rapat tidak boleh sebelum jam 08:00. Otomatis diset ke 08:00.');
                return;
            } else if (selectedHour >= 16) {
                // Jika setelah atau sama dengan jam 16:00, set ke 16:00
                selectedDate.setHours(16, 0, 0, 0);
                const formatted = formatToDateTimeLocal(selectedDate);
                setData('start_at', formatted);
                toast.error('Waktu rapat tidak boleh setelah jam 16:00. Otomatis diset ke 16:00.');
                return;
            }

            setData('start_at', value);

            // Reset end_at jika ada dan lebih kecil dari start_at
            if (data.end_at && new Date(data.end_at) <= selectedDate) {
                setData('end_at', '');
            }
        } catch (error) {
            console.error('Error in handleStartDateChange:', error);
            toast.error('Format waktu tidak valid');
        }
    };

    // Validasi waktu selesai
    const handleEndDateChange = (value) => {
        if (!value) {
            setData('end_at', '');
            return;
        }

        try {
            if (!data.start_at) {
                toast.error('Silakan pilih waktu mulai terlebih dahulu.');
                return;
            }

            const startDate = new Date(data.start_at);
            const endDate = new Date(value);

            if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                toast.error('Format waktu tidak valid');
                return;
            }

            // Validasi end_at harus setelah start_at
            if (endDate <= startDate) {
                toast.error('Waktu selesai harus setelah waktu mulai.');
                return;
            }

            const endHour = endDate.getHours();
            const endMinutes = endDate.getMinutes();

            // Validasi jam selesai harus antara 08:00 - 16:00
            if (endHour < 8) {
                endDate.setHours(8, 0, 0, 0);
                const formatted = formatToDateTimeLocal(endDate);
                setData('end_at', formatted);
                toast.error('Waktu selesai tidak boleh sebelum jam 08:00. Otomatis diset ke 08:00.');
                return;
            } else if (endHour >= 16) {
                // Jika jam sama dengan 16:00 masih diperbolehkan, tapi jika lebih dari 16:00 tidak
                if (endHour > 16 || (endHour === 16 && endMinutes > 0)) {
                    endDate.setHours(16, 0, 0, 0);
                    const formatted = formatToDateTimeLocal(endDate);
                    setData('end_at', formatted);
                    toast.error('Waktu selesai tidak boleh setelah jam 16:00. Otomatis diset ke 16:00.');
                    return;
                }
            }

            setData('end_at', value);
        } catch (error) {
            console.error('Error in handleEndDateChange:', error);
            toast.error('Format waktu tidak valid');
        }
    };

    // Isi form dengan data event saat modal dibuka
    useEffect(() => {
        if (event && show) {
            // Bersihkan data peserta_groups yang kosong sebelum mengisi
            const cleanPesertaGroups = (event.extendedProps?.peserta_groups || [])
                .filter(group =>
                    group.alat_kelengkapan_dewan_id &&
                    (group.anggota_ids?.length > 0 || group.mitra_ids?.length > 0)
                )
                .map(group => ({
                    alat_kelengkapan_dewan_id: group.alat_kelengkapan_dewan_id || '',
                    anggota_ids: group.anggota_ids || [],
                    mitra_ids: group.mitra_ids || []
                }));

            setData({
                title: event.title || '',
                description: event.extendedProps?.description || '',
                jenis: event.extendedProps?.jenis || '',
                status: event.extendedProps?.status || 'draft',
                confidentiality: event.extendedProps?.confidentiality || 'terbuka',
                start_at: event.start ? formatToDateTimeLocal(new Date(event.start)) : '',
                end_at: event.end ? formatToDateTimeLocal(new Date(event.end)) : '',
                location: event.extendedProps?.location || '',
                notulis_id: event.extendedProps?.notulis_id || '',
                peserta_groups: cleanPesertaGroups.length > 0 ? cleanPesertaGroups : [{
                    alat_kelengkapan_dewan_id: '',
                    anggota_ids: [],
                    mitra_ids: []
                }]
            });

            // Filter AKD berdasarkan jenis rapat
            if (event.extendedProps?.jenis) {
                filterAkdByJenis(event.extendedProps.jenis);
            }
        }
    }, [event, show]);

    // Filter AKD berdasarkan jenis rapat
    const filterAkdByJenis = (jenis) => {
        const allowedAkd = jenisRapatMapping[jenis];

        if (allowedAkd === null) {
            setFilteredAkd(alatKelengkapanDewans);
        } else {
            const filtered = alatKelengkapanDewans.filter(akd =>
                allowedAkd.includes(akd.nama)
            );
            setFilteredAkd(filtered);
        }
    };

    // Filter AKD saat jenis rapat berubah
    useEffect(() => {
        if (data.jenis) {
            filterAkdByJenis(data.jenis);
        } else {
            setFilteredAkd([]);
        }
    }, [data.jenis]);

    // Filter anggota dan mitra berdasarkan AKD yang dipilih di setiap group
    useEffect(() => {
        const newFilteredAnggota = {};
        const newFilteredMitra = {};

        data.peserta_groups.forEach((group, index) => {
            if (group.alat_kelengkapan_dewan_id) {
                newFilteredAnggota[index] = anggotaDewans.filter(
                    anggota => anggota.alat_kelengkapan_dewan_id === parseInt(group.alat_kelengkapan_dewan_id)
                );
                newFilteredMitra[index] = mitraEksternals.filter(
                    mitra => mitra.alat_kelengkapan_dewan_id === parseInt(group.alat_kelengkapan_dewan_id)
                );
            } else {
                newFilteredAnggota[index] = [];
                newFilteredMitra[index] = [];
            }
        });

        setFilteredAnggota(newFilteredAnggota);
        setFilteredMitra(newFilteredMitra);
    }, [data.peserta_groups]);

    // Tambah group peserta baru
    const addPesertaGroup = () => {
        setData('peserta_groups', [
            ...data.peserta_groups,
            {
                alat_kelengkapan_dewan_id: '',
                anggota_ids: [],
                mitra_ids: []
            }
        ]);
    };

    // Hapus group peserta
    const removePesertaGroup = (index) => {
        const newGroups = data.peserta_groups.filter((_, i) => i !== index);
        setData('peserta_groups', newGroups);
    };

    // Update group peserta
    const updatePesertaGroup = (index, field, value) => {
        const newGroups = [...data.peserta_groups];
        newGroups[index][field] = value;

        // Jika mengubah AKD, reset pilihan anggota dan mitra
        if (field === 'alat_kelengkapan_dewan_id') {
            newGroups[index].anggota_ids = [];
            newGroups[index].mitra_ids = [];
        }

        setData('peserta_groups', newGroups);
    };

    // Prepare options for react-select
    const getAnggotaOptions = (groupIndex) => {
        return (filteredAnggota[groupIndex] || []).map(anggota => ({
            value: anggota.id,
            label: `${anggota.nama} - ${anggota.posisi}`
        }));
    };

    const getMitraOptions = (groupIndex) => {
        return (filteredMitra[groupIndex] || []).map(mitra => ({
            value: mitra.id,
            label: mitra.nama_mitra
        }));
    };

    const submit = (e) => {
        e.preventDefault();

        if (!event?.id) {
            toast.error('Event ID tidak valid');
            return;
        }

        // Bersihkan data sebelum dikirim - hapus kelompok yang tidak valid
        const cleanPesertaGroups = data.peserta_groups
            .filter(group =>
                group.alat_kelengkapan_dewan_id &&
                (group.anggota_ids.length > 0 || group.mitra_ids.length > 0)
            )
            .map(group => ({
                alat_kelengkapan_dewan_id: group.alat_kelengkapan_dewan_id,
                anggota_ids: group.anggota_ids || [],
                mitra_ids: group.mitra_ids || []
            }));

        // Jika tidak ada kelompok yang valid, set array kosong
        const finalPesertaGroups = cleanPesertaGroups.length > 0 ? cleanPesertaGroups : [];

        // Update data dengan kelompok yang sudah dibersihkan
        setData('peserta_groups', finalPesertaGroups);

        put(route('rapat.update', event.id), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                reset();
            },
            onError: (errors) => {
                console.error('Error updating rapat:', errors);
                toast.error('Gagal memperbarui rapat. Periksa kembali input Anda.');
            }
        });
    };

    // Fungsi untuk menghapus rapat
    const handleDelete = () => {
        if (!event?.id) {
            toast.error('Event ID tidak valid');
            return;
        }

        setIsDeleting(true);

        router.delete(route('rapat.destroy', event.id), {
            preserveScroll: true,
            onSuccess: () => {
                setIsDeleting(false);
                setShowDeleteConfirm(false);
                onClose();
            },
            onError: () => {
                setIsDeleting(false);
                toast.error('Gagal menghapus rapat.');
            }
        });
    };

    const handleClose = () => {
        onClose();
        reset();
        clearErrors();
    };

    const isFormValid = () => {
        if (!data.title || !data.jenis || !data.start_at || !data.location) {
            return false;
        }

        // Validasi minimal satu peserta group harus diisi
        const hasValidGroup = data.peserta_groups.some(group =>
            group.alat_kelengkapan_dewan_id &&
            (group.anggota_ids.length > 0 || group.mitra_ids.length > 0)
        );

        return hasValidGroup;
    };

    // Cek apakah user adalah admin (hanya admin yang bisa menghapus)
    const isAdmin = auth?.user?.role === 'admin';

    return (
        <>
            <Modal show={show} onClose={handleClose} maxWidth="2xl">
                {/* Header */}
                <div className="sticky top-0 z-10 bg-esirad">
                    <div className="h-16 bg-esirad"></div>
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 shadow ring-1 ring-black/5">
                                <SiGooglecalendar className="text-yellow-600 text-xl" />
                            </span>
                            <div>
                                <h3 className="text-base md:text-lg font-semibold text-gray-900">Edit Rapat</h3>
                                <p className="text-xs text-gray-700/90">Perbarui informasi rapat.</p>
                            </div>
                        </div>
                        <button type="button" onClick={handleClose}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-700 hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-esirad">
                            <FaXmark className="text-base" />
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form className="p-5 max-h-[calc(100vh-8rem)] overflow-y-auto" onSubmit={submit} noValidate>
                    {/* Section 1: Informasi Rapat */}
                    <FormSection number="1" title="Informasi Rapat" />
                    <div className="grid grid-cols-1 gap-4 mb-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="title" value="Judul Rapat *" />
                                <TextInput
                                    id="title"
                                    name="title"
                                    value={data.title}
                                    onChange={e => setData('title', e.target.value)}
                                    required
                                    placeholder="Masukkan judul rapat"
                                    icon={<FaHeading className='text-gray-400' />}
                                />
                                <InputError message={errors.title} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="jenis" value="Jenis Rapat *" />
                                <SelectInput
                                    id="jenis"
                                    name="jenis"
                                    value={data.jenis}
                                    onChange={e => setData('jenis', e.target.value)}
                                    required
                                    icon={<FaFileAlt className="text-gray-400" />}
                                >
                                    <option value="" disabled>Pilih jenis rapat...</option>
                                    {Object.keys(jenisRapatMapping).map(jenis => (
                                        <option key={jenis} value={jenis}>{jenis}</option>
                                    ))}
                                </SelectInput>
                                <InputError message={errors.jenis} className="mt-1" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="description" value="Deskripsi" />
                            <textarea
                                id="description"
                                name="description"
                                value={data.description}
                                onChange={e => setData('description', e.target.value)}
                                rows="2"
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-esirad focus:ring-esirad text-sm"
                                placeholder="Masukkan deskripsi rapat"
                            />
                            <InputError message={errors.description} className="mt-1" />
                        </div>
                    </div>

                    <div className="my-4 border-t border-[#E5E7EB]"></div>

                    {/* Section 2: Waktu & Tempat */}
                    <FormSection number="2" title="Waktu & Tempat" />
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 mb-5">
                        <div>
                            <InputLabel htmlFor="start_at" value="Waktu Mulai *" />
                            <TextInput
                                id="start_at"
                                name="start_at"
                                type="datetime-local"
                                value={data.start_at}
                                onChange={e => handleStartDateChange(e.target.value)}
                                min={getMinStartDateTime()}
                                required
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Jam rapat hanya antara 08:00 - 16:00
                            </p>
                            <InputError message={errors.start_at} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="end_at" value="Waktu Selesai" />
                            <TextInput
                                id="end_at"
                                name="end_at"
                                type="datetime-local"
                                value={data.end_at}
                                onChange={e => handleEndDateChange(e.target.value)}
                                min={getMinEndDateTime()}
                                disabled={!data.start_at}
                                className={!data.start_at ? 'opacity-50 cursor-not-allowed' : ''}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Jam rapat hanya antara 08:00 - 16:00
                            </p>
                            <InputError message={errors.end_at} className="mt-1" />
                        </div>

                        <div className="md:col-span-2">
                            <InputLabel htmlFor="location" value="Lokasi *" />
                            <TextInput
                                id="location"
                                name="location"
                                value={data.location}
                                onChange={e => setData('location', e.target.value)}
                                required
                                placeholder="Masukkan lokasi rapat"
                                icon={<FaMapMarkerAlt className='text-gray-400' />}
                            />
                            <InputError message={errors.location} className="mt-1" />
                        </div>
                    </div>

                    <div className="my-4 border-t border-[#E5E7EB]"></div>

                    {/* Section 3: Status & Kerahasiaan */}
                    <FormSection number="3" title="Status & Kerahasiaan" />
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-5">
                        <div>
                            <InputLabel htmlFor="status" value="Status *" />
                            <SelectInput
                                id="status"
                                name="status"
                                value={data.status}
                                onChange={e => setData('status', e.target.value)}
                                required
                            >
                                <option value="draft">Draft</option>
                                <option value="terjadwal">Terjadwal</option>
                                <option value="selesai">Selesai</option>
                                <option value="dibatalkan">Dibatalkan</option>
                            </SelectInput>
                            <InputError message={errors.status} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="confidentiality" value="Kerahasiaan *" />
                            <SelectInput
                                id="confidentiality"
                                name="confidentiality"
                                value={data.confidentiality}
                                onChange={e => setData('confidentiality', e.target.value)}
                                required
                            >
                                <option value="terbuka">Terbuka</option>
                                <option value="terbatas">Terbatas</option>
                                <option value="rahasia">Rahasia</option>
                            </SelectInput>
                            <InputError message={errors.confidentiality} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="notulis_id" value="Notulis" />
                            <select
                                id="notulis_id"
                                name="notulis_id"
                                value={data.notulis_id}
                                onChange={e => setData('notulis_id', e.target.value)}
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-esirad focus:ring-esirad text-sm"
                            >
                                <option value="">Pilih notulis...</option>
                                {notulis.map(user => (
                                    <option key={user.id} value={user.id}>
                                        {user.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.notulis_id} className="mt-1" />
                        </div>
                    </div>

                    <div className="my-4 border-t border-[#E5E7EB]"></div>

                    {/* Section 4: Peserta Rapat */}
                    <FormSection number="4" title="Peserta Rapat" />

                    {!data.jenis && (
                        <div className="mb-5 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-xs text-blue-800">
                                Silakan pilih jenis rapat terlebih dahulu untuk menambahkan peserta.
                            </p>
                        </div>
                    )}

                    {data.jenis && (
                        <>
                            {data.peserta_groups.map((group, index) => (
                                <div key={index} className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                                    <div className="flex items-center justify-between mb-3">
                                        <h4 className="font-medium text-gray-700 text-sm">
                                            Kelompok Peserta {index + 1}
                                        </h4>
                                        {data.peserta_groups.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removePesertaGroup(index)}
                                                className="text-red-600 hover:text-red-800 flex items-center gap-1 text-xs"
                                            >
                                                <FaTrash className="text-xs" /> Hapus
                                            </button>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        {/* Pilih AKD */}
                                        <div>
                                            <InputLabel value="Pilih AKD *" className="text-sm" />
                                            <SelectInput
                                                value={group.alat_kelengkapan_dewan_id}
                                                onChange={e => updatePesertaGroup(index, 'alat_kelengkapan_dewan_id', e.target.value)}
                                                required
                                                className="text-sm"
                                            >
                                                <option value="">Pilih AKD...</option>
                                                {filteredAkd.map(akd => (
                                                    <option key={akd.id} value={akd.id}>{akd.nama}</option>
                                                ))}
                                            </SelectInput>
                                        </div>

                                        {/* Pilih Anggota Dewan */}
                                        {group.alat_kelengkapan_dewan_id && (
                                            <>
                                                <div>
                                                    <InputLabel value="Anggota Dewan" className="text-sm" />
                                                    <Select
                                                        isMulti
                                                        options={getAnggotaOptions(index)}
                                                        value={getAnggotaOptions(index).filter(opt =>
                                                            group.anggota_ids.includes(opt.value)
                                                        )}
                                                        onChange={(selected) =>
                                                            updatePesertaGroup(index, 'anggota_ids', selected ? selected.map(s => s.value) : [])
                                                        }
                                                        placeholder="Pilih anggota dewan..."
                                                        className="text-sm"
                                                        styles={{
                                                            control: (base) => ({
                                                                ...base,
                                                                minHeight: '38px',
                                                                fontSize: '0.875rem'
                                                            })
                                                        }}
                                                    />
                                                </div>

                                                {/* Pilih Mitra Eksternal */}
                                                <div>
                                                    <InputLabel value="Mitra Eksternal" className="text-sm" />
                                                    <Select
                                                        isMulti
                                                        options={getMitraOptions(index)}
                                                        value={getMitraOptions(index).filter(opt =>
                                                            group.mitra_ids.includes(opt.value)
                                                        )}
                                                        onChange={(selected) =>
                                                            updatePesertaGroup(index, 'mitra_ids', selected ? selected.map(s => s.value) : [])
                                                        }
                                                        placeholder="Pilih mitra eksternal..."
                                                        className="text-sm"
                                                        styles={{
                                                            control: (base) => ({
                                                                ...base,
                                                                minHeight: '38px',
                                                                fontSize: '0.875rem'
                                                            })
                                                        }}
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {/* Tombol Tambah Peserta */}
                            <button
                                type="button"
                                onClick={addPesertaGroup}
                                className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-esirad hover:text-esirad transition-colors flex items-center justify-center gap-2 text-sm"
                            >
                                <FaPlus className="text-xs" /> Tambah Kelompok Peserta
                            </button>
                        </>
                    )}

                    {/* Actions */}
                    <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                        <div>
                            {isAdmin && (
                                <button
                                    type="button"
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors flex items-center gap-2"
                                >
                                    <FaTrash className="text-sm" /> Hapus Rapat
                                </button>
                            )}
                        </div>
                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <SecondaryButton type="button" onClick={handleClose}>Batal</SecondaryButton>
                            <PrimaryButton className="justify-center" disabled={processing || !isFormValid()}>
                                {processing ? <Spinner text='Menyimpan...' /> : 'Simpan Perubahan'}
                            </PrimaryButton>
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Modal Konfirmasi Hapus */}
            <Modal show={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} maxWidth="md">
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                            <FaExclamationTriangle className="h-6 w-6 text-red-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-medium text-gray-900">Hapus Rapat</h3>
                            <p className="text-sm text-gray-500">
                                Apakah Anda yakin ingin menghapus rapat ini?
                            </p>
                        </div>
                    </div>

                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                        <div className="flex items-start gap-3">
                            <FaExclamationTriangle className="text-red-500 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-medium text-red-800">Tindakan ini tidak dapat dibatalkan</p>
                                <p className="text-sm text-red-700 mt-1">
                                    Semua data rapat termasuk peserta dan catatan akan dihapus secara permanen.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <SecondaryButton
                            onClick={() => setShowDeleteConfirm(false)}
                            disabled={isDeleting}
                        >
                            Batal
                        </SecondaryButton>
                        <button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="inline-flex items-center px-4 py-2 bg-red-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 active:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition ease-in-out duration-150 disabled:opacity-50"
                        >
                            {isDeleting ? <Spinner text='Menghapus...' /> : 'Hapus Rapat'}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}