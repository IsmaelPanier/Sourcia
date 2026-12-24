<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { useEventListener } from '@vueuse/core';
import { CircleAlert, CircleCheck, FileUp, LoaderCircle, Pencil, Trash2, Upload } from '@lucide/vue';
import { computed, nextTick, onMounted, ref } from 'vue';
import { toast } from 'vue-sonner';
import ChampRecherche from '@/components/ChampRecherche.vue';
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import DepotDialog from '@/components/DepotDialog.vue';
import MenuOptions from '@/components/MenuOptions.vue';
import ModifierDocumentDialog from '@/components/ModifierDocumentDialog.vue';
import TitreGroupe from '@/components/TitreGroupe.vue';
import TuileFormat from '@/components/TuileFormat.vue';
import { aujourdhui, jourCourt } from '@/lib/dates';
import { analyserDocument, documentsDemo, trouverDocument } from '@/lib/documentsDemo';
import type { DocumentDemo, FormatDocument } from '@/lib/documentsDemo';
import { accord, normaliser } from '@/lib/texte';

// Du plus urgent au moins urgent
const groupes = [
    { etat: 'erreur', titre: 'À vérifier', icone: CircleAlert, ton: 'text-red-700' },
    { etat: 'analyse', titre: 'En cours d’analyse', icone: LoaderCircle, ton: 'text-amber-700' },
    { etat: 'pret', titre: 'Prêts à être interrogés', icone: CircleCheck, ton: 'text-emerald-700' },
] as const;

const total = computed(() => documentsDemo.length);
const resume = computed(() => {
    const erreurs = documentsDemo.filter((d) => d.etat === 'erreur').length;

    if (total.value === 0) {
        return 'Sourcia répond uniquement à partir des documents que vous déposez.';
    }

    return `${total.value} ${accord(total.value, 'document', 'documents')}${erreurs > 0 ? `, dont ${erreurs} à vérifier` : ''}`;
});

// Recherche
const recherche = ref('');
const resultats = computed(() =>
    documentsDemo.filter((d) => normaliser(`${d.titre} ${d.description}`).includes(normaliser(recherche.value))),
);

// Une longue liste de documents prêts est coupée : on en montre 6, puis le reste à la demande
const APERCU = 6;
const toutVoir = ref(false);
const liste = ref<HTMLElement | null>(null);

const groupesAffiches = computed(() =>
    groupes
        .map((groupe) => {
            const documents = resultats.value.filter((d) => d.etat === groupe.etat);
            const couper = groupe.etat === 'pret' && !toutVoir.value && recherche.value.trim() === '' && documents.length > APERCU + 1;

            return { ...groupe, nombre: documents.length, documents: couper ? documents.slice(0, APERCU) : documents };
        })
        .filter((groupe) => groupe.nombre > 0),
);

async function afficherTout() {
    const premiereLigne = groupesAffiches.value.at(-1)?.documents.at(-1)?.id;
    toutVoir.value = true;
    await nextTick();
    // Le bouton a disparu : le focus passe à la première ligne ajoutée
    liste.value?.querySelector<HTMLElement>(`[data-id="${premiereLigne}"] + li button`)?.focus({ preventScroll: true });
}

const titrePage = ref<HTMLElement | null>(null);
const focusTitre = () => titrePage.value?.focus({ preventScroll: true });

function effacerRecherche() {
    recherche.value = '';
    focusTitre();
}

function reessayer(document: DocumentDemo) {
    analyserDocument(document);
    toast.info('Nouvelle analyse en cours.');
    // Le bouton disparaît avec sa ligne
    focusTitre();
}

// Fenêtre de dépôt, avec le fichier s'il a été glissé sur la page
const depotOuvert = ref(false);
const fichierDepose = ref<File | null>(null);

function ouvrirDepot(fichier: File | null = null) {
    fichierDepose.value = fichier;
    depotOuvert.value = true;
}

