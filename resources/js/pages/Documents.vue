<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import {
    ChevronDown,
    FileText,
    MessageCircle,
    Pencil,
    Search,
    Trash2,
    Upload,
} from '@lucide/vue';
import { computed, ref } from 'vue';
import { toast } from 'vue-sonner';
import DepotDialog from '@/components/DepotDialog.vue';

type Etat = 'pret' | 'analyse' | 'erreur';
type Format = 'PDF' | 'DOCX' | 'TXT';

type DocumentDemo = {
    id: number;
    titre: string;
    description: string;
    format: Format;
    ajouteLe: string;
    mois: string;
    etat: Etat;
    erreur?: string;
};

// Données de démo, à remplacer par celles envoyées par le contrôleur.
const documents = ref<DocumentDemo[]>([
    { id: 1, titre: 'Procédure de remboursement', description: 'Notes de frais et justificatifs', format: 'TXT', ajouteLe: '16 déc. 2026', mois: '2026-12', etat: 'pret' },
    { id: 2, titre: 'Modèle de contrat de travail', description: 'Contrat type CDI', format: 'PDF', ajouteLe: '15 déc. 2026', mois: '2026-12', etat: 'pret' },
    { id: 3, titre: 'Règlement intérieur', description: 'Version en vigueur', format: 'DOCX', ajouteLe: '12 déc. 2026', mois: '2026-12', etat: 'analyse' },
    { id: 4, titre: 'Facture fournisseur', description: '', format: 'PDF', ajouteLe: '28 nov. 2026', mois: '2026-11', etat: 'erreur', erreur: 'Aucun texte trouvé : ce PDF est peut-être scanné.' },
]);
const questionsRestantes = 12;

const etats: Record<Etat, { libelle: string; badge: string; point: string }> = {
    pret: { libelle: 'Prêt', badge: 'bg-statut-ok text-statut-ok-texte', point: 'bg-[#2e8b4a]' },
    analyse: { libelle: "En cours d'analyse", badge: 'bg-statut-info text-statut-info-texte', point: 'bg-marine' },
    erreur: { libelle: 'Erreur', badge: 'bg-statut-erreur text-statut-erreur-texte', point: 'bg-[#c02a3a]' },
};

// Recherche et filtres
const recherche = ref('');
const filtreEtat = ref<'' | Etat>('');
const filtreFormat = ref('');
const filtreDate = ref('');

