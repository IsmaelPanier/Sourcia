/*
 * Démo : questions posées à l'IA en novembre et décembre 2026.
 * À supprimer quand le contrôleur enverra les vraies requêtes : la page Coûts IA
 * n'a besoin que du type RequeteIa.
 * Les totaux correspondent à ceux de l'aperçu (46 questions en décembre, 33 en novembre).
 */

export type RequeteIa = {
    id: number;
    // Date et heure ISO : « 2026-12-24T10:15:00Z »
    date: string;
    utilisateur: string;
    modele: string;
    // « null » : information non communiquée par le fournisseur
    tokens: number | null;
    cout: number | null;
};

// Dernier jour des données de démo
export const AUJOURDHUI = '2026-12-24';

// Nombre de questions pour chaque jour du mois
const parJour: Record<string, number[]> = {
    '2026-11': [0, 1, 2, 1, 0, 2, 0, 0, 1, 2, 2, 1, 1, 0, 0, 2, 1, 3, 2, 1, 0, 0, 2, 3, 1, 2, 2, 0, 0, 1],
    '2026-12': [1, 2, 0, 2, 0, 0, 1, 2, 1, 1, 3, 0, 0, 4, 5, 2, 6, 3, 1, 0, 4, 5, 2, 1],
};

// Chacun ne pose des questions qu'entre son inscription et sa désactivation
const comptes = [
    { nom: 'Alice', debut: '2026-11-02', fin: AUJOURDHUI },
    { nom: 'Bruno', debut: '2026-11-02', fin: AUJOURDHUI },
    { nom: 'Claire Martin', debut: '2026-11-20', fin: AUJOURDHUI },
    { nom: 'Emma Rousseau', debut: '2026-12-07', fin: AUJOURDHUI },
    { nom: 'Farid Benali', debut: '2026-12-12', fin: '2026-12-17' },
];

// Prix fictifs, en euros par million de tokens
const modeles = [
    { nom: 'mistral-small', prix: 2.25 },
    { nom: 'mistral-medium', prix: 5.8 },
];

// Questions dont le coût n'a pas été communiqué
const sansCout = [50, 61, 74];

export const requetesDemo: RequeteIa[] = [];

for (const [mois, jours] of Object.entries(parJour)) {
    jours.forEach((nombre, index) => {
        const jour = `${mois}-${String(index + 1).padStart(2, '0')}`;
        const presents = comptes.filter((compte) => compte.debut <= jour && jour <= compte.fin);

        for (let i = 0; i < nombre; i++) {
            const id = requetesDemo.length + 1;
            const modele = modeles[id % 5 < 3 ? 0 : 1];
            const tokens = 1400 + ((id * 577) % 1900);
            const inconnu = sansCout.includes(id);

            requetesDemo.push({
                id,
                date: `${jour}T${String(9 + i).padStart(2, '0')}:${String((id * 17) % 60).padStart(2, '0')}:00Z`,
                utilisateur: presents[(id * 7) % presents.length].nom,
                modele: modele.nom,
                tokens: inconnu ? null : tokens,
                cout: inconnu ? null : (tokens * modele.prix) / 1_000_000,
            });
        }
    });
}

// La plus récente en premier
requetesDemo.reverse();
