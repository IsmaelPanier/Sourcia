<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import { ArrowLeft, CalendarX, CircleCheck, Clock, MessageCircle, Plus } from '@lucide/vue';
import { computed, nextTick, ref } from 'vue';
import { toast } from 'vue-sonner';
import Apparition from '@/components/Apparition.vue';
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import GraphiqueBarres from '@/components/GraphiqueBarres.vue';
import GrilleOffres from '@/components/GrilleOffres.vue';
import HistoriqueAchats from '@/components/HistoriqueAchats.vue';
import JaugeCredits from '@/components/JaugeCredits.vue';
import PaiementDialog from '@/components/PaiementDialog.vue';
import type { OffreChoisie } from '@/components/PaiementDialog.vue';
import { useCompte } from '@/lib/compteDemo';
import { ajouterJours, aujourdhui, ecartEnJours, jourComplet, jourEtMois, moisSuivant } from '@/lib/dates';
import { euros, offres } from '@/lib/offres';
import type { Offre, TypeOffre } from '@/lib/offres';
import { accord } from '@/lib/texte';
import { chat } from '@/routes';

/*
 * Deux affichages :
 * - abonné : où en est l'abonnement, et les offres derrière un bouton ;
 * - sans abonnement : le solde, puis les offres.
 */
const compte = useCompte();
const abonnement = computed(() => compte.value.abonnement);
const formule = computed(() => offres.find((offre) => offre.code === abonnement.value?.code));

const enQuestions = (nombre: number) => `${nombre} ${accord(nombre, 'question', 'questions')}`;

const points = computed(() =>
    compte.value.utilisation.map(({ jour, questions }) => ({
        repere: String(Number(jour.slice(-2))),
        libelle: jourComplet(jour),
        valeur: questions,
    })),
);
const questionsPosees = computed(() => compte.value.utilisation.reduce((total, jour) => total + jour.questions, 0));

// À ce rythme, les crédits tiennent-ils jusqu'au renouvellement ?
// Pas d'estimation sur moins de 3 jours : elle ne voudrait rien dire.
const estimation = computed(() => {
    const { utilisation, creditsRestants } = compte.value;
    const dernierJour = utilisation.at(-1)?.jour;

    if (!abonnement.value || !dernierJour || creditsRestants === 0 || utilisation.length < 3 || questionsPosees.value === 0) {
        return null;
    }

    const parJour = questionsPosees.value / utilisation.length;
    const joursPossibles = Math.floor(creditsRestants / parJour);

    return {
        suffisant: joursPossibles >= ecartEnJours(dernierJour, abonnement.value.renouvellement),
        epuisement: ajouterJours(dernierJour, joursPossibles),
    };
});

// Offres : toujours visibles sans abonnement, à la demande pour un abonné
const offresOuvertes = ref(false);
const typeOffre = ref<TypeOffre>('pack');
const titreOffres = ref<HTMLElement | null>(null);
const titrePage = ref<HTMLElement | null>(null);

async function ouvrirOffres(type: TypeOffre) {
    typeOffre.value = type;
    offresOuvertes.value = true;
    await nextTick();
    window.scrollTo({ top: 0 });
    titreOffres.value?.focus();
}

async function fermerOffres() {
    offresOuvertes.value = false;
    await nextTick();
    window.scrollTo({ top: 0 });
    titrePage.value?.focus();
}

// Achat
const paiementOuvert = ref(false);
const offreChoisie = ref<OffreChoisie | null>(null);
const codeChoisi = ref<Offre['code']>('pro');

function choisir(offre: Offre, type: TypeOffre) {
    codeChoisi.value = offre.code;
    offreChoisie.value = { nom: offre.nom, prix: offre.prix[type], credits: offre.credits, type };
    paiementOuvert.value = true;
}

// En démo : le solde, l'abonnement et la liste des paiements changent tout de suite.
function surPaye() {
    const offre = offreChoisie.value;

    if (!offre) {
        return;
    }

    const jour = aujourdhui();
    const libelle = `${offre.type === 'pack' ? 'Pack' : 'Abonnement'} ${offre.nom}`;

    compte.value.achats.unshift({ id: Date.now(), date: jour, offre: libelle, montant: offre.prix });
    compte.value.creditsRestants += offre.credits;
    // La barre repart pleine à chaque recharge
    compte.value.creditsTotal = compte.value.creditsRestants;

    if (offre.type === 'abonnement') {
        compte.value.abonnement = {
            code: codeChoisi.value,
            depuis: jour,
            renouvellement: moisSuivant(jour),
            resilie: false,
        };
        compte.value.utilisation = [{ jour, questions: 0 }];
        toast.success(`Abonnement ${offre.nom} activé : ${offre.credits} crédits par mois.`);
    } else {
        toast.success(`${libelle} acheté : ${offre.credits} crédits ajoutés.`);
    }

    if (abonnement.value) {
        fermerOffres();
    }
}

