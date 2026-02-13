import { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react'; // Gunakan router
import DashboardLayout from '@/Layouts/DashboardLayout';
import { FaUserPlus, FaEdit, FaTrash, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination';
import {
    TableWrapper, Table, TableHead, TableHeadRow, TableHeadCell,
    TableBody, TableBodyRow, TableBodyCell, ActionButton
} from '@/Components/Table';

import ModalTambahUser from './Partials/ModalTambahUser';
import ModalEditUser from './Partials/ModalEditUser';
import ModalHapusUser from './Partials/ModalHapusUser';
import { FaInbox, FaUser } from 'react-icons/fa6';
import FilterSectionUser from './Partials/FilterSectionUser';
import Reveal from '@/Components/Reveal';

// --- Components Kecil ---
const RoleBadge = ({ role }) => {
    const colors = {
        admin: 'bg-purple-100 text-purple-800 border-purple-200',
        notulis: 'bg-blue-100 text-blue-800 border-blue-200',
    };
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colors[role] || 'bg-gray-100 text-gray-800 border-gray-200'} capitalize`}>
            {role}
        </span>
    );
};

const StatusBadge = ({ isActive }) => {
    return isActive ? (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></span>
            Aktif
        </span>
    ) : (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1.5"></span>
            Nonaktif
        </span>
    );
};

const SortableHeader = ({ label, field, currentSort, onSort }) => {
    return (
        <TableHeadCell className="p-0"> {/* Hapus padding bawaan cell agar tombol full */}
            <button
                type="button"
                className="w-full h-full flex items-center gap-1.5 px-6 py-3 text-left hover:bg-gray-100 transition-colors group select-none"
                onClick={() => onSort(field)}
            >
                {label}
                <span className="text-gray-400 group-hover:text-gray-600 flex flex-col">
                    {/* Logika Ikon Sorting */}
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

export default function Index({ auth, users, alatKelengkapanDewans, filters: initialFilters }) {
    // --- STATE ---
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    // State Filter & Sort
    const [params, setParams] = useState({
        search: initialFilters.search || '',
        role: initialFilters.role || '',
        per_page: initialFilters.per_page || '10',
        sort_field: initialFilters.sort_field || 'created_at',
        sort_direction: initialFilters.sort_direction || 'desc',
    });

    // --- LOGIC FILTERING ---
    const updateParams = (newParams) => {
        setParams(newParams);
        setIsLoading(true);

        router.get(route('pengguna.index'), newParams, {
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
        console.log({ direction })
    };

    const handleReset = () => {
        updateParams({
            search: '',
            role: '',
            per_page: '10',
            sort_field: 'created_at',
            sort_direction: 'desc',
            page: 1
        });
    };

    // --- MODAL HANDLERS ---
    const openEditModal = (user) => { setSelectedUser(user); setIsEditModalOpen(true); };
    const openDeleteModal = (user) => { setSelectedUser(user); setIsDeleteModalOpen(true); };

    const breadcrumbs = [
        { label: 'Kelola Pengguna', url: null }
    ];

    return (
        <DashboardLayout
            user={auth.user}
            breadcrumbs={breadcrumbs}
            header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Pengguna</h1>}
        >
            <Head title="Kelola Pengguna" />

            <main className="p-4 md:p-6 max-w-7xl mx-auto">

                {/* Header Page */}
                <Reveal mode="fade-down">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Pengguna</h1>
                            <p className="text-gray-600 text-sm">Kelola akun pengguna dan hak akses sistem E-SIRAD</p>
                        </div>
                        <div className="flex justify-end">
                            <PrimaryButton
                                onClick={() => setIsAddModalOpen(true)}
                                className="shadow-lg shadow-yellow-500/30 hover:shadow-yellow-500/50 transition-all"
                            >
                                <FaUserPlus className="mr-2" />
                                Tambah Pengguna
                            </PrimaryButton>
                        </div>
                    </div>
                </Reveal>
                {/* Filter Section Terpisah */}
                <Reveal mode="fade-right" delay={200}>
                    <FilterSectionUser
                        filters={params}
                        onFilterChange={handleFilterChange}
                        onSearch={handleSearch}
                        onReset={handleReset}
                        resultCount={users.data.length}
                        totalCount={users.total}
                        loading={isLoading}
                    />
                </Reveal>
                {/* Table Wrapper */}
                <Reveal mode="fade-up" delay={400} duration={800}>
                    <TableWrapper>
                        <div className="p-5 border-b border-gray-200 bg-white">
                            <h2 className="text-lg font-bold text-gray-800">Daftar Pengguna</h2>
                        </div>

                        {/* Tabel dengan Loading Overlay */}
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
                                            label="Pengguna" field="name"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <SortableHeader
                                            label="NIP" field="nip"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <TableHeadCell>Unit Kerja (AKD)</TableHeadCell>
                                        <SortableHeader
                                            label="Role" field="role"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <SortableHeader
                                            label="Status" field="is_active"
                                            currentSort={{ field: params.sort_field, direction: params.sort_direction }}
                                            onSort={handleSort}
                                        />
                                        <TableHeadCell className="text-center w-28">Aksi</TableHeadCell>
                                    </TableHeadRow>
                                </TableHead>
                                <TableBody>
                                    {users.data.length > 0 ? (
                                        users.data.map((user) => (
                                            <TableBodyRow key={user.id} className="hover:bg-yellow-50/30 transition-colors group">
                                                <TableBodyCell>
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-100 to-yellow-200 flex items-center justify-center text-yellow-700 font-bold text-sm shadow-sm flex-shrink-0">
                                                            {user.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-gray-900">{user.name}</div>
                                                            <div className="text-xs text-gray-500">{user.email}</div>
                                                        </div>
                                                    </div>
                                                </TableBodyCell>
                                                <TableBodyCell>
                                                    <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 border border-gray-200">
                                                        {user.nip}
                                                    </span>
                                                </TableBodyCell>
                                                <TableBodyCell className="text-sm text-gray-600">
                                                    {user.alat_kelengkapan_dewan?.nama || <span className="text-gray-400 italic">-</span>}
                                                </TableBodyCell>
                                                <TableBodyCell><RoleBadge role={user.role} /></TableBodyCell>
                                                <TableBodyCell><StatusBadge isActive={user.is_active} /></TableBodyCell>
                                                <TableBodyCell>
                                                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <ActionButton
                                                            title="Edit"
                                                            className="text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200"
                                                            onClick={() => openEditModal(user)}
                                                        >
                                                            <FaEdit />
                                                        </ActionButton>
                                                        <ActionButton
                                                            title="Hapus"
                                                            className="text-red-600 bg-red-50 hover:bg-red-100 border border-red-200"
                                                            onClick={() => openDeleteModal(user)}
                                                        >
                                                            <FaTrash />
                                                        </ActionButton>
                                                    </div>
                                                </TableBodyCell>
                                            </TableBodyRow>
                                        ))
                                    ) : (
                                        <TableBodyRow>
                                            <TableBodyCell colSpan="6" className="py-12 text-center text-gray-500">
                                                <div className="flex flex-col items-center justify-center">
                                                    <div className="bg-gray-50 p-4 rounded-full mb-3">
                                                        <FaInbox className="w-10 h-10 text-gray-300" />
                                                    </div>
                                                    <span className="font-medium text-gray-900">Data Pengguna Tidak Ditemukan</span>
                                                    <span className="text-sm text-gray-500 mt-1">Coba ubah kata kunci pencarian atau filter Anda.</span>
                                                </div>
                                            </TableBodyCell>
                                        </TableBodyRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination (Dipertahankan sesuai permintaan) */}
                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50/50">
                            <Pagination links={users.links} meta={users.meta} from={users.from} to={users.to} total={users.total} />
                        </div>
                    </TableWrapper>
                </Reveal>
            </main>

            {/* --- Modals --- */}
            <ModalTambahUser
                show={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                alatKelengkapanDewans={alatKelengkapanDewans}
            />
            <ModalEditUser
                show={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                alatKelengkapanDewans={alatKelengkapanDewans}
                user={selectedUser}
            />
            <ModalHapusUser
                show={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                user={selectedUser}
            />
        </DashboardLayout>
    );
}