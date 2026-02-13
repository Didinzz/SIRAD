<?php

use App\Http\Controllers\AKDController;
use App\Http\Controllers\AnggotaDewanController;
use App\Http\Controllers\DashboardAdminController;
use App\Http\Controllers\DashboardNotulisController;
use App\Http\Controllers\JenisRapatController;
use App\Http\Controllers\MitraEksternalController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\NotulensiController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RapatController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VerifikasiController;
use App\Http\Controllers\WelcomeController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [WelcomeController::class, 'index'])->name('welcome');

Route::get('/verifikasi/hash/{hash}', [VerifikasiController::class, 'check'])->name('verifikasi.cek');



Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');


    Route::middleware('role:admin')->group(function () {

        // ! DASHBOARD
        Route::get('/dashboard', [DashboardAdminController::class, 'index'])
            ->name('dashboard.admin');

        //! pengguna
        Route::get('/pengguna', [UserController::class, 'index'])->name('pengguna.index');
        Route::post('/pengguna/store', [UserController::class, 'store'])->name('pengguna.store');
        Route::patch('/pengguna/update/{id}', [UserController::class, 'update'])->name('pengguna.update');
        Route::delete('/pengguna/delete/{id}', [UserController::class, 'destroy'])->name('pengguna.destroy');

        //! Master Data: Jenis Rapat
        Route::get('/jenis-rapat', [JenisRapatController::class, 'index'])->name('jenis-rapat.index');
        Route::post('/jenis-rapat/store', [JenisRapatController::class, 'store'])->name('jenis-rapat.store');
        Route::put('/jenis-rapat/update/{jenisRapat}', [JenisRapatController::class, 'update'])->name('jenis-rapat.update');
        Route::delete('/jenis-rapat/delete/{jenisRapat}', [JenisRapatController::class, 'destroy'])->name('jenis-rapat.destroy');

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

    }); // End of admin middleware group


    // !! ====== RAPAT ====== !!
    Route::get('/jadwal-rapat', [RapatController::class, 'index'])->name('rapat.index');

    Route::patch('/jadwal-rapat/{rapat}/reschedule', [RapatController::class, 'reschedule'])->name('rapat.reschedule');

    Route::post('/jadwal-rapat/store', [RapatController::class, 'store'])->name('rapat.store');

    Route::put('/rapats/{rapat}', [RapatController::class, 'update'])->name('rapat.update');

    Route::delete('/rapats/{rapat}', [RapatController::class, 'destroy'])->name('rapat.destroy');

    Route::patch('/jadwal-rapat/update-undangan/{rapat}', [RapatController::class, 'updateUndanganDetails'])->name('rapat.update-undangan');


    // !! ====== NOTIFIKASI RAPAT ====== !!
    Route::middleware('role:admin')->group(function () {
        Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');

        Route::post('/notifications/send/{rapat}', [NotificationController::class, 'send'])
            ->name('notifications.send');

        Route::get('/notifications/preview/{rapat}/{tipe}', [NotificationController::class, 'previewPdf'])
            ->name('notifications.preview');

    });


    // !! ====== NOTULENSI ====== !!
    Route::middleware('role:notulis')->group(function () {
        Route::get('/dashboard-notulis', [DashboardNotulisController::class, 'index'])
            ->name('dashboard.notulis');


        Route::get('/notulensi', [NotulensiController::class, 'index'])->name('notulensi.index');

        Route::post('/notulensi/{rapat}/upload-document', [NotulensiController::class, 'uploadDocument'])
            ->name('notulensi.upload.document');

        Route::patch('/notulensi/{rapat}/complete-meeting', [NotulensiController::class, 'completeMeeting'])
            ->name('notulensi.complete.meeting');

        Route::delete('/notulensi/{id}/document/{field}', [NotulensiController::class, 'deleteDocument'])
            ->name('notulensi.delete.document');
    });
});

require __DIR__ . '/auth.php';
