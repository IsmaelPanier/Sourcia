<script setup lang="ts">
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import { ArrowUp, ChevronRight, CircleAlert, CircleCheck, LoaderCircle, Upload } from '@lucide/vue';
import { computed, ref } from 'vue';
import { toast } from 'vue-sonner';
import MarqueSourcia from '@/components/MarqueSourcia.vue';
import Surligne from '@/components/Surligne.vue';
import { useCompte } from '@/lib/compteDemo';
import { conversations, premiereReponse } from '@/lib/conversationsDemo';
import { jourEtMois } from '@/lib/dates';
import { analyserDocument, documentsDemo } from '@/lib/documentsDemo';
import type { DocumentDemo } from '@/lib/documentsDemo';
import { deposerQuestion } from '@/lib/questionEnAttente';
import { accord } from '@/lib/texte';
import { chat, credits, documents } from '@/routes';

const page = usePage();
const prenom = computed(() => page.props.auth.user.name.split(' ')[0]);

// Question : elle part dans le Chat, qui l'envoie à l'arrivée
const question = ref('');
const champ = ref<HTMLInputElement | null>(null);

function poserQuestion() {
    if (question.value.trim() === '') {
        champ.value?.focus();

        return;
    }

    deposerQuestion(question.value);
    router.visit(`${chat().url}?nouvelle=1`);
}

const dernieresConversations = computed(() => conversations.value.slice(0, 3));

// Documents : on ne montre que ceux qui demandent quelque chose
const enErreur = computed(() => documentsDemo.filter((d) => d.etat === 'erreur'));
const enAnalyse = computed(() => documentsDemo.filter((d) => d.etat === 'analyse').length);
const titreDocuments = ref<HTMLElement | null>(null);

function reessayer(document: DocumentDemo) {
    analyserDocument(document);
    toast.info('Nouvelle analyse en cours.');
    // Le bouton disparaît avec sa ligne
    titreDocuments.value?.focus({ preventScroll: true });
}

// Activité : les mêmes chiffres que la page Crédits
const compte = useCompte();
const questionsPosees = computed(() => compte.value.utilisation.reduce((total, jour) => total + jour.questions, 0));
</script>

