<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import {
    ArrowRight,
    Check,
    FileText,
    MessageCircle,
    MessagesSquare,
    Plus,
    SearchX,
    Sparkles,
    X,
} from '@lucide/vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { credits, documents } from '@/routes';

type Source = {
    document: string;
    fichier: string;
    passage: number;
    extrait: string;
};

type Message = {
    id: number;
    auteur: 'utilisateur' | 'ia';
    // Le texte entre ** ** s'affiche en gras
    texte: string;
    sources?: Source[];
    nonTrouve?: boolean;
};

type Conversation = {
    id: number;
    titre: string;
    date: string;
    messages: Message[];
};

// Données de démo, à remplacer par celles envoyées par le contrôleur.
// \u00a0 = espace insécable avant « ? »
const conversations = ref<Conversation[]>([
    {
        id: 1,
        titre: 'Y a-t-il une pénalité en cas de retard\u00a0?',
        date: '18 déc.',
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
                        extrait: 'Le justificatif doit être envoyé dans les 30 jours suivant la dépense.',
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
        date: '16 déc.',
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
                        extrait: 'Le justificatif doit être envoyé dans les 30 jours suivant la dépense.',
                    },
                ],
            },
        ],
    },
    {
        id: 3,
        titre: 'Quelle est la procédure de remboursement\u00a0?',
        date: '15 déc.',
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
                    },
                ],
            },
        ],
    },
    {
        id: 4,
        titre: 'Quels délais de préavis dans mes contrats\u00a0?',
        date: '12 déc.',
        messages: [
            { id: 1, auteur: 'utilisateur', texte: 'Quels délais de préavis dans mes contrats\u00a0?' },
            { id: 2, auteur: 'ia', texte: '', nonTrouve: true },
        ],
    },
]);

// Exemples proposés sur l'écran « nouvelle question »
const suggestions = [
    'Quel est le délai pour envoyer mon justificatif\u00a0?',
    'Comment demander un remboursement\u00a0?',
    'Que dit le règlement sur le télétravail\u00a0?',
];

// Solde du compte (1 crédit = 1 question)
const questionsRestantes = ref(12);

const idActif = ref<number | null>(1);
const conversationActive = computed(
    () => conversations.value.find((c) => c.id === idActif.value) ?? null,
);

const question = ref('');
const enReflexion = ref(false);
const zoneMessages = ref<HTMLElement | null>(null);
const champQuestion = ref<HTMLTextAreaElement | null>(null);

// Liste des conversations : tiroir sous 1024 px, colonne fixe au-delà
const listeOuverte = ref(false);
const grandEcran = ref(true);
let requete: MediaQueryList | null = null;

function majEcran() {
    grandEcran.value = requete?.matches ?? true;

    if (grandEcran.value) {
        listeOuverte.value = false;
    }
}

function surEchap(e: KeyboardEvent) {
    if (e.key === 'Escape' && listeOuverte.value) {
        listeOuverte.value = false;
    }
}

// Découpe « texte **gras** texte » en morceaux, sans HTML injecté
const morceaux = (texte: string) =>
    texte.split(/\*\*(.+?)\*\*/).map((partie, i) => ({ partie, gras: i % 2 === 1 }));

async function defilerEnBas(doux = true) {
    await nextTick();
    zoneMessages.value?.scrollTo({ top: zoneMessages.value.scrollHeight, behavior: doux ? 'smooth' : 'auto' });
}

async function nouvelleQuestion() {
    idActif.value = null;
    question.value = '';
    listeOuverte.value = false;
    await nextTick();
    champQuestion.value?.focus();
}

function choisirConversation(id: number) {
    idActif.value = id;
    listeOuverte.value = false;
}

async function utiliserSuggestion(texte: string) {
    question.value = texte;
    await nextTick();
    champQuestion.value?.focus();
}

// À chaque changement de conversation, on se place sur le dernier message
watch(idActif, () => defilerEnBas(false));

