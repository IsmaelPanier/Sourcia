<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Comptes de test du « Premier test commun » (README) : Alice et Bruno.
 * Relançable sans risque : si un compte existe déjà, il est mis à jour.
 */
class TestUsersSeeder extends Seeder
{
    public function run(): void
    {
        $accounts = [
            ['name' => 'Alice', 'email' => 'alice@sourcia.test'],
            ['name' => 'Bruno', 'email' => 'bruno@sourcia.test'],
        ];

        foreach ($accounts as $account) {
            $user = User::firstOrNew(['email' => $account['email']]);

            $user->forceFill([
                'name' => $account['name'],
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ])->save();
        }
    }
}
