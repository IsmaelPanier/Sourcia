<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import { ArrowRight, Check, FileText, MessageCircle, Plus, SearchX } from '@lucide/vue';
import { computed, nextTick, onMounted, ref } from 'vue';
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
const conversations = ref<Conversation[]>([
    {
        id: 1,
        titre: 'Y a-t-il une pénalité en cas de retard ?',
        date: '18 déc.',
        messages: [
            { id: 1, auteur: 'utilisateur', texte: 'Quel est le délai pour envoyer mon justificatif ?' },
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
            { id: 3, auteur: 'utilisateur', texte: 'Y a-t-il une pénalité en cas de retard ?' },
            { id: 4, auteur: 'ia', texte: '', nonTrouve: true },
        ],
    },
    {
        id: 2,
        titre: 'Quel est le délai pour envoyer mon justificatif ?',
        date: '16 déc.',
        messages: [
            { id: 1, auteur: 'utilisateur', texte: 'Quel est le délai pour envoyer mon justificatif ?' },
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
        titre: 'Quelle est la procédure de remboursement ?',
        date: '15 déc.',
        messages: [
            { id: 1, auteur: 'utilisateur', texte: 'Quelle est la procédure de remboursement ?' },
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
        titre: 'Quels délais de préavis dans mes contrats ?',
        date: '12 déc.',
        messages: [
            { id: 1, auteur: 'utilisateur', texte: 'Quels délais de préavis dans mes contrats ?' },
            { id: 2, auteur: 'ia', texte: '', nonTrouve: true },
        ],
    },
]);

// Solde du compte (1 crédit = 1 question)
const questionsRestantes = ref(12);

const idActif = ref<number | null>(1);
const conversationActive = computed(
    () => conversations.value.find((c) => c.id === idActif.value) ?? null,
);

const question = ref('');
const zoneMessages = ref<HTMLElement | null>(null);
const champQuestion = ref<HTMLTextAreaElement | null>(null);

// Découpe « texte **gras** texte » en morceaux, sans HTML injecté
const morceaux = (texte: string) =>
    texte.split(/\*\*(.+?)\*\*/).map((partie, i) => ({ partie, gras: i % 2 === 1 }));

async function nouvelleQuestion() {
    idActif.value = null;
    question.value = '';
    await nextTick();
    champQuestion.value?.focus();
}

// Arrivée depuis le tableau de bord : /chat?nouvelle=1 ou /chat?conversation=2
onMounted(() => {
    const parametres = new URLSearchParams(window.location.search);

    if (parametres.get('nouvelle') === '1') {
        nouvelleQuestion();

        return;
    }

    const id = Number(parametres.get('conversation'));

    if (conversations.value.some((c) => c.id === id)) {
        idActif.value = id;
    }
});

async function defilerEnBas() {
    await nextTick();
    zoneMessages.value?.scrollTo({ top: zoneMessages.value.scrollHeight, behavior: 'smooth' });
}

function envoyer() {
    const texte = question.value.trim();

    if (texte === '' || questionsRestantes.value <= 0) {
        return;
    }

    let conversation = conversationActive.value;

    if (!conversation) {
        conversation = {
            id: Date.now(),
            titre: texte,
            date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
            messages: [],
        };
        conversations.value.unshift(conversation);
        idActif.value = conversation.id;
    }

    // En démo : la réponse est toujours « Je ne trouve pas ».
    conversation.messages.push(
        { id: Date.now(), auteur: 'utilisateur', texte },
        { id: Date.now() + 1, auteur: 'ia', texte: '', nonTrouve: true },
    );

    questionsRestantes.value--;
    question.value = '';
    defilerEnBas();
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

    <div class="flex h-svh min-h-0 flex-1">
        <!-- Historique -->
        <aside
            aria-label="Historique des questions"
            class="relative z-[1] flex max-w-[320px] flex-[1_1_260px] flex-col gap-[18px] overflow-y-auto border-r border-l border-r-[#c9d7f1] border-l-[#e3e9f5] bg-[linear-gradient(180deg,#f4f7fd_0%,#e6edfb_100%)] px-[18px] py-7 shadow-[6px_0_20px_rgba(54,76,132,0.08)]"
        >
            <button
                type="button"
                class="flex h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-marine text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.24)] hover:bg-marine-fonce"
                @click="nouvelleQuestion"
            >
                <Plus class="size-[18px]" :stroke-width="2.2" aria-hidden="true" />
                Nouvelle question
            </button>
            <h2 class="mx-1.5 mt-1.5 text-sm font-semibold text-muted-foreground">Historique</h2>
            <nav aria-label="Questions précédentes" class="flex flex-col gap-1">
                <button
                    v-for="conversation in conversations"
                    :key="conversation.id"
                    type="button"
                    :aria-current="conversation.id === idActif ? 'true' : undefined"
                    class="flex cursor-pointer flex-col gap-1 rounded-xl px-3.5 py-3 text-left"
                    :class="
                        conversation.id === idActif
                            ? 'bg-white font-semibold text-marine-fonce shadow-[inset_3px_0_0_#364c84,0_4px_12px_rgba(54,76,132,0.10)]'
                            : 'text-foreground hover:bg-white/60'
                    "
                    @click="idActif = conversation.id"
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
                    <MessageCircle class="size-[18px] text-marine" aria-hidden="true" />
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
            class="flex min-w-0 flex-[999_1_520px] flex-col gap-6 px-[clamp(20px,3.5vw,48px)] pt-8 pb-7"
        >
            <h1 class="text-[26px] font-semibold">Chat</h1>

            <div ref="zoneMessages" class="min-h-0 flex-1 overflow-y-auto">
                <div class="mx-auto flex w-full max-w-[880px] flex-col gap-[22px]">
                    <p
                        v-if="!conversationActive"
                        class="py-16 text-center text-[17px] text-muted-foreground"
                    >
                        Posez votre première question sur vos documents.
                    </p>

                    <template v-for="message in conversationActive?.messages ?? []" :key="message.id">
                        <!-- Question -->
                        <div
                            v-if="message.auteur === 'utilisateur'"
                            class="max-w-[75%] self-end rounded-[18px_18px_4px_18px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_70%)] px-[18px] py-3.5 text-base text-white shadow-[0_8px_18px_rgba(54,76,132,0.22)]"
                        >
                            {{ message.texte }}
                        </div>

                        <!-- Réponse -->
                        <div v-else class="flex items-start gap-3">
                            <span
                                aria-hidden="true"
                                class="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-marine text-lg font-bold text-anis"
                            >
                                S
                            </span>

                            <!-- Rien trouvé dans les documents -->
                            <div
                                v-if="message.nonTrouve"
                                class="flex min-w-0 flex-1 items-start gap-3.5 rounded-[4px_18px_18px_18px] border-[1.5px] border-dashed border-input bg-white px-5 py-[18px]"
                            >
                                <span aria-hidden="true" class="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-muted">
                                    <SearchX class="size-[18px] text-muted-foreground" />
                                </span>
                                <div class="flex flex-col gap-1">
                                    <p class="text-base font-semibold">Je ne trouve pas cette information dans vos documents.</p>
                                    <p class="text-[15px] text-muted-foreground">
                                        Essayez de reformuler votre question, ou
                                        <Link :href="documents()" class="text-marine underline hover:text-marine-fonce">déposez le document</Link>
                                        qui la contient.
                                    </p>
                                </div>
                            </div>

                            <!-- Réponse avec ses sources -->
                            <div
                                v-else
                                class="flex min-w-0 flex-1 flex-col gap-3.5 rounded-[4px_18px_18px_18px] border border-[#f0ecdc] bg-creme px-5 py-[18px] shadow-[0_8px_22px_rgba(54,76,132,0.08)]"
                            >
                                <p class="text-base leading-[1.55]">
                                    <template v-for="(m, i) in morceaux(message.texte)" :key="i">
                                        <strong v-if="m.gras">{{ m.partie }}</strong>
                                        <template v-else>{{ m.partie }}</template>
                                    </template>
                                </p>
                                <div v-if="message.sources?.length" class="flex flex-col gap-2">
                                    <span
                                        class="inline-flex items-center gap-1.5 self-start rounded-full bg-anis px-2.5 py-1 text-[13px] font-bold text-marine-fonce"
                                    >
                                        <Check class="size-3.5" :stroke-width="2.4" aria-hidden="true" />
                                        {{ message.sources.length }} source{{ message.sources.length > 1 ? 's' : '' }}
                                    </span>
                                    <a
                                        v-for="source in message.sources"
                                        :key="`${source.fichier}-${source.passage}`"
                                        href="#"
                                        class="flex flex-col gap-1.5 rounded-xl border border-[#dce6a0] bg-[#f7fae4] px-3.5 py-3 text-foreground hover:border-[#c7d47a]"
                                    >
                                        <span class="flex flex-wrap items-center gap-2 text-sm font-semibold">
                                            <FileText class="size-4 text-marine" aria-hidden="true" />
                                            {{ source.document }}
                                            <span class="font-normal text-muted-foreground">
                                                · {{ source.fichier }} · passage {{ source.passage }}
                                            </span>
                                        </span>
                                        <span class="text-sm text-muted-foreground italic">« {{ source.extrait }} »</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </div>

            <!-- Champ de question -->
            <form class="mx-auto flex w-full max-w-[880px] flex-col gap-2" @submit.prevent="envoyer">
                <div
                    class="flex items-end gap-2.5 rounded-[18px] border-[1.5px] border-[#d5ddec] bg-white py-2.5 pr-2.5 pl-[18px] shadow-[0_10px_30px_rgba(54,76,132,0.1)] focus-within:border-ciel"
                >
                    <label class="flex flex-1">
                        <span class="sr-only">Votre question</span>
                        <textarea
                            ref="champQuestion"
                            v-model="question"
                            rows="2"
                            :disabled="questionsRestantes <= 0"
                            :placeholder="
                                questionsRestantes > 0
                                    ? 'Posez votre question sur vos documents…'
                                    : 'Plus de questions disponibles : rechargez votre solde.'
                            "
                            class="flex-1 resize-none bg-transparent py-2 text-base outline-none"
                            @keydown="surTouche"
                        ></textarea>
                    </label>
                    <button
                        type="submit"
                        aria-label="Envoyer la question"
                        :disabled="question.trim() === '' || questionsRestantes <= 0"
                        class="flex size-[46px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-marine text-white shadow-[0_6px_14px_rgba(54,76,132,0.25)] hover:bg-marine-fonce disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <ArrowRight class="size-5" :stroke-width="2.2" aria-hidden="true" />
                    </button>
                </div>
                <p class="text-center text-[13px] text-muted-foreground">
                    Les réponses s'appuient uniquement sur vos documents.
                </p>
            </form>
        </main>
    </div>
</template>
