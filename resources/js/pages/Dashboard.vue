<script setup lang="ts">
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import { ArrowRight, ChevronRight, Upload } from '@lucide/vue';
import { computed, ref } from 'vue';
import Apparition from '@/components/Apparition.vue';
import ChampRecherche from '@/components/ChampRecherche.vue';
import JaugeCredits from '@/components/JaugeCredits.vue';
import { useCompte } from '@/lib/compteDemo';
import { jourEtMois } from '@/lib/dates';
import { deposerQuestion } from '@/lib/questionEnAttente';
import { accord } from '@/lib/texte';
import { chat, credits, documents } from '@/routes';

const page = usePage();
const prenom = computed(() => page.props.auth.user.name.split(' ')[0]);

const lienConversation = (id: number) => `${chat().url}?conversation=${id}`;

// Question : elle part dans le Chat, qui l'envoie à l'arrivée
const question = ref('');

function poserQuestion() {
    deposerQuestion(question.value);
    router.visit(`${chat().url}?nouvelle=1`);
}

// Recherche : ouvre la page Documents, déjà filtrée (/documents?recherche=…)
const recherche = ref('');

function rechercher() {
    const texte = recherche.value.trim();

    router.visit(texte === '' ? documents().url : `${documents().url}?recherche=${encodeURIComponent(texte)}`);
}

// Crédits : les mêmes chiffres que le Chat et la page Crédits
const compte = useCompte();

// Données de démo, à remplacer par celles envoyées par le contrôleur.
// conversationId correspond aux conversations de démo du Chat.
const dernieresQuestions = [
    { conversationId: 1, question: 'Y a-t-il une pénalité en cas de retard\u00a0?', detail: '24 déc., réponse non trouvée' },
    { conversationId: 2, question: 'Quel est le délai pour envoyer mon justificatif\u00a0?', detail: '23 déc., 1 source' },
    { conversationId: 3, question: 'Quelle est la procédure de remboursement\u00a0?', detail: '21 déc., 1 source' },
];
const mesDocuments = { total: 4, dernierDepot: '2026-12-16', enErreur: 1 };
</script>