// Arrivée depuis le tableau de bord : /chat?nouvelle=1 ou /chat?conversation=2
onMounted(() => {
    requete = window.matchMedia('(min-width: 1024px)');
    majEcran();
    requete.addEventListener('change', majEcran);
    window.addEventListener('keydown', surEchap);

    const parametres = new URLSearchParams(window.location.search);

    if (parametres.get('nouvelle') === '1') {
        nouvelleQuestion();

        return;
    }

    const id = Number(parametres.get('conversation'));

    if (conversations.value.some((c) => c.id === id)) {
        idActif.value = id;
    }

    defilerEnBas(false);
});

onBeforeUnmount(() => {
    requete?.removeEventListener('change', majEcran);
    window.removeEventListener('keydown', surEchap);
});

function envoyer() {
    const texte = question.value.trim();

    if (texte === '' || questionsRestantes.value <= 0 || enReflexion.value) {
        return;
    }

    if (!conversationActive.value) {
        conversations.value.unshift({
            id: Date.now(),
            titre: texte,
            date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
            messages: [],
        });
        idActif.value = conversations.value[0].id;
    }

    // On garde la version réactive de la conversation, pour que l'ajout différé s'affiche
    const conversation = conversationActive.value!;

    conversation.messages.push({ id: Date.now(), auteur: 'utilisateur', texte });
    questionsRestantes.value--;
    question.value = '';
    enReflexion.value = true;
    defilerEnBas();

    // En démo : la réponse arrive après un court délai, et c'est toujours « Je ne trouve pas ».
    window.setTimeout(() => {
        conversation.messages.push({ id: Date.now(), auteur: 'ia', texte: '', nonTrouve: true });
        enReflexion.value = false;
        defilerEnBas();
    }, 1200);
}

function surTouche(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        envoyer();
    }
}
</script>

