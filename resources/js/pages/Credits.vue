<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import { CircleCheck } from '@lucide/vue';
import { computed, ref } from 'vue';
import { toast } from 'vue-sonner';
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import Fenetre from '@/components/Fenetre.vue';
import GraphiqueBarres from '@/components/GraphiqueBarres.vue';
import GrilleOffres from '@/components/GrilleOffres.vue';
import HistoriqueAchats from '@/components/HistoriqueAchats.vue';
import JaugeCredits from '@/components/JaugeCredits.vue';
import PaiementDialog from '@/components/PaiementDialog.vue';
import type { OffreChoisie } from '@/components/PaiementDialog.vue';
import { useCompte } from '@/lib/compteDemo';
import { ajouterJours, aujourdhui, ecartEnJours, jourComplet, jourEtMois, moisSuivant } from '@/lib/dates';
import { offres } from '@/lib/offres';
import type { Offre, TypeOffre } from '@/lib/offres';
import { accord } from '@/lib/texte';
import { chat } from '@/routes';

/*
 * Le solde d'abord. Une personne abonnée voit ensuite son utilisation,
 * puis tout le monde peut ajouter des crédits et retrouver ses factures.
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

// Achat
const typeOffre = ref<TypeOffre>('pack');
const merciOuvert = ref(false);
const titrePage = ref<HTMLElement | null>(null);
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
        compte.value.partSourcee = null;
    }

    merciOuvert.value = true;
}

// Fin de l'achat : on revient en haut, sur le nouveau solde
function focusTitre(evenement: Event) {
    evenement.preventDefault();
    titrePage.value?.focus();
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

    <div class="page">
        <h1 ref="titrePage" tabindex="-1" class="titre-page">Crédits</h1>

        <section aria-label="Solde et abonnement" class="mt-6">
            <JaugeCredits :restants="compte.creditsRestants" :total="compte.creditsTotal" />
            <p class="mt-3 text-slate-600">1 crédit = 1 question</p>

            <div v-if="abonnement && formule" class="mt-3 flex flex-wrap items-center justify-between gap-x-6">
                <template v-if="abonnement.resilie">
                    <p>Abonnement résilié, crédits utilisables jusqu’au {{ jourEtMois(abonnement.renouvellement) }}</p>
                    <button type="button" class="lien-action" @click="reprendre">Reprendre l’abonnement</button>
                </template>
                <template v-else>
                    <p>
                        Abonnement <strong class="font-semibold">{{ formule.nom }}</strong>, renouvelé le
                        {{ jourEtMois(abonnement.renouvellement) }}
                    </p>
                    <button type="button" class="lien-action" @click="resiliationOuverte = true">
                        Résilier<span class="sr-only"> l’abonnement</span>
                    </button>
                </template>
            </div>
        </section>

        <!-- Utilisation : seulement avec un abonnement -->
        <section v-if="abonnement" aria-labelledby="utilisation-titre" class="mt-12">
            <h2 id="utilisation-titre" class="titre-section">Votre utilisation</h2>
            <template v-if="questionsPosees > 0">
                <p class="mt-1 text-slate-600">
                    {{ enQuestions(questionsPosees) }} depuis le {{ jourEtMois(abonnement.depuis) }}.
                    <template v-if="estimation?.suffisant">À ce rythme, vos crédits suffiront jusqu’au {{ jourEtMois(abonnement.renouvellement) }}.</template>
                    <template v-else-if="estimation">
                        À ce rythme, vous n’aurez plus de crédits vers le {{ jourEtMois(estimation.epuisement) }}.
                    </template>
                </p>
                <GraphiqueBarres :points="points" :format="enQuestions" :colonnes="['Jour', 'Questions']" />
            </template>
            <p v-else class="mt-1 text-slate-600">Posez une première question&nbsp;: votre utilisation s’affichera ici, jour après jour.</p>
        </section>

        <section id="offres" aria-labelledby="offres-titre" class="mt-12 scroll-mt-24">
            <h2 id="offres-titre" class="titre-section">Ajouter des crédits</h2>
            <GrilleOffres
                v-model:type="typeOffre"
                :offres="offres"
                :actuelle="abonnement && !abonnement.resilie ? abonnement.code : undefined"
                class="mt-4"
                @choisir="choisir"
            />
        </section>

        <HistoriqueAchats :achats="compte.achats" class="mt-14" />
    </div>

    <PaiementDialog v-model:open="paiementOuvert" :offre="offreChoisie" @paye="surPaye" />

    <Fenetre
        v-model:open="merciOuvert"
        :titre="`${offreChoisie?.credits} crédits ajoutés`"
        :description="`Il vous reste ${compte.creditsRestants} crédits. La facture est dans vos paiements.`"
        @fermeture="focusTitre"
    >
        <CircleCheck class="absolute top-5 right-5 size-7 text-emerald-700 sm:top-6 sm:right-6" aria-hidden="true" />
        <div class="mt-6 flex gap-3">
            <button type="button" class="btn btn-texte" @click="merciOuvert = false">Fermer</button>
            <Link :href="`${chat().url}?nouvelle=1`" class="btn btn-action flex-1">Poser une question</Link>
        </div>
    </Fenetre>

    <ConfirmationDialog
        v-if="abonnement && formule"
        v-model:open="resiliationOuverte"
        :titre="`Résilier l’abonnement ${formule.nom}\u00a0?`"
        action="Résilier"
        annuler="Garder mon abonnement"
        @confirme="resilier"
    >
        Vos crédits restent utilisables jusqu’au {{ jourEtMois(abonnement.renouvellement) }}. Ensuite, ils ne seront plus renouvelés et
        vous ne paierez plus rien.
    </ConfirmationDialog>
</template>
