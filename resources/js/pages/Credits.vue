<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { Check, Download, MessageCircle } from '@lucide/vue';
import { computed, ref } from 'vue';
import { toast } from 'vue-sonner';
import PaiementDialog from '@/components/PaiementDialog.vue';
import type { OffreChoisie } from '@/components/PaiementDialog.vue';

type TypeOffre = 'pack' | 'abonnement';

type Offre = {
    nom: string;
    description: string;
    credits: number;
    prix: Record<TypeOffre, number>;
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
const offres: Offre[] = [
    { nom: 'Découverte', description: 'Pour essayer Sourcia sur quelques documents.', credits: 20, prix: { pack: 4.99, abonnement: 3.99 } },
    { nom: 'Pro', description: 'Pour un usage régulier en équipe.', credits: 100, prix: { pack: 14.99, abonnement: 11.99 }, recommandee: true },
    { nom: 'Entreprise', description: 'Pour interroger un gros volume de documents.', credits: 500, prix: { pack: 49, abonnement: 39 } },
];

const avantages = ['Réponses avec leurs sources', 'Documents PDF, DOCX et TXT', 'Factures PDF et XML'];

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

const libelleBouton = computed(() => (typeOffre.value === 'pack' ? 'Choisir' : "S'abonner à"));
</script>

<template>
    <Head title="Crédits" />

    <div class="relative flex flex-1 flex-col gap-8 px-[clamp(20px,3.5vw,48px)] pt-8 pb-12">
        <!-- Solde : en haut à droite sur grand écran, sur sa propre ligne sinon -->
        <div class="flex justify-end lg:absolute lg:top-6 lg:right-[clamp(20px,3.5vw,48px)]">
            <span
                class="flex min-h-11 items-center gap-2.5 rounded-full bg-white/85 px-[18px] text-sm text-muted-foreground shadow-[0_4px_14px_rgba(54,76,132,0.08)]"
            >
                <MessageCircle class="size-[18px] text-marine" aria-hidden="true" />
                <span>
                    Il vous reste <strong class="text-foreground">{{ creditsRestants }} crédits</strong>,
                    dont {{ creditsGratuits }} gratuits
                </span>
            </span>
        </div>

        <!-- Titre et choix du type d'offre -->
        <header class="flex flex-col items-center gap-3 text-center lg:pt-10">
            <h1 class="text-[clamp(32px,4vw,46px)] font-bold">Choisissez votre formule</h1>
            <p class="max-w-[680px] text-lg text-muted-foreground">
                Posez toutes vos questions à vos documents. Rechargez quand vous voulez, ou abonnez-vous.
            </p>
            <div
                role="group"
                aria-label="Type d'offre"
                class="mt-2 flex rounded-full bg-white/85 p-[5px] shadow-[0_4px_14px_rgba(54,76,132,0.08)]"
            >
                <button
                    v-for="type in (['pack', 'abonnement'] as const)"
                    :key="type"
                    type="button"
                    :aria-pressed="typeOffre === type"
                    class="h-11 cursor-pointer rounded-full px-[22px] text-[15px] font-semibold transition-colors"
                    :class="typeOffre === type ? 'bg-marine text-white' : 'text-marine hover:bg-ciel-pale'"
                    @click="typeOffre = type"
                >
                    {{ type === 'pack' ? 'Packs de crédits' : 'Abonnement mensuel' }}
                </button>
            </div>
        </header>

        <!-- Offres -->
        <section aria-label="Offres" class="flex flex-wrap items-stretch justify-center gap-6 pt-3.5">
            <article
                v-for="offre in offres"
                :key="offre.nom"
                class="flex flex-[1_1_290px] flex-col gap-4"
                :class="
                    offre.recommandee
                        ? 'max-w-[360px] rounded-[28px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_55%,#2a3c6b_100%)] px-7 py-7 text-white shadow-[0_30px_60px_rgba(54,76,132,0.35)] md:-translate-y-3.5'
                        : 'max-w-[340px] rounded-[26px] border border-white/95 bg-white/80 px-[26px] py-6 shadow-[0_18px_40px_rgba(54,76,132,0.12)] backdrop-blur-[14px]'
                "
            >
                <span
                    v-if="offre.recommandee"
                    class="self-start rounded-full bg-anis px-3 py-1.5 text-[13px] font-bold text-marine-fonce"
                >
                    Recommandé
                </span>
                <div class="flex flex-col gap-1.5">
                    <h2 class="font-semibold" :class="offre.recommandee ? 'text-[22px]' : 'text-[21px]'">{{ offre.nom }}</h2>
                    <p class="text-[15px]" :class="offre.recommandee ? 'text-[#dce4f6]' : 'text-muted-foreground'">
                        {{ offre.description }}
                    </p>
                </div>
                <p class="flex items-baseline gap-1.5">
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
                    class="mt-auto flex cursor-pointer items-center justify-center rounded-[14px]"
                    :class="
                        offre.recommandee
                            ? 'h-[52px] bg-anis text-base font-bold text-marine-fonce shadow-[0_10px_22px_rgba(0,0,0,0.18)] hover:bg-[#dbe890]'
                            : 'h-[50px] bg-marine text-[15px] font-semibold text-white hover:bg-marine-fonce'
                    "
                    @click="choisir(offre)"
                >
                    {{ libelleBouton }} {{ offre.nom }}
                </button>
            </article>
        </section>

        <p class="-mt-3 text-center text-sm text-muted-foreground">
            1 crédit = 1 question · Paiement simulé · Facture PDF et XML après chaque achat · Sans engagement
        </p>

        <!-- Historique des achats -->
        <section aria-labelledby="achats-titre" class="flex flex-col gap-4">
            <h2 id="achats-titre" class="text-[22px] font-semibold">Historique des achats</h2>
            <div class="overflow-x-auto rounded-[20px] bg-white shadow-[0_10px_30px_rgba(54,76,132,0.08)]">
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
                        <tr v-for="(achat, index) in achats" :key="achat.id">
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
                                        class="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] bg-background px-3 text-sm font-semibold text-marine hover:bg-ciel-pale"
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
        </section>
    </div>

    <PaiementDialog v-model:open="paiementOuvert" :offre="offreChoisie" @paye="surPaye" />
</template>
