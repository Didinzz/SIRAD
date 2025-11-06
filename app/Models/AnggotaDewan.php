<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnggotaDewan extends Model
{
    use HasFactory;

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
    public function rapatDiundang()
    {
        return $this->morphToMany(Rapat::class, 'partisipan', 'partisipan_rapats', null, 'rapat_id');
    }
}
