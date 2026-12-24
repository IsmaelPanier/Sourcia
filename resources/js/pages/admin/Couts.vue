<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { Coins, SearchX } from '@lucide/vue';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import Apparition from '@/components/Apparition.vue';
import FiltreListe from '@/components/FiltreListe.vue';
import GraphiqueBarres from '@/components/GraphiqueBarres.vue';
import { euros } from '@/lib/offres';
import { AUJOURDHUI, requetesDemo } from '@/lib/requetesDemo';
import type { RequeteIa } from '@/lib/requetesDemo';
import { accord, INCONNU } from '@/lib/texte';

// Données de démo, à remplacer par celles envoyées par le contrôleur.
const requetes: RequeteIa[] = requetesDemo;

// Périodes. Les dates sont en UTC pour que le serveur et le navigateur affichent la même chose.
type Periode = 'semaine' | 'mois' | 'precedent';

const jour = (date: string) => new Date(`${date.slice(0, 10)}T00:00:00Z`);
const enIso = (date: Date) => date.toISOString().slice(0, 10);
const formater = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Date(date).toLocaleDateString('fr-FR', { timeZone: 'UTC', ...options });

const fin = jour(AUJOURDHUI);
const [annee, mois] = [fin.getUTCFullYear(), fin.getUTCMonth()];

const periodes: Record<Periode, { libelle: string; debut: string; fin: string }> = {
    semaine: { libelle: '7 derniers jours', debut: enIso(new Date(fin.getTime() - 6 * 86_400_000)), fin: AUJOURDHUI },
    mois: { libelle: 'Ce mois-ci', debut: enIso(new Date(Date.UTC(annee, mois, 1))), fin: AUJOURDHUI },
    precedent: {
        libelle: 'Mois dernier',
        debut: enIso(new Date(Date.UTC(annee, mois - 1, 1))),
        fin: enIso(new Date(Date.UTC(annee, mois, 0))),
    },
};

const periode = ref<Periode>('mois');
const intervalle = computed(() => {
    const { debut, fin: dernier } = periodes[periode.value];

    // Une période de mois commence le 1 : en français, on écrit « 1er »
    const depuis = formater(debut, { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');

    return `Du ${depuis} au ${formater(dernier, { day: 'numeric', month: 'long', year: 'numeric' })}`;
});

const requetesPeriode = computed(() => {
    const { debut, fin: dernier } = periodes[periode.value];

    return requetes.filter((r) => r.date.slice(0, 10) >= debut && r.date.slice(0, 10) <= dernier);
});

// Chiffres : une question au coût inconnu n'est jamais comptée comme gratuite
const connues = computed(() => requetesPeriode.value.filter((r) => r.cout !== null));
const nombreInconnues = computed(() => requetesPeriode.value.length - connues.value.length);
const somme = (liste: RequeteIa[]) => liste.reduce((total, r) => total + (r.cout ?? 0), 0);
const total = computed(() => {
    // Des questions, mais aucun coût connu : le total est inconnu, pas nul
    if (requetesPeriode.value.length > 0 && connues.value.length === 0) {
        return null;
    }

    return somme(connues.value);
});

// Une question coûte moins d'un centime : il faut 4 décimales
const eurosFins = (montant: number) =>
    montant.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 4 });
// L'espace fine des milliers se voit à peine avec cette police : on prend une espace normale insécable
const enNombre = (nombre: number) => nombre.toLocaleString('fr-FR').replaceAll('\u202f', '\u00a0');

const chiffres = computed(() => [
    {
        libelle: 'Questions posées',
        valeur: enNombre(requetesPeriode.value.length),
        fond: 'bg-[linear-gradient(160deg,#ffffff_45%,#f3f8d4_100%)]',
    },
    {
        libelle: 'Coût moyen par question',
        valeur: connues.value.length === 0 ? INCONNU : eurosFins(somme(connues.value) / connues.value.length),
        fond: 'bg-[linear-gradient(160deg,#ffffff_45%,#fff8e6_100%)]',
    },
    {
        libelle: 'Tokens consommés',
        valeur: connues.value.length === 0 ? INCONNU : enNombre(connues.value.reduce((t, r) => t + (r.tokens ?? 0), 0)),
        fond: 'bg-[linear-gradient(160deg,#ffffff_45%,#e8eefb_100%)]',
    },
]);

