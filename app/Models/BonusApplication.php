<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BonusApplication extends Model
{
    protected $guarded = [];

    public function student()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(EvaluationCategory::class, 'category_id');
    }

    public function attachments()
    {
        return $this->hasMany(ApplicationAttachment::class, 'application_id');
    }


    public function reviews()
    {
        return $this->hasMany(ApplicationReview::class, 'application_id')
            ->with('reviewer:id,name')
            ->orderBy('reviewed_at');
    }
}
