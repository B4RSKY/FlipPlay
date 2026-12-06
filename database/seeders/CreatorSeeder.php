<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::firstOrCreate(
            ['email' => 'creator@flipplay.test'],
            [
                'name'     => 'FlipPlay Creator',
                'password' => 'password123',
            ]
        );

        $creator->role = 'creator';
        $creator->save();
    }
}
