<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NotificationLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'rapat_id',
        'type',
        'recipients',
        'total_recipients',
        'success_count',
        'failed_count',
        'notes',
        'sent_at',
        'sent_by'
    ];

    protected $casts = [
        'recipients' => 'array',
        'sent_at' => 'datetime'
    ];

    // Relationships
    public function rapat()
    {
        return $this->belongsTo(Rapat::class);
    }

    /**
     * Get the user that sent the notification.
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function sender()
    {
        return $this->belongsTo(User::class, 'sent_by');
    }

    // Helper methods
    public function getSuccessRateAttribute()
    {
        if ($this->total_recipients === 0)
            return 0;
        return ($this->success_count / $this->total_recipients) * 100;
    }
}