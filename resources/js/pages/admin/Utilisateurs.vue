<script setup lang="ts">
import { Head, usePage } from '@inertiajs/vue3';
import { Trash2, UserCheck, UserSearch, UserX } from '@lucide/vue';
import { computed, onMounted, ref } from 'vue';
import { toast } from 'vue-sonner';
import Apparition from '@/components/Apparition.vue';
import ChampRecherche from '@/components/ChampRecherche.vue';
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import PastillesFiltre from '@/components/PastillesFiltre.vue';
import { accord, normaliser } from '@/lib/texte';

type Etat = 'actif' | 'desactive';

type Utilisateur = {
    id: number;
    nom: string;
    email: string;
    estAdmin: boolean;
    etat: Etat;
    documents: number;
    inscritLe: string;
};

// Données de démo, à remplacer par celles envoyées par le contrôleur.
const utilisateurs = ref<Utilisateur[]>([
    { id: 8, nom: 'Hugo Lefèvre', email: 'hugo.lefevre@exemple.fr', estAdmin: false, etat: 'actif', documents: 0, inscritLe: '22 déc. 2026' },
    { id: 7, nom: 'Gaëlle Perrin', email: 'gaelle.perrin@exemple.fr', estAdmin: false, etat: 'actif', documents: 0, inscritLe: '19 déc. 2026' },
    { id: 6, nom: 'Farid Benali', email: 'farid.benali@exemple.fr', estAdmin: false, etat: 'desactive', documents: 2, inscritLe: '11 déc. 2026' },
    { id: 5, nom: 'Emma Rousseau', email: 'emma.rousseau@exemple.fr', estAdmin: false, etat: 'actif', documents: 1, inscritLe: '4 déc. 2026' },
    { id: 4, nom: 'David Moreau', email: 'david.moreau@exemple.fr', estAdmin: false, etat: 'actif', documents: 0, inscritLe: '27 nov. 2026' },
    { id: 3, nom: 'Claire Martin', email: 'claire.martin@exemple.fr', estAdmin: false, etat: 'actif', documents: 2, inscritLe: '18 nov. 2026' },
    { id: 2, nom: 'Bruno', email: 'bruno@sourcia.test', estAdmin: false, etat: 'actif', documents: 3, inscritLe: '2 nov. 2026' },
    { id: 1, nom: 'Alice', email: 'alice@sourcia.test', estAdmin: true, etat: 'actif', documents: 4, inscritLe: '2 nov. 2026' },
]);

const etats: Record<Etat, { libelle: string; pastille: string; badge: string; point: string }> = {
    actif: { libelle: 'Actif', pastille: 'Actifs', badge: 'bg-statut-ok text-statut-ok-texte', point: 'bg-[#2e8b4a]' },
    desactive: { libelle: 'Désactivé', pastille: 'Désactivés', badge: 'border border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]', point: 'bg-[#b98a24]' },
};

// Couleur de l'avatar, toujours la même pour un compte
const teintes = ['bg-ciel-pale text-marine', 'border border-anis-bord bg-anis text-marine-fonce', 'border border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]'];

// Un admin ne peut ni désactiver ni supprimer son propre compte
const page = usePage();
const estMoi = (utilisateur: Utilisateur) => utilisateur.email === page.props.auth.user.email;

// Recherche et filtre
const recherche = ref('');
const filtreEtat = ref<'' | Etat>('');

const pastilles = computed(() => [
    { valeur: '' as const, libelle: 'Tous', nombre: utilisateurs.value.length, point: '' },
    ...(Object.keys(etats) as Etat[]).map((etat) => ({
        valeur: etat,
        libelle: etats[etat].pastille,
        nombre: utilisateurs.value.filter((u) => u.etat === etat).length,
        point: etats[etat].point,
    })),
]);

const resultats = computed(() =>
    utilisateurs.value.filter(
        (u) =>
            normaliser(`${u.nom} ${u.email}`).includes(normaliser(recherche.value)) &&
            (filtreEtat.value === '' || u.etat === filtreEtat.value),
    ),
);

function effacerFiltres() {
    recherche.value = '';
    filtreEtat.value = '';
}

// Arrivée depuis l'aperçu : /admin/utilisateurs?etat=desactive
onMounted(() => {
    const etat = new URLSearchParams(window.location.search).get('etat');

    if (etat === 'actif' || etat === 'desactive') {
        filtreEtat.value = etat;
    }
});

// Fenêtre de confirmation
const confirmationOuverte = ref(false);
const actionDemandee = ref<'desactiver' | 'supprimer'>('desactiver');
const choisi = ref<Utilisateur | null>(null);
const titreListe = ref<HTMLElement | null>(null);

