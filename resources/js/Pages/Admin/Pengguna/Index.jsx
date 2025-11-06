import { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { FaUserPlus, FaEdit, FaTrash } from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination';
// Impor komponen Tabel modular
import {
    TableWrapper, Table, TableHead, TableHeadRow, TableHeadCell,
    TableBody, TableBodyRow, TableBodyCell, ActionButton
} from '@/Components/Table';

// Impor modal Anda 
import ModalTambahUser from './Partials/ModalTambahUser';
import ModalEditUser from './Partials/ModalEditUser';
import ModalHapusUser from './Partials/ModalHapusUser';
import { FaInbox, FaUser } from 'react-icons/fa6';

const RoleBadge = ({ role }) => {
    const colors = {
        admin: 'bg-yellow-100 text-yellow-800',
        notulis: 'bg-blue-100 text-blue-800',
    };
    return <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${colors[role] || 'bg-gray-100 text-gray-700'}`}>{role}</span>;
};
const StatusBadge = ({ isActive }) => {
    return isActive ? (
        <span className="px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider bg-green-100 text-green-800">Aktif</span>
    ) : (
        <span className="px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider bg-red-100 text-red-700">Tidak Aktif</span>
    );
};

export default function Index({ auth, users, alatKelengkapanDewans }) {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);


    const openEditModal = (user) => {
        setSelectedUser(user);
        setIsEditModalOpen(true);
    };
    const openDeleteModal = (user) => {
        setSelectedUser(user);
        setIsDeleteModalOpen(true);
    };
    return (
        <DashboardLayout
            user={auth.user}
            header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Pengguna</h1>} 
        >
            <Head title="Kelola Pengguna" />

            <main className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Kelola Pengguna</h1>
                        <p className="text-gray-600">Kelola akun pengguna sistem E-SIRAD</p>
                    </div>
                    <div className="mb-6 flex justify-end">
                        <PrimaryButton onClick={() => setIsAddModalOpen(true)}>
                            <FaUserPlus className="mr-2" />
                            Tambah Pengguna
                        </PrimaryButton>
                    </div>
                </div>

                {/* Gunakan Komponen TableWrapper */}
                <TableWrapper>
                    <div className="p-6 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">Daftar Pengguna</h2>
                    </div>

                    {/* Gunakan Komponen Table */}
                    <Table>
                        <TableHead>
                            <TableHeadRow>
                                <TableHeadCell>Pengguna</TableHeadCell>
                                <TableHeadCell>NIP</TableHeadCell>
                                <TableHeadCell>AKD</TableHeadCell>
                                <TableHeadCell>Role</TableHeadCell>
                                <TableHeadCell>Status</TableHeadCell>
                                <TableHeadCell>Aksi</TableHeadCell>
                            </TableHeadRow>
                        </TableHead>
                        <TableBody>
                            {users.data.map((user) => (
                                <TableBodyRow key={user.id}>
                                    <TableBodyCell>
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                <FaUser className="text-yellow-600" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900">{user.name}</div>
                                                <div className="text-sm text-gray-500">{user.email}</div>
                                            </div>
                                        </div>
                                    </TableBodyCell>
                                    <TableBodyCell>{user.nip}</TableBodyCell>
                                    <TableBodyCell>{user.alat_kelengkapan_dewan?.nama || '-'}</TableBodyCell>
                                    <TableBodyCell><RoleBadge role={user.role} /></TableBodyCell>
                                    <TableBodyCell><StatusBadge isActive={user.is_active} /></TableBodyCell>
                                    <TableBodyCell>
                                        <div className="flex items-center space-x-2">
                                            <ActionButton
                                                title="Edit"
                                                className="bg-blue-100 text-blue-700 hover:bg-blue-200"
                                                onClick={() => openEditModal(user)}
                                            >
                                                <FaEdit />
                                            </ActionButton>
                                            <ActionButton
                                                title="Hapus"
                                                className="bg-red-100 text-red-700 hover:bg-red-200"
                                                onClick={() => openDeleteModal(user)}
                                            >
                                                <FaTrash />
                                            </ActionButton>
                                        </div>
                                    </TableBodyCell>
                                </TableBodyRow>
                            ))}
                            {users.data.length === 0 && (
                                <TableBodyRow>
                                    <TableBodyCell colSpan="6" className="py-10 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <FaInbox className="w-12 h-12 text-gray-400 mb-3" />
                                            <span className="font-semibold text-gray-700">Data Pengguna Tidak Ditemukan</span>
                                            <span className="text-sm">Silakan tambahkan pengguna baru.</span> 
                                        </div>
                                    </TableBodyCell>
                                </TableBodyRow>
                            )}
                        </TableBody>
                    </Table>
                    {/* Tutup Komponen Table */}

                    {/* Pagination */}
                    <div className="px-6 py-4 border-t border-gray-200">
                        <Pagination links={users.links} meta={users.meta} from={users.from} to={users.to} total={users.total} />
                    </div>
                </TableWrapper>
                {/* Tutup Komponen TableWrapper */}
            </main>

            {/* --- Modals (Tidak berubah) --- */}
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