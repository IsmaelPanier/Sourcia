<script setup lang="ts">
import { Head, usePage } from '@inertiajs/vue3';
import { CircleCheck, CirclePause, CirclePlay, Trash2 } from '@lucide/vue';
import { computed, nextTick, ref } from 'vue';
import { toast } from 'vue-sonner';
import ChampRecherche from '@/components/ChampRecherche.vue';
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import MenuOptions from '@/components/MenuOptions.vue';
import TitreGroupe from '@/components/TitreGroupe.vue';
import { documentsEquipe, supprimerUtilisateur, utilisateursDemo } from '@/lib/adminDemo';
import type { Utilisateur } from '@/lib/adminDemo';
import { accord, normaliser } from '@/lib/texte';

// Un admin ne peut ni désactiver ni supprimer son propre compte
const page = usePage();
const estMoi = (utilisateur: Utilisateur) => utilisateur.email === page.props.auth.user.email;

const nombreDocuments = (utilisateur: Utilisateur) =>
    documentsEquipe().filter((document) => document.proprietaire === utilisateur.nom).length;
const enDocuments = (nombre: number) => `${nombre} ${accord(nombre, 'document', 'documents')}`;

const recherche = ref('');
const resultats = computed(() =>
    utilisateursDemo.filter((u) => normaliser(`${u.nom} ${u.email}`).includes(normaliser(recherche.value))),
);
const groupes = computed(() =>
    [
        { titre: 'Actifs', actif: true, icone: CircleCheck, ton: 'text-emerald-700' },
        { titre: 'Désactivés', actif: false, icone: CirclePause, ton: 'text-slate-600' },
    ]
        .map((groupe) => ({ ...groupe, utilisateurs: resultats.value.filter((u) => u.actif === groupe.actif) }))
        .filter((groupe) => groupe.utilisateurs.length > 0),
);

// Focus : sur la ligne du compte si elle existe encore, sinon sur le titre
const liste = ref<HTMLElement | null>(null);
const titreListe = ref<HTMLElement | null>(null);

async function focusLigne(id: number) {
    await nextTick();
    (liste.value?.querySelector<HTMLElement>(`[data-id="${id}"] button`) ?? titreListe.value)?.focus({ preventScroll: true });
}

// Désactiver ne fait rien perdre et s'annule au même endroit : pas de confirmation.
// En démo : la liste change seulement jusqu'au rechargement de la page.
function changerEtat(utilisateur: Utilisateur) {
    utilisateur.actif = !utilisateur.actif;
    toast.success(
        utilisateur.actif ? `${utilisateur.nom} peut de nouveau se connecter.` : `${utilisateur.nom} ne peut plus se connecter.`,
    );
    focusLigne(utilisateur.id);
}

const choisi = ref<Utilisateur | null>(null);
const suppressionOuverte = ref(false);

const options = (utilisateur: Utilisateur) => [
    {
        texte: utilisateur.actif ? 'Désactiver' : 'Réactiver',
        icone: utilisateur.actif ? CirclePause : CirclePlay,
        action: () => changerEtat(utilisateur),
    },
    {
        texte: 'Supprimer',
        icone: Trash2,
        danger: true,
        action: () => {
            choisi.value = utilisateur;
            suppressionOuverte.value = true;
        },
    },
];

function supprimer() {
    if (choisi.value) {
        supprimerUtilisateur(choisi.value);
        toast.success('Compte supprimé.');
    }
}

function replacerFocus(evenement: Event) {
    if (choisi.value) {
        evenement.preventDefault();
        focusLigne(choisi.value.id);
    }
}
</script>

<template>
    <Head title="Utilisateurs - Administration" />

    <h2 ref="titreListe" tabindex="-1" class="sr-only">Utilisateurs</h2>
    <ChampRecherche v-model="recherche" libelle="Rechercher un utilisateur" />
    <p role="status" class="sr-only">
        {{ recherche.trim() ? `${resultats.length} ${accord(resultats.length, 'utilisateur trouvé', 'utilisateurs trouvés')}` : '' }}
    </p>

    <div ref="liste" class="mt-10 space-y-10">
        <section v-for="groupe in groupes" :key="groupe.titre">
            <TitreGroupe :titre="groupe.titre" :nombre="groupe.utilisateurs.length" :icone="groupe.icone" :ton="groupe.ton" />
            <ul class="border-b border-slate-200">
                <li
                    v-for="utilisateur in groupe.utilisateurs"
                    :key="utilisateur.id"
                    :data-id="utilisateur.id"
                    class="flex min-h-18 items-center gap-4 border-t border-slate-200 py-3.5"
                >
                    <p class="min-w-0 flex-1">
                        <span class="block font-semibold">
                            {{ utilisateur.nom }}
                            <span v-if="estMoi(utilisateur)" class="font-normal text-slate-600">(vous)</span>
                            <span v-if="utilisateur.estAdmin" class="font-normal text-slate-600">, admin</span>
                        </span>
                        <span class="block text-[15px] wrap-anywhere text-slate-600">{{ utilisateur.email }}</span>
                    </p>
                    <p class="shrink-0 text-[15px] text-slate-600 max-sm:hidden">{{ enDocuments(nombreDocuments(utilisateur)) }}</p>
                    <span v-if="estMoi(utilisateur)" class="w-9 shrink-0 max-sm:hidden"></span>
                    <MenuOptions v-else :nom="utilisateur.nom" :options="options(utilisateur)" />
                </li>
            </ul>
        </section>

        <div v-if="resultats.length === 0">
            <p class="text-slate-600">Aucun utilisateur ne correspond à «&nbsp;{{ recherche.trim() }}&nbsp;».</p>
            <button type="button" class="lien-action mt-1" @click="recherche = ''">Effacer la recherche</button>
        </div>
    </div>

    <ConfirmationDialog
        v-model:open="suppressionOuverte"
        :titre="'Supprimer ce compte\u00a0?'"
        action="Supprimer"
        @confirme="supprimer"
        @fermeture="replacerFocus"
    >
        <template v-if="choisi">
            Le compte de <strong class="font-semibold text-slate-900">{{ choisi.nom }}</strong>, ses conversations
            {{ nombreDocuments(choisi) > 0 ? `et ses documents (${nombreDocuments(choisi)}) ` : '' }}seront effacés définitivement.
            <template v-if="choisi.actif">Pour bloquer l’accès sans rien effacer, désactivez plutôt le compte.</template>
        </template>
    </ConfirmationDialog>
</template>
