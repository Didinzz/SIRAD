import { useState } from 'react';
import { Head } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout'; // Menggunakan nama layout Anda
import { FaHandshake, FaTrash, FaBuildingUser, FaPhone } from 'react-icons/fa6'; // Ikon baru
import { FaEdit, FaRegEdit } from 'react-icons/fa';

import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination';
import {
    TableWrapper, Table, TableHead, TableHeadRow, TableHeadCell,
    TableBody, TableBodyRow, TableBodyCell, ActionButton
} from '@/Components/Table';
import ModalTambahMitra from './Partials/ModalTambahMitra';
import ModalEditMitra from './Partials/ModalEditMitra';
import ModalHapusMitra from './Partials/ModalHapusMitra';

export default function Index({ auth, mitras, alatKelengkapanDewans }) {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedMitra, setSelectedMitra] = useState(null);

    const openEditModal = (mitra) => {
        setSelectedMitra(mitra);
        setIsEditModalOpen(true);
    };
    const openDeleteModal = (mitra) => {
        setSelectedMitra(mitra);
        setIsDeleteModalOpen(true);
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Mitra Eksternal</h1>}
        >
            <Head title="Kelola Mitra" />

            <main className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Kelola Mitra/instansi</h1>
                        <p className="text-gray-600">Kelola mitra eksternal yang terkait sistem E-SIRAD</p>
                    </div>
                    <div className="mb-6 flex justify-end">
                        <PrimaryButton onClick={() => setIsAddModalOpen(true)}>
                            <FaBuildingUser className="mr-2" />
                            Tambah Mitra
                        </PrimaryButton>
                    </div>
                </div>

                {/* Tabel Mitra */}
                <TableWrapper>
                    <div className="p-6 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">Daftar Mitra Eksternal</h2>
                    </div>

                    <Table>
                        <TableHead>
                            <TableHeadRow>
                                <TableHeadCell>Nama Mitra</TableHeadCell>
                                <TableHeadCell>Kontak</TableHeadCell>
                                <TableHeadCell>AKD Terkait</TableHeadCell>
                                <TableHeadCell>Aksi</TableHeadCell>
                            </TableHeadRow>
                        </TableHead>
                        <TableBody>
                            {mitras.data.map((mitra) => (
                                <TableBodyRow key={mitra.id}>
                                    <TableBodyCell>
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                <FaBuildingUser className="text-blue-600" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900">{mitra.nama_mitra}</div>
                                            </div>
                                        </div>
                                    </TableBodyCell>
                                    <TableBodyCell> 
                                        <div className="flex items-center gap-2 text-sm text-gray-700">
                                            <FaPhone className="w-3 h-3 text-gray-400" />
                                            {mitra.kontak || '-'}
                                        </div>
                                    </TableBodyCell>
                                    <TableBodyCell>{mitra.alat_kelengkapan_dewan?.nama || '-'}</TableBodyCell>
                                    <TableBodyCell>
                                        <div className="flex items-center space-x-2">
                                            <ActionButton
                                                title="Edit"
                                                className="bg-blue-100 text-blue-700 hover:bg-blue-200"
                                                onClick={() => openEditModal(mitra)}
                                            >
                                                <FaEdit />
                                            </ActionButton>
                                            <ActionButton
                                                title="Hapus"
                                                className="bg-red-100 text-red-700 hover:bg-red-200"
                                                onClick={() => openDeleteModal(mitra)}
                                            >
                                                <FaTrash />
                                            </ActionButton>
                                        </div>
                                    </TableBodyCell>
                                </TableBodyRow>
                            ))}
                            {mitras.data.length === 0 && (
                                <TableBodyRow>
                                    <TableBodyCell colSpan="4" className="py-10 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <FaBuildingUser className="w-12 h-12 text-gray-400 mb-3" />
                                            <span className="font-semibold text-gray-700">Data Mitra Tidak Ditemukan</span>
                                        </div>
                                    </TableBodyCell>
                                </TableBodyRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="px-6 py-4 border-t border-gray-200">
                        <Pagination links={mitras.links} meta={mitras.meta} />
                    </div>
                </TableWrapper>
            </main>

            {/* --- Modals --- */}
            <ModalTambahMitra
                show={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                alatKelengkapanDewans={alatKelengkapanDewans}
            />
            <ModalEditMitra
                show={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                mitra={selectedMitra}
                alatKelengkapanDewans={alatKelengkapanDewans}
            />
            <ModalHapusMitra
                show={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                mitra={selectedMitra}
            />

        </DashboardLayout>
    );
}