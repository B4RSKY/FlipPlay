<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name'     => 'Admin',
                'password' => 'admin123', // otomatis di-hash oleh cast 'hashed' di model User
            ]
        );

        // Diisi manual karena 'role' tidak dimasukkan ke $fillable
        $admin->role = 'admin';
        $admin->save();
    }
}
