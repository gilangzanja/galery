<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Hash;

it('seeds only Gilang with the configured password when run repeatedly', function () {
    config(['app.seed_user_password' => 'test-only-password']);

    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    $user = User::query()->where('email', 'gilang@gmail.com')->sole();

    $this->assertDatabaseCount('users', 1);
    expect($user->name)->toBe('Gilang')
        ->and(Hash::check('test-only-password', $user->password))->toBeTrue();
});

it('does not seed an account without a configured password', function () {
    config(['app.seed_user_password' => null]);

    expect(fn () => $this->seed(DatabaseSeeder::class))
        ->toThrow(RuntimeException::class, 'Set SEED_USER_PASSWORD in your .env file before seeding.');
});
