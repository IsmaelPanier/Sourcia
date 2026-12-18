<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'Welcome')->name('home');
Route::inertia('a-propos', 'APropos')->name('apropos');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'Dashboard')->name('dashboard');
    Route::inertia('documents', 'Documents')->name('documents');
    Route::inertia('chat', 'Chat')->name('chat');
    Route::inertia('credits', 'Credits')->name('credits');
});

require __DIR__.'/settings.php';
