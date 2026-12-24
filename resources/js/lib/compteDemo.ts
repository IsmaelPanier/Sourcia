import { usePage } from '@inertiajs/vue3';
import { computed, reactive } from 'vue';
import type { Offre } from '@/lib/offres';

/*
 * Crédits, abonnement et achats du compte connecté.
 * Données de démo, à remplacer par celles envoyées par le contrôleur.
 * Le tableau de bord, le Chat et la page Crédits lisent tous ces mêmes chiffres :
 * une question posée dans le Chat fait donc baisser le solde partout.
 * En démo, Bruno achète des packs ; tous les autres comptes sont abonnés.
 */

export type Achat = {
    id: number;
    date: string; // AAAA-MM-JJ
    offre: string;
    montant: number;
};

export type Abonnement = {
    code: Offre['code'];
    depuis: string;
    renouvellement: string;
    // Résilié : il reste actif jusqu'à la date de renouvellement
    resilie: boolean;
};

export type Compte = {
    abonnement: Abonnement | null;
    creditsRestants: number;
    creditsTotal: number;
    // Questions posées par jour depuis le dernier renouvellement
    utilisation: { jour: string; questions: number }[];
    // Part des réponses qui citent une source, en pourcentage (« null » : pas encore assez de questions)
    partSourcee: number | null;
    achats: Achat[];
};

const questionsParJour = [4, 1, 0, 0, 5, 3, 2, 4, 3, 1, 0, 4, 3, 6, 2];

const comptes = reactive<Record<'abonne' | 'packs', Compte>>({
    abonne: {
        abonnement: { code: 'pro', depuis: '2026-12-10', renouvellement: '2027-01-10', resilie: false },
        creditsRestants: 62,
        creditsTotal: 100,
        utilisation: questionsParJour.map((questions, index) => ({ jour: `2026-12-${10 + index}`, questions })),
        partSourcee: 89,
        achats: [
            { id: 2, date: '2026-12-10', offre: 'Abonnement Pro', montant: 11.99 },
            { id: 1, date: '2026-11-02', offre: 'Pack Découverte', montant: 4.99 },
        ],
    },
    packs: {
        abonnement: null,
        creditsRestants: 12,
        creditsTotal: 20,
        utilisation: [],
        partSourcee: null,
        achats: [{ id: 1, date: '2026-12-10', offre: 'Pack Découverte', montant: 4.99 }],
    },
});

export function useCompte() {
    const page = usePage();

    return computed(() => (page.props.auth.user.email === 'bruno@sourcia.test' ? comptes.packs : comptes.abonne));
}

// En démo : une question coûte un crédit et compte dans le graphique
export function utiliserCredit(compte: Compte) {
    compte.creditsRestants--;

    const dernierJour = compte.utilisation.at(-1);

    if (dernierJour) {
        dernierJour.questions++;
    }
}
