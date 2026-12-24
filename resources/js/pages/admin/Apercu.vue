<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import {
    ArrowRight,
    ChevronRight,
    CircleCheck,
    CircleHelp,
    Coins,
    FileText,
    FileWarning,
    MessageCircle,
    UserX,
    Users,
} from '@lucide/vue';
import { computed } from 'vue';
import Apparition from '@/components/Apparition.vue';
import GraphiqueBarres from '@/components/GraphiqueBarres.vue';
import { euros } from '@/lib/offres';
import { accord, INCONNU } from '@/lib/texte';
import { couts, documents, utilisateurs } from '@/routes/admin';

// « null » : valeur inconnue, à ne pas confondre avec zéro
type Statistiques = {
    mois: string;
    moisPrecedent: string;
    coutMois: number | null;
    coutMoisPrecedent: number | null;
    questionsSansCout: number;
    questionsMois: number | null;
    utilisateurs: number | null;
    comptesDesactives: number;
    documents: number | null;
    documentsEnErreur: number;
};

// Données de démo, à remplacer par celles envoyées par le contrôleur.
const stats: Statistiques = {
    mois: 'décembre',
    moisPrecedent: 'novembre',
    coutMois: 0.38,
    coutMoisPrecedent: 0.29,
    questionsSansCout: 3,
    questionsMois: 46,
    utilisateurs: 8,
    comptesDesactives: 1,
    documents: 12,
    documentsEnErreur: 2,
};

// Questions des 14 derniers jours, du plus ancien au plus récent
const questionsParJour = [
    { repere: '11', libelle: 'vendredi 11 décembre', valeur: 3 },
    { repere: '12', libelle: 'samedi 12 décembre', valeur: 0 },
    { repere: '13', libelle: 'dimanche 13 décembre', valeur: 0 },
    { repere: '14', libelle: 'lundi 14 décembre', valeur: 4 },
    { repere: '15', libelle: 'mardi 15 décembre', valeur: 5 },
    { repere: '16', libelle: 'mercredi 16 décembre', valeur: 2 },
    { repere: '17', libelle: 'jeudi 17 décembre', valeur: 6 },
    { repere: '18', libelle: 'vendredi 18 décembre', valeur: 3 },
    { repere: '19', libelle: 'samedi 19 décembre', valeur: 1 },
    { repere: '20', libelle: 'dimanche 20 décembre', valeur: 0 },
    { repere: '21', libelle: 'lundi 21 décembre', valeur: 4 },
    { repere: '22', libelle: 'mardi 22 décembre', valeur: 5 },
    { repere: '23', libelle: 'mercredi 23 décembre', valeur: 2 },
    { repere: '24', libelle: 'jeudi 24 décembre', valeur: 1 },
];
const reponsesMois = { trouvees: 39, introuvables: 7 };

const totalJours = questionsParJour.reduce((total, jour) => total + jour.valeur, 0);
const enQuestions = (nombre: number) => `${nombre} ${accord(nombre, 'question', 'questions')}`;

const totalReponses = reponsesMois.trouvees + reponsesMois.introuvables;
const partTrouvees = totalReponses === 0 ? 0 : Math.round((reponsesMois.trouvees / totalReponses) * 100);
const reponses = [
    { libelle: 'Réponse trouvée', nombre: reponsesMois.trouvees, part: partTrouvees, couleur: 'bg-[#4a64a8]' },
    { libelle: 'Réponse introuvable', nombre: reponsesMois.introuvables, part: 100 - partTrouvees, couleur: 'bg-[#b98a24]' },
];

const montant = (valeur: number | null) => (valeur === null ? INCONNU : euros(valeur));

// Même modèle que les mini-cartes du tableau de bord : une couleur par carte
const chiffres = [
    {
        valeur: stats.utilisateurs,
        unite: accord(stats.utilisateurs, 'utilisateur', 'utilisateurs'),
        libelle: 'inscrits au total',
        icone: Users,
        pastille: 'bg-ciel-pale text-marine',
        fond: 'bg-[linear-gradient(160deg,#ffffff_45%,#e8eefb_100%)]',
    },
    {
        valeur: stats.documents,
        unite: accord(stats.documents, 'document', 'documents'),
        libelle: 'déposés au total',
        icone: FileText,
        pastille: 'border border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]',
        fond: 'bg-[linear-gradient(160deg,#ffffff_45%,#fff8e6_100%)]',
    },
    {
        valeur: stats.questionsMois,
        unite: accord(stats.questionsMois, 'question', 'questions'),
        libelle: 'posées ce mois-ci',
        icone: MessageCircle,
        pastille: 'border border-anis-bord bg-anis text-marine-fonce',
        fond: 'bg-[linear-gradient(160deg,#ffffff_45%,#f3f8d4_100%)]',
    },
];

