<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LectureTest extends TestCase
{
    use RefreshDatabase;

    public function test_un_visiteur_est_renvoye_a_la_connexion()
    {
        $this->get(route('lecture', 3))->assertRedirect(route('login'));
    }

    public function test_une_personne_connectee_ouvre_un_document()
    {
        $this->actingAs(User::factory()->create())
            ->get(route('lecture', 3))
            ->assertOk();
    }

    public function test_un_identifiant_invalide_donne_une_page_introuvable()
    {
        $this->actingAs(User::factory()->create())
            ->get('/documents/abc')
            ->assertNotFound();
    }
}
