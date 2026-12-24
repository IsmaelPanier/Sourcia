<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import {
    ArrowRight,
    Check,
    ChevronRight,
    FileText,
    SearchX,
    Sparkles,
} from '@lucide/vue';
import { useMediaQuery } from '@vueuse/core';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import PassageSource from '@/components/PassageSource.vue';
import type { Source } from '@/components/PassageSource.vue';
import { useCompte, utiliserCredit } from '@/lib/compteDemo';
import { conversations, idConversation } from '@/lib/conversationsDemo';
import { prendreQuestion } from '@/lib/questionEnAttente';
import { credits, documents } from '@/routes';

// Exemples proposés sur l'écran « nouvelle question »
const suggestions = [
    'Quel est le délai pour envoyer mon justificatif\u00a0?',
    'Comment demander un remboursement\u00a0?',
    'Que dit le règlement sur le télétravail\u00a0?',
];

// Solde du compte (1 crédit = 1 question)
const compte = useCompte();
const creditsRestants = computed(() => compte.value.creditsRestants);

const conversationActive = computed(
    () => conversations.value.find((c) => c.id === idConversation.value) ?? null,
);

const question = ref('');
const enReflexion = ref(false);
// Lu par les lecteurs d'écran : « Sourcia écrit… », puis la réponse elle-même
const annonce = ref('');

// Source ouverte à côté de la conversation
const sourceOuverte = ref<Source | null>(null);
const zoneMessages = ref<HTMLElement | null>(null);
const champQuestion = ref<HTMLTextAreaElement | null>(null);

// À côté de la conversation sur grand écran, par le bas en dessous
const grandEcran = useMediaQuery('(min-width: 1280px)');

// Découpe « texte **gras** texte » en morceaux, sans HTML injecté
const morceaux = (texte: string) =>
    texte.split(/\*\*(.+?)\*\*/).map((partie, i) => ({ partie, gras: i % 2 === 1 }));

async function defilerEnBas(doux = true) {
    await nextTick();
    const sansAnimation = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    zoneMessages.value?.scrollTo({
        top: zoneMessages.value.scrollHeight,
        behavior: doux && !sansAnimation ? 'smooth' : 'auto',
    });
}

async function nouvelleQuestion() {
    idConversation.value = null;
    question.value = '';
    await nextTick();
    champQuestion.value?.focus();
}

async function utiliserSuggestion(texte: string) {
    question.value = texte;
    await nextTick();
    champQuestion.value?.focus();
}

// À chaque changement de conversation, on se place sur le dernier message
watch(idConversation, () => {
    sourceOuverte.value = null;
    defilerEnBas(false);
});

// Arrivée depuis le tableau de bord : /chat?nouvelle=1 ou /chat?conversation=2
onMounted(() => {
    // Question tapée sur le tableau de bord : on l'envoie tout de suite
    const questionTapee = prendreQuestion();

    if (questionTapee !== '') {
        idConversation.value = null;
        question.value = questionTapee;
        envoyer();

        return;
    }

    const parametres = new URLSearchParams(window.location.search);

    if (parametres.get('nouvelle') === '1') {
        nouvelleQuestion();

        return;
    }

    const id = Number(parametres.get('conversation'));

    if (conversations.value.some((c) => c.id === id)) {
        idConversation.value = id;
    }

    defilerEnBas(false);
});

