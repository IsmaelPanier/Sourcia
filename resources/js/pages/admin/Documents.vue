<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { FileText, FolderSearch, Trash2 } from '@lucide/vue';
import { computed, onMounted, ref } from 'vue';
import { toast } from 'vue-sonner';
import Apparition from '@/components/Apparition.vue';
import ChampRecherche from '@/components/ChampRecherche.vue';
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import FiltreListe from '@/components/FiltreListe.vue';
import PastillesFiltre from '@/components/PastillesFiltre.vue';
import { accord, normaliser } from '@/lib/texte';

type Etat = 'pret' | 'analyse' | 'erreur';
type Format = 'PDF' | 'DOCX' | 'TXT';

type DocumentAdmin = {
    id: number;
    titre: string;
    description: string;
    proprietaire: string;
    format: Format;
    ajouteLe: string;
    etat: Etat;
    erreur?: string;
};

// Données de démo, à remplacer par celles envoyées par le contrôleur.
const documents = ref<DocumentAdmin[]>([
    { id: 12, titre: 'Notice de sécurité', description: "Consignes d'évacuation", proprietaire: 'Bruno', format: 'PDF', ajouteLe: '18 déc. 2026', etat: 'pret' },
    { id: 11, titre: 'Devis rénovation des bureaux', description: '', proprietaire: 'Farid Benali', format: 'PDF', ajouteLe: '16 déc. 2026', etat: 'erreur', erreur: 'Le fichier est protégé par un mot de passe.' },
    { id: 10, titre: 'Procédure de remboursement', description: 'Notes de frais et justificatifs', proprietaire: 'Alice', format: 'TXT', ajouteLe: '16 déc. 2026', etat: 'pret' },
    { id: 9, titre: 'Modèle de contrat de travail', description: 'Contrat type CDI', proprietaire: 'Alice', format: 'PDF', ajouteLe: '15 déc. 2026', etat: 'pret' },
    { id: 8, titre: 'Compte rendu de réunion', description: 'Réunion du 11 décembre', proprietaire: 'Farid Benali', format: 'DOCX', ajouteLe: '12 déc. 2026', etat: 'pret' },
    { id: 7, titre: 'Règlement intérieur', description: 'Version en vigueur', proprietaire: 'Alice', format: 'DOCX', ajouteLe: '12 déc. 2026', etat: 'analyse' },
    { id: 6, titre: "Guide d'accueil", description: 'Pour les nouveaux salariés', proprietaire: 'Emma Rousseau', format: 'DOCX', ajouteLe: '7 déc. 2026', etat: 'pret' },
    { id: 5, titre: 'Facture fournisseur', description: '', proprietaire: 'Alice', format: 'PDF', ajouteLe: '28 nov. 2026', etat: 'erreur', erreur: 'Aucun texte trouvé\u00a0: ce PDF est peut-être scanné.' },
    { id: 4, titre: 'Conditions générales de vente', description: 'Mises à jour en 2026', proprietaire: 'Claire Martin', format: 'PDF', ajouteLe: '24 nov. 2026', etat: 'pret' },
    { id: 3, titre: 'Contrat de maintenance', description: 'Parc informatique', proprietaire: 'Claire Martin', format: 'PDF', ajouteLe: '20 nov. 2026', etat: 'pret' },
    { id: 2, titre: 'Charte du télétravail', description: 'Règles et jours autorisés', proprietaire: 'Bruno', format: 'DOCX', ajouteLe: '9 nov. 2026', etat: 'pret' },
    { id: 1, titre: 'Liste des contacts utiles', description: '', proprietaire: 'Bruno', format: 'TXT', ajouteLe: '3 nov. 2026', etat: 'pret' },
]);

// Mêmes libellés et mêmes couleurs que la page Documents de l'utilisateur
const etats: Record<Etat, { libelle: string; pastille: string; badge: string; point: string }> = {
    pret: { libelle: 'Prêt', pastille: 'Prêts', badge: 'bg-statut-ok text-statut-ok-texte', point: 'bg-[#2e8b4a]' },
    analyse: { libelle: "En cours d'analyse", pastille: 'En analyse', badge: 'bg-statut-info text-statut-info-texte', point: 'bg-marine' },
    erreur: { libelle: 'Erreur', pastille: 'Erreurs', badge: 'bg-statut-erreur text-statut-erreur-texte', point: 'bg-[#c02a3a]' },
};

