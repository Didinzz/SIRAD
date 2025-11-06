import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination';
import {
    TableWrapper, Table, TableHead, TableHeadRow, TableHeadCell,
    TableBody, TableBodyRow, TableBodyCell, ActionButton
} from '@/Components/Table';

// Import Modal (akan kita buat di langkah 3)
import { FaInbox, FaSitemap } from 'react-icons/fa6';
import ModalTambahAKD from './Partials/ModalTambahAKD';
import ModalEditAKD from './Partials/ModalEditAKD';
import ModalHapusAKD from './Partials/ModalHapusAKD';

export default function Index({ auth, alatKelengkapanDewans }) {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedA, setSelectedA] = useState(null);

    const openEditModal = (akd) => {
        setSelectedA(akd);
        setIsEditModalOpen(true);
    };
    const openDeleteModal = (akd) => {
        setSelectedA(akd);
        setIsDeleteModalOpen(true);
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Alat Kelengkapan Dewan</h1>}
        >
            <Head title="Kelola Alat Kelengkapan Dewan" />

            <main className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Kelola Alat Kelengkapan Dewan</h1>
                        <p className="text-gray-600">Kelola Alat Kelengkapan Dewan dalam sistem E-SIRAD</p>
                    </div>
                    <div className="mb-6 flex justify-end">
                        <PrimaryButton onClick={() => setIsAddModalOpen(true)}>
                            <FaSitemap className="mr-2" />
                            Tambah Alat Kelengkapan Dewan
                        </PrimaryButton>
                    </div>
                </div>

                {/* Tabel AKD Kerja */}
                <TableWrapper>
                    <div className="p-6 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">Daftar Alat Kelengkapan Dewan</h2>
                    </div>

                    <Table>
                        <TableHead>
                            <TableHeadRow>
                                <TableHeadCell>Nama AKD</TableHeadCell>
                                <TableHeadCell>Aksi</TableHeadCell>
                            </TableHeadRow>
                        </TableHead>
                        <TableBody>
                            {alatKelengkapanDewans.data.map((akd) => (
                                <TableBodyRow key={akd.id}>
                                    <TableBodyCell>
                                        <div className="font-medium text-gray-900">{akd.nama}</div>
                                    </TableBodyCell>
                                    <TableBodyCell>
                                        <div className="flex items-center space-x-2">
                                            <ActionButton
                                                title="Edit"
                                                className="bg-blue-100 text-blue-700 hover:bg-blue-200"
                                                onClick={() => openEditModal(akd)}
                                            >
                                                <FaEdit />
                                            </ActionButton>
                                            <ActionButton
                                                title="Hapus"
                                                className="bg-red-100 text-red-700 hover:bg-red-200"
                                                onClick={() => openDeleteModal(akd)}
                                            >
                                                <FaTrash />
                                            </ActionButton>
                                        </div>
                                    </TableBodyCell>
                                </TableBodyRow>
                            ))}
                            {alatKelengkapanDewans.data.length === 0 && (
                                <TableBodyRow>
                                    <TableBodyCell colSpan="3" className="py-10 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <FaInbox className="w-12 h-12 text-gray-400 mb-3" />
                                            <span className="font-semibold text-gray-700">Data AKD Tidak Ditemukan</span>
                                            <span className="text-sm">Silakan tambahkan AKD baru.</span>
                                        </div>
                                    </TableBodyCell>
                                </TableBodyRow>
                            )}
                        </TableBody>
                    </Table>

                    {/* Pagination */}
                    <div className="px-6 py-4 border-t border-gray-200">
                        <Pagination links={alatKelengkapanDewans.links} meta={alatKelengkapanDewans.meta} from={alatKelengkapanDewans.from} to={alatKelengkapanDewans.to} total={alatKelengkapanDewans.total} />
                    </div>
                </TableWrapper>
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