<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { Building2, Check, Download, MessageCircle, Rocket, Sprout } from '@lucide/vue';
import type { Component } from 'vue';
import { computed, ref } from 'vue';
import { toast } from 'vue-sonner';
import Apparition from '@/components/Apparition.vue';
import PaiementDialog from '@/components/PaiementDialog.vue';
import type { OffreChoisie } from '@/components/PaiementDialog.vue';

type TypeOffre = 'pack' | 'abonnement';

type Offre = {
    nom: string;
    description: string;
    credits: number;
    prix: Record<TypeOffre, number>;
    icone: Component;
    pastille: string;
    recommandee?: boolean;
};

type Achat = {
    id: number;
    date: string;
    offre: string;
    montant: number;
};

// Valeurs de démo : prix et nombres de crédits à décider avec l'équipe.
// Règle retenue : 1 crédit = 1 question.
// Chaque offre a son icône et sa couleur.
const offres: Offre[] = [
    {
        nom: 'Découverte',
        description: 'Pour essayer Sourcia sur quelques documents.',
        credits: 20,
        prix: { pack: 4.99, abonnement: 3.99 },
        icone: Sprout,
        pastille: 'bg-ciel-pale text-marine',
    },
    {
        nom: 'Pro',
        description: 'Pour un usage régulier en équipe.',
        credits: 100,
        prix: { pack: 14.99, abonnement: 11.99 },
        icone: Rocket,
        pastille: 'border border-anis-bord bg-anis text-marine-fonce',
        recommandee: true,
    },
    {
        nom: 'Entreprise',
        description: 'Pour interroger un gros volume de documents.',
        credits: 500,
        prix: { pack: 49, abonnement: 39 },
        icone: Building2,
        pastille: 'border border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]',
    },
];

const avantages = ['Réponses avec leurs sources', 'Documents PDF, DOCX et TXT', 'Factures PDF et XML'];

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

const euros = (montant: number) =>
    montant.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

const libelleBouton = computed(() => (typeOffre.value === 'pack' ? 'Choisir' : "S'abonner à"));

// Téléphone : offre sélectionnée dans la liste (Pro par défaut)
const selection = ref(offres.findIndex((o) => o.recommandee));
const offreSelectionnee = computed(() => offres[selection.value]);

// Achat
const paiementOuvert = ref(false);
const offreChoisie = ref<OffreChoisie | null>(null);