const moisDisponibles = computed(() => [...new Set(documents.value.map((d) => d.mois))]);
const nomMois = (mois: string) =>
    new Date(`${mois}-01`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

const documentsFiltres = computed(() =>
    documents.value.filter(
        (d) =>
            d.titre.toLowerCase().includes(recherche.value.trim().toLowerCase()) &&
            (filtreEtat.value === '' || d.etat === filtreEtat.value) &&
            (filtreFormat.value === '' || d.format === filtreFormat.value) &&
            (filtreDate.value === '' || d.mois === filtreDate.value),
    ),
);

const filtres = computed(() => [
    {
        nom: 'État',
        modele: filtreEtat,
        options: [
            { valeur: '', libelle: 'Tous' },
            ...(Object.keys(etats) as Etat[]).map((e) => ({ valeur: e, libelle: etats[e].libelle })),
        ],
    },
    {
        nom: 'Format',
        modele: filtreFormat,
        options: [
            { valeur: '', libelle: 'Tous' },
            { valeur: 'PDF', libelle: 'PDF' },
            { valeur: 'DOCX', libelle: 'DOCX' },
            { valeur: 'TXT', libelle: 'TXT' },
        ],
    },
    {
        nom: 'Date',
        modele: filtreDate,
        options: [
            { valeur: '', libelle: 'Toutes' },
            ...moisDisponibles.value.map((m) => ({ valeur: m, libelle: nomMois(m) })),
        ],
    },
]);

// Fenêtre de dépôt
const depotOuvert = ref(false);
const fichierDepose = ref<File | null>(null);
const survolZone = ref(false);

function ouvrirDepot(fichier: File | null = null) {
    fichierDepose.value = fichier;
    depotOuvert.value = true;
}

function deposerSurZone(e: DragEvent) {
    survolZone.value = false;
    ouvrirDepot(e.dataTransfer?.files[0] ?? null);
}

// En démo : le document apparaît en haut de la liste, « En cours d'analyse ».
function surDepose(donnees: { fichier: File; titre: string; description: string }) {
    const maintenant = new Date();

    documents.value.unshift({
        id: Date.now(),
        titre: donnees.titre,
        description: donnees.description,
        format: (donnees.fichier.name.split('.').pop()?.toUpperCase() ?? 'TXT') as Format,
        ajouteLe: maintenant.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
        mois: `${maintenant.getFullYear()}-${String(maintenant.getMonth() + 1).padStart(2, '0')}`,
        etat: 'analyse',
    });

    toast.success(`« ${donnees.titre} » a été déposé. Analyse en cours.`);
}
</script>

<template>
    <Head title="Mes documents" />

    <div class="flex flex-1 flex-col gap-6 px-[clamp(20px,3.5vw,48px)] pt-7 pb-10">
        <!-- Recherche et questions restantes -->
        <div class="flex flex-wrap items-center justify-between gap-4">
            <label
                class="flex h-[46px] flex-[0_1_360px] items-center gap-2.5 rounded-xl bg-white px-4 text-muted-foreground shadow-[0_4px_14px_rgba(54,76,132,0.06)]"
            >
                <Search class="size-[18px]" aria-hidden="true" />
                <span class="sr-only">Rechercher par titre</span>
                <input
                    v-model="recherche"
                    type="search"
                    placeholder="Rechercher par titre…"
                    class="min-w-0 flex-1 bg-transparent text-[15px] text-foreground"
                />
            </label>
            <a
                href="#"
                class="flex min-h-11 items-center gap-2.5 rounded-full bg-white px-4 text-sm text-muted-foreground shadow-[0_4px_14px_rgba(54,76,132,0.06)]"
            >
                <MessageCircle class="size-[18px] text-marine" aria-hidden="true" />
                Questions restantes :
                <span class="font-bold text-foreground">{{ questionsRestantes }}</span>
                <span class="font-semibold text-marine underline">Recharger</span>
            </a>
        </div>

        <!-- Titre et filtres -->
        <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-3">
                <h1 class="text-[34px] font-semibold">Mes documents</h1>
                <span class="rounded-full bg-white px-3 py-1 text-[15px] font-semibold text-muted-foreground">
                    {{ documents.length }}
                </span>
            </div>
            <div class="flex flex-wrap gap-2.5">
                <label
                    v-for="filtre in filtres"
                    :key="filtre.nom"
                    class="relative flex h-11 items-center rounded-xl border-[1.5px] border-[#d5ddec] bg-white text-sm text-muted-foreground"
                >
                    <span class="pointer-events-none absolute left-3.5">{{ filtre.nom }} :</span>
                    <select
                        v-model="filtre.modele.value"
                        class="h-full cursor-pointer appearance-none rounded-xl bg-transparent pr-9 font-semibold text-foreground"
                        :style="{ paddingLeft: `${filtre.nom.length * 8 + 26}px` }"
                    >
                        <option v-for="option in filtre.options" :key="option.valeur" :value="option.valeur">
                            {{ option.libelle }}
                        </option>
                    </select>
                    <ChevronDown class="pointer-events-none absolute right-3.5 size-3.5" aria-hidden="true" />
                </label>
            </div>
        </div>

        <!-- Liste -->
        <section
            aria-label="Liste des documents"
            class="flex flex-col gap-4 rounded-3xl bg-white px-6 pt-5 pb-6 shadow-[0_10px_30px_rgba(54,76,132,0.08)]"
        >
            <ul class="flex flex-col">
                <li
                    aria-hidden="true"
                    class="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[#eef0f5] px-2 pt-1 pb-3 text-[13px] font-semibold text-muted-foreground"
                >
                    <span class="flex-[1_1_320px]">Document</span>
                    <span class="flex-[0_0_70px]">Format</span>
                    <span class="flex-[0_0_120px]">Ajouté le</span>
                    <span class="flex-[0_0_170px]">État</span>
                    <span class="ml-auto w-[150px]"></span>
                </li>

                <li
                    v-for="(doc, index) in documentsFiltres"
                    :key="doc.id"
                    class="flex flex-wrap items-center gap-x-6 gap-y-3 px-2 py-4"
                    :class="{ 'border-t border-[#eef0f5]': index > 0 }"
                >
                    <div class="flex min-w-0 flex-[1_1_320px] items-center gap-3.5">
                        <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                            <FileText class="size-[22px]" :stroke-width="1.8" aria-hidden="true" />
                        </span>
                        <div class="flex min-w-0 flex-col gap-[3px]">
                            <span class="text-base font-semibold">{{ doc.titre }}</span>
                            <span v-if="doc.erreur" class="text-sm text-statut-erreur-texte">{{ doc.erreur }}</span>
                            <span v-else-if="doc.description" class="text-sm text-muted-foreground">{{ doc.description }}</span>
                        </div>
                    </div>
                    <span class="flex-[0_0_70px] text-[13px] font-semibold tracking-[0.04em] text-muted-foreground">
                        {{ doc.format }}
                    </span>
                    <span class="flex-[0_0_120px] text-sm text-muted-foreground">{{ doc.ajouteLe }}</span>
                    <div class="flex-[0_0_170px]">
                        <span
                            class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold"
                            :class="etats[doc.etat].badge"
                        >
                            <span class="size-2 rounded-full" :class="etats[doc.etat].point" aria-hidden="true"></span>
                            {{ etats[doc.etat].libelle }}
                        </span>
                    </div>
                    <div class="ml-auto flex gap-1">
                        <button
                            type="button"
                            :aria-label="`Modifier ${doc.titre}`"
                            class="flex h-11 cursor-pointer items-center gap-1.5 rounded-[10px] px-3.5 text-sm font-semibold text-marine hover:bg-ciel-pale"
                        >
                            <Pencil class="size-4" aria-hidden="true" />
                            Modifier
                        </button>
                        <button
                            type="button"
                            :aria-label="`Supprimer ${doc.titre}`"
                            class="flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-muted-foreground hover:bg-statut-erreur hover:text-statut-erreur-texte"
                        >
                            <Trash2 class="size-[18px]" aria-hidden="true" />
                        </button>
                    </div>
                </li>

                <li
                    v-if="documentsFiltres.length === 0"
                    class="px-2 py-8 text-center text-[15px] text-muted-foreground"
                >
                    Aucun document ne correspond à votre recherche.
                </li>
            </ul>

            <!-- Zone de dépôt : ouvre la fenêtre, au clic ou en y glissant un fichier -->
            <button
                type="button"
                class="flex w-full cursor-pointer flex-wrap items-center justify-center gap-x-4 gap-y-3 rounded-[18px] border-[1.5px] border-dashed bg-[#fafbfd] px-5 py-[26px] text-center transition-colors hover:border-ciel"
                :class="survolZone ? 'border-marine' : 'border-input'"
                @click="ouvrirDepot()"
                @dragover.prevent="survolZone = true"
                @dragleave="survolZone = false"
                @drop.prevent="deposerSurZone"
            >
                <span class="flex size-12 items-center justify-center rounded-[14px] bg-muted">
                    <Upload class="size-6 text-marine" aria-hidden="true" />
                </span>
                <span class="flex flex-col gap-0.5 text-left">
                    <span class="text-base font-semibold">
                        Glissez un fichier ici, ou
                        <span class="text-marine underline">parcourez vos fichiers</span>
                    </span>
                    <span class="text-sm text-muted-foreground">PDF texte, DOCX ou TXT · 20 Mo maximum</span>
                </span>
            </button>
        </section>
    </div>

    <DepotDialog v-model:open="depotOuvert" :fichier-depose="fichierDepose" @depose="surDepose" />
</template>