function envoyer() {
    const texte = question.value.trim();

    if (texte === '' || creditsRestants.value <= 0 || enReflexion.value) {
        return;
    }

    if (!conversationActive.value) {
        conversations.value.unshift({
            id: Date.now(),
            titre: texte,
            date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
            messages: [],
        });
        idConversation.value = conversations.value[0].id;
    }

    // On garde la version réactive de la conversation, pour que l'ajout différé s'affiche
    const conversation = conversationActive.value!;

    conversation.messages.push({ id: Date.now(), auteur: 'utilisateur', texte });
    utiliserCredit(compte.value);
    question.value = '';
    enReflexion.value = true;
    annonce.value = 'Sourcia écrit une réponse…';
    defilerEnBas();

    // En démo : la réponse arrive après un court délai, et c'est toujours « Je ne trouve pas ».
    window.setTimeout(() => {
        conversation.messages.push({ id: Date.now(), auteur: 'ia', texte: '', nonTrouve: true });
        enReflexion.value = false;
        annonce.value = 'Réponse de Sourcia : je ne trouve pas cette information dans vos documents.';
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

    <!-- Hauteur : tout l'écran, moins la barre du haut sur téléphone et tablette -->
    <div class="relative flex h-[calc(100dvh-4rem)] flex-none lg:h-svh">
        <!-- Conversation -->
        <section
            aria-labelledby="chat-titre"
            class="flex min-w-0 flex-[999_1_520px] flex-col gap-3 px-3 pt-3 pb-3 sm:gap-6 sm:px-[clamp(20px,3.5vw,48px)] sm:pt-5 sm:pb-5 lg:pt-8 lg:pb-7"
        >
            <h1 id="chat-titre" class="sr-only text-[clamp(26px,4vw,34px)] leading-tight font-semibold lg:not-sr-only">Chat</h1>

            <div ref="zoneMessages" tabindex="0" role="region" aria-label="Messages" class="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto rounded-xl p-1 focus-visible:-outline-offset-2">
                <div class="mx-auto flex w-full max-w-[880px] flex-col gap-4 sm:gap-[22px]">
                    <!-- Nouvelle question : accueil avec des exemples -->
                    <div
                        v-if="!conversationActive"
                        class="flex flex-col items-center gap-4 px-2 py-10 text-center animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none sm:py-16"
                    >
                        <span class="flex size-14 items-center justify-center rounded-2xl bg-marine">
                            <Sparkles class="size-7 text-anis" aria-hidden="true" />
                        </span>
                        <h2 class="text-xl font-semibold sm:text-2xl">Que voulez-vous savoir&nbsp;?</h2>
                        <p class="max-w-[440px] text-[15px] text-muted-foreground">
                            Posez votre question en langage courant. Sourcia répond à partir de vos documents et cite ses sources.
                        </p>
                        <div class="mt-2 flex w-full max-w-[520px] flex-col gap-2">
                            <button
                                v-for="suggestion in suggestions"
                                :key="suggestion"
                                type="button"
                                class="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border-[1.5px] border-input bg-white px-4 py-3 text-left text-[15px] transition hover:border-marine"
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
                            class="max-w-[85%] self-end rounded-[18px_18px_4px_18px] bg-marine px-4 py-3 text-[15px] text-white animate-in fade-in slide-in-from-right-4 duration-300 motion-reduce:animate-none sm:max-w-[75%] sm:px-[18px] sm:py-3.5 sm:text-base"
                        >
                            <span class="sr-only">Vous&nbsp;: </span>{{ message.texte }}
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

                            <span class="sr-only">Réponse de Sourcia&nbsp;:</span>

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
                                class="flex min-w-0 flex-1 flex-col gap-3 rounded-[4px_18px_18px_18px] border border-[#f0ecdc] bg-creme px-4 py-3.5 sm:gap-3.5 sm:px-5 sm:py-[18px]"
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
                                    <button
                                        v-for="source in message.sources"
                                        :key="`${source.fichier}-${source.passage}`"
                                        type="button"
                                        :aria-expanded="sourceOuverte === source"
                                        class="flex cursor-pointer flex-col gap-1.5 rounded-xl border bg-white px-3.5 py-3 text-left transition-colors hover:border-marine"
                                        :class="sourceOuverte === source ? 'border-marine ring-1 ring-marine' : 'border-input'"
                                        @click="sourceOuverte = sourceOuverte === source ? null : source"
                                    >
                                        <span class="flex items-start gap-2 text-sm font-semibold">
                                            <FileText class="mt-0.5 size-4 shrink-0 text-marine" aria-hidden="true" />
                                            <span>
                                                {{ source.document }}
                                                <span class="font-normal text-muted-foreground">
                                                    {{ source.fichier }}, passage {{ source.passage }}
                                                </span>
                                            </span>
                                        </span>
                                        <span class="text-sm text-muted-foreground">«&nbsp;{{ source.extrait }}&nbsp;»</span>
                                        <span class="flex items-center gap-1 text-sm font-semibold text-marine">
                                            Lire le passage
                                            <ChevronRight class="size-4" aria-hidden="true" />
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </template>

                    <!-- Sourcia écrit… -->
                    <div v-if="enReflexion" class="flex items-start gap-2.5 animate-in fade-in duration-300 motion-reduce:animate-none sm:gap-3">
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
                    <p class="sr-only" aria-live="polite">{{ annonce }}</p>
                </div>
            </div>

            <!-- Champ de question : collé en bas -->
            <form class="mx-auto flex w-full max-w-[880px] flex-col gap-2" @submit.prevent="envoyer">
                <!-- Plus de crédits : on dit pourquoi, et quoi faire -->
                <div
                    v-if="creditsRestants <= 0"
                    role="status"
                    class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d9b866] bg-[#fbf3dc] px-4 py-3 text-[15px]"
                >
                    Vous n'avez plus de crédits pour poser une question.
                    <Link
                        :href="credits()"
                        class="flex h-11 items-center rounded-xl bg-marine px-4 font-semibold text-white transition-colors hover:bg-marine-fonce"
                    >
                        Ajouter des crédits
                    </Link>
                </div>
                <div
                    v-else
                    class="flex items-end gap-2 rounded-[18px] border-[1.5px] border-input bg-white py-2 pr-2 pl-4 transition-colors focus-within:border-marine focus-within:ring-2 focus-within:ring-marine sm:gap-2.5 sm:py-2.5 sm:pr-2.5 sm:pl-[18px]"
                >
                    <label class="flex flex-1">
                        <span class="sr-only">Votre question</span>
                        <!-- Le champ grandit avec le texte (jusqu'à environ 6 lignes) -->
                        <textarea
                            ref="champQuestion"
                            v-model="question"
                            rows="1"
                            placeholder="Posez votre question sur vos documents…"
                            class="field-sizing-content max-h-40 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-base outline-none sm:min-h-12"
                            @keydown="surTouche"
                        ></textarea>
                    </label>
                    <button
                        type="submit"
                        aria-label="Envoyer la question"
                        :disabled="question.trim() === '' || enReflexion"
                        class="group flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-marine text-white transition hover:bg-marine-fonce disabled:cursor-not-allowed disabled:opacity-50 sm:size-[46px]"
                    >
                        <ArrowRight class="size-5 transition-transform group-enabled:group-hover:translate-x-0.5" :stroke-width="2.2" aria-hidden="true" />
                    </button>
                </div>
                <p class="hidden text-center text-[13px] text-muted-foreground sm:block">
                    Les réponses s'appuient uniquement sur vos documents.
                </p>
            </form>
        </section>

        <!-- Passage d'une source : à côté sur grand écran, par le bas en dessous -->
        <PassageSource v-model:source="sourceOuverte" :a-cote="grandEcran" />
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