const formats: Record<Format, string> = {
    PDF: 'bg-ciel-pale text-marine',
    DOCX: 'border border-anis-bord bg-anis text-marine-fonce',
    TXT: 'border border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]',
};

const optionsFormat = [
    { valeur: '', libelle: 'Tous' },
    ...Object.keys(formats).map((format) => ({ valeur: format, libelle: format })),
];

// Recherche et filtres
const recherche = ref('');
const filtreEtat = ref<'' | Etat>('');
const filtreFormat = ref('');

const pastilles = computed(() => [
    { valeur: '' as const, libelle: 'Tous', nombre: documents.value.length, point: '' },
    ...(Object.keys(etats) as Etat[]).map((etat) => ({
        valeur: etat,
        libelle: etats[etat].pastille,
        nombre: documents.value.filter((d) => d.etat === etat).length,
        point: etats[etat].point,
    })),
]);

const resultats = computed(() =>
    documents.value.filter(
        (d) =>
            normaliser(`${d.titre} ${d.proprietaire}`).includes(normaliser(recherche.value)) &&
            (filtreEtat.value === '' || d.etat === filtreEtat.value) &&
            (filtreFormat.value === '' || d.format === filtreFormat.value),
    ),
);

function effacerFiltres() {
    recherche.value = '';
    filtreEtat.value = '';
    filtreFormat.value = '';
}

// Arrivée depuis l'aperçu : /admin/documents?etat=erreur
onMounted(() => {
    const etat = new URLSearchParams(window.location.search).get('etat');

    if (etat === 'pret' || etat === 'analyse' || etat === 'erreur') {
        filtreEtat.value = etat;
    }
});

// Suppression
const confirmationOuverte = ref(false);
const choisi = ref<DocumentAdmin | null>(null);
const titreListe = ref<HTMLElement | null>(null);

function demander(doc: DocumentAdmin) {
    choisi.value = doc;
    confirmationOuverte.value = true;
}

// En démo : la liste change seulement jusqu'au rechargement de la page.
function supprimer() {
    const doc = choisi.value;

    if (!doc) {
        return;
    }

    documents.value = documents.value.filter((d) => d.id !== doc.id);
    toast.success(`«\u00a0${doc.titre}\u00a0» est supprimé.`);
}

// Le bouton a disparu avec sa ligne : le focus revient au titre de la liste
function replacerFocus(evenement: Event) {
    if (!documents.value.some((d) => d.id === choisi.value?.id)) {
        evenement.preventDefault();
        titreListe.value?.focus({ preventScroll: true });
    }
}
</script>