// En démo : le document arrive en haut de la liste, puis son analyse se termine.
function surDepose({ fichier, titre }: { fichier: File; titre: string }) {
    documentsDemo.unshift({
        id: Date.now(),
        titre,
        description: '',
        format: (fichier.name.split('.').pop()?.toUpperCase() ?? 'TXT') as FormatDocument,
        ajouteLe: aujourdhui(),
        etat: 'analyse',
    });
    recherche.value = '';
    toast.success('Document déposé. L’analyse a commencé.');
    analyserDocument(documentsDemo[0]);
}

// Glisser un fichier n'importe où sur la page
const survol = ref(false);
let profondeur = 0;
const contientFichier = (e: DragEvent) => e.dataTransfer?.types.includes('Files') ?? false;

useEventListener('dragenter', (e: DragEvent) => {
    if (contientFichier(e)) {
        profondeur++;
        survol.value = !depotOuvert.value;
    }
});
useEventListener('dragleave', (e: DragEvent) => {
    if (contientFichier(e) && --profondeur <= 0) {
        profondeur = 0;
        survol.value = false;
    }
});
useEventListener('dragover', (e: DragEvent) => contientFichier(e) && e.preventDefault());
useEventListener('drop', (e: DragEvent) => {
    if (!contientFichier(e)) {
        return;
    }

    e.preventDefault();
    profondeur = 0;
    survol.value = false;

    if (!depotOuvert.value) {
        ouvrirDepot(e.dataTransfer?.files[0] ?? null);
    }
});

// Modifier et supprimer
const choisi = ref<DocumentDemo | null>(null);
const modificationOuverte = ref(false);
const suppressionOuverte = ref(false);

const options = (document: DocumentDemo) => [
    {
        texte: 'Modifier',
        icone: Pencil,
        action: () => {
            choisi.value = document;
            modificationOuverte.value = true;
        },
    },
    {
        texte: 'Supprimer',
        icone: Trash2,
        danger: true,
        action: () => {
            choisi.value = document;
            suppressionOuverte.value = true;
        },
    },
];

// En démo : la liste change seulement jusqu'au rechargement de la page.
function surModifie({ id, titre, description }: { id: number; titre: string; description: string }) {
    const document = trouverDocument(id);

    if (document) {
        Object.assign(document, { titre, description });
        toast.success('Modifications enregistrées.');
    }
}

function supprimer() {
    const index = documentsDemo.findIndex((d) => d.id === choisi.value?.id);

    if (index >= 0) {
        documentsDemo.splice(index, 1);
        toast.success('Document supprimé.');
    }
}

// La ligne a disparu avec son bouton : le focus revient au titre de la page
function replacerFocus(evenement: Event) {
    if (choisi.value && !trouverDocument(choisi.value.id)) {
        evenement.preventDefault();
        focusTitre();
    }
}

// Arrivée depuis une autre page : /documents?depot=1 ouvre le dépôt, /documents?recherche=contrat remplit la recherche
onMounted(() => {
    const parametres = new URLSearchParams(window.location.search);
    recherche.value = parametres.get('recherche') ?? '';

    if (parametres.get('depot') === '1') {
        ouvrirDepot();
    }
});
</script>

