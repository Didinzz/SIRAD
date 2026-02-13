<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphToMany;
use Log;

class Rapat extends Model
{
    use HasFactory;

    protected $table = 'rapats'; // Sesuai skema Anda
    protected $guarded = ['id']; // Sesuai model Anda
    
    protected $casts = [
        'start_at' => 'datetime', // Ubah string DB ke Carbon Object otomatis
        'end_at' => 'datetime',
        'notulis_id' => 'integer',
    ];

    public const JENIS = ['Paripurna', 'Komisi', 'AKD', 'Hearing', 'Lainnya'];
    public const STATUS = ['Terjadwal', 'Selesai', 'Dibatalkan'];
    public const CONFIDENTIALITY = ['Publik', 'Internal', 'Rahasia'];

    protected function formattedStartDate(): Attribute
    {
        return Attribute::make(
            get: fn($value, $attributes) => isset($attributes['start_at'])
            ? Carbon::parse($attributes['start_at'])->translatedFormat('d M Y')
            : '-' // Tampilkan strip jika start_at null (seharusnya tidak terjadi krn required)
        );
    }

    /**
     * accessor untuk mendapatkan rentan waktu yang diformat
     * @return Attribute
     */
    protected function formattedTimeRange(): Attribute
    {
        return Attribute::make(
            get: fn($value, $attributes) => $this->formatTimeRangeFromAttributes($attributes)
        );
    }


    private function formatTimeRangeFromAttributes(array $attributes): string
    {
        if (!isset($attributes['start_at'])) {
            return 'Waktu?'; // Atau '-'
        }

        try {
            $startTime = Carbon::parse($attributes['start_at'])->format('H:i');

            if (!isset($attributes['end_at'])) {
                return $startTime; // Hanya tampilkan waktu mulai jika waktu selesai null
            }

            $endTime = Carbon::parse($attributes['end_at'])->format('H:i');

            // Opsional: Jika waktu mulai dan selesai sama, tampilkan satu saja
            if ($startTime === $endTime) {
                return $startTime;
            }

            return $startTime . ' - ' . $endTime;

        } catch (\Exception $e) {
            // Tangani jika parsing tanggal gagal
            Log::warning('Gagal memformat rentang waktu rapat: ' . $e->getMessage(), $attributes);
            return 'Waktu?';
        }
    }

    /**
     * Relasi ke Notulis (dari tabel 'users').
     */
    public function notulis(): BelongsTo
    {
        return $this->belongsTo(User::class, 'notulis_id');
    }

    public function notification_logs()
    {
        return $this->hasMany(NotificationLog::class, 'rapat_id');
    }

    public function akdDiundang()
    {
        // Model, 'nama' morphs, nama tabel pivot, foreign key Rapat ini
        return $this->morphedByMany(AlatKelengkapanDewan::class, 'partisipan', 'partisipan_rapats', 'rapat_id');
    }

    public function jenisRapat(): BelongsTo
    {
        return $this->belongsTo(JenisRapat::class, 'jenis_rapat_id');
    }

    /**
     * Relasi polimorfik untuk mengambil SEMUA Peserta perorangan yang diundang.
     */
    public function anggotaDiundang()
    {
        // Model, 'nama' morphs, nama tabel pivot, foreign key Rapat ini
        return $this->morphedByMany(AnggotaDewan::class, 'partisipan', 'partisipan_rapats', 'rapat_id');
    }

    /**
     * relasi polimorfik untuk mengambil semua partisipan mitra eksternal
     */

    public function mitraDiundang(): MorphToMany
    {
        return $this->morphedByMany(MitraEksternal::class, 'partisipan', 'partisipan_rapats', 'rapat_id');
    }

    public function partisipanRapats(): HasMany
    {
        return $this->hasMany(PartisipanRapat::class);
    }

    /**
     * Get all anggota dewan participants through partisipan_rapats.
     */
    public function anggotaParticipants()
    {
        return $this->hasManyThrough(
            AnggotaDewan::class,
            PartisipanRapat::class,
            'rapat_id', // Foreign key on partisipan_rapats table
            'id', // Foreign key on anggota_dewans table
            'id', // Local key on rapats table
            'partisipan_id' // Local key on partisipan_rapats table
        )->where('partisipan_type', 'App\\Models\\AnggotaDewan');
    }

    /**
     * Get all mitra eksternal participants through partisipan_rapats.
     */
    public function mitraParticipants()
    {
        return $this->hasManyThrough(
            MitraEksternal::class,
            PartisipanRapat::class,
            'rapat_id', // Foreign key on partisipan_rapats table
            'id', // Foreign key on mitra_eksternals table
            'id', // Local key on rapats table
            'partisipan_id' // Local key on partisipan_rapats table
        )->where('partisipan_type', 'App\\Models\\MitraEksternal');
    }


    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeBetween($query, $start, $end)
    {
        return $query->where(function ($q) use ($start, $end) {
            $q->whereBetween('start_at', [$start, $end])
                ->orWhere(function ($q2) use ($start, $end) {
                    $q2->where('start_at', '<=', $start)
                        ->where(function ($q3) use ($end) {
                            $q3->whereNull('end_at')->orWhere('end_at', '>=', $end);
                        });
                });
        });
    }

    public function scopeOnDate($query, $date)
    {
        $dayStart = now()->parse($date)->startOfDay();
        $dayEnd = (clone $dayStart)->endOfDay();
        return $query->whereBetween('start_at', [$dayStart, $dayEnd]);
    }

    public function scopeUpcoming($query)
    {
        return $query->where('start_at', '>=', now())->orderBy('start_at', 'asc');
    }

    public function scopePast($query)
    {
        return $query->where('start_at', '<', now())->orderBy('start_at', 'desc');
    }

    public function scopeSearch($query, ?string $term)
    {
        if (!$term)
            return $query;
        return $query->where(function ($q) use ($term) {
            $q->where('title', 'like', "%{$term}%")
                ->orWhere('description', 'like', "%{$term}%")
                ->orWhere('location', 'like', "%{$term}%");
        });
    }

    /** Accessor: durasi menit (opsional) */
    protected function durationMinutes(): Attribute
    {
        return Attribute::get(function () {
            if (!$this->start_at || !$this->end_at)
                return null;
            $mins = $this->start_at->diffInMinutes($this->end_at, false);
            return $mins >= 0 ? $mins : null;
        });
    }

    // Helper status
    public function isDraft(): bool
    {
        return $this->status === 'draft';
    }
    public function isTerjadwal(): bool
    {
        return $this->status === 'terjadwal';
    }
    public function isSelesai(): bool
    {
        return $this->status === 'selesai';
    }
    public function isDibatalkan(): bool
    {
        return $this->status === 'dibatalkan';
    }



}