<template>
    <Head title="Chat" />

    <!--
        Hauteur : tout l'écran, moins la barre de navigation du bas sur téléphone.
        dvh suit la barre d'adresse du navigateur mobile quand elle apparaît ou disparaît.
    -->
    <div class="relative flex h-[calc(100dvh-4.5rem-env(safe-area-inset-bottom))] min-h-0 flex-1 md:h-svh">
        <!-- Fond derrière le tiroir : sous 1024 px -->
        <button
            v-if="listeOuverte"
            type="button"
            aria-label="Fermer la liste des conversations"
            class="fixed inset-0 z-50 cursor-default bg-[#26386a]/40 backdrop-blur-[2px] animate-in fade-in lg:hidden"
            @click="listeOuverte = false"
        ></button>

        <!-- Mes conversations : tiroir sous 1024 px, colonne fixe au-delà -->
        <aside
            id="mes-conversations"
            aria-label="Mes conversations"
            :inert="!grandEcran && !listeOuverte"
            class="fixed inset-y-0 left-0 z-[60] flex w-[min(320px,86vw)] flex-col gap-[18px] overflow-y-auto border-r border-r-[#c9d7f1] bg-[linear-gradient(180deg,#f4f7fd_0%,#e6edfb_100%)] px-[18px] pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[12px_0_40px_rgba(31,41,55,0.2)] transition-transform duration-300 ease-out motion-reduce:transition-none lg:relative lg:inset-auto lg:z-[1] lg:w-auto lg:max-w-[320px] lg:flex-[1_1_260px] lg:translate-x-0 lg:border-l lg:border-l-[#e3e9f5] lg:py-7 lg:shadow-[6px_0_20px_rgba(54,76,132,0.08)]"
            :class="listeOuverte ? 'translate-x-0' : '-translate-x-full'"
        >
            <!-- En-tête du tiroir : sous 1024 px -->
            <div class="flex items-center justify-between lg:hidden">
                <span class="text-lg font-semibold">Mes conversations</span>
                <button
                    type="button"
                    aria-label="Fermer la liste des conversations"
                    class="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white"
                    @click="listeOuverte = false"
                >
                    <X class="size-5" :stroke-width="2.2" />
                </button>
            </div>

            <button
                type="button"
                class="group flex h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-marine text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.24)] transition hover:-translate-y-0.5 hover:bg-marine-fonce"
                @click="nouvelleQuestion"
            >
                <Plus class="size-[18px] text-anis transition-transform group-hover:rotate-90" :stroke-width="2.2" aria-hidden="true" />
                Nouvelle question
            </button>
            <h2 class="mx-1.5 mt-1.5 hidden text-sm font-semibold text-muted-foreground lg:block">Mes conversations</h2>
            <nav aria-label="Mes conversations" class="flex flex-col gap-1">
                <button
                    v-for="conversation in conversations"
                    :key="conversation.id"
                    type="button"
                    :aria-current="conversation.id === idActif ? 'true' : undefined"
                    class="flex cursor-pointer flex-col gap-1 rounded-xl px-3.5 py-3 text-left transition"
                    :class="
                        conversation.id === idActif
                            ? 'bg-white font-semibold text-marine-fonce shadow-[inset_3px_0_0_#364c84,0_4px_12px_rgba(54,76,132,0.10)]'
                            : 'text-foreground hover:translate-x-0.5 hover:bg-white/60'
                    "
                    @click="choisirConversation(conversation.id)"
                >
                    <span class="text-[15px]">{{ conversation.titre }}</span>
                    <span class="text-[13px] font-normal text-muted-foreground">{{ conversation.date }}</span>
                </button>
            </nav>

            <!-- Solde du compte, séparé de la conversation -->
            <section
                aria-label="Votre solde"
                class="mt-auto flex shrink-0 flex-col gap-2 rounded-2xl border border-white bg-white/70 p-4"
            >
                <span class="text-[13px] font-semibold text-muted-foreground">Votre solde</span>
                <span class="flex items-center gap-2 text-[15px]">
                    <span aria-hidden="true" class="flex size-7 items-center justify-center rounded-lg border border-anis-bord bg-anis">
                        <MessageCircle class="size-4 text-marine-fonce" />
                    </span>
                    <span>
                        <strong>{{ questionsRestantes }}</strong>
                        question{{ questionsRestantes > 1 ? 's' : '' }} restante{{ questionsRestantes > 1 ? 's' : '' }}
                    </span>
                </span>
                <Link
                    :href="credits()"
                    class="self-start text-sm font-semibold text-marine underline hover:text-marine-fonce"
                >
                    Recharger
                </Link>
            </section>
        </aside>

        <!-- Conversation -->
        <main
            class="flex min-w-0 flex-[999_1_520px] flex-col gap-3 px-3 pt-3 pb-3 sm:gap-6 sm:px-[clamp(20px,3.5vw,48px)] sm:pt-5 sm:pb-5 lg:pt-8 lg:pb-7"
        >
            <!-- Barre du haut : sous 1024 px -->
            <div class="flex items-center gap-2 lg:hidden">
                <button
                    type="button"
                    aria-label="Voir mes conversations"
                    aria-controls="mes-conversations"
                    :aria-expanded="listeOuverte"
                    class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white text-marine shadow-[0_4px_14px_rgba(54,76,132,0.08)] transition hover:bg-ciel-pale"
                    @click="listeOuverte = true"
                >
                    <MessagesSquare class="size-5" aria-hidden="true" />
                </button>
                <h1 class="min-w-0 flex-1 truncate px-1 text-base font-semibold">
                    {{ conversationActive?.titre ?? 'Nouvelle question' }}
                </h1>
                <button
                    type="button"
                    aria-label="Nouvelle question"
                    class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-marine text-anis shadow-[0_6px_14px_rgba(54,76,132,0.25)] transition hover:bg-marine-fonce"
                    @click="nouvelleQuestion"
                >
                    <Plus class="size-5" :stroke-width="2.2" />
                </button>
            </div>

            <h1 class="hidden text-[26px] font-semibold lg:block">Chat</h1>

            <div ref="zoneMessages" class="min-h-0 flex-1 overflow-y-auto">
                <div class="mx-auto flex w-full max-w-[880px] flex-col gap-4 sm:gap-[22px]">
                    <!-- Nouvelle question : accueil avec des exemples -->
                    <div
                        v-if="!conversationActive"
                        class="flex flex-col items-center gap-4 px-2 py-10 text-center animate-in fade-in slide-in-from-bottom-2 duration-500 sm:py-16"
                    >
                        <span class="flex size-14 items-center justify-center rounded-2xl bg-marine shadow-[0_10px_22px_rgba(54,76,132,0.28)]">
                            <Sparkles class="size-7 text-anis" aria-hidden="true" />
                        </span>
                        <p class="text-xl font-semibold sm:text-2xl">Que voulez-vous savoir&nbsp;?</p>
                        <p class="max-w-[440px] text-[15px] text-muted-foreground">
                            Posez votre question en langage courant. Sourcia répond à partir de vos documents et cite ses sources.
                        </p>
                        <div class="mt-2 flex w-full max-w-[520px] flex-col gap-2">
                            <button
                                v-for="suggestion in suggestions"
                                :key="suggestion"
                                type="button"
                                class="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border-[1.5px] border-[#d5ddec] bg-white px-4 py-3 text-left text-[15px] transition hover:-translate-y-0.5 hover:border-ciel"
                                @click="utiliserSuggestion(suggestion)"
                            >
                                {{ suggestion }}
                                <ArrowRight class="size-4 shrink-0 text-marine transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    <template v-for="message in conversationActive?.messages ?? []" :key="message.id">
                        <!-- Question : glisse depuis la droite -->
                        <div
                            v-if="message.auteur === 'utilisateur'"
                            class="max-w-[85%] self-end rounded-[18px_18px_4px_18px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_70%)] px-4 py-3 text-[15px] text-white shadow-[0_8px_18px_rgba(54,76,132,0.22)] animate-in fade-in slide-in-from-right-4 duration-300 motion-reduce:animate-none sm:max-w-[75%] sm:px-[18px] sm:py-3.5 sm:text-base"
                        >
                            {{ message.texte }}
                        </div>

                        <!-- Réponse : glisse depuis la gauche -->
                        <div
                            v-else
                            class="flex items-start gap-2.5 animate-in fade-in slide-in-from-left-4 duration-300 motion-reduce:animate-none sm:gap-3"
                        >
                            <span
                                aria-hidden="true"
                                class="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-marine text-base font-bold text-anis sm:size-9 sm:rounded-[11px] sm:text-lg"
                            >
                                S
                            </span>

                            <!-- Rien trouvé dans les documents -->
                            <div
                                v-if="message.nonTrouve"
                                class="flex min-w-0 flex-1 items-start gap-3 rounded-[4px_18px_18px_18px] border-[1.5px] border-dashed border-input bg-white px-4 py-3.5 sm:gap-3.5 sm:px-5 sm:py-[18px]"
                            >
                                <span aria-hidden="true" class="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-muted">
                                    <SearchX class="size-[18px] text-muted-foreground" />
                                </span>
                                <div class="flex flex-col gap-1">
                                    <p class="text-[15px] font-semibold sm:text-base">Je ne trouve pas cette information dans vos documents.</p>
                                    <p class="text-sm text-muted-foreground sm:text-[15px]">
                                        Essayez de reformuler votre question, ou
                                        <Link :href="documents()" class="text-marine underline hover:text-marine-fonce">déposez le document</Link>
                                        qui la contient.
                                    </p>
                                </div>
                            </div>

                            <!-- Réponse avec ses sources -->
                            <div
                                v-else
                                class="flex min-w-0 flex-1 flex-col gap-3 rounded-[4px_18px_18px_18px] border border-[#f0ecdc] bg-creme px-4 py-3.5 shadow-[0_8px_22px_rgba(54,76,132,0.08)] sm:gap-3.5 sm:px-5 sm:py-[18px]"
                            >
                                <p class="text-[15px] leading-[1.55] sm:text-base">
                                    <template v-for="(m, i) in morceaux(message.texte)" :key="i">
                                        <strong v-if="m.gras">{{ m.partie }}</strong>
                                        <template v-else>{{ m.partie }}</template>
                                    </template>
                                </p>
                                <div v-if="message.sources?.length" class="flex flex-col gap-2">
                                    <span
                                        class="inline-flex items-center gap-1.5 self-start rounded-full border border-anis-bord bg-anis px-2.5 py-1 text-[13px] font-bold text-marine-fonce"
                                    >
                                        <Check class="size-3.5" :stroke-width="2.4" aria-hidden="true" />
                                        {{ message.sources.length }} source{{ message.sources.length > 1 ? 's' : '' }}
                                    </span>
                                    <a
                                        v-for="source in message.sources"
                                        :key="`${source.fichier}-${source.passage}`"
                                        href="#"
                                        class="flex flex-col gap-1.5 rounded-xl border border-[#dce6a0] bg-[#f7fae4] px-3.5 py-3 text-foreground transition hover:-translate-y-0.5 hover:border-anis-bord"
                                    >
                                        <span class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-semibold">
                                            <FileText class="size-4 text-marine" aria-hidden="true" />
                                            {{ source.document }}
                                            <span class="font-normal text-muted-foreground">
                                                · {{ source.fichier }} · passage {{ source.passage }}
                                            </span>
                                        </span>
                                        <span class="text-sm text-muted-foreground italic">«&nbsp;{{ source.extrait }}&nbsp;»</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </template>

                    <!-- Sourcia écrit… -->
                    <div v-if="enReflexion" class="flex items-start gap-2.5 animate-in fade-in duration-300 sm:gap-3">
                        <span
                            aria-hidden="true"
                            class="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-marine text-base font-bold text-anis sm:size-9 sm:rounded-[11px] sm:text-lg"
                        >
                            S
                        </span>
                        <div class="flex items-center gap-1.5 rounded-[4px_18px_18px_18px] border border-[#f0ecdc] bg-creme px-4 py-3.5" aria-hidden="true">
                            <span class="point size-2 rounded-full bg-marine"></span>
                            <span class="point size-2 rounded-full bg-marine [animation-delay:150ms]"></span>
                            <span class="point size-2 rounded-full bg-marine [animation-delay:300ms]"></span>
                        </div>
                    </div>
                    <p class="sr-only" aria-live="polite">{{ enReflexion ? 'Sourcia écrit une réponse…' : '' }}</p>
                </div>
            </div>

            <!-- Champ de question : collé en bas -->
            <form class="mx-auto flex w-full max-w-[880px] flex-col gap-2" @submit.prevent="envoyer">
                <div
                    class="flex items-end gap-2 rounded-[18px] border-[1.5px] border-[#d5ddec] bg-white py-2 pr-2 pl-4 shadow-[0_10px_30px_rgba(54,76,132,0.1)] transition-colors focus-within:border-ciel sm:gap-2.5 sm:py-2.5 sm:pr-2.5 sm:pl-[18px]"
                >
                    <label class="flex flex-1">
                        <span class="sr-only">Votre question</span>
                        <!-- Le champ grandit avec le texte (jusqu'à environ 6 lignes) -->
                        <textarea
                            ref="champQuestion"
                            v-model="question"
                            rows="1"
                            :disabled="questionsRestantes <= 0"
                            :placeholder="
                                questionsRestantes > 0
                                    ? 'Posez votre question sur vos documents…'
                                    : 'Plus de questions disponibles : rechargez votre solde.'
                            "
                            class="field-sizing-content max-h-40 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-base outline-none sm:min-h-12"
                            @keydown="surTouche"
                        ></textarea>
                    </label>
                    <button
                        type="submit"
                        aria-label="Envoyer la question"
                        :disabled="question.trim() === '' || questionsRestantes <= 0 || enReflexion"
                        class="group flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-marine text-white shadow-[0_6px_14px_rgba(54,76,132,0.25)] transition hover:bg-marine-fonce disabled:cursor-not-allowed disabled:opacity-50 sm:size-[46px]"
                    >
                        <ArrowRight class="size-5 transition-transform group-enabled:group-hover:translate-x-0.5" :stroke-width="2.2" aria-hidden="true" />
                    </button>
                </div>
                <p class="hidden text-center text-[13px] text-muted-foreground sm:block">
                    Les réponses s'appuient uniquement sur vos documents.
                </p>
            </form>
        </main>
    </div>
</template>

<style scoped>
/* Les trois points de « Sourcia écrit… » rebondissent l'un après l'autre */
.point {
    animation: rebondir 1s ease-in-out infinite;
}

@keyframes rebondir {
    0%,
    60%,
    100% {
        transform: translateY(0);
        opacity: 0.4;
    }

    30% {
        transform: translateY(-5px);
        opacity: 1;
    }
}

@media (prefers-reduced-motion: reduce) {
    .point {
        animation: none;
        opacity: 0.7;
    }
}
</style>
