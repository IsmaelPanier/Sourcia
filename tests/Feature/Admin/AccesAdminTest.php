<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AccesAdminTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, array{string, string}>
     */
    public static function pages(): array
    {
        return [
            'aperçu' => ['admin.apercu', 'admin/Apercu'],
            'utilisateurs' => ['admin.utilisateurs', 'admin/Utilisateurs'],
            'documents' => ['admin.documents', 'admin/Documents'],
            'coûts IA' => ['admin.couts', 'admin/Couts'],
        ];
    }

    public function test_un_visiteur_est_renvoye_vers_la_connexion(): void
    {
        foreach (self::pages() as [$route]) {
            $this->get(route($route))->assertRedirect(route('login'));
        }
    }

    #[DataProvider('pages')]
    public function test_la_page_s_affiche_une_fois_connecte(string $route, string $composant): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route($route))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component($composant));
    }

    public function test_en_local_seule_alice_voit_les_liens_admin(): void
    {
        $this->app['env'] = 'local';

        foreach (['alice@sourcia.test' => true, 'bruno@sourcia.test' => false] as $email => $attendu) {
            $this->actingAs(User::factory()->create(['email' => $email]))
                ->get(route('dashboard'))
                ->assertInertia(fn (Assert $page) => $page->where('auth.user.est_admin', $attendu));
        }
    }

    public function test_hors_local_personne_n_est_admin_en_demo(): void
    {
        $this->actingAs(User::factory()->create(['email' => 'alice@sourcia.test']))
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('auth.user.est_admin', false));
    }
}