// Résiliation
const resiliationOuverte = ref(false);

function resilier() {
    if (abonnement.value) {
        abonnement.value.resilie = true;
        toast.success('Votre abonnement est résilié.');
    }
}

function reprendre() {
    if (abonnement.value) {
        abonnement.value.resilie = false;
        toast.success('Votre abonnement continue.');
    }
}
</script>

<template>
    <Head title="Crédits" />

    <div class="flex flex-1 flex-col gap-6 px-[clamp(16px,3.5vw,48px)] pt-5 pb-10 sm:gap-8 sm:pt-8 sm:pb-12">
        <!-- ===== Abonné ===== -->
        <template v-if="abonnement && formule && !offresOuvertes">
            <header class="flex flex-wrap items-end justify-between gap-4">
                <div class="flex flex-col gap-1.5">
                    <h1 ref="titrePage" tabindex="-1" class="text-[clamp(26px,4vw,34px)] leading-tight font-semibold">
                        Votre abonnement
                    </h1>
                    <p class="text-base text-muted-foreground">
                        Formule {{ formule.nom }}, {{ euros(formule.prix.abonnement) }} par mois.
                        <template v-if="!abonnement.resilie">Prochain paiement le {{ jourEtMois(abonnement.renouvellement) }}.</template>
                    </p>
                </div>
                <button
                    type="button"
                    class="flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border border-input bg-white px-5 text-[15px] font-semibold text-marine transition-colors hover:bg-ciel-pale sm:w-auto"
                    @click="ouvrirOffres('abonnement')"
                >
                    Changer de formule
                </button>
            </header>

            <!-- Un seul message à la fois : le plus important -->
            <div
                v-if="abonnement.resilie"
                class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d9b866] bg-[#fbf3dc] px-4 py-3.5 sm:px-5"
            >
                <p class="flex items-start gap-3 text-[15px]">
                    <CalendarX class="mt-px size-5 shrink-0 text-marine-fonce" aria-hidden="true" />
                    Abonnement résilié. Il reste actif jusqu'au {{ jourEtMois(abonnement.renouvellement) }}, sans nouveau paiement.
                </p>
                <button
                    type="button"
                    class="flex h-11 cursor-pointer items-center rounded-xl border border-input bg-white px-4 text-[15px] font-semibold text-marine transition-colors hover:bg-ciel-pale"
                    @click="reprendre"
                >
                    Garder mon abonnement
                </button>
            </div>
            <p
                v-else-if="compte.creditsRestants === 0"
                class="flex items-start gap-3 rounded-2xl border border-[#d9b866] bg-[#fbf3dc] px-4 py-3.5 text-[15px] sm:px-5"
            >
                <Clock class="mt-px size-5 shrink-0 text-marine-fonce" aria-hidden="true" />
                Vous n'avez plus de crédits. Ajoutez un pack, ou attendez le renouvellement du
                {{ jourEtMois(abonnement.renouvellement) }}.
            </p>
            <p
                v-else-if="estimation?.suffisant"
                class="flex items-start gap-3 rounded-2xl border border-anis-bord bg-[#f3f8d4] px-4 py-3.5 text-[15px] sm:px-5"
            >
                <CircleCheck class="mt-px size-5 shrink-0 text-marine-fonce" aria-hidden="true" />
                À ce rythme, vos crédits suffiront jusqu'au renouvellement.
            </p>
            <p
                v-else-if="estimation"
                class="flex items-start gap-3 rounded-2xl border border-[#d9b866] bg-[#fbf3dc] px-4 py-3.5 text-[15px] sm:px-5"
            >
                <Clock class="mt-px size-5 shrink-0 text-marine-fonce" aria-hidden="true" />
                À ce rythme, vous n'aurez plus de crédits vers le {{ jourEtMois(estimation.epuisement) }}, avant le
                renouvellement.
            </p>

            <div class="grid gap-4 sm:gap-6 lg:grid-cols-[1fr_1.6fr]">
                <!-- Crédits restants -->
                <Apparition
                    as="section"
                    aria-labelledby="solde-titre"
                    class="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-white p-5 sm:p-6"
                >
                    <h2 id="solde-titre" class="text-lg font-semibold">Crédits restants</h2>
                    <JaugeCredits :restants="compte.creditsRestants" :total="compte.creditsTotal" />
                    <p class="text-[15px] text-muted-foreground">
                        <template v-if="!abonnement.resilie">Renouvelés le {{ jourEtMois(abonnement.renouvellement) }}.</template>
                        1 crédit = 1 question.
                    </p>
                    <div class="mt-auto flex flex-col gap-2.5 pt-1">
                        <Link
                            :href="`${chat().url}?nouvelle=1`"
                            class="flex h-12 items-center justify-center gap-2 rounded-xl bg-marine px-5 text-[15px] font-semibold text-white transition-colors hover:bg-marine-fonce"
                        >
                            <MessageCircle class="size-[18px] text-anis" aria-hidden="true" />
                            Poser une question
                        </Link>
                        <button
                            type="button"
                            class="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-input bg-white px-5 text-[15px] font-semibold text-marine transition-colors hover:bg-ciel-pale"
                            @click="ouvrirOffres('pack')"
                        >
                            <Plus class="size-[18px]" aria-hidden="true" />
                            Ajouter un pack
                        </button>
                    </div>
                </Apparition>

                <!-- Utilisation -->
                <Apparition
                    as="section"
                    :delai="80"
                    aria-labelledby="utilisation-titre"
                    class="flex min-w-0 flex-col gap-1 rounded-2xl border border-border bg-white p-5 sm:p-6"
                >
                    <h2 id="utilisation-titre" class="text-lg font-semibold">Questions par jour</h2>
                    <p class="text-[15px] text-muted-foreground">
                        {{ enQuestions(questionsPosees) }} depuis le {{ jourEtMois(abonnement.depuis) }}
                    </p>
                    <GraphiqueBarres
                        v-if="questionsPosees > 0"
                        :points="points"
                        :format="enQuestions"
                        :colonnes="['Jour', 'Questions']"
                    />
                    <p v-else class="my-auto py-10 text-center text-[15px] text-muted-foreground">
                        Posez votre première question : votre utilisation s'affichera ici, jour après jour.
                    </p>
                </Apparition>
            </div>
        </template>

        <!-- ===== Offres : sans abonnement, ou à la demande d'un abonné ===== -->
        <template v-else>
            <header class="flex flex-col gap-4">
                <button
                    v-if="abonnement"
                    type="button"
                    class="flex h-11 cursor-pointer items-center gap-2 self-start rounded-xl pr-3 text-[15px] font-semibold text-marine hover:text-marine-fonce"
                    @click="fermerOffres"
                >
                    <ArrowLeft class="size-[18px]" aria-hidden="true" />
                    Retour à mon abonnement
                </button>
                <div class="flex flex-col gap-1.5">
                    <h1 ref="titreOffres" tabindex="-1" class="text-[clamp(26px,4vw,34px)] leading-tight font-semibold">
                        {{ abonnement ? 'Choisir une offre' : 'Vos crédits' }}
                    </h1>
                    <p class="text-base text-muted-foreground">
                        {{
                            abonnement
                                ? 'Changez de formule, ou ajoutez un pack à votre solde.'
                                : 'Chaque question posée utilise un crédit.'
                        }}
                    </p>
                </div>
            </header>

            <!-- Solde -->
            <Apparition
                v-if="!abonnement"
                as="section"
                aria-labelledby="solde-titre"
                class="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 sm:max-w-[480px] sm:p-6"
            >
                <h2 id="solde-titre" class="text-lg font-semibold">Crédits restants</h2>
                <JaugeCredits :restants="compte.creditsRestants" :total="compte.creditsTotal" />
            </Apparition>

            <section aria-labelledby="offres-titre" class="flex flex-col gap-5">
                <h2 id="offres-titre" :class="abonnement ? 'sr-only' : 'text-xl font-semibold sm:text-[22px]'">
                    {{ abonnement ? 'Offres' : 'Ajouter des crédits' }}
                </h2>
                <GrilleOffres
                    v-model:type="typeOffre"
                    :offres="offres"
                    :actuelle="abonnement?.code"
                    @choisir="choisir"
                />
                <p class="text-center text-sm text-muted-foreground">Paiement simulé · Sans engagement</p>
            </section>
        </template>

        <template v-if="!offresOuvertes || !abonnement">
            <HistoriqueAchats :achats="compte.achats" />

            <button
                v-if="abonnement && !abonnement.resilie"
                type="button"
                class="flex min-h-11 cursor-pointer items-center self-start text-[15px] font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
                @click="resiliationOuverte = true"
            >
                Résilier l'abonnement
            </button>
        </template>
    </div>

    <PaiementDialog v-model:open="paiementOuvert" :offre="offreChoisie" @paye="surPaye" />

    <ConfirmationDialog
        v-if="abonnement"
        v-model:open="resiliationOuverte"
        titre="Résilier votre abonnement ?"
        action="Résilier"
        :icone="CalendarX"
        @confirme="resilier"
    >
        Il restera actif jusqu'au {{ jourEtMois(abonnement.renouvellement) }}, sans nouveau paiement. Vous pourrez
        changer d'avis d'ici là.
    </ConfirmationDialog>
</template>