// Graphique : un point par jour, même sans question
const points = computed(() => {
    const { debut, fin: dernier } = periodes[periode.value];
    const liste = [];

    for (let date = jour(debut); enIso(date) <= dernier; date = new Date(date.getTime() + 86_400_000)) {
        const iso = enIso(date);
        const numero = date.getUTCDate();

        liste.push({
            // Sur un mois entier, une date sur cinq suffit
            repere: periode.value === 'semaine' || numero === 1 || numero % 5 === 0 ? String(numero) : '',
            libelle: formater(iso, { weekday: 'long', day: 'numeric', month: 'long' }),
            valeur: somme(connues.value.filter((r) => r.date.startsWith(iso))),
        });
    }

    return liste;
});

// Coût par modèle, du plus cher au moins cher
const parModele = computed(() =>
    [...new Set(requetesPeriode.value.map((r) => r.modele))]
        .map((modele) => {
            const questions = requetesPeriode.value.filter((r) => r.modele === modele);
            const cout = questions.some((r) => r.cout !== null) ? somme(questions) : null;

            return { modele, cout, questions: questions.length, part: total.value ? ((cout ?? 0) / total.value) * 100 : 0 };
        })
        .sort((a, b) => (b.cout ?? 0) - (a.cout ?? 0)),
);

// Liste des questions
const PAR_PAGE = 10;
const filtreModele = ref('');
const filtreCout = ref('');
const nombreAffiche = ref(PAR_PAGE);
const titreListe = ref<HTMLElement | null>(null);

const optionsModele = [
    { valeur: '', libelle: 'Tous' },
    ...[...new Set(requetes.map((r) => r.modele))].sort().map((modele) => ({ valeur: modele, libelle: modele })),
];
const optionsCout = [
    { valeur: '', libelle: 'Tous' },
    { valeur: 'connu', libelle: 'Connu' },
    { valeur: 'inconnu', libelle: INCONNU },
];

const resultats = computed(() =>
    requetesPeriode.value.filter(
        (r) =>
            (filtreModele.value === '' || r.modele === filtreModele.value) &&
            (filtreCout.value === '' || (r.cout === null) === (filtreCout.value === 'inconnu')),
    ),
);
const affichees = computed(() => resultats.value.slice(0, nombreAffiche.value));

