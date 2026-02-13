import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import Select from 'react-select';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import Spinner from '@/Components/Spinner';
import SelectInput from '@/Components/SelectInput';
import { FaXmark, FaPlus, FaTrash, FaHeading } from 'react-icons/fa6';
import { FaFileAlt, FaMapMarkerAlt } from 'react-icons/fa'; // Hapus icon yg tidak dipakai
import FormSection from '@/Components/FormSection';
import { SiGooglecalendar } from 'react-icons/si';
// Import Komponen DateTimePicker Custom Kita
import DateTimePicker from '@/Components/DateTimePicker';
import { RiPresentationFill } from 'react-icons/ri';

export default function ModalTambahRapat({
    show,
    onClose,
    alatKelengkapanDewans,
    anggotaDewans,
    mitraEksternals,
    notulis,
    jenisRapatList = []
}) {
    const modalId = 'addRapatModal';
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        title: '',
        description: '',
        jenis_rapat_id: '',
        status: 'draft',
        confidentiality: 'terbuka',
        start_at: '',
        end_at: '',
        location: '',
        notulis_id: '',
        peserta_groups: [{ alat_kelengkapan_dewan_id: '', anggota_ids: [], mitra_ids: [] }]
    });

    const [filteredAkd, setFilteredAkd] = useState([]);
    const [filteredAnggota, setFilteredAnggota] = useState({});
    const [filteredMitra, setFilteredMitra] = useState({});

    // --- LOGIC: Filter AKD Berdasarkan Jenis Rapat ---
    useEffect(() => {
        // filter apakah jenis rapat sudah dipilih atau belum
        if (data.jenis_rapat_id) {
            // mencari data jenis rapat dari props jenisRapatList
            const selectedJenisRapat = jenisRapatList.find(j => String(j.id) === String(data.jenis_rapat_id));

            if (selectedJenisRapat) {
                let allowedIds = [];

                //cek apakah backend mengirim relasi akds atau tidak
                if (selectedJenisRapat.akds && Array.isArray(selectedJenisRapat.akds)) {
                    allowedIds = selectedJenisRapat.akds.map(akd => akd.id);
                }

                // melakukan filter pada select akd
                if (allowedIds.length > 0) {
                    const filterdAkd = alatKelengkapanDewans.filter(akd => allowedIds.includes(akd.id));
                    setFilteredAkd(filterdAkd);
                } else {
                    // jika jenis rapat yang dipilih itu membolehkan semua akd untuk ikut serta
                    setFilteredAkd(alatKelengkapanDewans);
                }


                //reset pilihan filter roup karena jenis rapat berubah 
                if (data.peserta_groups.length === 1 && data.peserta_groups[0].alat_kelengkapan_dewan_id == '') {
                    // do nothing masih bersih
                } else {
                    setData('peserta_groups', [{ alat_kelengkapan_dewan_id: '', anggota_ids: [], mitra_ids: [] }]);
                }
            }
        } else {
            setFilteredAkd([]);
        }
    }, [data.jenis_rapat_id, jenisRapatList, alatKelengkapanDewans]);

    // --- LOGIC: Filter Anggota & Mitra per Group ---
    useEffect(() => {
        const newFilteredAnggota = {};
        const newFilteredMitra = {};
        data.peserta_groups.forEach((group, index) => {
            if (group.alat_kelengkapan_dewan_id) {
                newFilteredAnggota[index] = anggotaDewans.filter(a => String(a.alat_kelengkapan_dewan_id) === String(group.alat_kelengkapan_dewan_id));
                newFilteredMitra[index] = mitraEksternals.filter(m => String(m.alat_kelengkapan_dewan_id) === String(group.alat_kelengkapan_dewan_id));
            }
        });
        setFilteredAnggota(newFilteredAnggota);
        setFilteredMitra(newFilteredMitra);
    }, [data.peserta_groups, anggotaDewans, mitraEksternals]);

    // --- Handlers Peserta ---
    const addPesertaGroup = () => setData('peserta_groups', [...data.peserta_groups, { alat_kelengkapan_dewan_id: '', anggota_ids: [], mitra_ids: [] }]);
    const removePesertaGroup = (index) => setData('peserta_groups', data.peserta_groups.filter((_, i) => i !== index));
    const updatePesertaGroup = (index, field, value) => {
        const newGroups = [...data.peserta_groups]; newGroups[index][field] = value;
        if (field === 'alat_kelengkapan_dewan_id') { newGroups[index].anggota_ids = []; newGroups[index].mitra_ids = []; }
        setData('peserta_groups', newGroups);
    };

    const getAnggotaOptions = (idx) => (filteredAnggota[idx] || []).map(a => ({ value: a.id, label: `${a.nama} - ${a.posisi}` }));
    const getMitraOptions = (idx) => (filteredMitra[idx] || []).map(m => ({ value: m.id, label: m.nama_mitra }));

    const submit = (e) => {
        e.preventDefault();
        post(route('rapat.store'), {
            preserveScroll: true,
            onSuccess: () => { onClose(); reset(); },
        });
    };

    const handleClose = () => { onClose(); clearErrors(); };
    // Validasi Sederhana untuk tombol Simpan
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
        <Modal show={show} onClose={handleClose} maxWidth="2xl" maxHeight="max-h-[90vh]">
            <div className="flex flex-col h-full">

                {/* Header */}
                <div className="flex-none sticky top-0 z-20 bg-esirad">
                    <div className="h-20 bg-esirad"></div>
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 shadow ring-1 ring-black/5">
                                <SiGooglecalendar className="text-yellow-600 text-xl" />
                            </span>
                            <div>
                                <h3 className="text-lg md:text-xl font-semibold text-gray-900">Tambah Rapat Baru</h3>
                                <p className="text-sm text-gray-700/90">Jadwalkan rapat baru</p>
                            </div>
                        </div>
                        <button onClick={handleClose} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 hover:bg-white/60">
                            <FaXmark className="text-lg" />
                        </button>
                    </div>
                </div>

                {/* Form Body */}
                <form id={`${modalId}Form`} className="p-6 flex-1 overflow-y-auto" onSubmit={submit}>

                    {/* SECTION 1: INFO */}
                    <FormSection number="1" title="Informasi Rapat" />
                    <div className="grid gap-5 mb-6 mt-4">
                        <div className="grid md:grid-cols-2 gap-5">
                            <div>
                                <InputLabel value="Judul Rapat *" />
                                <TextInput value={data.title} onChange={e => setData('title', e.target.value)} required placeholder="Judul..." icon={<FaHeading className='text-gray-400' />} />
                                <InputError message={errors.title} />
                            </div>
                            <div>
                                <InputLabel value="Jenis Rapat *" />
                                <SelectInput value={data.jenis_rapat_id} onChange={e => setData('jenis_rapat_id', e.target.value)} required icon={<RiPresentationFill className="text-gray-400 text-xl" />}>
                                    <option value="" disabled>Pilih jenis rapat...</option>
                                    {jenisRapatList.map(jenis => (
                                        <option key={jenis.id} value={jenis.id}>{jenis.nama}</option>
                                    ))}
                                </SelectInput>
                                <InputError message={errors.jenis_rapat_id} />
                            </div>
                        </div>
                        <div>
                            <InputLabel value="Deskripsi" />
                            <textarea required value={data.description} onChange={e => setData('description', e.target.value)} rows="2" className="w-full rounded-lg border-gray-300 shadow-sm focus:border-esirad focus:ring-esirad" placeholder="Terangkan deskripsi rapat..." />
                        </div>
                    </div>

                    {/* SECTION 2: WAKTU & TEMPAT (MODIFIKASI UTAMA) */}
                    <FormSection number="2" title="Waktu & Tempat" />
                    <div className="grid md:grid-cols-2 gap-5 mb-6 mt-4">
                        <div>
                            <InputLabel value="Waktu Mulai *" />
                            <DateTimePicker
                                value={data.start_at}
                                onChange={(val) => setData('start_at', val)}
                                minDate="today" // Tidak bisa pilih hari lalu
                                required
                                placeholder="Pilih waktu mulai..."
                            />
                            <InputError message={errors.start_at} />
                        </div>

                        <div>
                            <InputLabel value="Waktu Selesai *" />
                            <DateTimePicker
                                value={data.end_at}
                                onChange={(val) => setData('end_at', val)}
                                disabled={!data.start_at} // Mati jika Start belum diisi
                                minDate={data.start_at || "today"} // Minimal sama dengan Start
                                required
                                placeholder="Pilih waktu selesai..."
                            />
                            <InputError message={errors.end_at} />
                        </div>

                        <div className="md:col-span-2">
                            <InputLabel value="Lokasi *" />
                            <TextInput value={data.location} onChange={e => setData('location', e.target.value)} required placeholder="Lokasi" icon={<FaMapMarkerAlt className='text-gray-400' />} />
                            <InputError message={errors.location} />
                        </div>
                    </div>

                    {/* SECTION 3: DETAIL */}
                    <FormSection number="3" title="Detail Lainnya" />
                    <div className="grid md:grid-cols-3 gap-5 mb-6 mt-4">
                        <div>
                            <InputLabel value="Status *" />
                            <SelectInput value={data.status} onChange={e => setData('status', e.target.value)} required>
                                <option value="draft">Draft</option>
                                <option value="terjadwal">Terjadwal</option>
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

                    {/* SECTION 4: PESERTA */}
                    <FormSection number="4" title="Peserta Rapat" />
                    <div className="mt-4">
                        {!data.jenis_rapat_id && <div className="p-3 bg-blue-50 text-blue-800 text-xs rounded mb-4 border border-blue-100">Silakan pilih <strong>Jenis Rapat</strong> terlebih dahulu untuk mengatur peserta.</div>}

                        {data.jenis_rapat_id && data.peserta_groups.map((group, idx) => (
                            <div key={idx} className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg relative">
                                <div className="flex justify-between mb-3">
                                    <h4 className="text-sm font-semibold text-gray-700">Kelompok Peserta {idx + 1}</h4>
                                    {idx > 0 && <button type="button" onClick={() => removePesertaGroup(idx)} className="text-red-600 text-xs flex items-center gap-1 hover:text-red-800"><FaTrash /> Hapus</button>}
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <InputLabel value="Pilih AKD" className="text-xs text-gray-500 uppercase tracking-wider mb-1" />
                                        <SelectInput value={group.alat_kelengkapan_dewan_id} onChange={e => updatePesertaGroup(idx, 'alat_kelengkapan_dewan_id', e.target.value)} className="text-sm w-full">
                                            <option value="">-- Pilih Unit Kerja / AKD --</option>
                                            {filteredAkd.map(akd => <option key={akd.id} value={akd.id}>{akd.nama}</option>)}
                                        </SelectInput>
                                    </div>
                                    {group.alat_kelengkapan_dewan_id && (
                                        <>
                                            <div>
                                                <InputLabel value="Anggota Dewan" className="text-xs text-gray-500 uppercase tracking-wider mb-1" />
                                                <Select isMulti options={getAnggotaOptions(idx)} value={getAnggotaOptions(idx).filter(o => group.anggota_ids.includes(o.value))} onChange={v => updatePesertaGroup(idx, 'anggota_ids', v.map(i => i.value))} placeholder="Pilih Anggota..." className="text-sm" styles={{ control: (base) => ({ ...base, minHeight: '38px', borderRadius: '0.375rem', borderColor: '#d1d5db' }) }} />
                                            </div>
                                            <div>
                                                <InputLabel value="Mitra Eksternal" className="text-xs text-gray-500 uppercase tracking-wider mb-1" />
                                                <Select isMulti options={getMitraOptions(idx)} value={getMitraOptions(idx).filter(o => group.mitra_ids.includes(o.value))} onChange={v => updatePesertaGroup(idx, 'mitra_ids', v.map(i => i.value))} placeholder="Pilih Mitra..." className="text-sm" styles={{ control: (base) => ({ ...base, minHeight: '38px', borderRadius: '0.375rem', borderColor: '#d1d5db' }) }} />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}

                        {data.jenis_rapat_id && (
                            <button type="button" onClick={addPesertaGroup} className="w-full py-2 border-dashed border-2 border-gray-300 rounded-lg text-gray-600 text-sm hover:border-esirad hover:text-esirad transition-colors flex items-center justify-center gap-2">
                                <FaPlus /> Tambah Kelompok Peserta
                            </button>
                        )}
                    </div>
                </form>

                {/* Footer Fixed */}
                <div className="flex-none p-6 mt-auto bg-gray-50 border-t border-gray-200">
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <SecondaryButton onClick={handleClose}>Batal</SecondaryButton>
                        <PrimaryButton form={`${modalId}Form`} className="justify-center" disabled={processing || !isFormValid()}>
                            {processing ? <Spinner text='Menyimpan...' /> : 'Simpan Rapat'}
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </Modal>
    );
}