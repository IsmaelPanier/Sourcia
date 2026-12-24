<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import { ArrowLeft } from '@lucide/vue';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import FiltreListe from '@/components/FiltreListe.vue';
import GraphiqueBarres from '@/components/GraphiqueBarres.vue';
import { euros } from '@/lib/offres';
import { AUJOURDHUI, requetesDemo } from '@/lib/requetesDemo';
import type { RequeteIa } from '@/lib/requetesDemo';
import { accord, INCONNU } from '@/lib/texte';
import { apercu } from '@/routes/admin';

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
        libelle: 'Coût total estimé',
        valeur: total.value === null ? INCONNU : euros(total.value),
    },
    {
        libelle: 'Questions posées',
        valeur: enNombre(requetesPeriode.value.length),
    },
    {
        libelle: 'Coût moyen par question',
        valeur: connues.value.length === 0 ? INCONNU : eurosFins(somme(connues.value) / connues.value.length),
    },
    {
        libelle: 'Tokens consommés',
        valeur: connues.value.length === 0 ? INCONNU : enNombre(connues.value.reduce((t, r) => t + (r.tokens ?? 0), 0)),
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

// Arrivée depuis un lien : /admin/couts?cout=inconnu montre directement la liste filtrée
onMounted(async () => {
    if (new URLSearchParams(window.location.search).get('cout') === 'inconnu') {
        filtreCout.value = 'inconnu';
        await nextTick();
        titreListe.value?.scrollIntoView();
    }
});
</script>

<template>
    <Head title="Coût de l’IA - Administration" />

    <Link :href="apercu()" class="lien-action -mt-3">
        <ArrowLeft class="size-4" aria-hidden="true" />
        Statistiques
    </Link>
    <h2 class="titre-section mt-2">Coût de l’IA</h2>

    <!-- Période : elle s'applique à toute la page -->
    <fieldset class="mt-4 grid grid-cols-3 rounded-xl bg-slate-100 p-1">
        <legend class="sr-only">Période</legend>
        <label
            v-for="(option, cle) in periodes"
            :key="cle"
            class="flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-1.5 text-center text-[15px] leading-tight font-semibold text-slate-600 transition duration-200 has-checked:bg-white has-checked:text-slate-900 has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-indigo-600 motion-reduce:transition-none"
        >
            <input v-model="periode" type="radio" name="periode" :value="cle" class="sr-only" />
            {{ option.libelle }}
        </label>
    </fieldset>
    <p aria-live="polite" class="mt-3 text-slate-600">
        {{ intervalle }}<template v-if="nombreInconnues > 0">, sans compter {{ nombreInconnues }}
            {{ accord(nombreInconnues, 'question', 'questions') }} au coût inconnu</template>
    </p>

    <dl class="mt-3 border-b border-slate-200">
        <div
            v-for="chiffre in chiffres"
            :key="chiffre.libelle"
            class="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-slate-200 py-3.5"
        >
            <dt class="font-semibold">{{ chiffre.libelle }}</dt>
            <dd class="text-2xl font-semibold tracking-tight tabular-nums">{{ chiffre.valeur }}</dd>
        </div>
    </dl>

    <section aria-labelledby="jours-titre" class="mt-12">
        <h3 id="jours-titre" class="text-lg font-semibold tracking-tight">Coût par jour</h3>
        <GraphiqueBarres :key="periode" :points="points" :format="eurosFins" :etiquette="euros" :colonnes="['Jour', 'Coût estimé']" />
    </section>

    <section aria-labelledby="modeles-titre" class="mt-10">
        <h3 id="modeles-titre" class="text-lg font-semibold tracking-tight">Coût par modèle</h3>
        <ul class="mt-2 border-b border-slate-200">
            <li v-for="ligne in parModele" :key="ligne.modele" class="border-t border-slate-200 py-3.5">
                <p class="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span>
                        <span class="font-semibold">{{ ligne.modele }}</span>
                        <span class="text-[15px] text-slate-600">, {{ ligne.questions }} {{ accord(ligne.questions, 'question', 'questions') }}</span>
                    </span>
                    <span class="font-semibold tabular-nums">{{ ligne.cout === null ? INCONNU : euros(ligne.cout) }}</span>
                </p>
                <span aria-hidden="true" class="mt-2 block h-2 overflow-hidden rounded-full bg-slate-200">
                    <span class="block h-full rounded-full bg-indigo-600" :style="{ width: `${ligne.part}%` }"></span>
                </span>
            </li>
        </ul>
    </section>

    <section aria-labelledby="questions-titre" class="mt-12">
        <h3 id="questions-titre" ref="titreListe" tabindex="-1" class="scroll-mt-24 text-lg font-semibold tracking-tight">Détail par question</h3>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <FiltreListe v-model="filtreModele" libelle="Modèle" :options="optionsModele" />
            <FiltreListe v-model="filtreCout" libelle="Coût" :options="optionsCout" />
        </div>
        <p aria-live="polite" class="mt-3 text-[15px] text-slate-600">
            {{ affichees.length }} sur {{ resultats.length }} {{ accord(resultats.length, 'question', 'questions') }}
        </p>

        <template v-if="resultats.length > 0">
            <ul class="mt-3 border-b border-slate-200">
                <li
                    v-for="requete in affichees"
                    :key="requete.id"
                    class="flex items-baseline justify-between gap-4 border-t border-slate-200 py-3"
                >
                    <p class="min-w-0">
                        <span class="block font-semibold">{{ requete.utilisateur }}</span>
                        <span class="block text-[15px] text-slate-600">{{ dateHeure(requete.date) }}</span>
                    </p>
                    <p class="text-right">
                        <span class="block tabular-nums" :class="requete.cout === null ? 'text-slate-600' : 'font-semibold'">
                            <span class="sr-only">Coût&nbsp;: </span>{{ requete.cout === null ? INCONNU : eurosFins(requete.cout) }}
                        </span>
                        <span class="block text-[15px] text-slate-600">
                            <span class="max-sm:hidden">{{ requete.modele }}, </span>
                            {{ requete.tokens === null ? 'tokens inconnus' : `${enNombre(requete.tokens)} tokens` }}
                        </span>
                    </p>
                </li>
            </ul>
            <button v-if="affichees.length < resultats.length" type="button" class="lien-action mt-2" @click="afficherPlus">
                Afficher plus de questions
            </button>
        </template>
        <div v-else class="mt-3">
            <p class="text-slate-600">Aucune question ne correspond à ces filtres.</p>
            <button type="button" class="lien-action mt-1" @click="effacerFiltres">Effacer les filtres</button>
        </div>
    </section>
</template>
