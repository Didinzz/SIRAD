<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AlatKelengkapanDewan extends Model
{
    use HasFactory;

    protected $table = 'alat_kelengkapan_dewans';
    protected $guarded = ['id']; // Mengizinkan mass assignment

    /**
     * Mendapatkan semua User (Notulis/Admin) yang tergabung di Unit Kerja ini.
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'alat_kelengkapan_dewan_id');
    }

    // PERBAIKAN YANG DISARANKAN
    public function mitraEksternal(): HasMany
    {
        // Pastikan import model MitraEksternal di atas
        return $this->hasMany(MitraEksternal::class, 'alat_kelengkapan_dewan_id');
    }

    /**
     * Mendapatkan semua Peserta (Anggota Dewan) yang 
     * tergabung di Unit Kerja ini.
     */
    public function anggotaDewan(): HasMany
    {
        return $this->hasMany(AnggotaDewan::class, 'alat_kelengkapan_dewan_id');
    }

    /**
     * Relasi polimorfik terbalik:
     * Mendapatkan semua rapat yang mengundang Unit Kerja ini secara langsung (sebagai grup).
     */
    public function rapatDiundang()
    {
        // Argumen: Model target, 'nama' morphs, nama tabel pivot, foreign key model ini, foreign key model target
        return $this->morphToMany(Rapat::class, 'partisipan', 'partisipan_rapats', null, 'rapat_id');
    }
}