<template>
    <Head title="Tableau de bord" />

    <div class="page">
        <h1 class="titre-page break-words">Bonjour <Surligne>{{ prenom }}</Surligne></h1>

        <!-- Aucun document : une seule chose à faire -->
        <template v-if="documentsDemo.length === 0">
            <p class="mt-2 text-[17px] text-slate-600">Déposez un premier document, puis posez vos questions.</p>
            <Link :href="`${documents().url}?depot=1`" class="btn btn-action mt-8">
                <Upload class="size-5" aria-hidden="true" />
                Déposer un document
            </Link>
            <p class="mt-4 text-[15px] text-slate-600">PDF, DOCX ou TXT. Une procédure ou un contrat, par exemple.</p>
        </template>

        <template v-else>
            <p class="mt-2 text-[17px] text-slate-600">Que cherchez-vous dans vos documents&nbsp;?</p>

            <form class="mt-6" @submit.prevent="poserQuestion">
                <label for="question" class="sr-only">Votre question</label>
                <div class="champ flex items-center gap-2 rounded-2xl p-2 pl-4 shadow-[0_8px_24px_rgb(99_102_241/.12)]">
                    <MarqueSourcia class="max-sm:hidden" />
                    <input
                        id="question"
                        ref="champ"
                        v-model="question"
                        type="text"
                        enterkeyhint="send"
                        autocomplete="off"
                        placeholder="Posez votre question"
                        class="min-h-12 min-w-0 flex-1 bg-transparent text-base placeholder:text-slate-500 sm:text-lg"
                    />
                    <button type="submit" class="btn btn-action size-12 shrink-0 px-0 sm:w-auto sm:px-5">
                        <span class="sr-only sm:not-sr-only">Demander</span>
                        <ArrowUp class="size-5" aria-hidden="true" />
                    </button>
                </div>
            </form>

            <section v-if="dernieresConversations.length > 0" aria-labelledby="questions-titre" class="mt-10 lg:mt-14">
                <div class="flex items-center justify-between gap-4">
                    <h2 id="questions-titre" class="text-lg font-semibold tracking-tight">Questions récentes</h2>
                    <Link :href="chat()" class="lien-action text-sm">
                        Tout voir<span class="sr-only"> dans le Chat</span>
                    </Link>
                </div>
                <ul class="mt-1 border-b border-slate-200">
                    <li v-for="conversation in dernieresConversations" :key="conversation.id">
                        <Link
                            :href="`${chat().url}?conversation=${conversation.id}`"
                            class="group flex min-h-14 items-center gap-4 border-t border-slate-200 py-3.5 transition duration-200 hover:text-indigo-800 motion-reduce:transition-none"
                        >
                            <span class="min-w-0 flex-1">
                                <span class="block font-semibold">{{ conversation.titre }}</span>
                                <span class="mt-0.5 block text-[15px] text-slate-600">{{ premiereReponse(conversation) }}</span>
                            </span>
                            <ChevronRight
                                class="size-5 shrink-0 text-slate-500 transition duration-200 group-hover:translate-x-1.5 motion-reduce:transition-none"
                                aria-hidden="true"
                            />
                        </Link>
                    </li>
                </ul>
            </section>

            <section aria-labelledby="documents-titre" class="mt-8">
                <div class="flex items-center justify-between gap-4">
                    <h2 id="documents-titre" ref="titreDocuments" tabindex="-1" class="text-lg font-semibold tracking-tight">Documents</h2>
                    <Link :href="documents()" class="lien-action text-sm">
                        {{ documentsDemo.length > 1 ? `Voir les ${documentsDemo.length}` : 'Voir' }}
                        <span class="sr-only">documents</span>
                    </Link>
                </div>
                <ul v-if="enErreur.length > 0">
                    <li v-for="document in enErreur" :key="document.id" class="flex items-center gap-3 py-2">
                        <CircleAlert class="size-5 shrink-0 text-red-700" aria-hidden="true" />
                        <p class="min-w-0 flex-1">
                            <span class="block font-semibold">{{ document.titre }}</span>
                            <span class="block text-[15px] text-slate-600">L’analyse a échoué</span>
                        </p>
                        <button type="button" class="lien-action" :aria-label="`Réessayer l’analyse de ${document.titre}`" @click="reessayer(document)">
                            Réessayer
                        </button>
                    </li>
                </ul>
                <p v-else class="flex items-center gap-3 py-2 text-slate-700">
                    <LoaderCircle v-if="enAnalyse > 0" class="size-5 shrink-0 text-amber-700 motion-safe:animate-spin" aria-hidden="true" />
                    <CircleCheck v-else class="size-5 shrink-0 text-emerald-700" aria-hidden="true" />
                    {{
                        enAnalyse > 0
                            ? `${enAnalyse} ${accord(enAnalyse, 'document en cours d’analyse', 'documents en cours d’analyse')}`
                            : 'Tous vos documents sont prêts à être interrogés.'
                    }}
                </p>
            </section>

            <section aria-label="Votre activité" class="mt-10 text-[15px] text-slate-600">
                <p v-if="compte.abonnement && questionsPosees > 0" class="leading-relaxed">
                    Depuis le {{ jourEtMois(compte.abonnement.depuis) }}, vous avez posé
                    <strong class="font-semibold text-slate-900">{{ questionsPosees }} {{ accord(questionsPosees, 'question', 'questions') }}</strong>.
                    <template v-if="compte.partSourcee !== null">
                        <strong class="font-semibold text-slate-900">{{ compte.partSourcee }}&nbsp;%</strong> des réponses citent une source.
                    </template>
                </p>
                <!-- Sur ordinateur, le solde est déjà dans le menu -->
                <p class="mt-1 flex items-center justify-between gap-4 lg:hidden">
                    <span>
                        Il vous reste
                        <strong class="font-semibold text-slate-900">
                            {{ compte.creditsRestants }} {{ accord(compte.creditsRestants, 'crédit', 'crédits') }}
                        </strong>
                        sur {{ compte.creditsTotal }}.
                    </span>
                    <Link :href="`${credits().url}#offres`" class="lien-action">Recharger</Link>
                </p>
            </section>
        </template>
    </div>
</template>
