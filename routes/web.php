<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\BonusApplicationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RankingController;
use App\Http\Controllers\ScoreRecordController;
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

    // Admin Management Routes
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/', [AdminController::class, 'index'])->name('index');
        Route::post('/majors', [AdminController::class, 'storeMajor'])->name('majors.store');
        Route::put('/majors/{id}', [AdminController::class, 'updateMajor'])->name('majors.update');
        Route::delete('/majors/{id}', [AdminController::class, 'deleteMajor'])->name('majors.destroy');
        Route::post('/classes', [AdminController::class, 'storeClass'])->name('classes.store');
        Route::put('/classes/{id}', [AdminController::class, 'updateClass'])->name('classes.update');
        Route::delete('/classes/{id}', [AdminController::class, 'deleteClass'])->name('classes.destroy');

        Route::post('/users', [AdminController::class, 'storeUser'])->name('users.store');
        Route::post('/users/{id}/toggle', [AdminController::class, 'toggleUser'])->name('users.toggle');
        Route::post('/advisor-classes', [AdminController::class, 'assignAdvisor'])->name('advisor-classes.store');
        Route::delete('/advisor-classes/{id}', [AdminController::class, 'removeAdvisorAssignment'])->name('advisor-classes.destroy');
        Route::post('/categories', [AdminController::class, 'storeCategory'])->name('categories.store');
        Route::put('/categories/{id}', [AdminController::class, 'updateCategory'])->name('categories.update');
        Route::delete('/categories/{id}', [AdminController::class, 'deleteCategory'])->name('categories.destroy');
        Route::post('/rules', [AdminController::class, 'storeRule'])->name('rules.store');
        Route::put('/rules/{id}', [AdminController::class, 'updateRule'])->name('rules.update');
        Route::delete('/rules/{id}', [AdminController::class, 'deleteRule'])->name('rules.destroy');
    });

    // Bonus Application Routes
    Route::get('/dashboard', [BonusApplicationController::class, 'index'])->name('dashboard');
    Route::post('/applications', [BonusApplicationController::class, 'store'])->name('applications.store');
    Route::post('/applications/{application}/first-tier', [BonusApplicationController::class, 'firstTierReview'])->name('applications.first-tier');
    Route::post('/applications/{application}/second-tier', [BonusApplicationController::class, 'secondTierReview'])->name('applications.second-tier');

    Route::post('/applications/{application}/resubmit', [BonusApplicationController::class, 'resubmit'])->name('applications.resubmit');

    // Base Score & Deduction Entry Routes
    Route::get('/scores', [ScoreRecordController::class, 'index'])->name('scores.index');
    Route::post('/scores/base', [ScoreRecordController::class, 'storeBaseScore'])->name('scores.base.store');
    Route::post('/scores/deductions', [ScoreRecordController::class, 'storeDeduction'])->name('scores.deductions.store');

    // Rankings & Excel Export Routes
    Route::get('/rankings', [RankingController::class, 'index'])->name('rankings.index');
    Route::post('/rankings/recalculate', [RankingController::class, 'recalculate'])->name('rankings.recalculate');
    Route::get('/rankings/export', [RankingController::class, 'exportClass'])->name('rankings.export');
    Route::get('/rankings/export/student/{studentId}', [RankingController::class, 'exportStudent'])->name('rankings.export.student');
});

require __DIR__ . '/auth.php';
