<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import {
    ChevronDown,
    FileText,
    FolderSearch,
    Pencil,
    Search,
    Trash2,
    Upload,
} from '@lucide/vue';
import { computed, onMounted, ref } from 'vue';
import { toast } from 'vue-sonner';
import Apparition from '@/components/Apparition.vue';
import DepotDialog from '@/components/DepotDialog.vue';
import ModifierDocumentDialog from '@/components/ModifierDocumentDialog.vue';
import SupprimerDocumentDialog from '@/components/SupprimerDocumentDialog.vue';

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

// « pastille » : libellé au pluriel, pour les filtres d'état
const etats: Record<Etat, { libelle: string; pastille: string; badge: string; point: string }> = {
    pret: { libelle: 'Prêt', pastille: 'Prêts', badge: 'bg-statut-ok text-statut-ok-texte', point: 'bg-[#2e8b4a]' },
    analyse: { libelle: "En cours d'analyse", pastille: 'En analyse', badge: 'bg-statut-info text-statut-info-texte', point: 'bg-marine' },
    erreur: { libelle: 'Erreur', pastille: 'Erreurs', badge: 'bg-statut-erreur text-statut-erreur-texte', point: 'bg-[#c02a3a]' },
};

// Une couleur par format, sur l'icône du document
const formats: Record<Format, string> = {
    PDF: 'bg-ciel-pale text-marine',
    DOCX: 'border border-anis-bord bg-anis text-marine-fonce',
    TXT: 'border border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]',
};

// Recherche et filtres
const recherche = ref('');
const filtreEtat = ref<'' | Etat>('');
const filtreFormat = ref('');
const filtreDate = ref('');

const compte = (etat: Etat) => documents.value.filter((d) => d.etat === etat).length;

const pastillesEtat = computed(() => [
    { valeur: '' as const, libelle: 'Tous', nombre: documents.value.length, point: '' },
    ...(Object.keys(etats) as Etat[]).map((e) => ({
        valeur: e,
        libelle: etats[e].pastille,
        nombre: compte(e),
        point: etats[e].point,
    })),
]);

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

function effacerFiltres() {
    recherche.value = '';
    filtreEtat.value = '';
    filtreFormat.value = '';
    filtreDate.value = '';
}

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

// Arrivée depuis le tableau de bord :
// /documents?depot=1 ouvre le dépôt, /documents?recherche=contrat remplit la recherche
onMounted(() => {
    const parametres = new URLSearchParams(window.location.search);

    recherche.value = parametres.get('recherche') ?? '';

    if (parametres.get('depot') === '1') {
        ouvrirDepot();
    }
});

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

// Modifier un document
const modificationOuverte = ref(false);
const documentAModifier = ref<DocumentDemo | null>(null);

function ouvrirModification(doc: DocumentDemo) {
    documentAModifier.value = doc;
    modificationOuverte.value = true;
}

// En démo : le titre et la description changent dans la liste.
function surModifie(donnees: { id: number; titre: string; description: string }) {
    const doc = documents.value.find((d) => d.id === donnees.id);

    if (!doc) {
        return;
    }

    doc.titre = donnees.titre;
    doc.description = donnees.description;
    toast.success('Document modifié.');
}

// Supprimer un document
const suppressionOuverte = ref(false);
const documentASupprimer = ref<DocumentDemo | null>(null);

function ouvrirSuppression(doc: DocumentDemo) {
    documentASupprimer.value = doc;
    suppressionOuverte.value = true;
}

// En démo : le document disparaît de la liste.
function surSupprime(id: number) {
    const doc = documents.value.find((d) => d.id === id);

    documents.value = documents.value.filter((d) => d.id !== id);

    if (doc) {
        toast.success(`« ${doc.titre} » a été supprimé.`);
    }
}
</script>

