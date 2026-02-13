import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { FaUserTie, FaEdit, FaTrash, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination';
import {
    TableWrapper, Table, TableHead, TableHeadRow, TableHeadCell,
    TableBody, TableBodyRow, TableBodyCell, ActionButton
} from '@/Components/Table';
import { FaInbox } from 'react-icons/fa6';

// Modals
import ModalTambahAnggota from './Partials/ModalTambahAnggota';
import ModalEditAnggota from './Partials/ModalEditAnggota';
import ModalHapusAnggota from './Partials/ModalHapusAnggota';
// Filter
import FilterSectionAnggota from './Partials/FilterSectionAnggota';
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

// Badge Posisi
const PosisiBadge = ({ posisi }) => {
    let colorClass = 'bg-gray-100 text-gray-800 border-gray-200';
    if (posisi === 'Ketua') colorClass = 'bg-purple-50 text-purple-700 border-purple-200';
    if (posisi === 'Wakil Ketua') colorClass = 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (posisi === 'Anggota') colorClass = 'bg-blue-50 text-blue-700 border-blue-200';

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorClass}`}>
            {posisi}
        </span>
    );
};

export default function Index({ auth, anggotas, alatKelengkapanDewans, filters: initialFilters }) {
    // --- STATE ---
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedAnggota, setSelectedAnggota] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    // State Filter & Sort
    const [params, setParams] = useState({
        search: initialFilters.search || '',
        akd_id: initialFilters.akd_id || '',
        posisi: initialFilters.posisi || '',
        per_page: initialFilters.per_page || '10',
        sort_field: initialFilters.sort_field || 'nama',
        sort_direction: initialFilters.sort_direction || 'asc',
    });

    // --- LOGIC ---
    const updateParams = (newParams) => {
        setParams(newParams);
        setIsLoading(true);
        router.get(route('anggota.index'), newParams, {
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
        updateParams({ search: '', akd_id: '', posisi: '', per_page: '10', sort_field: 'nama', sort_direction: 'asc', page: 1 });
    };

    // --- MODAL HANDLERS ---
    const openEditModal = (item) => { setSelectedAnggota(item); setIsEditModalOpen(true); };
    const openDeleteModal = (item) => { setSelectedAnggota(item); setIsDeleteModalOpen(true); };

    const breadcrumbs = [
        { label: 'Kelola Anggota Dewan', url: null }
    ];

    return (
        <DashboardLayout
            user={auth.user}
            breadcrumbs={breadcrumbs}
            header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Anggota Dewan</h1>}
        >
            <Head title="Kelola Anggota Dewan" />

            <main className="p-4 md:p-6 max-w-7xl mx-auto">

                {/* Header Page */}
                <Reveal mode="fade-down">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Anggota Dewan</h1>
                            <p className="text-gray-600 text-sm">Daftar anggota dewan yang terdaftar dalam sistem.</p>
                        </div>
                        <div className="flex justify-end">
                            <PrimaryButton
                                onClick={() => setIsAddModalOpen(true)}
                                className="shadow-lg shadow-yellow-500/30 hover:shadow-yellow-500/50 transition-all"
                            >
                                <FaUserTie className="mr-2" />
                                Tambah Anggota
                            </PrimaryButton>
                        </div>
                    </div>
                </Reveal>

                {/* Filter Section */}
                <Reveal mode="fade-right" delay={200}>
                    <FilterSectionAnggota
                        filters={params}
                        onFilterChange={handleFilterChange}
                        onSearch={handleSearch}
                        onReset={handleReset}
                        akds={alatKelengkapanDewans}
                        resultCount={anggotas.data.length}
                        totalCount={anggotas.total}
                        loading={isLoading}
                    />
                </Reveal>

                {/* Tabel */}
                <Reveal mode="fade-up" delay={400} duration={800}>
                    <TableWrapper>
                        <div className="p-5 border-b border-gray-200 bg-white">
                            <h2 className="text-lg font-bold text-gray-800">Daftar Anggota</h2>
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
                                            label="Nama Anggota" field="nama"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <TableHeadCell>Unit Kerja (AKD)</TableHeadCell>
                                        <SortableHeader
                                            label="Posisi" field="posisi"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <SortableHeader
                                            label="Kontak" field="kontak"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <TableHeadCell className="text-center w-32">Aksi</TableHeadCell>
                                    </TableHeadRow>
                                </TableHead>
                                <TableBody>
                                    {anggotas.data.length > 0 ? (
                                        anggotas.data.map((anggota) => (
                                            <TableBodyRow key={anggota.id} className="hover:bg-yellow-50/30 transition-colors group">
                                                <TableBodyCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-100 to-orange-100 flex items-center justify-center text-yellow-700 shadow-sm border border-yellow-200 flex-shrink-0 font-bold">
                                                            {anggota.nama.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-gray-900">{anggota.nama}</div>
                                                            <div className="text-xs text-gray-500">{anggota.email}</div>
                                                        </div>
                                                    </div>
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    {anggota.alat_kelengkapan_dewan?.nama
                                                        ? <span className="text-gray-700 font-medium text-sm">{anggota.alat_kelengkapan_dewan.nama}</span>
                                                        : <span className="text-gray-400 italic text-xs">-</span>
                                                    }
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    <PosisiBadge posisi={anggota.posisi} />
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    <span className="font-mono text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded border border-gray-200">
                                                        {anggota.kontak}
                                                    </span>
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <ActionButton onClick={() => openEditModal(anggota)} className="text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200" title="Edit">
                                                            <FaEdit />
                                                        </ActionButton>
                                                        <ActionButton onClick={() => openDeleteModal(anggota)} className="text-red-600 bg-red-50 hover:bg-red-100 border border-red-200" title="Hapus">
                                                            <FaTrash />
                                                        </ActionButton>
                                                    </div>
                                                </TableBodyCell>
                                            </TableBodyRow>
                                        ))
                                    ) : (
                                        <TableBodyRow>
                                            <TableBodyCell colSpan="5" className="py-12 text-center text-gray-500">
                                                <div className="flex flex-col items-center justify-center">
                                                    <div className="bg-gray-50 p-4 rounded-full mb-3">
                                                        <FaInbox className="w-10 h-10 text-gray-300" />
                                                    </div>
                                                    <span className="font-medium text-gray-900">Data Anggota Tidak Ditemukan</span>
                                                    <span className="text-sm text-gray-500 mt-1">Coba ubah kata kunci atau filter Anda.</span>
                                                </div>
                                            </TableBodyCell>
                                        </TableBodyRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50/50">
                            <Pagination links={anggotas.links} meta={anggotas.meta} from={anggotas.from} to={anggotas.to} total={anggotas.total} />
                        </div>
                    </TableWrapper>
                </Reveal>
            </main>

            {/* Modals */}
            <ModalTambahAnggota show={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} alatKelengkapanDewans={alatKelengkapanDewans} />
            <ModalEditAnggota show={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} anggota={selectedAnggota} alatKelengkapanDewans={alatKelengkapanDewans} />
            <ModalHapusAnggota show={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} anggota={selectedAnggota} />
        </DashboardLayout>
    );
}