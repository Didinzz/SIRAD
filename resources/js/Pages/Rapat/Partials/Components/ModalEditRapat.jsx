import { useEffect, useState, useMemo } from 'react'; // Tambahkan useMemo
import { useForm, router } from '@inertiajs/react';
import Select from 'react-select';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import SelectInput from '@/Components/SelectInput';
import { FaXmark, FaPlus, FaTrash, FaHeading } from 'react-icons/fa6';
import { FaExclamationTriangle, FaMapMarkerAlt } from 'react-icons/fa'
import FormSection from '@/Components/FormSection';
import toast from 'react-hot-toast';
import { SiGooglecalendar } from 'react-icons/si';
import Spinner from '@/Components/Spinner';
import DateTimePicker from '@/Components/DateTimePicker';
import { RiPresentationFill } from 'react-icons/ri';

export default function ModalEditRapat({
    show,
    onClose,
    event,
    alatKelengkapanDewans = [],
    anggotaDewans = [],
    mitraEksternals = [],
    notulis = [],
    jenisRapatList = [],
    auth
}) {
    const modalId = 'editRapatModal';

    const { data, setData, put, processing, reset } = useForm({
        title: '',
        description: '',
        jenis_rapat_id: '',
        status: '',
        confidentiality: '',
        start_at: '',
        end_at: '',
        location: '',
        notulis_id: '',
        peserta_groups: []
    });


    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // --- HELPER: Format Waktu ---
    const formatToDateTimeLocal = (date) => {
        if (!date) return '';
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    const getMinStartDateTime = () => {
        const now = new Date();
        if (now.getHours() >= 16) {
            now.setDate(now.getDate() + 1);
            now.setHours(8, 0, 0, 0);
        } else if (now.getHours() < 8) {
            now.setHours(8, 0, 0, 0);
        }
        return formatToDateTimeLocal(now);
    };

    useEffect(() => {
        // Cek event?.id agar tidak loop jika object event dibuat ulang tapi isinya sama
        if (show && event?.id) {
            const cleanGroups = (event.extendedProps?.peserta_groups || []).map(group => ({
                alat_kelengkapan_dewan_id: group.alat_kelengkapan_dewan_id || '',
                anggota_ids: Array.isArray(group.anggota_ids) ? group.anggota_ids : [],
                mitra_ids: Array.isArray(group.mitra_ids) ? group.mitra_ids : []
            }));

            setData({
                title: event.title || '',
                description: event.extendedProps?.description || '',
                jenis_rapat_id: event.extendedProps?.jenis_rapat_id || '',
                status: event.extendedProps?.status || 'draft',
                confidentiality: event.extendedProps?.confidentiality || 'terbuka',
                start_at: event.start ? formatToDateTimeLocal(event.start) : '',
                end_at: event.end ? formatToDateTimeLocal(event.end) : '',
                location: event.extendedProps?.location || '',
                notulis_id: event.extendedProps?.notulis_id || '',
                peserta_groups: cleanGroups.length > 0 ? cleanGroups : [{ alat_kelengkapan_dewan_id: '', anggota_ids: [], mitra_ids: [] }]
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, event?.id]); // KUNCI: Dependency hanya pada ID event

    const filteredAkd = useMemo(() => {
        if (!data.jenis_rapat_id) return [];

        const selectedJenis = jenisRapatList.find(j => String(j.id) === String(data.jenis_rapat_id));
        if (!selectedJenis) return [];

        let allowedIds = selectedJenis.allowed_alat_kelengkapan_dewan_ids || [];

        if (selectedJenis.akds && Array.isArray(selectedJenis.akds)) {
            allowedIds = selectedJenis.akds.map(akd => String(akd.id));
        } else if (selectedJenis.allowed_akd_ids && Array.isArray(selectedJenis.allowed_akd_ids)) {
            allowedIds = selectedJenis.allowed_akd_ids.map(String);
        }

        // jika allowedIds kosong, maka jenis rapat ini bisa di isi oleh semua akd
        if (allowedIds.length === 0) {
            return alatKelengkapanDewans;
        }

        return alatKelengkapanDewans.filter(akd => allowedIds.includes(String(akd.id)));

    }, [data.jenis_rapat_id, jenisRapatList, alatKelengkapanDewans]);

    // Menghitung opsi anggota/mitra secara otomatis saat peserta_groups berubah
    const { filteredAnggota, filteredMitra } = useMemo(() => {
        const newFilteredAnggota = {};
        const newFilteredMitra = {};

        (data.peserta_groups || []).forEach((group, index) => {
            if (group.alat_kelengkapan_dewan_id) {
                newFilteredAnggota[index] = anggotaDewans.filter(a =>
                    String(a.alat_kelengkapan_dewan_id) === String(group.alat_kelengkapan_dewan_id)
                );
                newFilteredMitra[index] = mitraEksternals.filter(m =>
                    String(m.alat_kelengkapan_dewan_id) === String(group.alat_kelengkapan_dewan_id)
                );
            }
        });

        return { filteredAnggota: newFilteredAnggota, filteredMitra: newFilteredMitra };
    }, [data.peserta_groups, anggotaDewans, mitraEksternals]);

    // --- HANDLERS ---
    const handleStartDateChange = (val) => setData('start_at', val);
    const handleEndDateChange = (val) => setData('end_at', val);

    const updatePesertaGroup = (index, field, value) => {
        const newGroups = [...data.peserta_groups];
        newGroups[index][field] = value;
        // Reset peserta jika AKD berubah
        if (field === 'alat_kelengkapan_dewan_id') {
            newGroups[index].anggota_ids = [];
            newGroups[index].mitra_ids = [];
        }
        setData('peserta_groups', newGroups);
    };

    // Helpers untuk React Select
    const getAnggotaOptions = (idx) => (filteredAnggota[idx] || []).map(a => ({ value: a.id, label: `${a.nama} - ${a.posisi}` }));
    const getMitraOptions = (idx) => (filteredMitra[idx] || []).map(m => ({ value: m.id, label: m.nama_mitra }));

    const handleJenisRapatChange = (e) => {
        const newId = e.target.value;

        setData(prevData => ({
            ...prevData,
            jenis_rapat_id: newId,
            peserta_groups: [{ alat_kelengkapan_dewan_id: '', anggota_ids: [], mitra_ids: [] }] // reset peserta group kalau jenis rapat diubah
        }));
    }

    const submit = (e) => {
        e.preventDefault();
        if (!event?.id) return;
        put(route('rapat.update', event.id), {
            preserveScroll: true,
            onSuccess: () => { onClose(); reset(); },
            onError: () => toast.error('Gagal memperbarui rapat.')
        });
    };

    const handleDelete = () => {
        if (!event?.id) return;
        setIsDeleting(true);
        router.delete(route('rapat.destroy', event.id), {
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
    }

    const isAdmin = auth?.user?.role === 'admin';

    const isFormValid = () => {
        // pengecekan data utama yang di input
        const isMainDataValid = data.title &&
            data.description &&
            data.jenis_rapat_id &&
            data.start_at &&
            data.end_at &&
            data.location &&
            data.notulis_id;

        // cek data peserta 
        const isGroupsValid = data.peserta_groups.length > 0 && data.peserta_groups.every(group => group.alat_kelengkapan_dewan_id !== '');

        return isMainDataValid && isGroupsValid;
    };

    return (
        <>
            <Modal show={show} onClose={onClose} maxWidth="2xl" maxHeight="max-h-[90vh]">
                <div className="flex flex-col h-full">

                    {/* --- HEADER --- */}
                    <div className="flex-none sticky top-0 z-20 bg-esirad">
                        <div className="h-20 bg-esirad"></div>
                        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow ring-1 ring-black/5">
                                    <SiGooglecalendar className="text-yellow-600 text-xl" />
                                </span>
                                <div>
                                    <h3 className="text-lg md:text-xl font-semibold text-gray-900">Edit Rapat</h3>
                                    <p className="text-sm text-gray-700/90">Perbarui detail agenda</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60">
                                <FaXmark className="text-lg" />
                            </button>
                        </div>
                    </div>

                    {/* --- FORM --- */}
                    <form id={`${modalId}Form`} className="p-6 flex-1 overflow-y-auto space-y-6" onSubmit={submit}>

                        {/* Section 1 */}
                        <div>
                            <FormSection number="1" title="Informasi Rapat" />
                            <div className="grid gap-5 mt-4">
                                <div className="grid md:grid-cols-2 gap-5">
                                    <div>
                                        <InputLabel value="Judul Rapat *" />
                                        <TextInput value={data.title} onChange={e => setData('title', e.target.value)} required placeholder="Judul..." icon={<FaHeading className='text-gray-400' />} />
                                    </div>
                                    <div>
                                        <InputLabel value="Jenis Rapat *" />
                                        <SelectInput
                                            value={data.jenis_rapat_id}
                                            onChange={handleJenisRapatChange}
                                            required 
                                            icon={<RiPresentationFill className="text-gray-400 text-xl" />}>
                                            <option value="" disabled>Pilih Jenis...</option>
                                            {jenisRapatList.map(j => (
                                                <option key={j.id} value={j.id}>{j.nama}</option>
                                            ))}
                                        </SelectInput>
                                    </div>
                                </div>
                                <div>
                                    <InputLabel value="Deskripsi" />
                                    <textarea value={data.description} onChange={e => setData('description', e.target.value)} className="w-full rounded-lg border-gray-300 shadow-sm focus:border-esirad focus:ring-esirad" rows="2" placeholder="Masukan deskripsi rapat..." />
                                </div>
                            </div>
                        </div>

                        {/* Section 2 */}
                        <div>
                            <FormSection number="2" title="Waktu & Tempat" />
                            <div className="grid md:grid-cols-2 gap-5 mt-4">
                                <div>
                                    <InputLabel value="Waktu Mulai *" />
                                    <DateTimePicker
                                        value={data.start_at}
                                        onChange={(val) => setData('start_at', val)}
                                        required
                                    />
                                </div>
                                <div>
                                    <InputLabel value="Selesai *" />
                                    <DateTimePicker
                                        value={data.end_at}
                                        onChange={(val) => setData('end_at', val)}
                                        required
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <InputLabel value="Lokasi *" />
                                    <TextInput value={data.location} onChange={e => setData('location', e.target.value)} required placeholder="Lokasi" icon={<FaMapMarkerAlt className='text-gray-400' />} />
                                </div>
                            </div>
                        </div>

                        {/* Section 3 */}
                        <div>
                            <FormSection number="3" title="Detail Lainnya" />
                            <div className="grid md:grid-cols-3 gap-5 mt-4">
                                <div>
                                    <InputLabel value="Status *" />
                                    <SelectInput value={data.status} onChange={e => setData('status', e.target.value)} required>
                                        <option value="draft">Draft</option>
                                        <option value="terjadwal">Terjadwal</option>
                                        <option value="dibatalkan">Dibatalkan</option>
                                    </SelectInput>
                                </div>
                                <div>
                                    <InputLabel value="Kerahasiaan *" />
                                    <SelectInput value={data.confidentiality} onChange={e => setData('confidentiality', e.target.value)} required>
                                        <option value="terbuka">Terbuka</option>
                                        <option value="terbatas">Terbatas</option>
                                        <option value="rahasia">Rahasia</option>
                                    </SelectInput>
                                </div>
                                <div>
                                    <InputLabel value="Notulis *" />
                                    <SelectInput value={data.notulis_id} onChange={e => setData('notulis_id', e.target.value)} required>
                                        <option value="">Pilih Notulis...</option>
                                        {notulis.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                    </SelectInput>
                                </div>
                            </div>
                        </div>

                        {/* Section 4 */}
                        <div>
                            <FormSection number="4" title="Peserta Rapat" />
                            <div className="mt-4 space-y-4">
                                {!data.jenis_rapat_id && (
                                    <div className="p-3 bg-blue-50 text-blue-800 text-sm rounded-lg border border-blue-100">
                                        Pilih <strong>Jenis Rapat</strong> terlebih dahulu untuk mengatur peserta.
                                    </div>
                                )}

                                {data.jenis_rapat_id && data.peserta_groups.map((group, idx) => (
                                    <div key={idx} className="p-4 bg-gray-50 border border-gray-200 rounded-lg relative group">
                                        <div className="flex justify-between items-center mb-3">
                                            <h4 className="text-sm font-semibold text-gray-700">Kelompok Peserta {idx + 1}</h4>
                                            <button type="button" onClick={() => setData('peserta_groups', data.peserta_groups.filter((_, i) => i !== idx))} className="text-red-600 hover:text-red-800 text-xs font-medium flex items-center gap-1">
                                                <FaTrash className="text-xs" /> Hapus
                                            </button>
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <InputLabel value="Pilih AKD *" className="text-xs text-gray-500 uppercase tracking-wider mb-1" />
                                                <SelectInput value={group.alat_kelengkapan_dewan_id} onChange={e => updatePesertaGroup(idx, 'alat_kelengkapan_dewan_id', e.target.value)} className="text-sm w-full">
                                                    <option value="">-- Pilih Unit Kerja / AKD --</option>
                                                    {filteredAkd.map(akd => <option key={akd.id} value={akd.id}>{akd.nama}</option>)}
                                                </SelectInput>
                                            </div>

                                            {group.alat_kelengkapan_dewan_id && (
                                                <>
                                                    <div>
                                                        <InputLabel value="Anggota Dewan" className="text-xs text-gray-500 uppercase tracking-wider mb-1" />
                                                        <Select
                                                            isMulti
                                                            options={getAnggotaOptions(idx)}
                                                            value={getAnggotaOptions(idx).filter(o => group.anggota_ids.includes(o.value))}
                                                            onChange={v => updatePesertaGroup(idx, 'anggota_ids', v.map(i => i.value))}
                                                            placeholder="Pilih Anggota..."
                                                            className="text-sm"
                                                            styles={{ control: (base) => ({ ...base, minHeight: '42px', borderRadius: '0.5rem', borderColor: '#d1d5db' }) }}
                                                        />
                                                    </div>
                                                    <div>
                                                        <InputLabel value="Mitra Eksternal" className="text-xs text-gray-500 uppercase tracking-wider mb-1" />
                                                        <Select
                                                            isMulti
                                                            options={getMitraOptions(idx)}
                                                            value={getMitraOptions(idx).filter(o => group.mitra_ids.includes(o.value))}
                                                            onChange={v => updatePesertaGroup(idx, 'mitra_ids', v.map(i => i.value))}
                                                            placeholder="Pilih Mitra..."
                                                            className="text-sm"
                                                            styles={{ control: (base) => ({ ...base, minHeight: '42px', borderRadius: '0.5rem', borderColor: '#d1d5db' }) }}
                                                        />
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {data.jenis_rapat_id && (
                                    <button type="button" onClick={() => setData('peserta_groups', [...data.peserta_groups, { alat_kelengkapan_dewan_id: '', anggota_ids: [], mitra_ids: [] }])} className="w-full py-3 border-2 border-dashed border-gray-300 text-gray-500 font-medium rounded-lg hover:border-esirad hover:text-esirad transition-colors flex items-center justify-center gap-2 text-sm">
                                        <FaPlus /> Tambah Kelompok Peserta
                                    </button>
                                )}
                            </div>
                        </div>
                    </form>

                    {/* --- FOOTER --- */}
                    <div className="flex-none p-6 mt-auto bg-gray-50 border-t border-gray-200">
                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between items-center">
                            <div>
                                {isAdmin && (
                                    <button type="button" onClick={() => setShowDeleteConfirm(true)} className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors">
                                        <FaTrash /> Hapus Rapat Ini
                                    </button>
                                )}
                            </div>
                            <div className="flex gap-3 w-full sm:w-auto">
                                <SecondaryButton onClick={onClose} className="w-full sm:w-auto justify-center">Batal</SecondaryButton>
                                <PrimaryButton form={`${modalId}Form`} disabled={processing || !isFormValid()} className="w-full sm:w-auto justify-center">
                                    {processing ? <Spinner text='Menyimpan...' /> : 'Simpan Perubahan'}
                                </PrimaryButton>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* --- MODAL KONFIRMASI HAPUS --- */}
            <Modal show={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} maxWidth="md">
                <div className="p-6 text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaExclamationTriangle className="text-red-600 text-3xl" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Hapus Rapat?</h3>
                    <p className="text-gray-600 my-4 text-sm">
                        Tindakan ini tidak dapat dibatalkan. Semua data peserta dan catatan akan hilang.
                    </p>
                    <div className="flex justify-center gap-3 mt-6">
                        <SecondaryButton onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting}>Batal</SecondaryButton>
                        <PrimaryButton
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="!bg-red-600 hover:!bg-red-700 focus:!ring-red-500/50 border-transparent"
                        >
                            {isDeleting ? <Spinner text='Menghapus...' /> : 'Ya, Hapus'}
                        </PrimaryButton>
                    </div>
                </div>
            </Modal>
        </>
    );
}