import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { FaEdit, FaTrash, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';
import { FaBuildingUser, FaPhone } from 'react-icons/fa6';
import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination';
import {
    TableWrapper, Table, TableHead, TableHeadRow, TableHeadCell,
    TableBody, TableBodyRow, TableBodyCell, ActionButton
} from '@/Components/Table';
import { FaInbox } from 'react-icons/fa6';

// Modals
import ModalTambahMitra from './Partials/ModalTambahMitra';
import ModalEditMitra from './Partials/ModalEditMitra';
import ModalHapusMitra from './Partials/ModalHapusMitra';
// Filter
import FilterSectionMitra from './Partials/FilterSectionMitra';
import Reveal from '@/Components/Reveal';

// Komponen Header Sortable
const SortableHeader = ({ label, field, currentSort, onSort }) => (
    <TableHeadCell className="p-0">
        <button
            type="button"
            className="w-full h-full flex items-center gap-1.5 px-6 py-3 text-left hover:bg-gray-100 transition-colors group select-none"
            onClick={() => onSort(field)}
        >
            {label}
            <span className="text-gray-400 group-hover:text-gray-600">
                {currentSort.field === field ? (
                    currentSort.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                ) : (
                    <FaSort className="opacity-30 text-xs" />
                )}
            </span>
        </button>
    </TableHeadCell>
);

export default function Index({ auth, mitras, alatKelengkapanDewans, filters: initialFilters }) {
    // --- STATE ---
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedMitra, setSelectedMitra] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const [params, setParams] = useState({
        search: initialFilters.search || '',
        akd_id: initialFilters.akd_id || '',
        per_page: initialFilters.per_page || '10',
        sort_field: initialFilters.sort_field || 'nama_mitra',
        sort_direction: initialFilters.sort_direction || 'asc',
    });

    // --- LOGIC ---
    const updateParams = (newParams) => {
        setParams(newParams);
        setIsLoading(true);
        router.get(route('mitra.index'), newParams, {
            preserveState: true, preserveScroll: true, replace: true,
            onFinish: () => setIsLoading(false),
        });
    };

    const handleSearch = (keyword) => updateParams({ ...params, search: keyword, page: 1 });
    const handleFilterChange = (key, value) => updateParams({ ...params, [key]: value, page: 1 });
    const handleSort = (field) => {
        const direction = params.sort_field === field && params.sort_direction === 'asc' ? 'desc' : 'asc';
        updateParams({ ...params, sort_field: field, sort_direction: direction });
    };
    const handleReset = () => {
        updateParams({ search: '', akd_id: '', per_page: '10', sort_field: 'nama_mitra', sort_direction: 'asc', page: 1 });
    };

    // --- HANDLERS ---
    const openEditModal = (mitra) => { setSelectedMitra(mitra); setIsEditModalOpen(true); };
    const openDeleteModal = (mitra) => { setSelectedMitra(mitra); setIsDeleteModalOpen(true); };

    const breadcrumbs = [
        { label: 'Kelola Mitra Eksternal', url: null }
    ];

    return (
        <DashboardLayout user={auth.user} breadcrumbs={breadcrumbs} header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Mitra</h1>}>
            <Head title="Kelola Mitra" />

            <main className="p-4 md:p-6 max-w-7xl mx-auto">

                {/* Header Page */}
                <Reveal mode="fade-down">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Mitra/Instansi</h1>
                            <p className="text-gray-600 text-sm">Daftar mitra eksternal yang bekerjasama dengan AKD.</p>
                        </div>
                        <div className="flex justify-end">
                            <PrimaryButton
                                onClick={() => setIsAddModalOpen(true)}
                                className="shadow-lg shadow-yellow-500/30 hover:shadow-yellow-500/50 transition-all"
                            >
                                <FaBuildingUser className="mr-2" />
                                Tambah Mitra
                            </PrimaryButton>
                        </div>
                    </div>
                </Reveal>

                {/* Filter Section */}
                <Reveal mode="fade-right" delay={200}>
                    <FilterSectionMitra
                        filters={params}
                        onFilterChange={handleFilterChange}
                        onSearch={handleSearch}
                        onReset={handleReset}
                        akds={alatKelengkapanDewans}
                        resultCount={mitras.data.length}
                        totalCount={mitras.total}
                        loading={isLoading}
                    />
                </Reveal>

                {/* Tabel */}
                <Reveal mode="fade-up" delay={400} duration={800}>
                    <TableWrapper>
                        <div className="p-5 border-b border-gray-200 bg-white">
                            <h2 className="text-lg font-bold text-gray-800">Daftar Mitra Eksternal</h2>
                        </div>

                        <div className="relative">
                            {isLoading && (
                                <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center backdrop-blur-[1px]">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
                                </div>
                            )}

                            <Table>
                                <TableHead>
                                    <TableHeadRow className="bg-gray-50/50">
                                        <SortableHeader
                                            label="Nama Mitra" field="nama_mitra"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <SortableHeader
                                            label="Kontak" field="kontak"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <TableHeadCell>AKD Terkait</TableHeadCell>
                                        <TableHeadCell className="text-center w-32">Aksi</TableHeadCell>
                                    </TableHeadRow>
                                </TableHead>
                                <TableBody>
                                    {mitras.data.length > 0 ? (
                                        mitras.data.map((mitra) => (
                                            <TableBodyRow key={mitra.id} className="hover:bg-yellow-50/30 transition-colors group">
                                                <TableBodyCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600 shadow-sm border border-yellow-100 flex-shrink-0">
                                                            <FaBuildingUser />
                                                        </div>
                                                        <span className="font-semibold text-gray-900">{mitra.nama_mitra}</span>
                                                    </div>
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <FaPhone className="w-3 h-3 text-gray-400" />
                                                        {mitra.kontak || <span className="text-gray-400 italic text-xs">Tidak ada</span>}
                                                    </div>
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    {mitra.alat_kelengkapan_dewan?.nama
                                                        ? <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                                                            {mitra.alat_kelengkapan_dewan.nama}
                                                        </span>
                                                        : <span className="text-gray-400 italic text-xs">-</span>
                                                    }
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <ActionButton onClick={() => openEditModal(mitra)} className="text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200" title="Edit">
                                                            <FaEdit />
                                                        </ActionButton>
                                                        <ActionButton onClick={() => openDeleteModal(mitra)} className="text-red-600 bg-red-50 hover:bg-red-100 border border-red-200" title="Hapus">
                                                            <FaTrash />
                                                        </ActionButton>
                                                    </div>
                                                </TableBodyCell>
                                            </TableBodyRow>
                                        ))
                                    ) : (
                                        <TableBodyRow>
                                            <TableBodyCell colSpan="4" className="py-12 text-center text-gray-500">
                                                <div className="flex flex-col items-center justify-center">
                                                    <div className="bg-gray-50 p-4 rounded-full mb-3">
                                                        <FaInbox className="w-10 h-10 text-gray-300" />
                                                    </div>
                                                    <span className="font-medium text-gray-900">Data Mitra Tidak Ditemukan</span>
                                                    <span className="text-sm text-gray-500 mt-1">Coba ubah kata kunci atau filter Anda.</span>
                                                </div>
                                            </TableBodyCell>
                                        </TableBodyRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50/50">
                            <Pagination links={mitras.links} meta={mitras.meta} from={mitras.from} to={mitras.to} total={mitras.total} />
                        </div>
                    </TableWrapper>
                </Reveal>
            </main>

            <ModalTambahMitra show={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} alatKelengkapanDewans={alatKelengkapanDewans} />
            <ModalEditMitra show={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} mitra={selectedMitra} alatKelengkapanDewans={alatKelengkapanDewans} />
            <ModalHapusMitra show={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} mitra={selectedMitra} />
        </DashboardLayout>
    );
}