<template>
    <Head title="Documents" />

    <div class="page">
        <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
            <div>
                <h1 ref="titrePage" tabindex="-1" class="titre-page">Documents</h1>
                <p class="mt-2 text-[17px] text-slate-600">{{ resume }}</p>
            </div>
            <button v-if="total > 0" type="button" class="btn btn-action max-sm:w-full" @click="ouvrirDepot()">
                <Upload class="size-5" aria-hidden="true" />
                Déposer un document
            </button>
        </div>

        <!-- Aucun document : une seule chose à faire -->
        <button
            v-if="total === 0"
            type="button"
            class="depot mt-10 flex w-full flex-col items-center rounded-2xl bg-white/85 px-6 py-14 text-center sm:py-20"
            @click="ouvrirDepot()"
        >
            <span class="degrade-marque grid size-12 place-items-center rounded-xl text-white">
                <FileUp class="size-6" aria-hidden="true" />
            </span>
            <span class="titre-section mt-5">Déposez votre premier document</span>
            <span class="mt-2 text-slate-600">Une procédure ou un contrat, par exemple. PDF, DOCX ou TXT, 20&nbsp;Mo maximum.</span>
        </button>

        <template v-else>
            <ChampRecherche v-model="recherche" libelle="Rechercher un document" class="mt-6" />
            <p class="sr-only" role="status">
                {{ recherche.trim() ? `${resultats.length} ${accord(resultats.length, 'document trouvé', 'documents trouvés')}` : '' }}
            </p>

            <div ref="liste" class="mt-10 space-y-10">
                <section v-for="groupe in groupesAffiches" :key="groupe.etat">
                    <TitreGroupe :titre="groupe.titre" :nombre="groupe.nombre" :icone="groupe.icone" :ton="groupe.ton" />
                    <ul class="border-b border-slate-200">
                        <li
                            v-for="document in groupe.documents"
                            :key="document.id"
                            :data-id="document.id"
                            class="flex items-center gap-4 border-t border-slate-200 py-3.5"
                        >
                            <TuileFormat :format="document.format" />
                            <div class="min-w-0 flex-1">
                                <p class="font-semibold wrap-anywhere">{{ document.titre }}</p>
                                <template v-if="document.etat === 'erreur'">
                                    <p class="mt-0.5 text-[15px] text-red-800">{{ document.erreur }}</p>
                                    <button
                                        type="button"
                                        class="lien-action sm:hidden"
                                        :aria-label="`Réessayer l’analyse de ${document.titre}`"
                                        @click="reessayer(document)"
                                    >
                                        Réessayer
                                    </button>
                                </template>
                                <p v-else class="mt-0.5 text-[15px] text-slate-600 sm:truncate">
                                    <span class="sm:hidden">Ajouté le {{ jourCourt(document.ajouteLe) }}</span>
                                    <span class="max-sm:hidden">{{ document.description }}</span>
                                </p>
                            </div>
                            <button
                                v-if="document.etat === 'erreur'"
                                type="button"
                                class="lien-action shrink-0 max-sm:hidden"
                                :aria-label="`Réessayer l’analyse de ${document.titre}`"
                                @click="reessayer(document)"
                            >
                                Réessayer
                            </button>
                            <p v-else class="shrink-0 text-[15px] text-slate-600 tabular-nums max-sm:hidden">
                                <span class="sr-only">Ajouté le </span>{{ jourCourt(document.ajouteLe) }}
                            </p>
                            <MenuOptions :nom="document.titre" :options="options(document)" />
                        </li>
                    </ul>
                    <button v-if="groupe.nombre > groupe.documents.length" type="button" class="lien-action mt-2" @click="afficherTout">
                        Afficher les {{ groupe.nombre - groupe.documents.length }} autres
                    </button>
                </section>

                <div v-if="resultats.length === 0">
                    <p class="text-slate-600">Aucun document ne correspond à «&nbsp;{{ recherche.trim() }}&nbsp;».</p>
                    <button type="button" class="lien-action mt-1" @click="effacerRecherche">Effacer la recherche</button>
                </div>
            </div>
        </template>
    </div>

    <div
        v-if="survol"
        aria-hidden="true"
        class="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-indigo-50/90 p-6 text-center text-2xl font-semibold tracking-tight text-indigo-800"
    >
        Déposez le fichier ici
    </div>

    <DepotDialog v-model:open="depotOuvert" :fichier-depose="fichierDepose" @depose="surDepose" />
    <ModifierDocumentDialog v-model:open="modificationOuverte" :document="choisi" @enregistre="surModifie" />
    <ConfirmationDialog
        v-model:open="suppressionOuverte"
        :titre="'Supprimer ce document\u00a0?'"
        action="Supprimer"
        @confirme="supprimer"
        @fermeture="replacerFocus"
    >
        <strong class="font-semibold text-slate-900">{{ choisi?.titre }}</strong> sera effacé définitivement. Sourcia ne pourra plus
        s’en servir pour répondre.
    </ConfirmationDialog>
</template>
