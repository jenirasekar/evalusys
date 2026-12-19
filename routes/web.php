<?php

use App\Http\Controllers\BonusApplicationController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [BonusApplicationController::class, 'index'])->name('dashboard');
    Route::post('/applications', [BonusApplicationController::class, 'store'])->name('applications.store');
    Route::post('/applications/{application}/first-tier', [BonusApplicationController::class, 'firstTierReview'])->name('applications.first-tier');
    Route::post('/applications/{application}/second-tier', [BonusApplicationController::class, 'secondTierReview'])->name('applications.second-tier');
});
