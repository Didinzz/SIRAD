<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RapatFormRequest extends FormRequest
{
    /**
     * Tentukan apakah user boleh melakukan request ini.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Aturan validasi.
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'jenis_rapat_id' => ['required', 'exists:jenis_rapats,id'],
            'status' => ['required', 'in:draft,terjadwal,selesai,dibatalkan'],
            'confidentiality' => ['required', 'in:terbuka,terbatas,rahasia'],
            'location' => ['required', 'string', 'max:255'],
            'notulis_id' => ['required', 'exists:users,id'],

            // Validasi Peserta
            'peserta_groups' => ['required', 'array', 'min:1'],
            'peserta_groups.*.alat_kelengkapan_dewan_id' => ['required', 'exists:alat_kelengkapan_dewans,id'],
            'peserta_groups.*.anggota_ids' => ['nullable', 'array'],
            'peserta_groups.*.anggota_ids.*' => ['exists:anggota_dewans,id'],
            'peserta_groups.*.mitra_ids' => ['nullable', 'array'],
            'peserta_groups.*.mitra_ids.*' => ['exists:mitra_eksternals,id'],

            // --- VALIDASI WAKTU (Disederhanakan) ---

            'start_at' => [
                'required',
                'date',
                'after_or_equal:today', // Mencegah input tanggal kemarin
            ],

            'end_at' => [
                'required',
                'date',
                'after:start_at', // PENTING: Waktu selesai HARUS setelah waktu mulai
            ],
        ];
    }

    /**
     * Pesan error kustom bahasa Indonesia.
     */
    public function messages(): array
    {
        return [
            // Judul
            'title.required' => 'Judul rapat wajib diisi.',
            'title.max' => 'Judul rapat maksimal 255 karakter.',

            // Deskripsi
            'description.required' => 'Deskripsi rapat wajib diisi.',

            // Jenis Rapat
            'jenis_rapat_id.required' => 'Jenis rapat wajib dipilih.',
            'jenis_rapat_id.exists' => 'Jenis rapat yang dipilih tidak valid.',

            // Status & Kerahasiaan
            'status.required' => 'Status rapat wajib dipilih.',
            'status.in' => 'Pilihan status tidak valid.',
            'confidentiality.required' => 'Sifat kerahasiaan wajib dipilih.',
            'confidentiality.in' => 'Pilihan kerahasiaan tidak valid.',

            // Lokasi & Notulis
            'location.required' => 'Lokasi rapat wajib diisi.',
            'notulis_id.required' => 'Notulis wajib dipilih.',
            'notulis_id.exists' => 'Notulis yang dipilih tidak valid.',

            // Waktu
            'start_at.required' => 'Waktu mulai rapat wajib diisi.',
            'start_at.date' => 'Format waktu mulai tidak valid.',
            'start_at.after_or_equal' => 'Waktu mulai tidak boleh tanggal lampau.',

            'end_at.required' => 'Waktu selesai rapat wajib diisi.',
            'end_at.date' => 'Format waktu selesai tidak valid.',
            // Pesan ini yang akan muncul jika jam selesai lebih kecil dari jam mulai
            'end_at.after' => 'Waktu selesai harus lebih akhir dari waktu mulai.',

            // Peserta Group
            'peserta_groups.required' => 'Minimal satu kelompok peserta wajib ditambahkan.',
            'peserta_groups.min' => 'Minimal satu kelompok peserta wajib ditambahkan.',

            // Detail Peserta (Nested)
            'peserta_groups.*.alat_kelengkapan_dewan_id.required' => 'AKD pada kelompok peserta wajib dipilih.',
            'peserta_groups.*.alat_kelengkapan_dewan_id.exists' => 'AKD yang dipilih tidak valid.',
            'peserta_groups.*.anggota_ids.*.exists' => 'Salah satu anggota dewan yang dipilih tidak valid.',
            'peserta_groups.*.mitra_ids.*.exists' => 'Salah satu mitra eksternal yang dipilih tidak valid.',
        ];
    }
}