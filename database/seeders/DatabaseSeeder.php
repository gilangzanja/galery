<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $password = config('app.seed_user_password');

        if (! is_string($password) || $password === '') {
            throw new RuntimeException('Set SEED_USER_PASSWORD in your .env file before seeding.');
        }

        User::updateOrCreate(
            ['email' => 'gilang@gmail.com'],
            [
                'name' => 'Gilang',
                'password' => Hash::make($password),
            ],
        );
    }
}
