<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MitraEksternal extends Model
{
    use HasFactory;
    protected $table = "mitra_eksternals";

    protected $guarded = ["id"];


    public function alatKelengkapanDewan()
    {
        return $this->belongsTo(AlatKelengkapanDewan::class, "alat_kelengkapan_dewan_id", );
    }

    public function rapatDiundang()
    {
        return $this->morphToMany(Rapat::class, 'partisipan', 'partisipan_rapats', null, 'rapat_id');
    }
}
