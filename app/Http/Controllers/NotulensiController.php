<?php

namespace App\Http\Controllers;

use App\Models\Rapat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Log;

class NotulensiController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();

        // Query dasar
        $query = Rapat::with(['notulis:id,name'])
            ->withCount(['anggotaDiundang as jumlah_anggota', 'mitraDiundang as jumlah_mitra'])
            ->whereIn('status', ['terjadwal', 'selesai']);

        // Filter notulis
        if ($user->role === 'notulis') {
            $query->where('notulis_id', $user->id);
        }

        // Filter search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%");
            });
        }

        // Filter berdasarkan tanggal rapat selesai
        if ($request->filled('date') && $request->date !== 'all') {
            $now = now();

            switch ($request->date) {
                case 'today':
                    $query->whereDate('end_at', $now->toDateString());
                    break;
                case 'week':
                    $query->whereBetween('end_at', [
                        $now->copy()->startOfWeek()->toDateTimeString(),
                        $now->copy()->endOfWeek()->toDateTimeString()
                    ]);
                    break;
                case 'month':
                    $query->whereBetween('end_at', [
                        $now->copy()->startOfMonth()->toDateTimeString(),
                        $now->copy()->endOfMonth()->toDateTimeString()
                    ]);
                    break;
            }
        }

        // Ambil data rapat
        $meetings = $query->orderBy('start_at', 'desc')
            ->paginate(9)
            ->withQueryString();

        // Transform data dengan upload_status
        $meetings->getCollection()->transform(function ($rapat) {
            $requiredDocs = ['path_notulensi', 'path_daftar_hadir', 'path_laporan', 'path_foto'];
            $uploadedCount = collect($requiredDocs)->filter(fn($doc) => !empty($rapat->$doc))->count();

            // Tentukan upload_status
            if ($uploadedCount == 4) {
                $uploadStatus = 'uploaded';
            } elseif ($uploadedCount > 0) {
                $uploadStatus = 'pending';
            } else {
                $uploadStatus = 'draft';
            }

            return [
                'id' => $rapat->id,
                'title' => $rapat->title,
                'date' => $rapat->start_at->translatedFormat('l, d F Y'),
                'time' => $rapat->end_at ? $rapat->start_at->format('H:i') . ' - ' . $rapat->end_at->format('H:i') . ' WITA' : $rapat->start_at->format('H:i') . ' s/d Selesai',

                'location' => $rapat->location,
                'status' => $rapat->status,
                'participants' => $rapat->jumlah_anggota + $rapat->jumlah_mitra + ($rapat->notulis_id ? 1 : 0),

                'documents_uploaded' => $uploadedCount,
                'total_documents' => 4,
                'upload_status' => $uploadStatus,

                'path_notulensi' => $rapat->path_notulensi,
                'path_daftar_hadir' => $rapat->path_daftar_hadir,
                'path_laporan' => $rapat->path_laporan,
                'path_foto' => $rapat->path_foto,
                'path_lampiran_lain' => $rapat->path_lampiran_lain,
                'notulis_id' => $rapat->notulis_id,
            ];
        });

        // Filter status upload di frontend (karena sudah transform)
        if ($request->filled('status') && $request->status !== 'all') {
            $filteredData = $meetings->getCollection()->filter(function ($meeting) use ($request) {
                return $meeting['upload_status'] === $request->status;
            })->values();

            $meetings->setCollection($filteredData);
        }

        return Inertia::render('Notulensi/Index', [
            'meetings' => $meetings,
            'filters' => $request->only(['search', 'status', 'date'])
        ]);
    }

    public function uploadDocument(Request $request, Rapat $rapat)
    {

        // Cek otorisasi
        if (auth()->user()->role !== 'notulis' || auth()->user()->id !== $rapat->notulis_id) {
            return back()->with('error', 'Akses ditolak.');
        }

        $field = $request->field;

        // Validasi field
        $allowedFields = ['path_notulensi', 'path_daftar_hadir', 'path_laporan', 'path_foto', 'path_lampiran_lain'];
        if (!in_array($field, $allowedFields)) {
            return back()->with('error', 'Field dokumen tidak valid.');
        }

        // Validasi file
        $request->validate([
            'file' => 'required|file|mimes:pdf|max:5120',
        ], [
            'file.required' => 'File wajib diunggah.',
            'file.mimes' => 'File harus berformat PDF.',
            'file.max' => 'Ukuran file maksimal 5MB.',
        ]);

        try {
            $file = $request->file('file');

            if (!$file || !$file->isValid()) {
                throw new \Exception('File tidak valid atau rusak');
            }


            // Buat nama file yang aman (hapus karakter aneh)
            $originalName = $file->getClientOriginalName();
            $extension = $file->getClientOriginalExtension();
            $baseName = pathinfo($originalName, PATHINFO_FILENAME);
            $safeName = preg_replace('/[^a-zA-Z0-9_-]/', '_', $baseName);
            $fileName = time() . '_' . $safeName . '.' . $extension;


            // Path relatif untuk database (untuk public disk)
            $relativeDirectory = "dokumen_rapat/{$rapat->id}";
            $relativePath = "{$relativeDirectory}/{$fileName}";


            // Full path untuk file system
            $publicPath = storage_path('app/public');
            $fullDirectory = $publicPath . '/' . $relativeDirectory;
            $fullFilePath = $fullDirectory . '/' . $fileName;


            // Buat direktori jika belum ada
            if (!is_dir($fullDirectory)) {
                if (!mkdir($fullDirectory, 0755, true)) {
                    throw new \Exception('Gagal membuat direktori: ' . $fullDirectory);
                }
            }

            // Hapus file lama jika ada
            if (!empty($rapat->$field)) {
                $oldFilePath = $publicPath . '/' . $rapat->$field;

                if (file_exists($oldFilePath)) {
                    if (unlink($oldFilePath)) {
                        Log::info('Old file deleted successfully');
                    }
                }
            }

            // Upload file menggunakan move()

            $moveResult = $file->move($fullDirectory, $fileName);

            if (!$moveResult) {
                throw new \Exception('move() returned false');
            }

            // Verifikasi file benar-benar ada
            if (!file_exists($fullFilePath)) {
                throw new \Exception('File tidak ditemukan setelah upload: ' . $fullFilePath);
            }

            $fileSize = filesize($fullFilePath);

            // Update database dengan path relatif

            $updateResult = $rapat->update([
                $field => $relativePath
            ]);

            if (!$updateResult) {
                throw new \Exception('Database update returned false');
            }

            // Verifikasi update database
            $rapat->refresh();
            $dbValue = $rapat->$field;


            if (empty($dbValue)) {
                throw new \Exception('Database field is empty after update');
            }

            if ($dbValue !== $relativePath) {
                throw new \Exception('Database value mismatch. Expected: ' . $relativePath . ', Got: ' . $dbValue);
            }

            $documentNames = [
                'path_notulensi' => 'Notulensi',
                'path_daftar_hadir' => 'Daftar Hadir',
                'path_laporan' => 'Laporan',
                'path_foto' => 'Foto Dokumentasi',
                'path_lampiran_lain' => 'Lampiran'
            ];

            return back()->with('success', $documentNames[$field] . ' berhasil diupload!');

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation error: ' . json_encode($e->errors()));
            throw $e;
        } catch (\Exception $e) {
            Log::error('Upload error: ' . $e->getMessage());
            return back()->with('error', 'Gagal upload: ' . $e->getMessage());
        }
    }

    public function deleteDocument($id, $field)
    {
        $meeting = Rapat::findOrFail($id);

        // 1. Cek Otorisasi (PENTING: Agar orang lain tidak bisa asal hapus)
        // Sesuaikan dengan logic di uploadDocument
        if (auth()->user()->role !== 'notulis' || auth()->user()->id !== $meeting->notulis_id) {
            return back()->with('error', 'Akses ditolak.');
        }

        // 2. Validasi Field
        $allowedFields = [
            'path_notulensi',
            'path_daftar_hadir',
            'path_laporan',
            'path_foto',
            'path_lampiran_lain'
        ];

        if (!in_array($field, $allowedFields)) {
            return back()->with('error', 'Field dokumen tidak valid.');
        }

        // 3. Proses Hapus
        if ($meeting->$field) {
            // Hapus file fisik di storage public
            if (Storage::disk('public')->exists($meeting->$field)) {
                Storage::disk('public')->delete($meeting->$field);
            }

            // Set kolom di database menjadi NULL
            $meeting->update([$field => null]);

            // Opsional: Jika Anda ingin menghapus log file sampah jika path tidak valid
            // tapi biasanya update null sudah cukup.
        }

        return back()->with('success', 'Dokumen berhasil dihapus.');
    }


    public function completeMeeting(Rapat $rapat)
    {
        if (auth()->user()->role !== 'notulis' || auth()->user()->id !== $rapat->notulis_id) {
            return back()->with('error', 'Akses ditolak.');
        }

        if (
            empty($rapat->path_notulensi) || empty($rapat->path_daftar_hadir) ||
            empty($rapat->path_laporan) || empty($rapat->path_foto)
        ) {
            return back()->with('error', 'Lengkapi semua dokumen wajib terlebih dahulu.');
        }

        $rapat->update(['status' => 'selesai']);

        try {
            DB::table('notification_logs')
                ->where('rapat_id', $rapat->id)
                ->delete();

        } catch (\Exception $e) {
            Log::warning('Gagal menghapus log notifikasi rapat ID ' . $rapat->id . ': ' . $e->getMessage());
        }

        return back()->with('success', 'Rapat berhasil diselesaikan dan log notifikasi telah dibersihkan!');
    }
}