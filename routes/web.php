<?php

use App\Http\Controllers\BonusApplicationController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Bonus Application Routes
    Route::get('/dashboard', [BonusApplicationController::class, 'index'])->name('dashboard');
    Route::post('/applications', [BonusApplicationController::class, 'store'])->name('applications.store');
    Route::post('/applications/{application}/first-tier', [BonusApplicationController::class, 'firstTierReview'])->name('applications.first-tier');
    Route::post('/applications/{application}/second-tier', [BonusApplicationController::class, 'secondTierReview'])->name('applications.second-tier');

    Route::post('/applications/{application}/resubmit', [BonusApplicationController::class, 'resubmit'])->name('applications.resubmit');
});

require __DIR__ . '/auth.php';
