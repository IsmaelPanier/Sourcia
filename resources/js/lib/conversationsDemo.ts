import { ref } from 'vue';
import { trouverDocument } from '@/lib/documentsDemo';
import { normaliser } from '@/lib/texte';

export type Source = {
    // Identifiant du document cité
    document: number;
    // Page du passage. « null » pour un DOCX ou un TXT, qui n'ont pas de pages fixes.
    page: number | null;
    // Phrase utilisée pour répondre, telle qu'elle est écrite dans le document
    extrait: string;
};

export type Message = {
    id: number;
    auteur: 'utilisateur' | 'ia';
    // Le texte entre ** ** s'affiche en gras, [1] devient un lien vers la première source
    texte: string;
    sources?: Source[];
    // Pas de réponse : rien dans les documents, ou document encore en cours d'analyse
    etat?: 'introuvable' | 'analyse';
    documentEnAnalyse?: number;
};

export type Conversation = {
    id: number;
    titre: string;
    // AAAA-MM-JJ
    date: string;
    messages: Message[];
};

type Reponse = Omit<Message, 'id' | 'auteur'>;

// Passages cités dans les réponses de démo
const passages = {
    delai: { document: 3, page: 2, extrait: 'La note de frais doit être envoyée dans les 30 jours suivant la dépense.' },
    retard: { document: 3, page: 3, extrait: 'Passé le délai de 30 jours, l’accord écrit du responsable de service est nécessaire.' },
    preavis: { document: 5, page: 3, extrait: 'Chaque partie peut y mettre fin en respectant un préavis de trois mois avant la date anniversaire.' },
    lettre: { document: 5, page: 4, extrait: 'La résiliation est notifiée par lettre recommandée avec accusé de réception.' },
    conge: { document: 4, page: null, extrait: 'Le salarié bénéficie de quatre jours pour son mariage ou la conclusion d’un Pacs, sur présentation d’un justificatif.' },
    remise: { document: 11, page: null, extrait: 'Une remise de 8\u00a0% est accordée à partir de 50 unités par référence.' },
    devis: { document: 11, page: null, extrait: 'Au-delà de 200 unités, un devis est établi.' },
    teletravail: { document: 6, page: 1, extrait: 'Il est limité à deux jours par semaine, choisis avec le responsable.' },
} satisfies Record<string, Source>;

const reponses = {
    delai: { texte: 'Vous avez **30 jours** après la dépense pour envoyer votre note de frais [1].', sources: [passages.delai] },
    retard: { texte: 'Il faut alors l’accord écrit de votre responsable de service [1].', sources: [passages.retard] },
    preavis: { texte: 'Le préavis est de **trois mois** avant la date anniversaire, fixée au 1er avril [1].', sources: [passages.preavis] },
    lettre: { texte: 'Par **lettre recommandée** avec accusé de réception [1].', sources: [passages.lettre] },
    conge: { texte: 'Vous avez droit à **quatre jours**, sur présentation d’un justificatif [1].', sources: [passages.conge] },
    remise: { texte: 'La remise est de **8\u00a0%** à partir de 50 unités par référence [1].', sources: [passages.remise] },
    devis: { texte: 'Il n’y a plus de remise fixe, un devis est établi [1].', sources: [passages.devis] },
    teletravail: { texte: '**Deux jours par semaine** au maximum, à choisir avec votre responsable [1].', sources: [passages.teletravail] },
    introuvable: { texte: '', etat: 'introuvable' },
    analyse: { texte: '', etat: 'analyse', documentEnAnalyse: 2 },
} satisfies Record<string, Reponse>;

/*
 * Démo : quelques questions reconnues par leurs mots, tout le reste est introuvable.
 * À remplacer par la réponse du serveur.
 */
const motsCles: [RegExp, Reponse][] = [
    [/pause|dejeuner/, reponses.introuvable],
    [/depasse|retard/, reponses.retard],
    [/comment.*resili|lettre/, reponses.lettre],
    [/200/, reponses.devis],
    [/frais|depense/, reponses.delai],
    [/preavis|nettoyage|resili/, reponses.preavis],
    [/conge|mariage|pacs/, reponses.conge],
    [/2027/, reponses.analyse],
    [/remise|unites/, reponses.remise],
    [/teletravail/, reponses.teletravail],
];

export function repondre(question: string): Reponse {
    const texte = normaliser(question);
    const reponse: Reponse = motsCles.find(([mots]) => mots.test(texte))?.[1] ?? reponses.introuvable;

    // Analyse terminée depuis : la grille 2027 n'a pas de contenu dans la démo
    if (reponse.etat === 'analyse' && trouverDocument(reponse.documentEnAnalyse ?? 0)?.etat !== 'analyse') {
        return reponses.introuvable;
    }

    // Document supprimé : Sourcia ne peut plus s'en servir
    if (reponse.sources?.some((source) => !trouverDocument(source.document))) {
        return reponses.introuvable;
    }

    return reponse;
}

const echanges = (...liste: [question: string, reponse: Reponse][]): Message[] =>
    liste.flatMap(([question, reponse], index): Message[] => [
        { id: index * 2 + 1, auteur: 'utilisateur', texte: question },
        { id: index * 2 + 2, auteur: 'ia', ...reponse },
    ]);

// Données de démo, à remplacer par celles envoyées par le contrôleur.
// Le menu, le tableau de bord et le Chat lisent la même liste.
// \u00a0 = espace insécable avant « ? »
export const conversations = ref<Conversation[]>([
    {
        id: 1,
        titre: 'Quel est le délai pour envoyer une note de frais\u00a0?',
        date: '2026-12-24',
        messages: echanges(
            ['Quel est le délai pour envoyer une note de frais\u00a0?', reponses.delai],
            ['Et si je dépasse ce délai\u00a0?', reponses.retard],
        ),
    },
    {
        id: 2,
        titre: 'Quel préavis pour résilier le contrat de nettoyage\u00a0?',
        date: '2026-12-23',
        messages: echanges(
            ['Quel préavis pour résilier le contrat de nettoyage\u00a0?', reponses.preavis],
            ['Comment envoyer la résiliation\u00a0?', reponses.lettre],
        ),
    },
    {
        id: 3,
        titre: 'Combien de jours de congé pour un mariage\u00a0?',
        date: '2026-12-21',
        messages: echanges(['Combien de jours de congé pour un mariage\u00a0?', reponses.conge]),
    },
    {
        id: 4,
        titre: 'Quelle remise pour 50 unités\u00a0?',
        date: '2026-12-18',
        messages: echanges(
            ['Quelle remise pour 50 unités\u00a0?', reponses.remise],
            ['Et au-delà de 200 unités\u00a0?', reponses.devis],
        ),
    },
    {
        id: 5,
        titre: 'Combien de temps dure la pause déjeuner\u00a0?',
        date: '2026-12-17',
        messages: echanges(['Combien de temps dure la pause déjeuner\u00a0?', reponses.introuvable]),
    },
]);

// Conversation affichée dans le Chat (« null » : nouvelle question)
export const idConversation = ref<number | null>(1);

// Texte sans les marques de mise en forme, pour le tableau de bord et les lecteurs d'écran
export function texteSimple(message: Message) {
    if (message.etat === 'introuvable') {
        return 'Pas de réponse dans vos documents.';
    }

    if (message.etat === 'analyse') {
        return 'Le document est encore en cours d’analyse.';
    }

    return message.texte.replace(/\*\*| ?\[\d\]/g, '');
}

export function premiereReponse(conversation: Conversation) {
    const reponse = conversation.messages.find((message) => message.auteur === 'ia');

    return reponse ? texteSimple(reponse) : '';
}
