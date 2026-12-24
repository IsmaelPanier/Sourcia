import { ref } from 'vue';
import type { Source } from '@/components/PassageSource.vue';

export type Message = {
    id: number;
    auteur: 'utilisateur' | 'ia';
    // Le texte entre ** ** s'affiche en gras
    texte: string;
    sources?: Source[];
    nonTrouve?: boolean;
};

export type Conversation = {
    id: number;
    titre: string;
    date: string;
    messages: Message[];
};

// Données de démo, à remplacer par celles envoyées par le contrôleur.
// Le menu et le Chat lisent la même liste.
// \u00a0 = espace insécable avant « ? »
export const conversations = ref<Conversation[]>([
    {
        id: 1,
        titre: 'Y a-t-il une pénalité en cas de retard\u00a0?',
        date: '24 déc.',
        messages: [
            { id: 1, auteur: 'utilisateur', texte: 'Quel est le délai pour envoyer mon justificatif\u00a0?' },
            {
                id: 2,
                auteur: 'ia',
                texte: 'Le justificatif doit être envoyé **dans les 30 jours** suivant la dépense.',
                sources: [
                    {
                        document: 'Procédure de remboursement',
                        fichier: 'procedure.txt',
                        passage: 1,
                        avant: 'Toute dépense professionnelle avancée par un salarié est remboursée sur présentation d’un justificatif lisible.',
                        extrait: 'Le justificatif doit être envoyé dans les 30 jours suivant la dépense.',
                        apres: 'Le remboursement est versé avec le salaire du mois suivant.',
                    },
                ],
            },
            { id: 3, auteur: 'utilisateur', texte: 'Y a-t-il une pénalité en cas de retard\u00a0?' },
            { id: 4, auteur: 'ia', texte: '', nonTrouve: true },
        ],
    },
    {
        id: 2,
        titre: 'Quel est le délai pour envoyer mon justificatif\u00a0?',
        date: '23 déc.',
        messages: [
            { id: 1, auteur: 'utilisateur', texte: 'Quel est le délai pour envoyer mon justificatif\u00a0?' },
            {
                id: 2,
                auteur: 'ia',
                texte: 'Le justificatif doit être envoyé **dans les 30 jours** suivant la dépense.',
                sources: [
                    {
                        document: 'Procédure de remboursement',
                        fichier: 'procedure.txt',
                        passage: 1,
                        avant: 'Toute dépense professionnelle avancée par un salarié est remboursée sur présentation d’un justificatif lisible.',
                        extrait: 'Le justificatif doit être envoyé dans les 30 jours suivant la dépense.',
                        apres: 'Le remboursement est versé avec le salaire du mois suivant.',
                    },
                ],
            },
        ],
    },
    {
        id: 3,
        titre: 'Quelle est la procédure de remboursement\u00a0?',
        date: '21 déc.',
        messages: [
            { id: 1, auteur: 'utilisateur', texte: 'Quelle est la procédure de remboursement\u00a0?' },
            {
                id: 2,
                auteur: 'ia',
                texte: 'Remplissez une **note de frais**, joignez le justificatif, puis envoyez-la à votre responsable.',
                sources: [
                    {
                        document: 'Procédure de remboursement',
                        fichier: 'procedure.txt',
                        passage: 2,
                        extrait: 'Chaque dépense fait l’objet d’une note de frais accompagnée de son justificatif.',
                        apres: 'La note de frais est envoyée au responsable, qui la valide avant le remboursement.',
                    },
                ],
            },
        ],
    },
    {
        id: 4,
        titre: 'Quels délais de préavis dans mes contrats\u00a0?',
        date: '18 déc.',
        messages: [
            { id: 1, auteur: 'utilisateur', texte: 'Quels délais de préavis dans mes contrats\u00a0?' },
            { id: 2, auteur: 'ia', texte: '', nonTrouve: true },
        ],
    },
]);

// Conversation affichée dans le Chat (« null » : nouvelle question)
export const idConversation = ref<number | null>(1);

// Première réponse en une ligne, sans les marques de mise en forme : pour le tableau de bord
export function premiereReponse(conversation: Conversation) {
    const reponse = conversation.messages.find((message) => message.auteur === 'ia' && message.texte !== '');

    return reponse?.texte.replace(/\*\*| ?\[\d\]/g, '') ?? 'Pas de réponse dans vos documents.';
}
