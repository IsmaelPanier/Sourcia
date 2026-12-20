/*
 * Offres de Sourcia.
 * Données de démo, au format que la base renverra plus tard (table « offres »).
 * Ce jour-là, les pages recevront ces offres en props depuis leur contrôleur,
 * et ce fichier ne gardera que les types.
 * Règle retenue : 1 crédit = 1 question. Prix à valider avec l'équipe.
 */

export type TypeOffre = 'pack' | 'abonnement';

export type Offre = {
    code: 'decouverte' | 'pro' | 'entreprise';
    nom: string;
    description: string;
    credits: number;
    prix: Record<TypeOffre, number>;
    recommandee?: boolean;
};

export const offres: Offre[] = [
    {
        code: 'decouverte',
        nom: 'Découverte',
        description: 'Pour essayer Sourcia sur quelques documents.',
        credits: 20,
        prix: { pack: 4.99, abonnement: 3.99 },
    },
    {
        code: 'pro',
        nom: 'Pro',
        description: 'Pour un usage régulier en équipe.',
        credits: 100,
        prix: { pack: 14.99, abonnement: 11.99 },
        recommandee: true,
    },
    {
        code: 'entreprise',
        nom: 'Entreprise',
        description: 'Pour interroger un gros volume de documents.',
        credits: 500,
        prix: { pack: 49, abonnement: 39 },
    },
];

// Inclus dans toutes les offres
export const avantagesOffres = ['Réponses avec leurs sources', 'Documents PDF, DOCX et TXT', 'Factures PDF et XML'];

export const euros = (montant: number) =>
    montant.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
