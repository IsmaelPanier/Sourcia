<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import { ArrowRight } from '@lucide/vue';
import { computed } from 'vue';
import LienEvitement from '@/components/LienEvitement.vue';
import SiteFooter from '@/components/SiteFooter.vue';
import SiteHeader from '@/components/SiteHeader.vue';
import { dashboard, register } from '@/routes';

const page = usePage();
const connecte = computed(() => Boolean(page.props.auth.user));

// Bouton final : créer un compte, ou aller dans son espace si on est connecté
const actionPrincipale = computed(() =>
    connecte.value
        ? { titre: 'Accéder à mon espace', href: dashboard().url }
        : { titre: 'Créer un compte gratuit', href: register().url },
);

// \u00a0 = espace insécable : le guillemet reste collé à son mot
const valeurs = [
    { titre: 'Transparence', texte: 'Une réponse sans source n’en est pas une. Chaque réponse renvoie au passage qui la justifie.' },
    { titre: 'Fiabilité', texte: 'Mieux vaut dire «\u00a0je ne trouve pas\u00a0» qu’inventer.' },
    { titre: 'Confidentialité', texte: 'Vos documents vous appartiennent. Chaque compte interroge seulement ses propres fichiers.' },
];

const equipe = [
    { prenom: 'Ismael', role: 'Ingénieur IA', texte: 'Conçoit la recherche dans vos documents et la rédaction des réponses.' },
    { prenom: 'Hans', role: 'Développeur backend', texte: 'Construit l’API, la base de données et la sécurité des comptes.' },
    { prenom: 'Ryme', role: 'Développeuse front-end et UX', texte: 'Dessine et développe l’interface que vous utilisez chaque jour.' },
];
</script>

<template>
    <Head title="À propos" />

    <div class="relative overflow-x-clip">
        <div class="halo" aria-hidden="true"></div>
        <LienEvitement />
        <SiteHeader actif="À propos" />

        <main id="contenu" tabindex="-1" class="relative mx-auto max-w-6xl px-4 pb-24 sm:px-8 lg:pb-36">
            <section class="pt-14 sm:pt-20 lg:pt-28">
                <h1 class="max-w-3xl text-[clamp(2.25rem,6.2vw,4.75rem)] leading-[1.05] font-semibold tracking-tight text-balance">
                    Des documents faciles à&nbsp;interroger
                </h1>
                <p class="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
                    Nous construisons un assistant qui répond aux équipes à partir de leurs propres documents, et seulement d’eux.
                </p>
            </section>

            <section aria-labelledby="mission-titre" class="mt-20 grid gap-6 lg:mt-32 lg:grid-cols-2 lg:gap-16">
                <h2 id="mission-titre" class="titre-site">Retrouver la bonne information, sans fouiller</h2>
                <div class="space-y-4 text-lg leading-relaxed text-slate-600">
                    <p>
                        Une PME accumule des procédures, des contrats, des devis et des factures. La réponse à une question est souvent
                        quelque part dedans, mais personne ne sait où.
                    </p>
                    <p>Avec Sourcia, chacun pose sa question avec ses mots et obtient une réponse tirée de ses fichiers, avec sa source.</p>
                </div>
            </section>

            <section aria-labelledby="valeurs-titre" class="mt-20 grid gap-6 lg:mt-32 lg:grid-cols-2 lg:gap-16">
                <h2 id="valeurs-titre" class="titre-site">Ce qui nous guide</h2>
                <dl class="border-b border-slate-200">
                    <div v-for="valeur in valeurs" :key="valeur.titre" class="border-t border-slate-200 py-5">
                        <dt class="text-lg font-semibold">{{ valeur.titre }}</dt>
                        <dd class="mt-1 text-[17px] leading-relaxed text-slate-600">{{ valeur.texte }}</dd>
                    </div>
                </dl>
            </section>

            <section aria-labelledby="equipe-titre" class="mt-20 lg:mt-32">
                <h2 id="equipe-titre" class="titre-site">Trois expertises, un même objectif</h2>
                <ul class="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
                    <li v-for="membre in equipe" :key="membre.prenom" class="border-t border-slate-300 pt-5">
                        <h3 class="text-xl font-semibold tracking-tight">{{ membre.prenom }}</h3>
                        <p class="mt-0.5 font-medium text-indigo-700">{{ membre.role }}</p>
                        <p class="mt-3 text-[17px] leading-relaxed text-slate-600">{{ membre.texte }}</p>
                    </li>
                </ul>
            </section>

            <section aria-labelledby="action-titre" class="mt-24 lg:mt-36">
                <h2 id="action-titre" class="titre-site">Prêt à interroger vos documents&nbsp;?</h2>
                <p class="mt-4 text-lg text-slate-600">Des questions sont offertes à l’inscription, sans carte bancaire.</p>
                <Link :href="actionPrincipale.href" class="btn btn-action mt-6 min-h-13 px-6 text-[17px] max-sm:w-full">
                    {{ actionPrincipale.titre }}
                    <ArrowRight class="size-5" aria-hidden="true" />
                </Link>
            </section>
        </main>
    </div>

    <SiteFooter />
</template>
