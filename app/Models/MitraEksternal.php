<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MitraEksternal extends Model
{
    use HasFactory;

    protected $casts = [
        // Memaksa ID ini selalu dikirim sebagai Integer
        'alat_kelengkapan_dewan_id' => 'integer',
        'id' => 'integer',
    ];
    protected $table = "mitra_eksternals";

    protected $guarded = ["id"];


    public function alatKelengkapanDewan()
    {
        return $this->belongsTo(AlatKelengkapanDewan::class, "alat_kelengkapan_dewan_id", );
    }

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
        )->where('partisipan_type', 'App\\Models\\MitraEksternal');
    }
}
