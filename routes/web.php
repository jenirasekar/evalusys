<?php

use App\Http\Controllers\BonusApplicationController;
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

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [BonusApplicationController::class, 'index'])->name('dashboard');
    Route::post('/applications', [BonusApplicationController::class, 'store'])->name('applications.store');
    Route::post('/applications/{application}/first-tier', [BonusApplicationController::class, 'firstTierReview'])->name('applications.first-tier');
    Route::post('/applications/{application}/second-tier', [BonusApplicationController::class, 'secondTierReview'])->name('applications.second-tier');
});

require __DIR__ . '/auth.php';
