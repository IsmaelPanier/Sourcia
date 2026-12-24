<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import { ChevronRight } from '@lucide/vue';
import { computed } from 'vue';
import GraphiqueBarres from '@/components/GraphiqueBarres.vue';
import { documentsEquipe, utilisateursDemo } from '@/lib/adminDemo';
import { ajouterJours, jourComplet, jourEtMois } from '@/lib/dates';
import { euros } from '@/lib/offres';
import { AUJOURDHUI, requetesDemo } from '@/lib/requetesDemo';
import { accord } from '@/lib/texte';
import { couts } from '@/routes/admin';

/*
 * Chiffres du mois en cours.
 * Calculés ici à partir des données de démo : plus tard, le contrôleur enverra les totaux.
 */
const requetesDuMois = (mois: string) => requetesDemo.filter((requete) => requete.date.startsWith(mois));
const ceMois = requetesDuMois(AUJOURDHUI.slice(0, 7));

// Questions restées sans réponse ce mois-ci
const SANS_REPONSE = 7;
const avecSource = ceMois.length - SANS_REPONSE;

// Un coût inconnu n'est jamais compté comme gratuit
const coutsConnus = ceMois.filter((requete) => requete.cout !== null);
const coutTotal = coutsConnus.reduce((total, requete) => total + (requete.cout ?? 0), 0);
const coutsInconnus = ceMois.length - coutsConnus.length;

const documents = computed(() => documentsEquipe());
const enEtat = (etat: string) => documents.value.filter((document) => document.etat === etat).length;
const actifs = computed(() => utilisateursDemo.filter((utilisateur) => utilisateur.actif).length);
const desactives = computed(() => utilisateursDemo.length - actifs.value);

const lignes = computed(() => [
    {
        titre: 'Questions posées',
        valeur: String(ceMois.length),
        unite: accord(ceMois.length, 'question', 'questions'),
        detail: `${avecSource} avec une source, soit ${Math.round((avecSource / ceMois.length) * 100)}\u00a0%`,
    },
    {
        titre: 'Utilisateurs actifs',
        valeur: String(actifs.value),
        unite: `sur ${utilisateursDemo.length}`,
        detail: desactives.value > 0 ? `${desactives.value} ${accord(desactives.value, 'compte désactivé', 'comptes désactivés')}` : 'Aucun compte désactivé',
    },
    {
        titre: 'Documents déposés',
        valeur: String(documents.value.length),
        unite: accord(documents.value.length, 'document', 'documents'),
        detail: `${enEtat('pret')} ${accord(enEtat('pret'), 'prêt', 'prêts')}, ${enEtat('analyse')} en cours d’analyse, ${enEtat('erreur')} en erreur`,
    },
    {
        titre: 'Coût de l’IA',
        valeur: euros(coutTotal),
        unite: 'estimés',
        detail: coutsInconnus > 0 ? `Sans ${coutsInconnus} ${accord(coutsInconnus, 'question au coût inconnu', 'questions au coût inconnu')}` : '',
        lien: couts().url,
    },
]);

// Les 14 derniers jours, du plus ancien au plus récent
const debut = ajouterJours(AUJOURDHUI, -13);
const parJour = Array.from({ length: 14 }, (_, index) => {
    const jour = ajouterJours(debut, index);

    return {
        repere: String(Number(jour.slice(-2))),
        libelle: jourComplet(jour),
        jour,
        valeur: requetesDemo.filter((requete) => requete.date.startsWith(jour)).length,
    };
});
const plusActif = parJour.reduce((meilleur, jour) => (jour.valeur > meilleur.valeur ? jour : meilleur));
const enQuestions = (nombre: number) => `${nombre} ${accord(nombre, 'question', 'questions')}`;
</script>

<template>
    <Head title="Statistiques - Administration" />

    <h2 class="sr-only">Statistiques</h2>
    <p class="text-slate-600">Du 1er au {{ jourEtMois(AUJOURDHUI) }} 2026</p>
    <dl class="mt-3 border-b border-slate-200">
        <div v-for="ligne in lignes" :key="ligne.titre" class="gap-6 border-t border-slate-200 py-4 sm:flex sm:items-baseline">
            <dt class="font-semibold sm:w-44">{{ ligne.titre }}</dt>
            <dd class="sm:flex sm:flex-1 sm:items-baseline sm:justify-between sm:gap-6">
                <span class="block shrink-0">
                    <span class="text-3xl font-semibold tracking-tight tabular-nums">{{ ligne.valeur }}</span>
                    <span class="text-slate-700">&nbsp;{{ ligne.unite }}</span>
                </span>
                <span class="block text-[15px] text-slate-600 sm:text-right">
                    {{ ligne.detail }}
                    <Link v-if="ligne.lien" :href="ligne.lien" class="lien-action -my-2 gap-1 max-sm:flex sm:ml-3">
                        Voir le détail<span class="sr-only"> du coût de l’IA</span>
                        <ChevronRight class="size-4" aria-hidden="true" />
                    </Link>
                </span>
            </dd>
        </div>
    </dl>

    <section aria-labelledby="jours-titre" class="mt-12">
        <h2 id="jours-titre" class="titre-section">Questions par jour</h2>
        <p class="mt-1 text-slate-600">
            Du {{ jourEtMois(debut).split(' ')[0] }} au {{ jourEtMois(AUJOURDHUI) }}. Le jour le plus actif est le
            {{ jourEtMois(plusActif.jour).split(' ')[0] }}, avec {{ enQuestions(plusActif.valeur) }}.
        </p>
        <GraphiqueBarres :points="parJour" :format="enQuestions" :colonnes="['Jour', 'Questions']" />
    </section>
</template>
