<?php

namespace App\Http\Controllers;

use App\Models\Rapat;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class VerifikasiController extends Controller
{
    public function check($hash)
    {
        // 1. Cari Rapat
        $rapat = Rapat::where('qr_code_hash', $hash)->first();

        // 2. Jika Tidak Ditemukan (404)
        if (!$rapat) {
            // Anda bisa membuat halaman 404 khusus di React jika mau
            abort(404, 'Dokumen tidak ditemukan.');
        }

        // 3. Ambil Data Penandatangan dari Config
        // Default ke 'ketua' jika null
        $signerKey = $rapat->signer_type ?? 'ketua';
        $signerData = config("signers.$signerKey");

        return Inertia::render('Verifikasi', [
            'rapat' => [
                'title' => $rapat->title,
                'description' => $rapat->description ?? 'Tidak ada deskripsi tambahan.',
                'status' => strtoupper($rapat->status),
                'location' => $rapat->location,
                'confidentiality' => strtoupper($rapat->confidentiality),
                'date' => Carbon::parse($rapat->start_at)->translatedFormat('l, d F Y'),
                'time' => Carbon::parse($rapat->start_at)->format('H:i') . ' WITA',
                'hash' => $rapat->qr_code_hash,
                'nomor_surat' => $rapat->nomor_surat_anggota ?? $rapat->nomor_surat_mitra ?? '-',
            ],
            'signer' => [
                'name' => $signerData['name'],
                'nip' => $signerData['nip'],
                'jabatan' => $signerData['jabatan'],
            ],
            'auth' => [
                'user' => auth()->user()
            ]
        ]);
    }
}