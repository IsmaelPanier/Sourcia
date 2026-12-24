import { reactive } from 'vue';
import { toast } from 'vue-sonner';

/*
 * Documents du compte connecté.
 * Données de démo, à remplacer par celles envoyées par le contrôleur.
 * Le tableau de bord, la page Documents, le Chat et l'administration lisent la même liste.
 */

export type EtatDocument = 'pret' | 'analyse' | 'erreur';
export type FormatDocument = 'PDF' | 'DOCX' | 'TXT';

export type PageDocument = {
    // Seuls les PDF ont de vrais numéros de page
    numero: number | null;
    // Un paragraphe par ligne ; « # » au début : intertitre
    blocs: string[];
};

export type DocumentDemo = {
    id: number;
    titre: string;
    description: string;
    format: FormatDocument;
    // AAAA-MM-JJ
    ajouteLe: string;
    etat: EtatDocument;
    erreur?: string;
    pages?: PageDocument[];
};

export const documentsDemo = reactive<DocumentDemo[]>([
    {
        id: 1,
        titre: 'Facture F-2026-118',
        description: 'Fournitures de bureau',
        format: 'PDF',
        ajouteLe: '2026-12-24',
        etat: 'erreur',
        erreur: 'Aucun texte trouvé. Ce PDF est peut-être une photo ou un scan.',
    },
    { id: 2, titre: 'Grille tarifaire 2027', description: 'Prix et remises par quantité', format: 'DOCX', ajouteLe: '2026-12-24', etat: 'analyse' },
    {
        id: 3,
        titre: 'Procédure de notes de frais',
        description: 'Plafonds, délais et justificatifs',
        format: 'PDF',
        ajouteLe: '2026-12-16',
        etat: 'pret',
        pages: [
            {
                numero: 1,
                blocs: [
                    '# 1. Objet',
                    'Cette procédure explique comment se faire rembourser une dépense payée pour l’entreprise.',
                    '# 2. Dépenses prises en charge',
                    'Les déplacements, les repas pris en mission et les petites fournitures sont remboursés dans la limite des plafonds en vigueur.',
                    'Les amendes et les dépenses personnelles ne sont jamais remboursées.',
                ],
            },
            {
                numero: 2,
                blocs: [
                    '# 3. Justificatifs',
                    'Toute dépense professionnelle donne lieu à une note de frais, accompagnée du justificatif original ou d’une photo lisible.',
                    '# 4. Délai d’envoi',
                    'La note de frais doit être envoyée dans les 30 jours suivant la dépense.',
                    'Elle est remboursée avec la paie du mois suivant.',
                    '# 5. Validation',
                    'Le responsable de service vérifie la demande avant de la transmettre à la comptabilité.',
                ],
            },
            {
                numero: 3,
                blocs: [
                    '# 6. Demandes incomplètes',
                    'Les demandes incomplètes sont renvoyées au salarié pour correction.',
                    '# 7. Retard',
                    'Passé le délai de 30 jours, l’accord écrit du responsable de service est nécessaire.',
                    'Aucune note de frais n’est acceptée après la clôture de l’année.',
                    '# 8. Contact',
                    'Pour toute question, adressez-vous au service comptabilité.',
                ],
            },
        ],
    },
    {
        id: 4,
        titre: 'Règlement intérieur',
        description: 'Version en vigueur',
        format: 'DOCX',
        ajouteLe: '2026-12-12',
        etat: 'pret',
        pages: [
            {
                numero: null,
                blocs: [
                    '# Article 12. Congés payés',
                    'Les dates de congés sont validées par le responsable au moins un mois avant le départ.',
                    '# Article 13. Congés exceptionnels',
                    'Des congés exceptionnels sont accordés pour les événements familiaux.',
                    'Le salarié bénéficie de quatre jours pour son mariage ou la conclusion d’un Pacs, sur présentation d’un justificatif.',
                    'Ces jours sont à prendre au moment de l’événement.',
                ],
            },
        ],
    },
    {
        id: 5,
        titre: 'Contrat de nettoyage, Clair & Net',
        description: 'Fournisseur, renouvelé chaque année',
        format: 'PDF',
        ajouteLe: '2026-12-09',
        etat: 'pret',
        pages: [
            {
                numero: 1,
                blocs: [
                    '# Article 1. Objet',
                    'Le prestataire assure le nettoyage des bureaux, des sanitaires et de la salle de pause.',
                    '# Article 2. Horaires',
                    'Les passages ont lieu du lundi au vendredi, après 18 heures.',
                ],
            },
            {
                numero: 2,
                blocs: [
                    '# Article 3. Matériel',
                    'Le prestataire fournit les machines et les produits d’entretien.',
                    '# Article 4. Accès',
                    'Le client remet deux badges et un jeu de clés.',
                    '# Article 5. Prix',
                    'La prestation est facturée chaque mois, selon le devis signé.',
                    '# Article 6. Paiement',
                    'Les factures sont payées à 30 jours.',
                ],
            },
            {
                numero: 3,
                blocs: [
                    '# Article 7. Durée',
                    'Le contrat est conclu pour un an et se renouvelle tacitement.',
                    'La date anniversaire est fixée au 1er avril.',
                    '# Article 8. Préavis',
                    'Chaque partie peut y mettre fin en respectant un préavis de trois mois avant la date anniversaire.',
                    'Pendant le préavis, les conditions du contrat restent les mêmes.',
                ],
            },
            {
                numero: 4,
                blocs: [
                    '# Article 9. Modalités de résiliation',
                    'La résiliation est notifiée par lettre recommandée avec accusé de réception.',
                    'Les prestations se poursuivent jusqu’au terme du préavis.',
                    '# Article 10. Fin du contrat',
                    'Le prestataire rend les clés et les badges le dernier jour de la prestation.',
                ],
            },
        ],
    },
    {
        id: 6,
        titre: 'Charte de télétravail',
        description: 'Jours autorisés et matériel',
        format: 'PDF',
        ajouteLe: '2026-12-02',
        etat: 'pret',
        pages: [
            {
                numero: 1,
                blocs: [
                    '# 1. Principe',
                    'Le télétravail repose sur le volontariat.',
                    '# 2. Nombre de jours',
                    'Il est limité à deux jours par semaine, choisis avec le responsable.',
                    'Les jours non pris ne sont pas reportés.',
                    '# 3. Matériel',
                    'L’entreprise fournit un ordinateur portable et un casque.',
                ],
            },
        ],
    },
    { id: 7, titre: 'Procédure d’arrivée d’un salarié', description: 'Ressources humaines', format: 'DOCX', ajouteLe: '2026-11-28', etat: 'pret' },
    { id: 8, titre: 'Demande de congés, mode d’emploi', description: 'Ressources humaines', format: 'TXT', ajouteLe: '2026-11-21', etat: 'pret' },
    { id: 9, titre: 'Contrat de maintenance informatique', description: 'Fournisseur', format: 'PDF', ajouteLe: '2026-11-18', etat: 'pret' },
    { id: 10, titre: 'Conditions générales de vente', description: 'Version 2026', format: 'PDF', ajouteLe: '2026-11-06', etat: 'pret' },
    {
        id: 11,
        titre: 'Grille tarifaire 2026',
        description: 'Prix et remises par quantité',
        format: 'DOCX',
        ajouteLe: '2026-11-03',
        etat: 'pret',
        pages: [
            {
                numero: null,
                blocs: [
                    '# Prix',
                    'Les prix sont indiqués hors taxes et valables jusqu’au 31 décembre 2026.',
                    '# Remises par quantité',
                    'Les remises s’appliquent sur le prix hors taxes.',
                    'Une remise de 8\u00a0% est accordée à partir de 50 unités par référence.',
                    'Au-delà de 200 unités, un devis est établi.',
                    'Le devis est valable 30 jours.',
                ],
            },
        ],
    },
    { id: 12, titre: 'Consignes en cas d’incendie', description: 'Affichage obligatoire', format: 'PDF', ajouteLe: '2026-11-03', etat: 'pret' },
    { id: 13, titre: 'Procédure d’achat', description: 'Validation des commandes', format: 'DOCX', ajouteLe: '2026-11-02', etat: 'pret' },
    { id: 14, titre: 'Facture F-2026-097', description: 'Location du photocopieur', format: 'PDF', ajouteLe: '2026-11-02', etat: 'pret' },
]);

export const trouverDocument = (id: number) => documentsDemo.find((document) => document.id === id);

// En démo : l'analyse dure 5 secondes et réussit toujours.
export function analyserDocument(document: DocumentDemo) {
    document.etat = 'analyse';

    window.setTimeout(() => {
        // Supprimé pendant l'analyse
        if (!trouverDocument(document.id)) {
            return;
        }

        document.etat = 'pret';
        toast.success(`«\u00a0${document.titre}\u00a0» est prêt à être interrogé.`);
    }, 5000);
}
