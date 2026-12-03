<?php

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schedule;

Schedule::call(function () {
    Cache::forget('categories.all');
    Log::info('Cache kategori disegarkan oleh scheduler.');
})->dailyAt('02:00');
