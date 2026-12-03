<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Task;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->firstOrCreate(
            ['email' => 'admin@laravel.local'],
            [
                'name' => 'Admin Lab',
                'password' => Hash::make('password123'),
                'role' => 'admin',
            ]
        );

        $staff = User::query()->firstOrCreate(
            ['email' => 'staff@laravel.local'],
            [
                'name' => 'Staff Operasional',
                'password' => Hash::make('password123'),
                'role' => 'user',
            ]
        );

        $infra = Category::query()->firstOrCreate(
            ['slug' => 'infrastruktur'],
            ['name' => 'Infrastruktur']
        );

        $backend = Category::query()->firstOrCreate(
            ['slug' => 'backend-api'],
            ['name' => 'Backend API']
        );

        Task::query()->firstOrCreate(
            ['title' => 'Siapkan container Podman Laravel'],
            [
                'user_id' => $admin->id,
                'category_id' => $infra->id,
                'description' => 'Pastikan PHP-FPM, Nginx, MariaDB, dan Redis sehat.',
                'priority' => 'high',
                'status' => 'done',
            ]
        );

        Task::query()->firstOrCreate(
            ['title' => 'Audit endpoint Sanctum Helpdesk'],
            [
                'user_id' => $staff->id,
                'category_id' => $backend->id,
                'description' => 'Verifikasi Policy dan rate limiting API.',
                'priority' => 'medium',
                'status' => 'in_progress',
            ]
        );

        Ticket::query()->firstOrCreate(
            ['subject' => 'Contoh Tiket: Worker Redis belum aktif'],
            [
                'user_id' => $staff->id,
                'message' => 'Mohon cek container worker pada compose.yaml.',
                'status' => 'open',
                'priority' => 'high',
            ]
        );
    }
}
