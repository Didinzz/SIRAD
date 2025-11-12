<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class PartisipanRapat extends Model
{
    use HasFactory;

    protected $table = 'partisipan_rapats';

    protected $fillable = [
        'rapat_id',
        'partisipan_id',
        'partisipan_type'
    ];

    /**
     * Get the parent partisipan model (AnggotaDewan or MitraEksternal).
     */
    public function partisipan(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Get the rapat that owns the partisipan.
     */
    public function rapat()
    {
        return $this->belongsTo(Rapat::class);
    }
}