<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'Welcome')->name('home');
Route::inertia('a-propos', 'APropos')->name('apropos');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'Dashboard')->name('dashboard');
    Route::inertia('documents', 'Documents')->name('documents');
    // À faire côté serveur : remplacer par un contrôleur qui vérifie à qui appartient le document.
    Route::inertia('documents/{document}', 'Lecture')->whereNumber('document')->name('lecture');
    Route::inertia('chat', 'Chat')->name('chat');
    Route::inertia('credits', 'Credits')->name('credits');
});

// Espace administrateur, en données de démo.
// À faire côté serveur : ajouter ici le middleware qui réserve ces routes aux admins.
// Cacher les liens dans l'interface ne protège pas les adresses.
Route::middleware(['auth', 'verified'])->prefix('admin')->name('admin.')->group(function () {
    Route::inertia('/', 'admin/Apercu')->name('apercu');
    Route::inertia('utilisateurs', 'admin/Utilisateurs')->name('utilisateurs');
    Route::inertia('documents', 'admin/Documents')->name('documents');
    Route::inertia('couts', 'admin/Couts')->name('couts');
});

require __DIR__.'/settings.php';
