<?php

use App\Http\Controllers\AKDController;
use App\Http\Controllers\AnggotaDewanController;
use App\Http\Controllers\Controller;
use App\Http\Controllers\MitraEksternalController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RapatController;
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

    //! AKD
    Route::get('/akd', [AKDController::class, 'index'])->name('akd.index');
    Route::post('/akd/store', [AKDController::class, 'store'])->name('akd.store');
    Route::patch('/akd/update/{id}', [AKDController::class, 'update'])->name('akd.update');
    Route::delete('/akd/delete/{id}', [AKDController::class, 'destroy'])->name('akd.destroy');

    //! Anggota Dewan
    Route::get('/anggota-dewan', [AnggotaDewanController::class, 'index'])->name('anggota.index');
    Route::post('/anggota-dewan/store', [AnggotaDewanController::class, 'store'])->name('anggota.store');
    Route::patch('/anggota-dewan/update/{id}', [AnggotaDewanController::class, 'update'])->name('anggota.update');
    Route::delete('/anggota-dewan/delete/{id}', [AnggotaDewanController::class, 'destroy'])->name('anggota.destroy');

    //! Mitra Eksternal
    Route::get('/mitra-eksternal', [MitraEksternalController::class, 'index'])->name('mitra.index');
    Route::post('/mitra-eksternal/store', [MitraEksternalController::class, 'store'])->name('mitra.store');
    Route::patch('/mitra-eksternal/update/{id}', [MitraEksternalController::class, 'update'])->name('mitra.update');
    Route::delete('/mitra-eksternal/delete/{id}', [MitraEksternalController::class, 'destroy'])->name('mitra.destroy');

    // ! Jadwal Rapat
    Route::get('/rapat', [RapatController::class, 'index'])->name('rapat.index');
    Route::post('/rapat', [RapatController::class, 'store'])->name('rapat.store');
    Route::put('/rapat/{rapat}', [RapatController::class, 'update'])->name('rapat.update');
    Route::patch('/rapat/{rapat}/schedule', [RapatController::class, 'updateSchedule'])->name('rapat.update.schedule');
    Route::delete('/rapat/{rapat}', [RapatController::class, 'destroy'])->name('rapat.destroy');

    // API untuk lazy loading (optional)
    Route::get('/api/rapat/events', [RapatController::class, 'getEvents'])->name('rapat.events');
});

require __DIR__ . '/auth.php';