<template>
    <Head title="Tableau de bord" />

    <div class="flex flex-1 flex-col gap-5 px-[clamp(16px,3.5vw,48px)] pt-5 pb-8 sm:gap-6 sm:pt-8 sm:pb-10">
        <!-- L'action principale : poser une question -->
        <Apparition
            as="section"
            aria-labelledby="bonjour-titre"
            class="flex items-center gap-8 rounded-2xl border border-border bg-white px-5 py-6 sm:px-8 sm:py-8"
        >
            <div class="flex min-w-0 flex-1 flex-col gap-5">
                <div class="flex flex-col gap-1.5">
                    <h1 id="bonjour-titre" class="text-[clamp(26px,5vw,36px)] leading-tight font-semibold break-words">
                        Bonjour {{ prenom }}&nbsp;!
                    </h1>
                    <p class="text-base text-muted-foreground sm:text-[17px]">Que cherchez-vous dans vos documents&nbsp;?</p>
                </div>

                <form class="flex max-w-[640px] flex-col gap-2.5 sm:flex-row" @submit.prevent="poserQuestion">
                    <label for="question" class="sr-only">Votre question</label>
                    <input
                        id="question"
                        v-model="question"
                        type="text"
                        enterkeyhint="send"
                        autocomplete="off"
                        placeholder="Posez votre question…"
                        class="h-12 w-full min-w-0 rounded-xl border border-input bg-white px-4 text-base sm:flex-1"
                    />
                    <button
                        type="submit"
                        class="flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-marine px-5 text-[15px] font-semibold text-white transition-colors hover:bg-marine-fonce"
                    >
                        Poser la question
                        <ArrowRight class="size-[18px] text-anis" aria-hidden="true" />
                    </button>
                </form>
            </div>

            <!-- Illustration : seulement quand la place ne manque pas -->
            <svg width="190" height="164" viewBox="0 0 220 190" aria-hidden="true" class="hidden shrink-0 lg:block">
                <circle cx="112" cy="98" r="84" fill="#EEF2FA" />
                <rect x="52" y="44" width="96" height="120" rx="14" fill="#95B1EE" transform="rotate(-8 100 104)" />
                <rect x="72" y="36" width="96" height="120" rx="14" fill="#FFFFFF" stroke="#364C84" stroke-width="3" />
                <path d="M90 66h60M90 82h44M90 98h52M90 114h36" stroke="#364C84" stroke-width="4" stroke-linecap="round" />
                <rect x="88" y="126" width="46" height="14" rx="7" fill="#E7F1A8" />
                <path d="M178 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="#E7F1A8" stroke="#364C84" stroke-width="2.5" stroke-linejoin="round" />
            </svg>
        </Apparition>

        <div class="grid items-start gap-5 sm:gap-6 lg:grid-cols-[1.5fr_1fr]">
            <!-- Dernières questions : une seule carte, une ligne par question -->
            <Apparition
                as="section"
                :delai="80"
                aria-labelledby="questions-titre"
                class="min-w-0 rounded-2xl border border-border bg-white px-2 pt-3 pb-2 sm:px-3 sm:pt-4 sm:pb-3"
            >
                <div class="flex items-center justify-between gap-2 px-3">
                    <h2 id="questions-titre" class="text-lg font-semibold">Dernières questions</h2>
                    <Link
                        :href="chat()"
                        class="flex min-h-11 items-center text-[15px] font-semibold text-marine underline underline-offset-4 hover:text-marine-fonce"
                    >
                        Tout voir<span class="sr-only"> dans le Chat</span>
                    </Link>
                </div>
                <ul class="divide-y divide-border">
                    <li v-for="item in dernieresQuestions" :key="item.conversationId" class="py-1">
                        <Link
                            :href="lienConversation(item.conversationId)"
                            class="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-muted"
                        >
                            <span class="flex min-w-0 flex-1 flex-col gap-1">
                                <span class="text-base font-medium">{{ item.question }}</span>
                                <span class="text-sm text-muted-foreground">{{ item.detail }}</span>
                            </span>
                            <ChevronRight class="size-[18px] shrink-0 text-marine" aria-hidden="true" />
                        </Link>
                    </li>
                </ul>
            </Apparition>

            <div class="flex min-w-0 flex-col gap-5 sm:gap-6">
                <!-- Crédits -->
                <Apparition
                    as="section"
                    :delai="140"
                    aria-labelledby="credits-titre"
                    class="flex flex-col gap-3 rounded-2xl border border-border bg-white p-5"
                >
                    <h2 id="credits-titre" class="text-lg font-semibold">Crédits restants</h2>
                    <JaugeCredits :restants="compte.creditsRestants" :total="compte.creditsTotal" />
                    <div class="-mb-2 flex flex-wrap items-center justify-between gap-x-3">
                        <p class="text-[15px] text-muted-foreground">
                            {{
                                compte.abonnement && !compte.abonnement.resilie
                                    ? `Renouvelés le ${jourEtMois(compte.abonnement.renouvellement)}`
                                    : '1 crédit = 1 question'
                            }}
                        </p>
                        <Link
                            :href="credits()"
                            class="flex min-h-11 items-center text-[15px] font-semibold text-marine underline underline-offset-4 hover:text-marine-fonce"
                        >
                            {{ compte.abonnement ? 'Mon abonnement' : 'Recharger' }}
                        </Link>
                    </div>
                </Apparition>

                <!-- Documents -->
                <Apparition
                    as="section"
                    :delai="200"
                    aria-labelledby="documents-titre"
                    class="flex flex-col gap-3.5 rounded-2xl border border-border bg-white p-5"
                >
                    <div class="flex flex-col gap-1">
                        <h2 id="documents-titre" class="text-lg font-semibold">Mes documents</h2>
                        <p class="text-[15px] text-muted-foreground">
                            {{ mesDocuments.total }} {{ accord(mesDocuments.total, 'document', 'documents') }}, dernier dépôt
                            le {{ jourEtMois(mesDocuments.dernierDepot) }}.
                            <span v-if="mesDocuments.enErreur > 0" class="font-medium text-statut-erreur-texte">
                                {{ mesDocuments.enErreur }} en erreur.
                            </span>
                        </p>
                    </div>
                    <form role="search" @submit.prevent="rechercher">
                        <ChampRecherche v-model="recherche" libelle="Rechercher par titre" />
                    </form>
                    <Link
                        :href="`${documents().url}?depot=1`"
                        class="flex h-12 items-center justify-center gap-2 rounded-xl border border-input bg-white px-4 text-[15px] font-semibold text-marine transition-colors hover:bg-ciel-pale"
                    >
                        <Upload class="size-[18px]" aria-hidden="true" />
                        Déposer un document
                    </Link>
                </Apparition>
            </div>
        </div>
    </div>
</template>