function choisir(offre: Offre) {
    offreChoisie.value = {
        nom: offre.nom,
        prix: offre.prix[typeOffre.value],
        credits: offre.credits,
        type: typeOffre.value,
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

        <!-- Titre et choix du type d'offre -->
        <Apparition :delai="60" as="header" class="flex flex-col items-center gap-3 text-center lg:pt-10">
            <h1 class="text-[clamp(26px,4vw,46px)] leading-tight font-bold text-balance">Choisissez votre formule</h1>
            <p class="hidden max-w-[680px] text-lg text-muted-foreground sm:block">
                Posez toutes vos questions à vos documents. Rechargez quand vous voulez, ou abonnez-vous.
            </p>
            <div
                role="group"
                aria-label="Type d'offre"
                class="grid w-full grid-cols-2 rounded-full bg-white/85 p-[5px] shadow-[0_4px_14px_rgba(54,76,132,0.08)] sm:mt-2 sm:flex sm:w-auto"
            >
                <button
                    v-for="type in (['pack', 'abonnement'] as const)"
                    :key="type"
                    type="button"
                    :aria-pressed="typeOffre === type"
                    class="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors sm:px-[22px] sm:text-[15px]"
                    :class="typeOffre === type ? 'bg-marine text-white shadow-[0_6px_14px_rgba(54,76,132,0.25)]' : 'text-marine hover:bg-ciel-pale'"
                    @click="typeOffre = type"
                >
                    {{ type === 'pack' ? 'Packs de crédits' : 'Abonnement mensuel' }}
                    <span
                        v-if="type === 'abonnement'"
                        class="rounded-full border border-anis-bord bg-anis px-1.5 py-0.5 text-[11px] font-bold text-marine-fonce"
                    >
                        −20&nbsp;%
                    </span>
                </button>
            </div>
        </Apparition>

        <!-- ===== Téléphone et petite tablette : offres en lignes à sélectionner, un seul bouton ===== -->
        <Apparition :delai="120" as="section" aria-label="Offres" class="flex flex-col gap-4 md:hidden">
            <div role="radiogroup" aria-label="Choisir une offre" class="flex flex-col gap-3">
                <button
                    v-for="(offre, index) in offres"
                    :key="offre.nom"
                    type="button"
                    role="radio"
                    :aria-checked="selection === index"
                    class="relative flex cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-3.5 py-3 text-left transition"
                    :class="
                        selection === index
                            ? 'border-marine bg-[#f3f6fd] shadow-[0_8px_20px_rgba(54,76,132,0.14)]'
                            : 'border-[#e3e8f2] bg-white hover:border-ciel'
                    "
                    @click="selection = index"
                >
                    <span
                        v-if="offre.recommandee"
                        class="absolute -top-2.5 right-4 rounded-full border border-anis-bord bg-anis px-2 py-0.5 text-[11px] font-bold text-marine-fonce"
                    >
                        Recommandé
                    </span>

                    <!-- Rond de sélection -->
                    <span
                        aria-hidden="true"
                        class="size-5 shrink-0 rounded-full border-marine transition-all duration-200"
                        :class="selection === index ? 'border-[6px]' : 'border-2 border-[#c9d3e6]'"
                    ></span>

                    <span aria-hidden="true" class="flex size-10 shrink-0 items-center justify-center rounded-xl" :class="offre.pastille">
                        <component :is="offre.icone" class="size-5" />
                    </span>

                    <span class="flex min-w-0 flex-1 flex-col">
                        <span class="text-base font-semibold">{{ offre.nom }}</span>
                        <span class="text-[13px] text-muted-foreground">
                            {{ offre.credits }} crédits{{ typeOffre === 'abonnement' ? ' par mois' : '' }}
                        </span>
                    </span>

                    <span :key="typeOffre" class="flex flex-col items-end animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
                        <span class="text-base font-bold">{{ euros(offre.prix[typeOffre]) }}</span>
                        <span v-if="typeOffre === 'abonnement'" class="text-xs text-muted-foreground">/ mois</span>
                    </span>
                </button>
            </div>

            <!-- Inclus dans toutes les offres -->
            <ul class="flex flex-col gap-1.5 px-1" aria-label="Inclus dans toutes les offres">
                <li v-for="avantage in avantages" :key="avantage" class="flex items-center gap-2 text-sm">
                    <Check class="size-4 shrink-0 text-marine" :stroke-width="2.6" aria-hidden="true" />
                    {{ avantage }}
                </li>
            </ul>

            <!-- Un seul bouton, qui reprend l'offre et le prix choisis -->
            <button
                type="button"
                class="flex h-[54px] cursor-pointer items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_60%,#26386a_100%)] px-4 text-base font-semibold text-white shadow-[0_12px_26px_rgba(54,76,132,0.32)] transition active:scale-[0.99]"
                @click="choisir(offreSelectionnee)"
            >
                <span :key="`${selection}-${typeOffre}`" class="animate-in fade-in duration-200 motion-reduce:animate-none">
                    {{ libelleBouton }} {{ offreSelectionnee.nom }}
                    <span class="text-anis">· {{ euros(offreSelectionnee.prix[typeOffre]) }}{{ typeOffre === 'abonnement' ? ' / mois' : '' }}</span>
                </span>
            </button>
        </Apparition>

        <!-- ===== À partir de 768 px : les trois cartes côte à côte ===== -->
        <section aria-label="Offres" class="hidden flex-wrap items-stretch justify-center gap-6 pt-3.5 md:flex">
            <Apparition
                v-for="(offre, index) in offres"
                :key="offre.nom"
                as="article"
                :delai="120 + index * 100"
                class="flex flex-[1_1_290px] flex-col gap-4"
                :class="
                    offre.recommandee
                        ? 'max-w-[360px] -translate-y-3.5 rounded-[28px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_55%,#2a3c6b_100%)] p-7 text-white shadow-[0_30px_60px_rgba(54,76,132,0.35)]'
                        : 'max-w-[340px] rounded-[26px] border border-white/95 bg-white/80 px-[26px] py-6 shadow-[0_18px_40px_rgba(54,76,132,0.12)] backdrop-blur-[14px] hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(54,76,132,0.16)]'
                "
            >
                <div class="flex items-center justify-between gap-3">
                    <span
                        aria-hidden="true"
                        class="flex size-11 items-center justify-center rounded-[13px]"
                        :class="offre.recommandee ? 'bg-white/12 text-anis' : offre.pastille"
                    >
                        <component :is="offre.icone" class="size-[22px]" />
                    </span>
                    <span
                        v-if="offre.recommandee"
                        class="rounded-full border border-anis-bord bg-anis px-3 py-1.5 text-[13px] font-bold text-marine-fonce"
                    >
                        Recommandé
                    </span>
                </div>
                <div class="flex flex-col gap-1.5">
                    <h2 class="font-semibold" :class="offre.recommandee ? 'text-[22px]' : 'text-[21px]'">{{ offre.nom }}</h2>
                    <p class="text-[15px]" :class="offre.recommandee ? 'text-[#dce4f6]' : 'text-muted-foreground'">
                        {{ offre.description }}
                    </p>
                </div>
                <!-- Le prix change avec une petite animation quand on bascule entre pack et abonnement -->
                <p :key="typeOffre" class="flex items-baseline gap-1.5 animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
                    <span class="font-bold" :class="offre.recommandee ? 'text-[44px]' : 'text-[40px]'">
                        {{ euros(offre.prix[typeOffre]) }}
                    </span>
                    <span v-if="typeOffre === 'abonnement'" class="text-[15px] opacity-80">/ mois</span>
                </p>
                <ul class="flex flex-col gap-3">
                    <li class="flex gap-2.5 text-[15px] font-semibold">
                        <Check class="size-[18px] shrink-0" :class="offre.recommandee ? 'text-anis' : 'text-marine'" :stroke-width="2.4" aria-hidden="true" />
                        {{ offre.credits }} crédits{{ typeOffre === 'abonnement' ? ' par mois' : '' }}
                    </li>
                    <li v-for="avantage in avantages" :key="avantage" class="flex items-start gap-2.5 text-[15px]">
                        <Check class="size-[18px] shrink-0" :class="offre.recommandee ? 'text-anis' : 'text-marine'" :stroke-width="2.4" aria-hidden="true" />
                        {{ avantage }}
                    </li>
                </ul>
                <button
                    type="button"
                    class="mt-auto flex cursor-pointer items-center justify-center rounded-[14px] transition hover:-translate-y-0.5"
                    :class="
                        offre.recommandee
                            ? 'h-[52px] border border-anis-bord bg-anis text-base font-bold text-marine-fonce shadow-[0_10px_22px_rgba(0,0,0,0.18)] hover:bg-[#dbe890]'
                            : 'h-[50px] bg-marine text-[15px] font-semibold text-white hover:bg-marine-fonce'
                    "
                    @click="choisir(offre)"
                >
                    {{ libelleBouton }} {{ offre.nom }}
                </button>
            </Apparition>
        </section>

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