function demander(action: 'desactiver' | 'supprimer', utilisateur: Utilisateur) {
    actionDemandee.value = action;
    choisi.value = utilisateur;
    confirmationOuverte.value = true;
}

// En démo : la liste change seulement jusqu'au rechargement de la page.
function confirmer() {
    const utilisateur = choisi.value;

    if (!utilisateur) {
        return;
    }

    if (actionDemandee.value === 'supprimer') {
        utilisateurs.value = utilisateurs.value.filter((u) => u.id !== utilisateur.id);
        toast.success(`Le compte de ${utilisateur.nom} est supprimé.`);
    } else {
        changerEtat(utilisateur.id, 'desactive');
        toast.success(`Le compte de ${utilisateur.nom} est désactivé.`);
    }
}

// Réactiver ne fait rien perdre : pas besoin de confirmation
function reactiver(utilisateur: Utilisateur) {
    changerEtat(utilisateur.id, 'actif');
    toast.success(`Le compte de ${utilisateur.nom} est réactivé.`);

    // Avec le filtre « Désactivés », la ligne vient de disparaître
    if (!estAffiche(utilisateur)) {
        focusListe();
    }
}

function changerEtat(id: number, etat: Etat) {
    utilisateurs.value = utilisateurs.value.map((u) => (u.id === id ? { ...u, etat } : u));
}

const estAffiche = (utilisateur: Utilisateur) => resultats.value.some((u) => u.id === utilisateur.id);
const focusListe = () => titreListe.value?.focus({ preventScroll: true });

// Le bouton utilisé a pu disparaître avec sa ligne : le focus revient alors au titre de la liste
function replacerFocus(evenement: Event) {
    if (choisi.value && !estAffiche(choisi.value)) {
        evenement.preventDefault();
        focusListe();
    }
}
</script>

