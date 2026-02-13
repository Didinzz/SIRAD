<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JenisRapat extends Model
{
    use HasFactory;

    protected $guarded = ["id"];

    protected $casts = [
        'id' => 'integer',
    ];

    public function akds(){
        return $this->belongsToMany(AlatKelengkapanDewan::class, 'akd_jenis_rapat', 'jenis_rapat_id', 'alat_kelengkapan_dewan_id'); 
    }
}
