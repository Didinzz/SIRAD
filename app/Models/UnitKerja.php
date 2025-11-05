<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UnitKerja extends Model
{
    use HasFactory;

    protected $table = 'unit_kerjas';
    protected $guarded = ['id']; // Mengizinkan mass assignment

    /**
     * Mendapatkan semua User (Notulis/Admin) yang tergabung di Unit Kerja ini.
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'unit_kerja_id');
    }

    /**
     * Mendapatkan semua Peserta (Anggota Dewan) yang 
     * tergabung di Unit Kerja ini.
     */
    public function peserta(): HasMany
    {
        return $this->hasMany(Peserta::class, 'unit_kerja_id');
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
