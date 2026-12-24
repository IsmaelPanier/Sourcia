import { reactive } from 'vue';
import { documentsDemo } from '@/lib/documentsDemo';
import type { DocumentDemo } from '@/lib/documentsDemo';

/*
 * Comptes et documents de toute l'équipe, pour l'espace d'administration.
 * Données de démo, à remplacer par celles envoyées par le contrôleur.
 */

export type Utilisateur = {
    id: number;
    nom: string;
    email: string;
    estAdmin: boolean;
    actif: boolean;
};

export const utilisateursDemo = reactive<Utilisateur[]>([
    { id: 1, nom: 'Alice', email: 'alice@sourcia.test', estAdmin: true, actif: true },
    { id: 2, nom: 'Bruno', email: 'bruno@sourcia.test', estAdmin: false, actif: true },
    { id: 3, nom: 'Claire Martin', email: 'claire.martin@exemple.fr', estAdmin: false, actif: true },
    { id: 4, nom: 'David Moreau', email: 'david.moreau@exemple.fr', estAdmin: false, actif: true },
    { id: 5, nom: 'Emma Rousseau', email: 'emma.rousseau@exemple.fr', estAdmin: false, actif: true },
    { id: 7, nom: 'Gaëlle Perrin', email: 'gaelle.perrin@exemple.fr', estAdmin: false, actif: true },
    { id: 8, nom: 'Hugo Lefèvre', email: 'hugo.lefevre@exemple.fr', estAdmin: false, actif: true },
    { id: 6, nom: 'Farid Benali', email: 'farid.benali@exemple.fr', estAdmin: false, actif: false },
]);

export type DocumentEquipe = DocumentDemo & { proprietaire: string };

// Documents des autres comptes. Ceux d'Alice viennent de sa propre liste.
const autresDocuments = reactive<DocumentEquipe[]>([
    {
        id: 101,
        titre: 'Devis rénovation des bureaux',
        description: '',
        proprietaire: 'Farid Benali',
        format: 'PDF',
        ajouteLe: '2026-12-16',
        etat: 'erreur',
        erreur: 'Le fichier est protégé par un mot de passe.',
    },
    { id: 102, titre: 'Notice de sécurité', description: 'Consignes d’évacuation', proprietaire: 'Bruno', format: 'PDF', ajouteLe: '2026-12-18', etat: 'pret' },
    { id: 103, titre: 'Compte rendu de réunion', description: 'Réunion du 11 décembre', proprietaire: 'Farid Benali', format: 'DOCX', ajouteLe: '2026-12-12', etat: 'pret' },
    { id: 104, titre: 'Guide d’accueil', description: 'Pour les nouveaux salariés', proprietaire: 'Emma Rousseau', format: 'DOCX', ajouteLe: '2026-12-07', etat: 'pret' },
    { id: 105, titre: 'Conditions de livraison', description: 'Mises à jour en 2026', proprietaire: 'Claire Martin', format: 'PDF', ajouteLe: '2026-11-24', etat: 'pret' },
    { id: 106, titre: 'Contrat de location, entrepôt', description: 'Bail commercial', proprietaire: 'Claire Martin', format: 'PDF', ajouteLe: '2026-11-20', etat: 'pret' },
    { id: 107, titre: 'Planning des astreintes', description: 'Fin d’année', proprietaire: 'Bruno', format: 'DOCX', ajouteLe: '2026-11-09', etat: 'pret' },
    { id: 108, titre: 'Liste des contacts utiles', description: '', proprietaire: 'Bruno', format: 'TXT', ajouteLe: '2026-11-03', etat: 'pret' },
]);

// Le plus récent en premier
export const documentsEquipe = (): DocumentEquipe[] =>
    [...documentsDemo.map((document) => ({ ...document, proprietaire: 'Alice' })), ...autresDocuments].sort((a, b) =>
        b.ajouteLe.localeCompare(a.ajouteLe),
    );

export function supprimerDocumentEquipe(id: number) {
    for (const liste of [documentsDemo, autresDocuments]) {
        const index = liste.findIndex((document) => document.id === id);

        if (index >= 0) {
            liste.splice(index, 1);
        }
    }
}

export function supprimerUtilisateur({ id, nom }: Utilisateur) {
    // Ses documents partent avec son compte
    documentsEquipe()
        .filter((document) => document.proprietaire === nom)
        .forEach((document) => supprimerDocumentEquipe(document.id));
    utilisateursDemo.splice(
        utilisateursDemo.findIndex((utilisateur) => utilisateur.id === id),
        1,
    );
}