<template>
    <Head title="Utilisateurs - Administration" />

    <div class="flex flex-col gap-4">
        <h2 ref="titreListe" tabindex="-1" class="sr-only">Utilisateurs</h2>

        <!-- Recherche et filtre -->
        <Apparition class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <ChampRecherche v-model="recherche" libelle="Rechercher par nom ou email" class="lg:max-w-[360px]" />
            <PastillesFiltre v-model="filtreEtat" libelle="Filtrer par état" :options="pastilles" />
        </Apparition>

        <!-- Nombre de résultats, annoncé aux lecteurs d'écran -->
        <p aria-live="polite" class="sr-only">
            {{ resultats.length }} {{ accord(resultats.length, 'utilisateur affiché', 'utilisateurs affichés') }}
        </p>

        <!-- Liste : cartes sur téléphone et tablette, colonnes à partir de 1280 px -->
        <Apparition :delai="80" class="xl:rounded-3xl xl:bg-white xl:px-6 xl:pt-5 xl:pb-3 xl:shadow-[0_10px_30px_rgba(54,76,132,0.08)]">
            <div
                v-if="resultats.length > 0"
                aria-hidden="true"
                class="hidden items-center gap-x-4 border-b border-[#eef0f5] px-3 pt-1 pb-3 text-[13px] font-semibold text-muted-foreground xl:flex"
            >
                <span class="flex-1">Utilisateur</span>
                <span class="w-[110px]">Documents</span>
                <span class="w-[110px]">Inscription</span>
                <span class="w-[120px]">État</span>
                <span class="w-[190px]"></span>
            </div>

            <ul v-if="resultats.length > 0" class="grid gap-3 md:grid-cols-2 xl:grid-cols-1 xl:gap-0">
                <li
                    v-for="utilisateur in resultats"
                    :key="utilisateur.id"
                    class="flex min-w-0 flex-col gap-3 rounded-[18px] bg-white p-4 shadow-[0_8px_22px_rgba(54,76,132,0.07)] transition-colors xl:flex-row xl:items-center xl:gap-4 xl:rounded-2xl xl:px-3 xl:py-3.5 xl:shadow-none xl:hover:bg-[#f7f9fe]"
                >
                    <div class="flex min-w-0 items-center gap-3.5 xl:flex-1">
                        <span
                            aria-hidden="true"
                            class="flex size-11 shrink-0 items-center justify-center rounded-full text-base font-bold"
                            :class="teintes[utilisateur.id % teintes.length]"
                        >
                            {{ utilisateur.nom.charAt(0) }}
                        </span>
                        <div class="flex min-w-0 flex-col gap-0.5">
                            <span class="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-semibold">
                                {{ utilisateur.nom }}
                                <span v-if="utilisateur.estAdmin" class="rounded-full bg-ciel-pale px-2 py-0.5 text-xs text-marine">Admin</span>
                            </span>
                            <span class="text-sm wrap-anywhere text-muted-foreground">{{ utilisateur.email }}</span>
                        </div>
                    </div>

                    <!-- Carte : état, documents et date sur une ligne. Colonnes sur grand écran. -->
                    <div class="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground xl:contents">
                        <span class="order-2 xl:order-none xl:w-[110px]">
                            {{ utilisateur.documents }}
                            <span class="xl:sr-only">{{ accord(utilisateur.documents, 'document', 'documents') }}</span>
                        </span>
                        <span class="order-3 xl:order-none xl:w-[110px]">
                            <span class="xl:sr-only">Inscription&nbsp;: </span>{{ utilisateur.inscritLe }}
                        </span>
                        <span class="order-1 xl:order-none xl:w-[120px]">
                            <span
                                class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[13px] font-semibold"
                                :class="etats[utilisateur.etat].badge"
                            >
                                <span aria-hidden="true" class="size-2 rounded-full" :class="etats[utilisateur.etat].point"></span>
                                {{ etats[utilisateur.etat].libelle }}
                            </span>
                        </span>
                    </div>

                    <!-- Supprimer reste à l'écart de l'action courante, pour éviter les erreurs au doigt -->
                    <div class="mt-auto flex min-h-11 items-center justify-between gap-2 border-t border-[#eef0f5] pt-3 xl:mt-0 xl:w-[190px] xl:justify-end xl:border-0 xl:pt-0">
                        <span v-if="estMoi(utilisateur)" class="text-sm text-muted-foreground">C'est votre compte</span>
                        <template v-else>
                            <!-- Un seul bouton qui change de texte : il garde ainsi le focus du clavier -->
                            <button
                                type="button"
                                :aria-label="`${utilisateur.etat === 'actif' ? 'Désactiver' : 'Réactiver'} le compte de ${utilisateur.nom}`"
                                class="flex h-11 cursor-pointer items-center gap-2 rounded-[10px] bg-background px-3.5 text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                                @click="utilisateur.etat === 'actif' ? demander('desactiver', utilisateur) : reactiver(utilisateur)"
                            >
                                <component :is="utilisateur.etat === 'actif' ? UserX : UserCheck" class="size-4" aria-hidden="true" />
                                {{ utilisateur.etat === 'actif' ? 'Désactiver' : 'Réactiver' }}
                            </button>
                            <button
                                type="button"
                                :aria-label="`Supprimer le compte de ${utilisateur.nom}`"
                                title="Supprimer"
                                class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-statut-erreur hover:text-statut-erreur-texte"
                                @click="demander('supprimer', utilisateur)"
                            >
                                <Trash2 class="size-[18px]" aria-hidden="true" />
                            </button>
                        </template>
                    </div>
                </li>
            </ul>

            <!-- Aucun résultat -->
            <div v-else class="flex flex-col items-center gap-3 rounded-3xl bg-white px-4 py-10 text-center">
                <span aria-hidden="true" class="flex size-14 items-center justify-center rounded-2xl bg-ciel-pale">
                    <UserSearch class="size-7 text-marine" />
                </span>
                <p class="text-base font-semibold">Aucun utilisateur ne correspond à votre recherche</p>
                <button
                    type="button"
                    class="h-11 cursor-pointer rounded-xl px-4 text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                    @click="effacerFiltres"
                >
                    Afficher tous les utilisateurs
                </button>
            </div>
        </Apparition>
    </div>

    <ConfirmationDialog
        v-model:open="confirmationOuverte"
        :titre="actionDemandee === 'supprimer' ? 'Supprimer ce compte\u00a0?' : 'Désactiver ce compte\u00a0?'"
        :action="actionDemandee === 'supprimer' ? 'Supprimer' : 'Désactiver'"
        :icone="actionDemandee === 'supprimer' ? Trash2 : UserX"
        :ton="actionDemandee === 'supprimer' ? 'danger' : 'normal'"
        @confirme="confirmer"
        @fermeture="replacerFocus"
    >
        <template v-if="choisi && actionDemandee === 'supprimer'">
            Le compte de <strong class="text-foreground">{{ choisi.nom }}</strong>, ses documents et ses conversations
            seront supprimés définitivement.
            <template v-if="choisi.etat === 'actif'">
                Pour bloquer l'accès sans rien effacer, désactivez plutôt le compte.
            </template>
        </template>
        <template v-else-if="choisi">
            <strong class="text-foreground">{{ choisi.nom }}</strong> ne pourra plus se connecter. Ses documents et ses
            conversations sont conservés, et vous pourrez réactiver le compte à tout moment.
        </template>
    </ConfirmationDialog>
</template>
