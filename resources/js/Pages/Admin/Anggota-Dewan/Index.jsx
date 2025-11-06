import { useState } from 'react';
import { Head } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { FaUserTie, FaEdit, FaTrash } from 'react-icons/fa'; // Ganti ikon
import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination';
import {
    TableWrapper, Table, TableHead, TableHeadRow, TableHeadCell,
    TableBody, TableBodyRow, TableBodyCell, ActionButton
} from '@/Components/Table';
// Import Modal (akan kita buat di langkah 3)
import ModalTambahAnggota from './Partials/ModalTambahAnggota';
import ModalEditAnggota from './Partials/ModalEditAnggota';
import ModalHapusAnggota from './Partials/ModalHapusAnggota';

export default function Index({ auth, anggotas, alatKelengkapanDewans }) { // Terima prop baru
    // State untuk mengelola modal
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedAnggota, setSelectedAnggota] = useState(null); // Ganti nama state

    // Fungsi untuk membuka modal
    const openEditModal = (anggota) => { // Ganti nama parameter
        setSelectedAnggota(anggota);
        setIsEditModalOpen(true);
    };
    const openDeleteModal = (anggota) => {
        setSelectedAnggota(anggota);
        setIsDeleteModalOpen(true);
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={<h1 className="text-2xl font-bold text-gray-900 mb-1">Kelola Anggota Dewan</h1>}
        >
            <Head title="Kelola Anggota Dewan" />

            <main className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 mt-2">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Kelola Anggota Dewan</h1>
                        <p className="text-gray-600">Kelola Anggota Dewan yang menjadi peserta dalam sistem E-SIRAD</p>
                    </div>
                    <div className="mb-6 flex justify-end">
                        <PrimaryButton onClick={() => setIsAddModalOpen(true)}>
                            <FaUserTie className="mr-2" />
                            Tambah Anggota
                        </PrimaryButton>
                    </div>
                </div>

                {/* Tabel Anggota Dewan */}
                <TableWrapper>
                    <div className="p-6 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">Daftar Anggota Dewan</h2>
                    </div>

                    <Table>
                        <TableHead>
                            <TableHeadRow>
                                <TableHeadCell>Anggota</TableHeadCell>
                                <TableHeadCell>AKD</TableHeadCell>
                                <TableHeadCell>Posisi</TableHeadCell>
                                <TableHeadCell>Kontak</TableHeadCell>
                                <TableHeadCell>Aksi</TableHeadCell>
                            </TableHeadRow>
                        </TableHead>
                        <TableBody>
                            {anggotas.data.map((anggota) => (
                                <TableBodyRow key={anggota.id}>
                                    <TableBodyCell>
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                <FaUserTie className="text-gray-500" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900">{anggota.nama}</div>
                                                <div className="text-sm text-gray-500">{anggota.email}</div>
                                            </div>
                                        </div>
                                    </TableBodyCell>
                                    <TableBodyCell>{anggota.alat_kelengkapan_dewan?.nama || '-'}</TableBodyCell>
                                    <TableBodyCell>
                                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                            {anggota.posisi}
                                        </span>
                                    </TableBodyCell>
                                    <TableBodyCell>{anggota.kontak}</TableBodyCell>
                                    <TableBodyCell>
                                        <div className="flex items-center space-x-2">
                                            <ActionButton
                                                title="Edit"
                                                className="bg-blue-100 text-blue-700 hover:bg-blue-200"
                                                onClick={() => openEditModal(anggota)}
                                            >
                                                <FaEdit />
                                            </ActionButton>
                                            <ActionButton
                                                title="Hapus"
                                                className="bg-red-100 text-red-700 hover:bg-red-200"
                                                onClick={() => openDeleteModal(anggota)}
                                            >
                                                <FaTrash />
                                            </ActionButton>
                                        </div>
                                    </TableBodyCell>
                                </TableBodyRow>
                            ))}
                            {anggotas.data.length === 0 && (
                                <TableBodyRow>
                                    <TableBodyCell colSpan="6" className="py-10 text-center text-gray-500">
                                        Data Anggota Dewan Tidak Ditemukan
                                    </TableBodyCell>
                                </TableBodyRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="px-6 py-4 border-t border-gray-200">
                        <Pagination links={anggotas.links} meta={anggotas.meta} from={anggotas.from} to={anggotas.to} total={anggotas.total} />
                    </div>
                </TableWrapper>
            </main>

            {/* --- Modals --- */}
            <ModalTambahAnggota
                show={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                alatKelengkapanDewans={alatKelengkapanDewans}
            />

            <ModalEditAnggota
                show={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                anggota={selectedAnggota}
                alatKelengkapanDewans={alatKelengkapanDewans}
            />

            <ModalHapusAnggota
                show={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                anggota={selectedAnggota}
            />

        </DashboardLayout>
    );
}