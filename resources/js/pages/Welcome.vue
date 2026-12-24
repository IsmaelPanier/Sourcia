<script setup lang="ts">
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import { ArrowRight } from '@lucide/vue';
import { computed, ref } from 'vue';
import AppelFinal from '@/components/AppelFinal.vue';
import Apparition from '@/components/Apparition.vue';
import CarrouselAvis from '@/components/CarrouselAvis.vue';
import DemoAccueil from '@/components/DemoAccueil.vue';
import GrilleOffres from '@/components/GrilleOffres.vue';
import LienEvitement from '@/components/LienEvitement.vue';
import PilePapiers from '@/components/PilePapiers.vue';
import ScenesEtapes from '@/components/ScenesEtapes.vue';
import SiteFooter from '@/components/SiteFooter.vue';
import SiteHeader from '@/components/SiteHeader.vue';
import Surligne from '@/components/Surligne.vue';
import { offres } from '@/lib/offres';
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
            <section class="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.35fr_1fr] lg:pt-16">
                <div>
                    <Apparition>
                        <h1 class="text-[clamp(2.25rem,5.6vw,4.5rem)] leading-[1.06] font-semibold tracking-tight">
                            Interrogez vos documents, obtenez des réponses <Surligne :delai="700">sourcées</Surligne>
                        </h1>
                    </Apparition>
                    <Apparition :delai="120">
                        <p class="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
                            Procédures, contrats, factures&nbsp;: posez votre question, Sourcia répond et vous montre le passage exact.
                        </p>
                    </Apparition>
                    <Apparition :delai="240" class="mt-8 flex flex-col gap-3 sm:flex-row">
                        <Link :href="actionPrincipale.href" class="group btn btn-action min-h-13 px-6 text-[17px]">
                            {{ actionPrincipale.titre }}
                            <ArrowRight class="size-5 transition duration-200 group-hover:translate-x-1.5 motion-reduce:transition-none" aria-hidden="true" />
                        </Link>
                        <a href="#fonctionnement" class="btn btn-texte min-h-13 text-[17px]">Voir comment ça marche</a>
                    </Apparition>
                </div>
                <PilePapiers class="max-lg:hidden" />
            </section>

            <section aria-label="Démonstration" class="mx-auto mt-14 max-w-6xl px-4 sm:px-8">
                <Apparition><DemoAccueil /></Apparition>
            </section>

            <!-- Comment ça marche -->
            <section
                id="fonctionnement"
                aria-labelledby="fonctionnement-titre"
                class="mx-auto mt-24 max-w-6xl scroll-mt-24 px-4 sm:px-8 lg:mt-36"
            >
                <h2 id="fonctionnement-titre" class="titre-site">Trois étapes, aucune configuration</h2>
                <ol class="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
                    <Apparition v-for="(etape, index) in etapes" :key="etape.titre" as="li" :delai="index * 140">
                        <ScenesEtapes :etape="index" />
                        <h3 class="mt-5 text-xl font-semibold tracking-tight">{{ index + 1 }}. {{ etape.titre }}</h3>
                        <p class="mt-2 text-[17px] leading-relaxed text-slate-600">{{ etape.texte }}</p>
                    </Apparition>
                </ol>
            </section>

            <!-- Avantages -->
            <section
                id="avantages"
                aria-labelledby="avantages-titre"
                class="mx-auto mt-24 grid max-w-6xl scroll-mt-24 gap-8 px-4 sm:px-8 lg:mt-36 lg:grid-cols-2 lg:gap-16"
            >
                <div>
                    <h2 id="avantages-titre" class="titre-site">Des réponses fiables, <Surligne>ou&nbsp;rien</Surligne></h2>
                    <p class="mt-4 max-w-md text-lg leading-relaxed text-slate-600">
                        Sourcia n’invente pas. Quand vos documents ne contiennent pas la réponse, il vous le dit.
                    </p>
                </div>
                <dl class="border-b border-slate-200">
                    <Apparition v-for="(avantage, index) in avantages" :key="avantage.titre" :delai="index * 120" class="border-t border-slate-200 py-5">
                        <dt class="text-lg font-semibold">{{ avantage.titre }}</dt>
                        <dd class="mt-1 text-[17px] leading-relaxed text-slate-600">{{ avantage.texte }}</dd>
                    </Apparition>
                </dl>
            </section>

            <CarrouselAvis class="mt-24 lg:mt-36" />

            <!-- Tarifs : les mêmes offres que sur la page Crédits -->
            <section id="tarifs" aria-labelledby="tarifs-titre" class="mx-auto mt-24 max-w-6xl scroll-mt-24 px-4 pb-24 sm:px-8 lg:mt-32 lg:pb-32">
                <div class="mb-10 sm:text-center">
                    <h2 id="tarifs-titre" class="titre-site">Commencez <Surligne>gratuitement</Surligne></h2>
                    <p class="mt-4 text-lg leading-relaxed text-slate-600">
                        Des questions sont offertes à l’inscription. Ensuite, 1&nbsp;crédit = 1&nbsp;question, sans engagement.
                    </p>
                </div>
                <GrilleOffres v-model:type="typeOffre" :offres="offres" @choisir="choisirOffre" />
            </section>

            <AppelFinal :titre="actionPrincipale.titre" :href="actionPrincipale.href" />
        </main>
    </div>

    <SiteFooter />
</template>
