<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnggotaDewan extends Model
{
    use HasFactory;
    
    protected $casts = [
        // Memaksa ID ini selalu dikirim sebagai Integer ke frontend
        'alat_kelengkapan_dewan_id' => 'integer',
        'id' => 'integer',
    ];

    protected $table = 'anggota_dewans';
    protected $guarded = ['id']; // Mengizinkan mass assignment

    /**
     * Relasi ke Unit Kerja (Fraksi/Komisi) tempat Peserta ini bernaung.
     */
    public function alatKelengkapanDewan(): BelongsTo
    {
        return $this->belongsTo(AlatKelengkapanDewan::class, 'alat_kelengkapan_dewan_id');
    }

    /**
     * Relasi polimorfik terbalik:
     * Mendapatkan semua rapat yang mengundang Peserta ini secara perorangan.
     */
    public function partisipanRapats()
    {
        return $this->morphMany(PartisipanRapat::class, 'partisipan');
    }

    public function rapats()
    {
        return $this->hasManyThrough(
            Rapat::class,
            PartisipanRapat::class,
            'partisipan_id',
            'id',
            'id',
            'rapat_id'
        )->where('partisipan_type', 'App\\Models\\AnggotaDewan');
    }


}
