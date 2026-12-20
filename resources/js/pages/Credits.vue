<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { Download, MessageCircle } from '@lucide/vue';
import { ref } from 'vue';
import { toast } from 'vue-sonner';
import Apparition from '@/components/Apparition.vue';
import GrilleOffres from '@/components/GrilleOffres.vue';
import PaiementDialog from '@/components/PaiementDialog.vue';
import type { OffreChoisie } from '@/components/PaiementDialog.vue';
import { euros, offres } from '@/lib/offres';
import type { Offre, TypeOffre } from '@/lib/offres';

type Achat = {
    id: number;
    date: string;
    offre: string;
    montant: number;
};

// Petites étiquettes sous les offres
const mentions = ['1 crédit = 1 question', 'Paiement simulé', 'Sans engagement'];

// Données de démo, à remplacer par celles envoyées par le contrôleur.
const creditsRestants = ref(12);
const creditsGratuits = 3;
const achats = ref<Achat[]>([
    { id: 2, date: '10 déc. 2026', offre: 'Pack Pro', montant: 14.99 },
    { id: 1, date: '2 nov. 2026', offre: 'Pack Découverte', montant: 4.99 },
]);

const typeOffre = ref<TypeOffre>('pack');

// Achat
const paiementOuvert = ref(false);
const offreChoisie = ref<OffreChoisie | null>(null);

function choisir(offre: Offre, type: TypeOffre) {
    offreChoisie.value = {
        nom: offre.nom,
        prix: offre.prix[type],
        credits: offre.credits,
        type,
    };
    paiementOuvert.value = true;
}

// En démo : l'achat apparaît dans l'historique et le solde augmente.
function surPaye() {
    const offre = offreChoisie.value;

    if (!offre) {
        return;
    }

    const libelle = `${offre.type === 'pack' ? 'Pack' : 'Abonnement'} ${offre.nom}`;

    achats.value.unshift({
        id: Date.now(),
        date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
        offre: libelle,
        montant: offre.prix,
    });
    creditsRestants.value += offre.credits;

    toast.success(`${libelle} acheté : ${offre.credits} crédits ajoutés.`);
}
</script>

