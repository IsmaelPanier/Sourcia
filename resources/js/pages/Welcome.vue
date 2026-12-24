<script setup lang="ts">
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import { ArrowRight, Check } from '@lucide/vue';
import { computed, ref } from 'vue';
import DemoAccueil from '@/components/DemoAccueil.vue';
import GrilleOffres from '@/components/GrilleOffres.vue';
import LienEvitement from '@/components/LienEvitement.vue';
import SiteFooter from '@/components/SiteFooter.vue';
import SiteHeader from '@/components/SiteHeader.vue';
import { avantagesOffres, offres } from '@/lib/offres';
import type { TypeOffre } from '@/lib/offres';
import { credits, dashboard, register } from '@/routes';

const page = usePage();
const connecte = computed(() => Boolean(page.props.auth.user));

// Bouton principal : créer un compte, ou aller dans son espace si on est connecté
const actionPrincipale = computed(() =>
    connecte.value
        ? { titre: 'Accéder à mon espace', href: dashboard().url }
        : { titre: 'Créer un compte gratuit', href: register().url },
);

// Tarifs : choisir une offre mène à l'inscription, ou à la page Crédits si on est connecté
const typeOffre = ref<TypeOffre>('pack');

function choisirOffre() {
    router.visit(connecte.value ? credits().url : register().url);
}

// \u00a0 = espace insécable : les guillemets et le « ? » restent collés à leur mot
const etapes = [
    { titre: 'Déposez vos documents', texte: 'PDF, DOCX ou TXT. Sourcia les lit et les prépare en quelques instants.' },
    { titre: 'Posez votre question', texte: 'Avec vos mots, comme à un collègue\u00a0: «\u00a0Quel préavis dans ce contrat\u00a0?\u00a0»' },
    { titre: 'Vérifiez la source', texte: 'Le document s’ouvre à côté de la réponse, avec le passage utilisé surligné.' },
];

const avantages = [
    { titre: 'Uniquement vos documents', texte: 'Les réponses viennent de vos fichiers, pas de connaissances générales.' },
    { titre: 'Toujours une source', texte: 'Le document, la page et l’extrait\u00a0: vous vérifiez en un coup d’œil.' },
    { titre: 'Vos documents restent à vous', texte: 'Chaque personne interroge seulement ses propres documents.' },
];
</script>

<template>
    <Head title="L’assistant documentaire des PME" />

    <div class="relative overflow-x-clip">
        <div class="halo" aria-hidden="true"></div>
        <LienEvitement />
        <SiteHeader />

        <main id="contenu" tabindex="-1" class="relative">
            <!-- Accroche -->
            <section class="mx-auto max-w-6xl px-4 pt-14 sm:px-8 sm:pt-20 lg:pt-28">
                <h1 class="max-w-4xl text-[clamp(2.25rem,6.2vw,4.75rem)] leading-[1.05] font-semibold tracking-tight text-balance">
                    Interrogez vos documents, obtenez des réponses sourcées
                </h1>
                <p class="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
                    Procédures, contrats, factures&nbsp;: posez votre question, Sourcia répond et vous montre le passage exact.
                </p>
                <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Link :href="actionPrincipale.href" class="btn btn-action min-h-13 px-6 text-[17px]">
                        {{ actionPrincipale.titre }}
                        <ArrowRight class="size-5" aria-hidden="true" />
                    </Link>
                    <a href="#fonctionnement" class="btn btn-texte min-h-13 text-[17px]">Voir comment ça marche</a>
                </div>
            </section>

            <section aria-label="Démonstration" class="mx-auto mt-14 max-w-6xl px-4 sm:mt-20 sm:px-8">
                <DemoAccueil />
            </section>

            <!-- Comment ça marche -->
            <section
                id="fonctionnement"
                aria-labelledby="fonctionnement-titre"
                class="mx-auto mt-24 max-w-6xl scroll-mt-24 px-4 sm:px-8 lg:mt-36"
            >
                <h2 id="fonctionnement-titre" class="titre-site">Trois étapes, aucune configuration</h2>
                <ol class="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
                    <li v-for="(etape, index) in etapes" :key="etape.titre" class="border-t border-slate-300 pt-5">
                        <span aria-hidden="true" class="chiffre-marque text-3xl font-semibold tabular-nums">{{ index + 1 }}</span>
                        <h3 class="mt-3 text-xl font-semibold tracking-tight">{{ etape.titre }}</h3>
                        <p class="mt-2 text-[17px] leading-relaxed text-slate-600">{{ etape.texte }}</p>
                    </li>
                </ol>
            </section>

            <!-- Avantages -->
            <section
                id="avantages"
                aria-labelledby="avantages-titre"
                class="mx-auto mt-24 grid max-w-6xl scroll-mt-24 gap-8 px-4 sm:px-8 lg:mt-36 lg:grid-cols-2 lg:gap-16"
            >
                <div>
                    <h2 id="avantages-titre" class="titre-site">Des réponses fiables, ou&nbsp;rien</h2>
                    <p class="mt-4 max-w-md text-lg leading-relaxed text-slate-600">
                        Sourcia n’invente pas. Quand vos documents ne contiennent pas la réponse, il vous le dit.
                    </p>
                </div>
                <dl class="border-b border-slate-200">
                    <div v-for="avantage in avantages" :key="avantage.titre" class="border-t border-slate-200 py-5">
                        <dt class="text-lg font-semibold">{{ avantage.titre }}</dt>
                        <dd class="mt-1 text-[17px] leading-relaxed text-slate-600">{{ avantage.texte }}</dd>
                    </div>
                </dl>
            </section>

            <!-- Tarifs : le même choix que sur la page Crédits -->
            <section
                id="tarifs"
                aria-labelledby="tarifs-titre"
                class="mx-auto mt-24 grid max-w-6xl scroll-mt-24 gap-8 px-4 pb-24 sm:px-8 lg:mt-36 lg:grid-cols-2 lg:gap-16 lg:pb-36"
            >
                <div>
                    <h2 id="tarifs-titre" class="titre-site">Commencez gratuitement</h2>
                    <p class="mt-4 max-w-md text-lg leading-relaxed text-slate-600">
                        Des questions sont offertes à l’inscription. Ensuite, 1&nbsp;crédit = 1&nbsp;question, sans engagement.
                    </p>
                    <ul class="mt-6 space-y-2.5">
                        <li v-for="avantage in avantagesOffres" :key="avantage" class="flex items-center gap-3 text-[17px]">
                            <Check class="size-5 shrink-0 text-emerald-700" aria-hidden="true" />
                            {{ avantage }}
                        </li>
                    </ul>
                </div>
                <GrilleOffres v-model:type="typeOffre" :offres="offres" @choisir="choisirOffre" />
            </section>
        </main>
    </div>

    <SiteFooter />
</template>
