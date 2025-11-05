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
import ModalTambahUnitKerja from './partials/ModalTambahUnitKerja';
import ModalEditUnitKerja from './partials/ModalEditUnitKerja';
import ModalHapusUnitKerja from './partials/ModalHapusUnitKerja';
import { FaSitemap } from 'react-icons/fa6';

export default function Index({ auth, unitKerjas }) {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedUnitKerja, setSelectedUnitKerja] = useState(null);

    const openEditModal = (unit) => {
        setSelectedUnitKerja(unit);
        setIsEditModalOpen(true);
    };
    const openDeleteModal = (unit) => {
        setSelectedUnitKerja(unit);
        setIsDeleteModalOpen(true);
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Unit Kerja</h1>}
        >
            <Head title="Kelola Unit Kerja" />

            <main className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Kelola Unit Kerja</h1>
                        <p className="text-gray-600">Kelola Unit Kerja dalam sistem E-SIRAD</p>
                    </div>
                    <div className="mb-6 flex justify-end">
                        <PrimaryButton onClick={() => setIsAddModalOpen(true)}>
                            <FaSitemap className="mr-2" />
                            Tambah Unit Kerja
                        </PrimaryButton>
                    </div>
                </div>

                {/* Tabel Unit Kerja */}
                <TableWrapper>
                    <div className="p-6 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">Daftar Unit Kerja</h2>
                    </div>

                    <Table>
                        <TableHead>
                            <TableHeadRow>
                                <TableHeadCell>Nama Unit Kerja</TableHeadCell>
                                <TableHeadCell>Tgl. Dibuat</TableHeadCell>
                                <TableHeadCell>Aksi</TableHeadCell>
                            </TableHeadRow>
                        </TableHead>
                        <TableBody>
                            {unitKerjas.data.map((unit) => (
                                <TableBodyRow key={unit.id}>
                                    <TableBodyCell>
                                        <div className="font-medium text-gray-900">{unit.nama}</div>
                                    </TableBodyCell>
                                    <TableBodyCell>
                                        {/* Format tanggal yang lebih baik */}
                                        {new Date(unit.created_at).toLocaleDateString('id-ID', {
                                            day: 'numeric', month: 'long', year: 'numeric'
                                        })}
                                    </TableBodyCell>
                                    <TableBodyCell>
                                        <div className="flex items-center space-x-2">
                                            <ActionButton
                                                title="Edit"
                                                className="bg-blue-100 text-blue-700 hover:bg-blue-200"
                                                onClick={() => openEditModal(unit)}
                                            >
                                                <FaEdit />
                                            </ActionButton>
                                            <ActionButton
                                                title="Hapus"
                                                className="bg-red-100 text-red-700 hover:bg-red-200"
                                                onClick={() => openDeleteModal(unit)}
                                            >
                                                <FaTrash />
                                            </ActionButton>
                                        </div>
                                    </TableBodyCell>
                                </TableBodyRow>
                            ))}
                            {unitKerjas.data.length === 0 && (
                                <TableBodyRow>
                                    <TableBodyCell colSpan="3" className="py-10 text-center text-gray-500">
                                        Data Unit Kerja Tidak Ditemukan
                                    </TableBodyCell>
                                </TableBodyRow>
                            )}
                        </TableBody>
                    </Table>

                    {/* Pagination */}
                    <div className="px-6 py-4 border-t border-gray-200">
                        <Pagination links={unitKerjas.links} meta={unitKerjas.meta} />
                    </div>
                </TableWrapper>
            </main>

            {/* --- Modals --- */}
            <ModalTambahUnitKerja
                show={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />

            <ModalEditUnitKerja
                show={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                unitKerja={selectedUnitKerja}
            />

            <ModalHapusUnitKerja
                show={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                unitKerja={selectedUnitKerja}
            />

        </DashboardLayout>
    );
}