const dateHeure = (date: string) =>
    formater(date, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(' à ', ', ');

watch([periode, filtreModele, filtreCout], () => {
    nombreAffiche.value = PAR_PAGE;
});

function afficherPlus() {
    nombreAffiche.value += PAR_PAGE;

    // Tout est affiché : le bouton disparaît, le focus revient au titre
    if (nombreAffiche.value >= resultats.value.length) {
        titreListe.value?.focus({ preventScroll: true });
    }
}

function effacerFiltres() {
    filtreModele.value = '';
    filtreCout.value = '';
}

// Arrivée depuis l'aperçu : /admin/couts?cout=inconnu montre directement la liste filtrée
onMounted(async () => {
    if (new URLSearchParams(window.location.search).get('cout') === 'inconnu') {
        filtreCout.value = 'inconnu';
        await nextTick();
        titreListe.value?.scrollIntoView();
    }
});
</script>

<template>
    <Head title="Coûts IA - Administration" />

    <div class="flex flex-col gap-5 sm:gap-6">
        <!-- Période : elle s'applique à toute la page -->
        <Apparition class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <fieldset class="grid grid-cols-3 gap-1 rounded-2xl bg-white p-1.5 shadow-[0_6px_18px_rgba(54,76,132,0.06)] sm:flex sm:shrink-0">
                <legend class="sr-only">Période</legend>
                <label
                    v-for="(option, cle) in periodes"
                    :key="cle"
                    class="flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-1.5 text-center text-[13px] leading-tight font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-marine sm:px-4 sm:text-sm sm:whitespace-nowrap"
                    :class="periode === cle ? 'bg-marine text-white' : 'text-muted-foreground hover:bg-muted hover:text-marine'"
                >
                    <input v-model="periode" type="radio" name="periode" :value="cle" class="sr-only" />
                    {{ option.libelle }}
                </label>
            </fieldset>
            <p aria-live="polite" class="text-sm text-muted-foreground">{{ intervalle }}</p>
        </Apparition>

        <!-- Chiffres -->
        <section aria-labelledby="total-titre" class="grid gap-3 sm:gap-6 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <Apparition
                :delai="60"
                class="relative flex flex-col gap-3 overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_55%,#26386a_100%)] p-5 text-white shadow-[0_16px_34px_rgba(54,76,132,0.3)] sm:p-6"
            >
                <span aria-hidden="true" class="absolute -top-10 -right-8 size-36 rounded-full bg-white/8"></span>
                <h2 id="total-titre" class="relative flex items-center gap-2 text-[15px] font-medium text-[#dce4f6]">
                    <span aria-hidden="true" class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/12">
                        <Coins class="size-[18px] text-anis" />
                    </span>
                    Coût total estimé
                </h2>
                <p class="relative leading-none font-semibold" :class="total === null ? 'text-[30px]' : 'text-[42px]'">
                    {{ total === null ? INCONNU : euros(total) }}
                </p>
                <p v-if="nombreInconnues > 0" class="relative text-sm text-[#dce4f6]">
                    Sans compter {{ nombreInconnues }} {{ accord(nombreInconnues, 'question', 'questions') }} au coût inconnu
                </p>
                <p v-else class="relative text-sm text-[#dce4f6]">Tous les coûts sont connus</p>
            </Apparition>

            <dl class="grid gap-3 min-[480px]:grid-cols-3 sm:gap-6 lg:contents">
                <Apparition
                    v-for="(chiffre, index) in chiffres"
                    :key="chiffre.libelle"
                    :delai="120 + index * 60"
                    class="flex min-w-0 items-center justify-between gap-2 rounded-[20px] border border-white p-4 shadow-[0_8px_22px_rgba(54,76,132,0.07)] min-[480px]:flex-col min-[480px]:items-start sm:p-5"
                    :class="chiffre.fond"
                >
                    <dt class="text-sm leading-snug text-muted-foreground">{{ chiffre.libelle }}</dt>
                    <dd class="text-xl leading-tight font-semibold sm:text-2xl">{{ chiffre.valeur }}</dd>
                </Apparition>
            </dl>
        </section>

        <!-- Graphique et modèles -->
        <div class="grid gap-3 sm:gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Apparition
                as="section"
                aria-labelledby="jours-titre"
                class="min-w-0 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(54,76,132,0.08)] sm:p-6"
            >
                <h2 id="jours-titre" class="text-base font-semibold">Coût par jour</h2>
                <p v-if="nombreInconnues > 0" class="text-sm text-muted-foreground">Sans les questions au coût inconnu</p>
                <GraphiqueBarres
                    :key="periode"
                    :points="points"
                    :format="eurosFins"
                    :etiquette="euros"
                    :colonnes="['Jour', 'Coût estimé']"
                />
            </Apparition>

            <Apparition
                as="section"
                :delai="80"
                aria-labelledby="modeles-titre"
                class="flex min-w-0 flex-col gap-4 rounded-3xl bg-[linear-gradient(160deg,#ffffff_45%,#e8eefb_100%)] p-5 shadow-[0_10px_30px_rgba(54,76,132,0.08)] sm:p-6"
            >
                <h2 id="modeles-titre" class="text-base font-semibold">Coût par modèle</h2>
                <ul class="flex flex-col gap-4">
                    <li v-for="ligne in parModele" :key="ligne.modele" class="flex flex-col gap-1.5">
                        <span class="flex flex-wrap items-baseline justify-between gap-x-3">
                            <span class="text-[15px] font-semibold">{{ ligne.modele }}</span>
                            <span class="text-[15px] font-semibold">{{ ligne.cout === null ? INCONNU : euros(ligne.cout) }}</span>
                        </span>
                        <span aria-hidden="true" class="h-2 overflow-hidden rounded-full bg-[#dfe6f5]">
                            <span class="block h-full rounded-full bg-[#4a64a8]" :style="{ width: `${ligne.part}%` }"></span>
                        </span>
                        <span class="text-[13px] text-muted-foreground">
                            {{ ligne.questions }} {{ accord(ligne.questions, 'question', 'questions') }}
                        </span>
                    </li>
                </ul>
            </Apparition>
        </div>

        <!-- Liste des questions -->
        <Apparition as="section" aria-labelledby="questions-titre" class="flex flex-col gap-3.5">
            <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 id="questions-titre" ref="titreListe" tabindex="-1" class="scroll-mt-6 text-[19px] font-semibold outline-none">
                        Détail par question
                    </h2>
                    <p aria-live="polite" class="text-sm text-muted-foreground">
                        {{ affichees.length }} sur {{ resultats.length }} {{ accord(resultats.length, 'question', 'questions') }}
                    </p>
                </div>
                <div class="flex gap-2 max-[479px]:flex-col">
                    <FiltreListe v-model="filtreModele" libelle="Modèle" :options="optionsModele" />
                    <FiltreListe v-model="filtreCout" libelle="Coût" :options="optionsCout" />
                </div>
            </div>

            <template v-if="resultats.length > 0">
                <!-- Téléphone : une carte par question -->
                <ul class="flex flex-col gap-2.5 md:hidden">
                    <li
                        v-for="requete in affichees"
                        :key="requete.id"
                        class="flex flex-col gap-1 rounded-[18px] bg-white p-4 shadow-[0_8px_22px_rgba(54,76,132,0.07)]"
                    >
                        <span class="flex items-baseline justify-between gap-3 text-[15px] font-semibold">
                            <span>{{ requete.utilisateur }}</span>
                            <span :class="{ 'text-muted-foreground': requete.cout === null }">
                                <span class="sr-only">Coût&nbsp;: </span>{{ requete.cout === null ? INCONNU : eurosFins(requete.cout) }}
                            </span>
                        </span>
                        <span class="text-sm text-muted-foreground">{{ dateHeure(requete.date) }}</span>
                        <span class="flex flex-wrap justify-between gap-x-3 text-sm text-muted-foreground">
                            <span>{{ requete.modele }}</span>
                            <span>{{ requete.tokens === null ? 'Tokens inconnus' : `${enNombre(requete.tokens)} tokens` }}</span>
                        </span>
                    </li>
                </ul>

                <!-- À partir de 768 px : tableau -->
                <div class="hidden rounded-[20px] bg-white px-2 pb-2 shadow-[0_10px_30px_rgba(54,76,132,0.08)] md:block">
                    <table class="w-full text-[15px]">
                        <caption class="sr-only">Coût de chaque question</caption>
                        <thead>
                            <tr class="text-left text-[13px] text-muted-foreground">
                                <th scope="col" class="px-3 py-3.5 font-semibold lg:px-5">Utilisateur</th>
                                <th scope="col" class="px-3 py-3.5 font-semibold lg:px-5">Date</th>
                                <th scope="col" class="px-3 py-3.5 font-semibold lg:px-5">Modèle</th>
                                <th scope="col" class="px-3 py-3.5 text-right font-semibold lg:px-5">Tokens</th>
                                <th scope="col" class="px-3 py-3.5 text-right font-semibold lg:px-5">Coût estimé</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="requete in affichees"
                                :key="requete.id"
                                class="border-t border-[#eef0f5] transition-colors hover:bg-[#f7f9fe]"
                            >
                                <th scope="row" class="px-3 py-3 text-left font-semibold lg:px-5">{{ requete.utilisateur }}</th>
                                <td class="px-3 py-3 text-sm text-muted-foreground lg:px-5">{{ dateHeure(requete.date) }}</td>
                                <td class="px-3 py-3 text-sm text-muted-foreground lg:px-5">{{ requete.modele }}</td>
                                <td class="px-3 py-3 text-right text-sm text-muted-foreground tabular-nums lg:px-5">
                                    {{ requete.tokens === null ? INCONNU : enNombre(requete.tokens) }}
                                </td>
                                <td
                                    class="px-3 py-3 text-right tabular-nums lg:px-5"
                                    :class="requete.cout === null ? 'text-sm text-muted-foreground' : 'font-semibold'"
                                >
                                    {{ requete.cout === null ? INCONNU : eurosFins(requete.cout) }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <button
                    v-if="affichees.length < resultats.length"
                    type="button"
                    class="flex h-11 cursor-pointer items-center self-center rounded-xl bg-white px-5 text-sm font-semibold text-marine shadow-[0_4px_14px_rgba(54,76,132,0.08)] transition-colors hover:bg-ciel-pale"
                    @click="afficherPlus"
                >
                    Afficher plus de questions
                </button>
            </template>

            <!-- Aucun résultat -->
            <div v-else class="flex flex-col items-center gap-3 rounded-3xl bg-white px-4 py-10 text-center">
                <span aria-hidden="true" class="flex size-14 items-center justify-center rounded-2xl bg-ciel-pale">
                    <SearchX class="size-7 text-marine" />
                </span>
                <p class="text-base font-semibold">Aucune question ne correspond à ces filtres</p>
                <button
                    v-if="filtreModele !== '' || filtreCout !== ''"
                    type="button"
                    class="h-11 cursor-pointer rounded-xl px-4 text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                    @click="effacerFiltres"
                >
                    Effacer les filtres
                </button>
            </div>
        </Apparition>
    </div>
</template>
