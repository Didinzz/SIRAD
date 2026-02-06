<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Jobs\SendResetPasswordJob;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'nip',
        'phone',
        'role',
        'alat_kelengkapan_dewan_id',
        'password',
        'is_active',
        'last_login_at',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
        'last_login_at' => 'datetime',
    ];

    /**
     * Relasi ke Unit Kerja tempat User (misal Notulis) bernaung.
     */
    public function alatKelengkapanDewan(): BelongsTo
    {
        return $this->belongsTo(AlatKelengkapanDewan::class, 'alat_kelengkapan_dewan_id');
    }

    /**
     * Relasi ke semua Rapat di mana User ini ditugaskan sebagai Notulis.
     */
    public function rapatSebagaiNotulis(): HasMany
    {
        return $this->hasMany(Rapat::class, 'notulis_id');
    }

    /**
     * Scope untuk mengambil User yang rolenya 'notulis'.
     * (Digunakan di RapatController)
     */
    public function scopeForNotulis($query)
    {
        return $query->where('role', 'notulis');
    }

    /**
     * Scope untuk mengambil info dasar + jabatan.
     * (Digunakan di RapatController, ganti 'jabatan' ke 'alatKelengkapanDewan')
     */
    public function scopeWithAlatKelengkapanDewanInfo($query) // Anda bisa ganti nama scope ini
    {
        return $query->with('alatKelengkapanDewan:id,nama');
    }

    public function sendPasswordResetNotification($token)
    {
        // Alih-alih menggunakan notifikasi default, kita lempar ke Job Antrian
        SendResetPasswordJob::dispatch($this, $token);
    }
}
