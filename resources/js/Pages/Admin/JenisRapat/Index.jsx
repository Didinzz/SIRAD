import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { FaLayerGroup, FaEdit, FaTrash, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination';
import {
    TableWrapper, Table, TableHead, TableHeadRow, TableHeadCell,
    TableBody, TableBodyRow, TableBodyCell, ActionButton
} from '@/Components/Table';
import { FaInbox, FaSitemap } from 'react-icons/fa6';

// Modals
import ModalTambahJenis from './Partials/ModalTambahJenis';
import ModalEditJenis from './Partials/ModalEditJenis';
import ModalHapusJenis from './Partials/ModalHapusJenis';
import FilterSectionJenisRapat from './Partials/FilterSectionJenisRapat';
import { RiPresentationFill } from 'react-icons/ri';
import Reveal from '@/Components/Reveal';

// Helper Header Table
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

export default function Index({ auth, jenisRapats, akds, filters: initialFilters }) {
    // --- STATE ---
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedData, setSelectedData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const [params, setParams] = useState({
        search: initialFilters.search || '',
        per_page: initialFilters.per_page || '10',
        sort_field: initialFilters.sort_field || 'nama', // Default sort nama
        sort_direction: initialFilters.sort_direction || 'asc',
    });

    // --- LOGIC ---
    const updateParams = (newParams) => {
        setParams(newParams);
        setIsLoading(true);
        router.get(route('jenis-rapat.index'), newParams, {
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
        updateParams({ search: '', per_page: '10', sort_field: 'nama', sort_direction: 'asc', page: 1 });
    };

    // --- MODAL HANDLERS ---
    const openEditModal = (item) => { setSelectedData(item); setIsEditModalOpen(true); };
    const openDeleteModal = (item) => { setSelectedData(item); setIsDeleteModalOpen(true); };

    const breadcrumbs = [
        { label: 'Kelola Jenis Rapat', url: null }
    ];

    return (
        <DashboardLayout
            user={auth.user}
            breadcrumbs={breadcrumbs}
            header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Master Jenis Rapat</h1>}
        >
            <Head title="Jenis Rapat" />

            <main className="p-4 md:p-6 max-w-7xl mx-auto">

                {/* Header Page */}
                <Reveal mode="fade-down">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Jenis Rapat</h1>
                            <p className="text-gray-600 text-sm">Atur master data jenis rapat dan mapping AKD terkait.</p>
                        </div>
                        <div className="flex justify-end">
                            <PrimaryButton
                                onClick={() => setIsAddModalOpen(true)}
                                className="shadow-lg shadow-yellow-500/30 hover:shadow-yellow-500/50 transition-all"
                            >
                                <RiPresentationFill className="mr-2 text-lg" />
                                Tambah Jenis Rapat
                            </PrimaryButton>
                        </div>
                    </div>
                </Reveal>

                {/* Filter Section */}
                <Reveal mode="fade-right" delay={200}>
                    <FilterSectionJenisRapat
                        filters={params}
                        onFilterChange={handleFilterChange}
                        onSearch={handleSearch}
                        onReset={handleReset}
                        resultCount={jenisRapats.data.length}
                        totalCount={jenisRapats.total}
                        loading={isLoading}
                        akds={akds}
                    />
                </Reveal>

                {/* Tabel */}
                <Reveal mode="fade-up" delay={400} duration={800}>
                    <TableWrapper>
                        <div className="p-5 border-b border-gray-200 bg-white">
                            <h2 className="text-lg font-bold text-gray-800">Daftar Jenis Rapat</h2>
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
                                            label="Nama Jenis Rapat"
                                            field="nama"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <TableHeadCell>Deskripsi</TableHeadCell>
                                        <TableHeadCell>AKD Terkait</TableHeadCell>
                                        <TableHeadCell className="text-center w-32">Aksi</TableHeadCell>
                                    </TableHeadRow>
                                </TableHead>
                                <TableBody>
                                    {jenisRapats.data.length > 0 ? (
                                        jenisRapats.data.map((item) => (
                                            <TableBodyRow key={item.id} className="hover:bg-yellow-50/30 transition-colors group">
                                                <TableBodyCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600 shadow-sm border border-yellow-100 flex-shrink-0">
                                                            <RiPresentationFill />
                                                        </div>
                                                        <span className="font-semibold text-gray-800">{item.nama}</span>
                                                    </div>
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    {item.deskripsi
                                                        ? <span className="text-gray-600 text-sm">{item.deskripsi}</span>
                                                        : <span className="text-gray-400 italic text-xs">-</span>
                                                    }
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {item.akds.length > 0 ? (
                                                            item.akds.map(akd => (
                                                                <span key={akd.id} className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-50 text-yellow-700 text-[10px] font-medium rounded border border-yellow-100">
                                                                    <FaSitemap className="text-[8px] opacity-60" /> {akd.nama}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <span className="px-2 py-1 bg-gray-100 text-gray-500 text-[10px] rounded border border-gray-200">
                                                                Berlaku Semua
                                                            </span>
                                                        )}
                                                    </div>
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <ActionButton
                                                            title="Edit"
                                                            onClick={() => openEditModal(item)}
                                                            className="text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200"
                                                        >
                                                            <FaEdit />
                                                        </ActionButton>
                                                        <ActionButton
                                                            title="Hapus"
                                                            onClick={() => openDeleteModal(item)}
                                                            className="text-red-600 bg-red-50 hover:bg-red-100 border border-red-200"
                                                        >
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
                                                    <span className="font-medium text-gray-900">Data Tidak Ditemukan</span>
                                                </div>
                                            </TableBodyCell>
                                        </TableBodyRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50/50">
                            <Pagination links={jenisRapats.links} meta={jenisRapats.meta} from={jenisRapats.from} to={jenisRapats.to} total={jenisRapats.total} />
                        </div>
                    </TableWrapper>
                </Reveal>
            </main>

            <ModalTambahJenis show={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} akds={akds} />
            <ModalEditJenis show={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} data={selectedData} akds={akds} />
            <ModalHapusJenis show={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} data={selectedData} />
        </DashboardLayout>
    );
}