<template>
    <Head title="Mes documents" />

    <div class="flex flex-1 flex-col gap-5 px-[clamp(16px,3.5vw,48px)] pt-5 pb-8 sm:gap-6 sm:pt-7 sm:pb-10">
        <!-- Titre et bouton de dépôt -->
        <Apparition class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3">
                <h1 class="text-[clamp(26px,5vw,34px)] font-semibold">Mes documents</h1>
                <span class="rounded-full bg-white px-3 py-1 text-[15px] font-semibold text-muted-foreground shadow-[0_2px_8px_rgba(54,76,132,0.06)]">
                    {{ documents.length }}
                </span>
            </div>
            <button
                type="button"
                class="group flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-marine px-5 text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.28)] transition hover:-translate-y-0.5 hover:bg-marine-fonce sm:w-auto"
                @click="ouvrirDepot()"
            >
                <Upload class="size-[18px] text-anis transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
                Déposer un document
            </button>
        </Apparition>

        <!-- Recherche -->
        <Apparition :delai="60">
            <label
                class="flex h-[46px] w-full items-center gap-2.5 rounded-xl bg-white px-4 text-muted-foreground shadow-[0_4px_14px_rgba(54,76,132,0.06)] sm:max-w-[360px]"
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
        </Apparition>

        <!-- Filtres : pastilles d'état cliquables, puis format et date. Défilent sur téléphone, sans barre visible. -->
        <Apparition :delai="120" class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
                role="group"
                aria-label="Filtrer par état"
                class="sans-barre -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
            >
                <button
                    v-for="pastille in pastillesEtat"
                    :key="pastille.valeur"
                    type="button"
                    :aria-pressed="filtreEtat === pastille.valeur"
                    class="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-3.5 text-sm font-semibold transition"
                    :class="
                        filtreEtat === pastille.valeur
                            ? 'border-marine bg-marine text-white shadow-[0_6px_14px_rgba(54,76,132,0.25)]'
                            : 'border-[#d5ddec] bg-white text-foreground hover:border-ciel'
                    "
                    @click="filtreEtat = pastille.valeur"
                >
                    <span v-if="pastille.point" class="size-2 rounded-full" :class="pastille.point" aria-hidden="true"></span>
                    {{ pastille.libelle }}
                    <span
                        class="rounded-full px-1.5 text-xs"
                        :class="filtreEtat === pastille.valeur ? 'bg-white/20 text-white' : 'bg-ciel-pale text-marine'"
                    >
                        {{ pastille.nombre }}
                    </span>
                </button>
            </div>

            <div class="sans-barre -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                <label
                    v-for="filtre in filtres"
                    :key="filtre.nom"
                    class="relative flex h-10 shrink-0 items-center rounded-xl border-[1.5px] border-[#d5ddec] bg-white text-sm text-muted-foreground transition hover:border-ciel"
                >
                    <span class="pointer-events-none absolute left-3.5">{{ filtre.nom }}&nbsp;:</span>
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
        </Apparition>

        <!-- Liste -->
        <Apparition
            as="section"
            :delai="180"
            aria-label="Liste des documents"
            class="flex flex-col gap-4 rounded-3xl bg-white px-3 pt-3 pb-4 shadow-[0_10px_30px_rgba(54,76,132,0.08)] sm:px-6 sm:pt-5 sm:pb-6"
        >
            <ul class="flex flex-col">
                <!-- En-têtes de colonnes : grand écran seulement -->
                <li
                    aria-hidden="true"
                    class="hidden items-center gap-x-6 border-b border-[#eef0f5] px-3 pt-1 pb-3 text-[13px] font-semibold text-muted-foreground lg:flex"
                >
                    <span class="flex-[1_1_320px]">Document</span>
                    <span class="flex-[0_0_70px]">Format</span>
                    <span class="flex-[0_0_120px]">Ajouté le</span>
                    <span class="flex-[0_0_170px]">État</span>
                    <span class="ml-auto w-[150px]"></span>
                </li>

                <!--
                    Téléphone et tablette : carte (icône + titre + « PDF · date », puis état et boutons).
                    Grand écran : ligne en colonnes.
                -->
                <li
                    v-for="(doc, index) in documentsFiltres"
                    :key="doc.id"
                    class="ligne flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl px-3 py-4 transition-colors hover:bg-[#f7f9fe] lg:gap-x-6"
                    :class="{ 'border-t border-[#eef0f5]': index > 0 }"
                    :style="{ animationDelay: `${200 + index * 60}ms` }"
                >
                    <div class="flex min-w-0 flex-[1_1_100%] items-center gap-3.5 lg:flex-[1_1_320px]">
                        <span
                            class="flex size-11 shrink-0 items-center justify-center rounded-xl"
                            :class="formats[doc.format]"
                        >
                            <FileText class="size-[22px]" :stroke-width="1.8" aria-hidden="true" />
                        </span>
                        <div class="flex min-w-0 flex-col gap-[3px]">
                            <span class="text-base font-semibold">{{ doc.titre }}</span>
                            <span v-if="doc.erreur" class="text-sm text-statut-erreur-texte">{{ doc.erreur }}</span>
                            <span v-else-if="doc.description" class="text-sm text-muted-foreground">{{ doc.description }}</span>
                            <!-- Format et date sous le titre : téléphone et tablette -->
                            <span class="text-[13px] text-muted-foreground lg:hidden">
                                <span class="font-semibold tracking-[0.04em]">{{ doc.format }}</span> · {{ doc.ajouteLe }}
                            </span>
                        </div>
                    </div>

                    <span class="hidden flex-[0_0_70px] text-[13px] font-semibold tracking-[0.04em] text-muted-foreground lg:block">
                        {{ doc.format }}
                    </span>
                    <span class="hidden flex-[0_0_120px] text-sm text-muted-foreground lg:block">{{ doc.ajouteLe }}</span>

                    <div class="pl-[58px] lg:flex-[0_0_170px] lg:pl-0">
                        <span
                            class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors"
                            :class="etats[doc.etat].badge"
                        >
                            <span
                                class="size-2 rounded-full"
                                :class="[etats[doc.etat].point, { 'animate-pulse motion-reduce:animate-none': doc.etat === 'analyse' }]"
                                aria-hidden="true"
                            ></span>
                            {{ etats[doc.etat].libelle }}
                        </span>
                    </div>

                    <div class="ml-auto flex gap-1">
                        <button
                            type="button"
                            :aria-label="`Modifier ${doc.titre}`"
                            class="flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                            @click="ouvrirModification(doc)"
                        >
                            <Pencil class="size-4" aria-hidden="true" />
                            <span class="hidden sm:inline">Modifier</span>
                        </button>
                        <button
                            type="button"
                            :aria-label="`Supprimer ${doc.titre}`"
                            class="flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-statut-erreur hover:text-statut-erreur-texte"
                            @click="ouvrirSuppression(doc)"
                        >
                            <Trash2 class="size-[18px]" aria-hidden="true" />
                        </button>
                    </div>
                </li>

                <!-- Aucun résultat -->
                <li v-if="documentsFiltres.length === 0" class="flex flex-col items-center gap-3 px-3 py-10 text-center">
                    <span class="flex size-14 items-center justify-center rounded-2xl bg-ciel-pale">
                        <FolderSearch class="size-7 text-marine" aria-hidden="true" />
                    </span>
                    <span class="text-base font-semibold">Aucun document ne correspond à votre recherche</span>
                    <button
                        type="button"
                        class="h-10 cursor-pointer rounded-xl px-4 text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                        @click="effacerFiltres"
                    >
                        Effacer les filtres
                    </button>
                </li>
            </ul>

            <!-- Zone de dépôt : ouvre la fenêtre, au clic ou en y glissant un fichier -->
            <button
                type="button"
                class="group flex w-full cursor-pointer flex-wrap items-center justify-center gap-x-4 gap-y-3 rounded-[18px] border-[1.5px] border-dashed bg-[linear-gradient(135deg,#f5f8fe_0%,#fafce9_100%)] px-5 py-6 text-center transition-colors hover:border-ciel sm:py-[26px]"
                :class="survolZone ? 'border-marine' : 'border-input'"
                @click="ouvrirDepot()"
                @dragover.prevent="survolZone = true"
                @dragleave="survolZone = false"
                @drop.prevent="deposerSurZone"
            >
                <span
                    class="flex size-12 items-center justify-center rounded-[14px] bg-white shadow-[0_6px_16px_rgba(54,76,132,0.12)] transition-transform group-hover:-translate-y-1"
                    :class="{ 'scale-110': survolZone }"
                >
                    <Upload class="size-6 text-marine" aria-hidden="true" />
                </span>
                <span class="flex flex-col gap-0.5 text-center sm:text-left">
                    <span class="text-base font-semibold">
                        <span class="sm:hidden">Touchez pour <span class="text-marine underline">choisir un fichier</span></span>
                        <span class="hidden sm:inline">
                            Glissez un fichier ici, ou
                            <span class="text-marine underline">parcourez vos fichiers</span>
                        </span>
                    </span>
                    <span class="text-sm text-muted-foreground">PDF texte, DOCX ou TXT · 20 Mo maximum</span>
                </span>
            </button>
        </Apparition>
    </div>

    <DepotDialog v-model:open="depotOuvert" :fichier-depose="fichierDepose" @depose="surDepose" />
    <ModifierDocumentDialog v-model:open="modificationOuverte" :document="documentAModifier" @enregistre="surModifie" />
    <SupprimerDocumentDialog v-model:open="suppressionOuverte" :document="documentASupprimer" @supprime="surSupprime" />
</template>

<style scoped>
/* Rangées qui défilent au doigt : on garde le défilement, sans la barre grise */
.sans-barre {
    scrollbar-width: none;
}

.sans-barre::-webkit-scrollbar {
    display: none;
}

/* Chaque ligne arrive en glissant légèrement, l'une après l'autre */
.ligne {
    animation: arriver 500ms ease-out both;
}

@keyframes arriver {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: none;
    }
}

@media (prefers-reduced-motion: reduce) {
    .ligne {
        animation: none;
    }
}
</style>
