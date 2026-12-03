<?php

use App\Http\Controllers\AuthTokenController;
use App\Http\Controllers\TicketApiController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [AuthTokenController::class, 'login'])->middleware('throttle:10,1');

    Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
        Route::apiResource('tickets', TicketApiController::class)->except(['update']);
    });
});