// Seuls les points qui concernent au moins un élément s'affichent
const aSurveiller = computed(() =>
    [
        {
            nombre: stats.documentsEnErreur,
            titre: accord(stats.documentsEnErreur, 'document en erreur', 'documents en erreur'),
            detail: "L'analyse n'a pas abouti",
            icone: FileWarning,
            pastille: 'bg-statut-erreur text-statut-erreur-texte',
            href: `${documents().url}?etat=erreur`,
        },
        {
            nombre: stats.comptesDesactives,
            titre: accord(stats.comptesDesactives, 'compte désactivé', 'comptes désactivés'),
            detail: 'Connexion bloquée',
            icone: UserX,
            pastille: 'border border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]',
            href: `${utilisateurs().url}?etat=desactive`,
        },
        {
            nombre: stats.questionsSansCout,
            titre: accord(stats.questionsSansCout, 'question au coût inconnu', 'questions au coût inconnu'),
            detail: accord(stats.questionsSansCout, 'Non comptée dans le total', 'Non comptées dans le total'),
            icone: CircleHelp,
            pastille: 'bg-statut-info text-statut-info-texte',
            href: `${couts().url}?cout=inconnu`,
        },
    ].filter((point) => point.nombre > 0),
);
</script>

<template>
    <Head title="Aperçu - Administration" />

    <!-- Chiffres : même disposition que le tableau de bord -->
    <section aria-labelledby="chiffres-titre" class="grid gap-3 sm:gap-6 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <h2 id="chiffres-titre" class="sr-only">Chiffres clés</h2>

        <!-- Carte vedette : coût de l'IA -->
        <Apparition
            class="relative flex flex-col gap-3 overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_55%,#26386a_100%)] p-5 text-white shadow-[0_16px_34px_rgba(54,76,132,0.3)] sm:p-6"
        >
            <span aria-hidden="true" class="absolute -top-10 -right-8 size-36 rounded-full bg-white/8"></span>
            <span aria-hidden="true" class="absolute -bottom-14 left-1/3 size-32 rounded-full bg-anis/10"></span>

            <div class="relative flex items-center justify-between gap-3">
                <h3 class="flex items-center gap-2 text-[15px] font-medium text-[#dce4f6]">
                    <span aria-hidden="true" class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/12">
                        <Coins class="size-[18px] text-anis" />
                    </span>
                    Coût de l'IA
                </h3>
                <Link
                    :href="couts()"
                    aria-label="Voir le détail des coûts de l'IA"
                    class="group flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-anis-bord bg-anis px-4 text-sm font-bold text-marine-fonce transition hover:bg-[#dbe890]"
                >
                    Détail
                    <ArrowRight
                        class="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                        aria-hidden="true"
                    />
                </Link>
            </div>

            <p class="relative flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span class="leading-none font-semibold" :class="stats.coutMois === null ? 'text-[26px]' : 'text-[42px]'">
                    {{ montant(stats.coutMois) }}
                </span>
                <span class="text-[15px] text-[#dce4f6]">{{ stats.coutMois === null ? '' : 'estimés ' }}en {{ stats.mois }}</span>
            </p>

            <p class="relative text-sm text-[#dce4f6]">
                En {{ stats.moisPrecedent }}&nbsp;: {{ montant(stats.coutMoisPrecedent) }}
            </p>
        </Apparition>

        <!-- Mini-cartes : 3 en ligne sur téléphone -->
        <div class="grid grid-cols-3 gap-2 min-[375px]:gap-3 sm:gap-6 lg:contents">
            <Apparition
                v-for="(chiffre, index) in chiffres"
                :key="chiffre.libelle"
                :delai="80 + index * 80"
                class="flex min-w-0 flex-col gap-2 rounded-[20px] border border-white p-2.5 shadow-[0_8px_22px_rgba(54,76,132,0.07)] min-[375px]:p-3 sm:gap-3 sm:p-5"
                :class="chiffre.fond"
            >
                <span
                    aria-hidden="true"
                    class="flex size-8 items-center justify-center rounded-[10px] sm:size-10 sm:rounded-xl"
                    :class="chiffre.pastille"
                >
                    <component :is="chiffre.icone" class="size-[18px] sm:size-5" />
                </span>
                <p class="flex flex-wrap items-baseline gap-x-1">
                    <span
                        class="leading-tight font-semibold"
                        :class="chiffre.valeur === null ? 'text-sm sm:text-base' : 'text-xl sm:text-[26px]'"
                    >
                        {{ chiffre.valeur ?? INCONNU }}
                    </span>
                    <span class="text-xs font-semibold text-foreground/80 sm:text-sm">{{ chiffre.unite }}</span>
                </p>
                <p class="text-xs leading-snug text-muted-foreground sm:text-sm">{{ chiffre.libelle }}</p>
            </Apparition>
        </div>
    </section>

    <!-- À surveiller -->
    <Apparition as="section" :delai="320" aria-labelledby="surveiller-titre" class="flex flex-col gap-3.5">
        <h2 id="surveiller-titre" class="text-[19px] font-semibold">À surveiller</h2>

        <ul v-if="aSurveiller.length > 0" class="grid gap-3 lg:grid-cols-3">
            <li v-for="point in aSurveiller" :key="point.titre">
                <Link
                    :href="point.href"
                    class="group flex h-full items-center gap-3.5 rounded-[18px] bg-white p-4 shadow-[0_6px_18px_rgba(54,76,132,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(54,76,132,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                    <span
                        aria-hidden="true"
                        class="flex size-[42px] shrink-0 items-center justify-center rounded-xl"
                        :class="point.pastille"
                    >
                        <component :is="point.icone" class="size-5" />
                    </span>
                    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span class="text-[15px] font-semibold">{{ point.nombre }} {{ point.titre }}</span>
                        <span class="text-[13px] text-muted-foreground">{{ point.detail }}</span>
                    </span>
                    <ChevronRight class="size-5 shrink-0 text-muted-foreground group-hover:text-marine" aria-hidden="true" />
                </Link>
            </li>
        </ul>

        <!-- Rien à signaler -->
        <p
            v-else
            class="flex items-center gap-3.5 rounded-[18px] bg-white p-4 text-[15px] font-semibold shadow-[0_6px_18px_rgba(54,76,132,0.06)]"
        >
            <span aria-hidden="true" class="flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-statut-ok">
                <CircleCheck class="size-5 text-statut-ok-texte" />
            </span>
            Rien à signaler pour le moment
        </p>
    </Apparition>

    <!-- Activité -->
    <section aria-labelledby="activite-titre" class="flex flex-col gap-3.5">
        <h2 id="activite-titre" class="text-[19px] font-semibold">Activité</h2>

        <div class="grid gap-3 sm:gap-6 lg:grid-cols-[1.6fr_1fr]">
            <!-- Questions par jour -->
            <Apparition class="min-w-0 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(54,76,132,0.08)] sm:p-6">
                <h3 class="text-base font-semibold">Questions par jour</h3>
                <p class="text-sm text-muted-foreground">{{ enQuestions(totalJours) }} sur les 14 derniers jours</p>
                <GraphiqueBarres :points="questionsParJour" :format="enQuestions" :colonnes="['Jour', 'Questions']" />
            </Apparition>

            <!-- Part des questions qui ont trouvé leur réponse -->
            <Apparition
                :delai="80"
                class="flex min-w-0 flex-col gap-4 rounded-3xl bg-[linear-gradient(160deg,#ffffff_45%,#e8eefb_100%)] p-5 shadow-[0_10px_30px_rgba(54,76,132,0.08)] sm:p-6"
            >
                <div>
                    <h3 class="text-base font-semibold">Réponses de Sourcia</h3>
                    <p class="text-sm text-muted-foreground">{{ enQuestions(totalReponses) }} en {{ stats.mois }}</p>
                </div>

                <p v-if="totalReponses === 0" class="text-[15px] text-muted-foreground">Aucune question ce mois-ci</p>
                <template v-else>
                    <p class="flex flex-wrap items-baseline gap-x-2">
                        <span class="text-[34px] leading-none font-semibold">{{ partTrouvees }}&nbsp;%</span>
                        <span class="text-sm text-muted-foreground">des questions ont trouvé une réponse</span>
                    </p>

                    <div aria-hidden="true" class="flex h-3 gap-0.5 overflow-hidden rounded-full">
                        <div
                            v-for="reponse in reponses"
                            :key="reponse.libelle"
                            :class="reponse.couleur"
                            :style="{ width: `${reponse.part}%` }"
                        ></div>
                    </div>

                    <ul class="flex flex-col gap-2 text-sm">
                        <li v-for="reponse in reponses" :key="reponse.libelle" class="flex items-center gap-2.5">
                            <span aria-hidden="true" class="size-3 shrink-0 rounded-[4px]" :class="reponse.couleur"></span>
                            <span class="flex-1">{{ reponse.libelle }}</span>
                            <span class="font-semibold">{{ enQuestions(reponse.nombre) }}</span>
                        </li>
                    </ul>
                    <p class="text-[13px] text-muted-foreground">
                        «&nbsp;Introuvable&nbsp;»&nbsp;: les documents de l'utilisateur ne contenaient pas la réponse.
                    </p>
                </template>
            </Apparition>
        </div>
    </section>
</template>
