import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { FaSitemap, FaEdit, FaTrash, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination';
import {
    TableWrapper, Table, TableHead, TableHeadRow, TableHeadCell,
    TableBody, TableBodyRow, TableBodyCell, ActionButton
} from '@/Components/Table';
import { FaInbox } from 'react-icons/fa6';

// Modals
import ModalTambahAKD from './Partials/ModalTambahAKD';
import ModalEditAKD from './Partials/ModalEditAKD';
import ModalHapusAKD from './Partials/ModalHapusAKD';
import FilterSectionAKD from './Partials/FilterSectionAKD';
import Reveal from '@/Components/Reveal';

// Komponen Header Sortable (Sama dengan User)
const SortableHeader = ({ label, field, currentSort, onSort }) => {
    return (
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
};

export default function Index({ auth, alatKelengkapanDewans, filters: initialFilters }) {
    // --- STATE MODAL ---
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedA, setSelectedA] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    // --- STATE FILTER & SORT ---
    const [params, setParams] = useState({
        search: initialFilters.search || '',
        per_page: initialFilters.per_page || '10', // Default 10
        sort_field: initialFilters.sort_field || 'created_at',
        sort_direction: initialFilters.sort_direction || 'desc',
    });

    // --- LOGIC UPDATE DATA ---
    const updateParams = (newParams) => {
        setParams(newParams);
        setIsLoading(true);

        router.get(route('akd.index'), newParams, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onFinish: () => setIsLoading(false),
        });
    };

    const handleSearch = (keyword) => {
        updateParams({ ...params, search: keyword, page: 1 });
    };

    const handleFilterChange = (key, value) => {
        updateParams({ ...params, [key]: value, page: 1 });
    };

    const handleSort = (field) => {
        const direction = params.sort_field === field && params.sort_direction === 'asc' ? 'desc' : 'asc';
        updateParams({ ...params, sort_field: field, sort_direction: direction });
    };

    const handleReset = () => {
        updateParams({
            search: '',
            per_page: '10',
            sort_field: 'created_at',
            sort_direction: 'desc',
            page: 1
        });
    };

    // --- MODAL HANDLERS ---
    const openEditModal = (akd) => { setSelectedA(akd); setIsEditModalOpen(true); };
    const openDeleteModal = (akd) => { setSelectedA(akd); setIsDeleteModalOpen(true); };

    const breadcrumbs = [
        { label: 'Kelola Alat Kelengkapan Dewan', url: null }
    ];

    return (
        <DashboardLayout
            user={auth.user}
            breadcrumbs={breadcrumbs}
            header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Alat Kelengkapan Dewan</h1>}
        >
            <Head title="Kelola AKD" />

            <main className="p-4 md:p-6 max-w-7xl mx-auto">

                {/* Header Section */}
                <Reveal mode="fade-down">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola AKD</h1>
                            <p className="text-gray-600 text-sm">Manajemen daftar Alat Kelengkapan Dewan (Komisi, Fraksi, dll)</p>
                        </div>
                        <div className="flex justify-end">
                            <PrimaryButton
                                onClick={() => setIsAddModalOpen(true)}
                                className="shadow-lg shadow-yellow-500/30 hover:shadow-yellow-500/50 transition-all"
                            >
                                <FaSitemap className="mr-2" />
                                Tambah AKD
                            </PrimaryButton>
                        </div>
                    </div>
                </Reveal>

                {/* Filter Section */}
                <Reveal mode="fade-right" delay={200}>
                    <FilterSectionAKD
                        filters={params}
                        onFilterChange={handleFilterChange}
                        onSearch={handleSearch}
                        onReset={handleReset}
                        resultCount={alatKelengkapanDewans.data.length}
                        totalCount={alatKelengkapanDewans.total}
                        loading={isLoading}
                    />
                </Reveal>

                {/* Tabel */}
                <Reveal mode="fade-up" delay={400} duration={800}>
                    <TableWrapper>
                        <div className="p-5 border-b border-gray-200 bg-white">
                            <h2 className="text-lg font-bold text-gray-800">Daftar AKD</h2>
                        </div>

                        <div className="relative">
                            {/* Loading Overlay */}
                            {isLoading && (
                                <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center backdrop-blur-[1px]">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
                                </div>
                            )}

                            <Table>
                                <TableHead>
                                    <TableHeadRow className="bg-gray-50/50">
                                        <SortableHeader
                                            label="Nama Alat Kelengkapan Dewan"
                                            field="nama"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <TableHeadCell className="text-center w-32">Aksi</TableHeadCell>
                                    </TableHeadRow>
                                </TableHead>
                                <TableBody>
                                    {alatKelengkapanDewans.data.length > 0 ? (
                                        alatKelengkapanDewans.data.map((akd) => (
                                            <TableBodyRow key={akd.id} className="hover:bg-yellow-50/30 transition-colors group">
                                                <TableBodyCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600 shadow-sm border border-yellow-100 flex-shrink-0">
                                                            <FaSitemap />
                                                        </div>
                                                        <span className="font-semibold text-gray-800 text-sm">{akd.nama}</span>
                                                    </div>
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <ActionButton
                                                            title="Edit"
                                                            className="text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200"
                                                            onClick={() => openEditModal(akd)}
                                                        >
                                                            <FaEdit />
                                                        </ActionButton>
                                                        <ActionButton
                                                            title="Hapus"
                                                            className="text-red-600 bg-red-50 hover:bg-red-100 border border-red-200"
                                                            onClick={() => openDeleteModal(akd)}
                                                        >
                                                            <FaTrash />
                                                        </ActionButton>
                                                    </div>
                                                </TableBodyCell>
                                            </TableBodyRow>
                                        ))
                                    ) : (
                                        <TableBodyRow>
                                            <TableBodyCell colSpan="2" className="py-12 text-center text-gray-500">
                                                <div className="flex flex-col items-center justify-center">
                                                    <div className="bg-gray-50 p-4 rounded-full mb-3">
                                                        <FaInbox className="w-10 h-10 text-gray-300" />
                                                    </div>
                                                    <span className="font-medium text-gray-900">Data AKD Tidak Ditemukan</span>
                                                    <span className="text-sm text-gray-500 mt-1">Coba ubah kata kunci pencarian.</span>
                                                </div>
                                            </TableBodyCell>
                                        </TableBodyRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50/50">
                            <Pagination
                                links={alatKelengkapanDewans.links}
                                meta={alatKelengkapanDewans.meta}
                                from={alatKelengkapanDewans.from}
                                to={alatKelengkapanDewans.to}
                                total={alatKelengkapanDewans.total}
                            />
                        </div>
                    </TableWrapper>
                </Reveal>
            </main>

            {/* --- Modals --- */}
            <ModalTambahAKD
                show={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />
            <ModalEditAKD
                show={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                akd={selectedA}
            />
            <ModalHapusAKD
                show={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                akd={selectedA}
            />
        </DashboardLayout>
    );
}