<template>
    <Head title="Documents - Administration" />

    <div class="flex flex-col gap-4">
        <h2 ref="titreListe" tabindex="-1" class="sr-only">Documents de tous les utilisateurs</h2>

        <!-- Recherche et filtres -->
        <Apparition class="flex flex-col gap-3 xl:flex-row xl:items-center">
            <ChampRecherche v-model="recherche" libelle="Rechercher par titre ou propriétaire" class="xl:mr-auto xl:max-w-[360px]" />
            <div class="flex flex-wrap items-center gap-2">
                <PastillesFiltre v-model="filtreEtat" libelle="Filtrer par état" :options="pastilles" />
                <FiltreListe v-model="filtreFormat" libelle="Format" :options="optionsFormat" />
            </div>
        </Apparition>

        <!-- Nombre de résultats, annoncé aux lecteurs d'écran -->
        <p aria-live="polite" class="sr-only">
            {{ resultats.length }} {{ accord(resultats.length, 'document affiché', 'documents affichés') }}
        </p>

        <!-- Liste : cartes sur téléphone et tablette, colonnes à partir de 1280 px -->
        <Apparition :delai="80" class="xl:rounded-3xl xl:bg-white xl:px-6 xl:pt-5 xl:pb-3 xl:shadow-[0_10px_30px_rgba(54,76,132,0.08)]">
            <div
                v-if="resultats.length > 0"
                aria-hidden="true"
                class="hidden items-center gap-x-4 border-b border-[#eef0f5] px-3 pt-1 pb-3 text-[13px] font-semibold text-muted-foreground xl:flex"
            >
                <span class="flex-1">Document</span>
                <span class="w-[150px]">Propriétaire</span>
                <span class="w-[70px]">Format</span>
                <span class="w-[110px]">Ajouté le</span>
                <span class="w-[170px]">État</span>
                <span class="w-11"></span>
            </div>

            <ul v-if="resultats.length > 0" class="grid gap-3 md:grid-cols-2 xl:grid-cols-1 xl:gap-0">
                <li
                    v-for="doc in resultats"
                    :key="doc.id"
                    class="relative flex min-w-0 flex-col gap-3 rounded-[18px] bg-white p-4 shadow-[0_8px_22px_rgba(54,76,132,0.07)] transition-colors xl:flex-row xl:items-center xl:gap-4 xl:rounded-2xl xl:px-3 xl:py-3.5 xl:shadow-none xl:hover:bg-[#f7f9fe]"
                >
                    <div class="flex min-w-0 items-start gap-3.5 pr-12 xl:flex-1 xl:items-center xl:pr-0">
                        <span
                            aria-hidden="true"
                            class="flex size-11 shrink-0 items-center justify-center rounded-xl"
                            :class="formats[doc.format]"
                        >
                            <FileText class="size-[22px]" :stroke-width="1.8" />
                        </span>
                        <div class="flex min-w-0 flex-col gap-0.5">
                            <span class="text-base font-semibold wrap-anywhere">{{ doc.titre }}</span>
                            <span v-if="doc.erreur" class="text-sm text-statut-erreur-texte">{{ doc.erreur }}</span>
                            <span v-else-if="doc.description" class="text-sm text-muted-foreground">{{ doc.description }}</span>
                        </div>
                    </div>

                    <!-- Carte : tout sur une ligne sous le titre. Colonnes sur grand écran. -->
                    <div class="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground xl:contents">
                        <span class="order-2 xl:order-none xl:w-[150px]">
                            <span class="xl:sr-only">Propriétaire&nbsp;: </span>
                            <span class="font-semibold text-foreground">{{ doc.proprietaire }}</span>
                        </span>
                        <span class="order-3 text-[13px] font-semibold tracking-[0.04em] xl:order-none xl:w-[70px]">{{ doc.format }}</span>
                        <span class="order-4 xl:order-none xl:w-[110px]">
                            <span class="sr-only">Ajouté le </span>{{ doc.ajouteLe }}
                        </span>
                        <!-- Sur les cartes, l'état a sa propre ligne -->
                        <span class="order-1 basis-full xl:order-none xl:w-[170px] xl:basis-auto">
                            <span
                                class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[13px] font-semibold"
                                :class="etats[doc.etat].badge"
                            >
                                <span
                                    aria-hidden="true"
                                    class="size-2 rounded-full"
                                    :class="[etats[doc.etat].point, { 'animate-pulse motion-reduce:animate-none': doc.etat === 'analyse' }]"
                                ></span>
                                {{ etats[doc.etat].libelle }}
                            </span>
                        </span>
                    </div>

                    <button
                        type="button"
                        :aria-label="`Supprimer «\u00a0${doc.titre}\u00a0»`"
                        title="Supprimer"
                        class="absolute top-3 right-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-statut-erreur hover:text-statut-erreur-texte xl:static"
                        @click="demander(doc)"
                    >
                        <Trash2 class="size-[18px]" aria-hidden="true" />
                    </button>
                </li>
            </ul>

            <!-- Aucun résultat -->
            <div v-else class="flex flex-col items-center gap-3 rounded-3xl bg-white px-4 py-10 text-center">
                <span aria-hidden="true" class="flex size-14 items-center justify-center rounded-2xl bg-ciel-pale">
                    <FolderSearch class="size-7 text-marine" />
                </span>
                <p class="text-base font-semibold">Aucun document ne correspond à votre recherche</p>
                <button
                    type="button"
                    class="h-11 cursor-pointer rounded-xl px-4 text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                    @click="effacerFiltres"
                >
                    Afficher tous les documents
                </button>
            </div>
        </Apparition>
    </div>

    <ConfirmationDialog
        v-model:open="confirmationOuverte"
        :titre="'Supprimer ce document\u00a0?'"
        action="Supprimer"
        :icone="Trash2"
        ton="danger"
        @confirme="supprimer"
        @fermeture="replacerFocus"
    >
        <template v-if="choisi">
            «&nbsp;<strong class="text-foreground">{{ choisi.titre }}</strong>&nbsp;», déposé par {{ choisi.proprietaire }},
            sera supprimé définitivement. Sourcia ne pourra plus s'en servir pour répondre à ses questions.
        </template>
    </ConfirmationDialog>
</template>