<template>
    <Head title="Crédits" />

    <div class="relative flex flex-1 flex-col gap-5 px-[clamp(16px,3.5vw,48px)] pt-4 pb-10 sm:gap-8 sm:pt-8 sm:pb-12">
        <!-- Solde : pleine largeur sur téléphone, en haut à droite sur grand écran -->
        <Apparition class="flex sm:justify-end lg:absolute lg:top-6 lg:right-[clamp(20px,3.5vw,48px)]">
            <span
                class="flex min-h-12 w-full items-center gap-3 rounded-2xl bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_60%,#26386a_100%)] px-4 py-2.5 text-sm text-[#dce4f6] shadow-[0_10px_24px_rgba(54,76,132,0.25)] sm:w-auto sm:rounded-full sm:px-[18px]"
            >
                <span aria-hidden="true" class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/12">
                    <MessageCircle class="size-[18px] text-anis" />
                </span>
                <span>
                    Il vous reste <strong class="text-base text-anis">{{ creditsRestants }} crédits</strong>,
                    dont {{ creditsGratuits }} gratuits
                </span>
            </span>
        </Apparition>

        <!-- Titre -->
        <Apparition :delai="60" as="header" class="flex flex-col items-center gap-3 text-center lg:pt-10">
            <h1 class="text-[clamp(26px,4vw,46px)] leading-tight font-bold text-balance">Choisissez votre formule</h1>
            <p class="hidden max-w-[680px] text-lg text-muted-foreground sm:block">
                Posez toutes vos questions à vos documents. Rechargez quand vous voulez, ou abonnez-vous.
            </p>
        </Apparition>

        <!-- Offres : grille partagée avec l'accueil -->
        <GrilleOffres v-model:type="typeOffre" :offres="offres" @choisir="choisir" />

        <ul class="flex flex-wrap justify-center gap-2 md:-mt-3" aria-label="Conditions">
            <li
                v-for="mention in mentions"
                :key="mention"
                class="rounded-full bg-white/70 px-3 py-1 text-[13px] text-muted-foreground"
            >
                {{ mention }}
            </li>
        </ul>

        <!-- Historique des achats -->
        <Apparition as="section" aria-labelledby="achats-titre" class="flex flex-col gap-4">
            <h2 id="achats-titre" class="text-xl font-semibold sm:text-[22px]">Historique des achats</h2>

            <!-- Téléphone : une carte par achat -->
            <ul class="flex flex-col gap-3 md:hidden">
                <li
                    v-for="achat in achats"
                    :key="achat.id"
                    class="flex flex-col gap-3 rounded-[18px] bg-white p-4 shadow-[0_8px_22px_rgba(54,76,132,0.07)] animate-in fade-in slide-in-from-top-2 duration-300 motion-reduce:animate-none"
                >
                    <div class="flex items-start justify-between gap-3">
                        <span class="text-base font-semibold">{{ achat.offre }}</span>
                        <span class="text-base font-semibold">{{ euros(achat.montant) }}</span>
                    </div>
                    <div class="flex items-center justify-between gap-3">
                        <span class="text-sm text-muted-foreground">{{ achat.date }}</span>
                        <span class="inline-flex items-center gap-2 rounded-full bg-statut-ok px-3 py-1 text-[13px] font-semibold text-statut-ok-texte">
                            <span class="size-2 rounded-full bg-[#2e8b4a]" aria-hidden="true"></span>
                            Payé
                        </span>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <a
                            v-for="format in ['PDF', 'XML']"
                            :key="format"
                            href="#"
                            :aria-label="`Télécharger la facture ${format} — ${achat.offre}`"
                            class="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] bg-background text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                        >
                            <Download class="size-4" aria-hidden="true" />
                            Facture {{ format }}
                        </a>
                    </div>
                </li>
            </ul>

            <!-- À partir de 768 px : tableau -->
            <div class="hidden overflow-x-auto rounded-[20px] bg-white shadow-[0_10px_30px_rgba(54,76,132,0.08)] md:block">
                <table class="w-full min-w-[720px] border-separate border-spacing-0 text-[15px]">
                    <thead>
                        <tr class="bg-[#f7f9fd] text-left text-[13px] font-semibold text-muted-foreground">
                            <th scope="col" class="w-[16%] border-b border-[#eef0f5] px-5 py-3.5 font-semibold">Date</th>
                            <th scope="col" class="w-[26%] border-b border-[#eef0f5] px-5 py-3.5 font-semibold">Offre</th>
                            <th scope="col" class="w-[14%] border-b border-[#eef0f5] px-5 py-3.5 font-semibold">Montant</th>
                            <th scope="col" class="w-[16%] border-b border-[#eef0f5] px-5 py-3.5 font-semibold">État</th>
                            <th scope="col" class="w-[28%] border-b border-[#eef0f5] px-5 py-3.5 text-right font-semibold">Factures</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="(achat, index) in achats"
                            :key="achat.id"
                            class="transition-colors hover:bg-[#f7f9fe] animate-in fade-in duration-300 motion-reduce:animate-none"
                        >
                            <td class="px-5 py-3.5 text-muted-foreground" :class="{ 'border-b border-[#eef0f5]': index < achats.length - 1 }">
                                {{ achat.date }}
                            </td>
                            <th scope="row" class="px-5 py-3.5 text-left font-semibold" :class="{ 'border-b border-[#eef0f5]': index < achats.length - 1 }">
                                {{ achat.offre }}
                            </th>
                            <td class="px-5 py-3.5" :class="{ 'border-b border-[#eef0f5]': index < achats.length - 1 }">
                                {{ euros(achat.montant) }}
                            </td>
                            <td class="px-5 py-3.5" :class="{ 'border-b border-[#eef0f5]': index < achats.length - 1 }">
                                <span class="inline-flex items-center gap-2 rounded-full bg-statut-ok px-3 py-1.5 text-sm font-semibold text-statut-ok-texte">
                                    <span class="size-2 rounded-full bg-[#2e8b4a]" aria-hidden="true"></span>
                                    Payé
                                </span>
                            </td>
                            <td class="px-5 py-3.5" :class="{ 'border-b border-[#eef0f5]': index < achats.length - 1 }">
                                <div class="flex justify-end gap-2">
                                    <a
                                        v-for="format in ['PDF', 'XML']"
                                        :key="format"
                                        href="#"
                                        :aria-label="`Télécharger la facture ${format} — ${achat.offre}`"
                                        class="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] bg-background px-3 text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                                    >
                                        <Download class="size-4" aria-hidden="true" />
                                        {{ format }}
                                    </a>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </Apparition>
    </div>

    <PaiementDialog v-model:open="paiementOuvert" :offre="offreChoisie" @paye="surPaye" />
</template>
