<?php

use App\Http\Controllers\Controller;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\UnitKerjaController;
use App\Http\Controllers\UserController;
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

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    //! pengguna
    Route::get('/pengguna', [UserController::class, 'index'])->name('pengguna.index');
    Route::post('/pengguna/store', [UserController::class,'store'])->name('pengguna.store');
    Route::patch('/pengguna/update/{id}', [UserController::class,'update'])->name('pengguna.update' );
    Route::delete('/pengguna/delete/{id}', [UserController::class,'destroy'])->name('pengguna.destroy');

    //! Unit Kerja
    Route::get('/unit-kerja', [UnitKerjaController::class, 'index'])->name('unit-kerja.index');
    Route::post('/unit-kerja/store', [UnitKerjaController::class, 'store'])->name('unit-kerja.store');
    Route::patch('/unit-kerja/update/{id}', [UnitKerjaController::class, 'update'])->name('unit-kerja.update');
    Route::delete('/unit-kerja/delete/{id}', [UnitKerjaController::class, 'destroy'])->name('unit-kerja.destroy');
});

require __DIR__ . '/auth.php';
