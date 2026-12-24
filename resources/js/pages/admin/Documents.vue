<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { CircleAlert, CircleCheck, LoaderCircle, Trash2 } from '@lucide/vue';
import { computed, nextTick, ref } from 'vue';
import { toast } from 'vue-sonner';
import ChampRecherche from '@/components/ChampRecherche.vue';
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import MenuOptions from '@/components/MenuOptions.vue';
import TitreGroupe from '@/components/TitreGroupe.vue';
import TuileFormat from '@/components/TuileFormat.vue';
import { documentsEquipe, supprimerDocumentEquipe } from '@/lib/adminDemo';
import type { DocumentEquipe } from '@/lib/adminDemo';
import { jourCourt } from '@/lib/dates';
import { accord, normaliser } from '@/lib/texte';

const recherche = ref('');
const resultats = computed(() =>
    documentsEquipe().filter((d) => normaliser(`${d.titre} ${d.proprietaire}`).includes(normaliser(recherche.value))),
);
const groupes = computed(() =>
    [
        { etat: 'erreur', titre: 'En erreur', icone: CircleAlert, ton: 'text-red-700' },
        { etat: 'analyse', titre: 'En cours d’analyse', icone: LoaderCircle, ton: 'text-amber-700' },
        { etat: 'pret', titre: 'Prêts', icone: CircleCheck, ton: 'text-emerald-700' },
    ]
        .map((groupe) => ({ ...groupe, documents: resultats.value.filter((d) => d.etat === groupe.etat) }))
        .filter((groupe) => groupe.documents.length > 0),
);

const choisi = ref<DocumentEquipe | null>(null);
const suppressionOuverte = ref(false);
const liste = ref<HTMLElement | null>(null);
const titreListe = ref<HTMLElement | null>(null);

const options = (document: DocumentEquipe) => [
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
function supprimer() {
    if (choisi.value) {
        supprimerDocumentEquipe(choisi.value.id);
        toast.success('Document supprimé.');
    }
}

// Le bouton a pu disparaître avec sa ligne : le focus revient alors au titre
async function replacerFocus(evenement: Event) {
    evenement.preventDefault();
    await nextTick();
    (liste.value?.querySelector<HTMLElement>(`[data-id="${choisi.value?.id}"] button`) ?? titreListe.value)?.focus({
        preventScroll: true,
    });
}
</script>

<template>
    <Head title="Documents - Administration" />

    <h2 ref="titreListe" tabindex="-1" class="sr-only">Documents</h2>
    <ChampRecherche v-model="recherche" libelle="Rechercher un document ou un nom" />
    <p role="status" class="sr-only">
        {{ recherche.trim() ? `${resultats.length} ${accord(resultats.length, 'document trouvé', 'documents trouvés')}` : '' }}
    </p>

    <div ref="liste" class="mt-10 space-y-10">
        <section v-for="groupe in groupes" :key="groupe.etat">
            <TitreGroupe :titre="groupe.titre" :nombre="groupe.documents.length" :icone="groupe.icone" :ton="groupe.ton" />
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
                        <p v-if="document.erreur && document.etat === 'erreur'" class="mt-0.5 text-[15px] text-red-800">{{ document.erreur }}</p>
                        <p class="mt-0.5 text-[15px] text-slate-600">Déposé par {{ document.proprietaire }}</p>
                    </div>
                    <p class="shrink-0 text-[15px] text-slate-600 tabular-nums max-sm:hidden">{{ jourCourt(document.ajouteLe) }}</p>
                    <MenuOptions :nom="document.titre" :options="options(document)" />
                </li>
            </ul>
        </section>

        <div v-if="resultats.length === 0">
            <p class="text-slate-600">Aucun résultat pour «&nbsp;{{ recherche.trim() }}&nbsp;».</p>
            <button type="button" class="lien-action mt-1" @click="recherche = ''">Effacer la recherche</button>
        </div>
    </div>

    <ConfirmationDialog
        v-model:open="suppressionOuverte"
        :titre="'Supprimer ce document\u00a0?'"
        action="Supprimer"
        @confirme="supprimer"
        @fermeture="replacerFocus"
    >
        <strong class="font-semibold text-slate-900">{{ choisi?.titre }}</strong>, déposé par {{ choisi?.proprietaire }}, sera effacé
        définitivement.
    </ConfirmationDialog>
</template>
