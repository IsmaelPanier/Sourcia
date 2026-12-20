<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import { Check, File, Lock } from '@lucide/vue';
import { computed } from 'vue';
import Apparition from '@/components/Apparition.vue';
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
    {
        titre: 'Transparence',
        texte: "Une réponse sans source n'en est pas une. Chaque affirmation renvoie au passage qui la justifie.",
        icone: File,
        fond: 'bg-ciel-pale text-marine',
    },
    {
        titre: 'Fiabilité',
        texte: "Mieux vaut dire «\u00a0je ne trouve pas\u00a0» qu'inventer. Sourcia répond uniquement à partir de vos documents.",
        icone: Check,
        fond: 'border border-anis-bord bg-anis text-marine-fonce',
    },
    {
        titre: 'Confidentialité',
        texte: "Vos documents vous appartiennent. Chaque compte n'interroge que ses propres fichiers.",
        icone: Lock,
        fond: 'bg-ciel-pale text-marine',
    },
];

const equipe = [
    {
        prenom: 'Ismael',
        role: 'Ingénieur IA',
        texte: 'Conçoit la recherche dans vos documents et la rédaction des réponses.',
        avatar: 'bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_70%)] text-anis',
    },
    {
        prenom: 'Hans',
        role: 'Développeur backend',
        texte: "Construit l'API, la base de données et la sécurité des comptes.",
        avatar: 'bg-ciel text-marine-fonce',
    },
    {
        prenom: 'Ryme',
        role: 'Développeuse front-end & UX',
        texte: "Dessine et développe l'interface que vous utilisez chaque jour.",
        avatar: 'border border-anis-bord bg-anis text-marine-fonce',
    },
];

// Lignes du document dessiné dans l'illustration
const lignesDocument = [
    { largeur: 'w-full', couleur: 'bg-[#d5ddec]' },
    { largeur: 'w-4/5', couleur: 'bg-[#d5ddec]' },
    { largeur: 'w-[90%]', couleur: 'bg-anis' },
    { largeur: 'w-[70%]', couleur: 'bg-[#d5ddec]' },
    { largeur: 'w-[85%]', couleur: 'bg-[#d5ddec]' },
];
</script>

<template>
    <Head title="À propos">
        <link rel="preconnect" href="https://fonts.bunny.net" />
        <link rel="stylesheet" href="https://fonts.bunny.net/css?family=instrument-serif:400i" />
    </Head>

    <div class="min-h-svh bg-[#f7f9fe] px-4 pt-4 text-foreground sm:px-5 sm:pt-5">
        <SiteHeader actif="À propos" />

        <main>
            <!-- Bandeau d'en-tête -->
            <section
                aria-labelledby="apropos-titre"
                class="mx-auto mt-4 max-w-[1240px] rounded-[28px] px-5 pt-12 pb-14 sm:rounded-[32px] sm:px-[30px] sm:pt-16 sm:pb-[70px]"
                style="background: radial-gradient(ellipse 55% 60% at 50% 100%, rgba(149,177,238,0.75) 0%, rgba(149,177,238,0) 70%), radial-gradient(ellipse 35% 45% at 90% 20%, rgba(231,241,168,0.65) 0%, rgba(231,241,168,0) 70%), linear-gradient(180deg, #f4f7fd 0%, #dce6fa 100%)"
            >
                <div class="mx-auto flex max-w-[760px] flex-col items-center gap-4 text-center sm:gap-[18px]">
                    <Apparition>
                        <span class="rounded-full border border-white bg-white/85 px-3.5 py-1.5 text-[13px] font-semibold tracking-[0.04em] text-marine-fonce uppercase">
                            À propos
                        </span>
                    </Apparition>
                    <Apparition :delai="100">
                        <h1 id="apropos-titre" class="text-[clamp(30px,4.8vw,60px)] leading-[1.08] font-semibold tracking-[-0.02em] text-balance">
                            Des documents faciles<br class="hidden sm:block" />
                            à&nbsp;<span class="font-['Instrument_Serif',Georgia,serif] font-normal text-marine italic">interroger</span>
                        </h1>
                    </Apparition>
                    <Apparition :delai="200">
                        <p class="max-w-[600px] text-base leading-normal text-muted-foreground sm:text-lg">
                            Nous construisons un assistant qui répond aux questions des équipes à partir de leurs propres
                            documents, et seulement d'eux.
                        </p>
                    </Apparition>
                </div>
            </section>

            <!-- Mission -->
            <section
                aria-labelledby="mission-titre"
                class="mx-auto flex max-w-[1180px] flex-wrap items-center gap-10 pt-16 md:gap-14 md:pt-[90px]"
            >
                <Apparition
                    aria-hidden="true"
                    class="relative h-[280px] min-w-0 flex-[1_1_420px] overflow-hidden rounded-[28px] sm:h-[360px]"
                    style="background: radial-gradient(ellipse 60% 60% at 30% 30%, rgba(149,177,238,0.6) 0%, rgba(149,177,238,0) 70%), radial-gradient(ellipse 50% 50% at 80% 85%, rgba(231,241,168,0.7) 0%, rgba(231,241,168,0) 70%), #eef2fa"
                >
                    <!-- Pile de documents -->
                    <div class="absolute top-10 left-6 h-[180px] w-[150px] -rotate-[8deg] rounded-[18px] bg-ciel sm:top-[60px] sm:left-[60px] sm:h-[230px] sm:w-[190px]"></div>
                    <div
                        class="absolute top-8 left-10 flex h-[180px] w-[150px] flex-col gap-2.5 rounded-[18px] border-2 border-marine bg-white px-[18px] py-5 sm:top-[50px] sm:left-[80px] sm:h-[230px] sm:w-[190px] sm:gap-3 sm:px-[22px] sm:py-[26px]"
                    >
                        <span class="text-[13px] font-bold text-marine">Procédure</span>
                        <span v-for="(ligne, index) in lignesDocument" :key="index" class="h-[7px] rounded" :class="[ligne.largeur, ligne.couleur]"></span>
                    </div>
                    <!-- Bulle de réponse -->
                    <div
                        class="flotte absolute right-4 bottom-6 flex w-[210px] flex-col gap-2 rounded-[4px_16px_16px_16px] border border-[#f0ecdc] bg-creme px-4 py-3.5 text-sm leading-[1.45] shadow-[0_14px_30px_rgba(54,76,132,0.16)] sm:right-10 sm:bottom-[50px] sm:w-[240px]"
                    >
                        <span>«&nbsp;Dans les <strong>30 jours</strong> suivant la dépense.&nbsp;»</span>
                        <span class="inline-flex items-center gap-1.5 self-start rounded-full border border-anis-bord bg-anis px-[9px] py-[3px] text-xs font-bold text-marine-fonce">
                            <Check class="size-3" :stroke-width="2.6" />
                            1 source
                        </span>
                    </div>
                </Apparition>

                <!-- Texte : marge intérieure sur mobile, alignée sur celle du bandeau du haut -->
                <Apparition :delai="150" class="flex min-w-0 flex-[1_1_420px] flex-col gap-4 px-5 md:px-0">
                    <span class="self-start rounded-full border border-[#d5ddec] bg-white px-3 py-[5px] text-[13px] font-semibold text-marine">
                        Notre mission
                    </span>
                    <h2 id="mission-titre" class="text-[clamp(26px,3vw,34px)] leading-[1.2] font-semibold text-balance">
                        Retrouver la bonne information, sans fouiller
                    </h2>
                    <p class="text-base leading-relaxed text-muted-foreground sm:text-[17px]">
                        Une PME accumule des procédures, des contrats, des devis, des factures et des documents RH. La
                        réponse à une question est souvent quelque part dedans, mais personne ne sait où.
                    </p>
                    <p class="text-base leading-relaxed text-muted-foreground sm:text-[17px]">
                        Nous avons créé Sourcia pour que chacun puisse poser sa question en langage courant et obtenir une
                        réponse construite à partir de ses fichiers, jamais d'informations venues d'ailleurs, et toujours
                        accompagnée de sa source.
                    </p>
                </Apparition>
            </section>

            <!-- Valeurs -->
            <section
                aria-labelledby="valeurs-titre"
                class="mx-auto flex max-w-[1180px] flex-col items-center gap-9 pt-20 md:pt-[100px]"
            >
                <Apparition class="flex flex-col items-center gap-2.5 text-center">
                    <span class="rounded-full border border-[#d5ddec] bg-white px-3 py-[5px] text-[13px] font-semibold text-marine">
                        Nos valeurs
                    </span>
                    <h2 id="valeurs-titre" class="text-[clamp(26px,3.2vw,38px)] leading-[1.15] font-semibold">
                        Ce qui nous <span class="text-marine">guide</span>
                    </h2>
                </Apparition>
                <div class="grid w-full gap-5 md:grid-cols-3">
                    <Apparition
                        v-for="(valeur, index) in valeurs"
                        :key="valeur.titre"
                        :delai="index * 120"
                        as="article"
                        class="flex flex-col gap-3.5 rounded-3xl border border-[#e3e9f5] bg-white p-7 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(54,76,132,0.12)] sm:p-[30px]"
                    >
                        <span aria-hidden="true" class="flex size-12 items-center justify-center rounded-[14px]" :class="valeur.fond">
                            <component :is="valeur.icone" class="size-6" :stroke-width="2.2" />
                        </span>
                        <h3 class="text-[21px] font-semibold">{{ valeur.titre }}</h3>
                        <p class="text-base leading-relaxed text-muted-foreground">{{ valeur.texte }}</p>
                    </Apparition>
                </div>
            </section>

            <!-- Équipe : bandeau sur toute la largeur -->
            <section
                aria-labelledby="equipe-titre"
                class="-mx-4 mt-20 px-4 pt-16 pb-20 sm:-mx-5 sm:px-5 md:mt-[100px] md:pt-20 md:pb-[90px]"
                style="background: radial-gradient(ellipse 50% 60% at 50% 100%, rgba(149,177,238,0.6) 0%, rgba(149,177,238,0) 70%), linear-gradient(180deg, #f7f9fe 0%, #e3eafa 100%)"
            >
                <div class="mx-auto flex max-w-[1000px] flex-col items-center gap-9">
                    <Apparition class="flex flex-col items-center gap-2.5 text-center">
                        <span class="rounded-full border border-[#d5ddec] bg-white px-3 py-[5px] text-[13px] font-semibold text-marine">
                            L'équipe
                        </span>
                        <h2 id="equipe-titre" class="text-[clamp(26px,3.2vw,38px)] leading-[1.15] font-semibold text-balance">
                            Trois expertises, un même
                            <span class="font-['Instrument_Serif',Georgia,serif] font-normal text-marine italic">objectif</span>
                        </h2>
                        <p class="max-w-[520px] text-base leading-normal text-muted-foreground sm:text-[17px]">
                            Une petite équipe qui réunit intelligence artificielle, développement et design.
                        </p>
                    </Apparition>

                    <!-- Mobile : lignes compactes. À partir de 640 px : cartes de la maquette -->
                    <div class="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-[22px]">
                        <Apparition
                            v-for="(membre, index) in equipe"
                            :key="membre.prenom"
                            :delai="index * 120"
                            as="article"
                            class="flex items-start gap-4 rounded-[20px] bg-white p-4 text-left shadow-[0_10px_26px_rgba(54,76,132,0.1)] sm:max-w-[300px] sm:flex-[1_1_260px] sm:flex-col sm:items-center sm:gap-3 sm:rounded-3xl sm:p-7 sm:text-center sm:shadow-[0_14px_34px_rgba(54,76,132,0.12)] sm:hover:-translate-y-1 sm:hover:shadow-[0_20px_44px_rgba(54,76,132,0.18)]"
                        >
                            <span
                                aria-hidden="true"
                                class="flex size-14 shrink-0 items-center justify-center rounded-[18px] text-2xl font-bold sm:size-[88px] sm:rounded-[26px] sm:text-4xl"
                                :class="membre.avatar"
                            >
                                {{ membre.prenom.charAt(0) }}
                            </span>
                            <div class="flex min-w-0 flex-col items-start gap-1.5 sm:items-center sm:gap-3">
                                <h3 class="text-lg font-semibold sm:text-xl">{{ membre.prenom }}</h3>
                                <span class="rounded-full bg-ciel-pale px-2.5 py-0.5 text-[13px] font-semibold text-marine sm:px-3 sm:py-1 sm:text-sm">
                                    {{ membre.role }}
                                </span>
                                <p class="text-sm leading-normal text-muted-foreground sm:text-[15px] sm:leading-[1.55]">{{ membre.texte }}</p>
                            </div>
                        </Apparition>
                    </div>
                </div>
            </section>

            <!-- Appel à l'action -->
            <section aria-labelledby="action-titre" class="mx-auto max-w-[1180px] py-16 md:py-[90px]">
                <Apparition class="flex flex-col items-center gap-4 text-center">
                    <h2 id="action-titre" class="text-[clamp(26px,3vw,36px)] font-semibold text-balance">
                        Prêt à interroger vos documents&nbsp;?
                    </h2>
                    <p class="text-base text-muted-foreground sm:text-[17px]">
                        Des questions offertes à l'inscription, sans carte bancaire.
                    </p>
                    <Link
                        :href="actionPrincipale.href"
                        class="mt-1.5 flex h-[50px] w-full items-center justify-center rounded-[14px] bg-marine px-6 text-base font-semibold text-white shadow-[0_10px_22px_rgba(54,76,132,0.3)] transition hover:-translate-y-0.5 hover:bg-marine-fonce sm:w-auto"
                    >
                        {{ actionPrincipale.titre }}
                    </Link>
                </Apparition>
            </section>
        </main>
    </div>

    <SiteFooter />
</template>

<style scoped>
/* La bulle de réponse ondule doucement */
.flotte {
    animation: flotter 6s ease-in-out infinite;
}

@keyframes flotter {
    0%,
    100% {
        transform: translateY(0);
    }

    50% {
        transform: translateY(-8px);
    }
}

@media (prefers-reduced-motion: reduce) {
    .flotte {
        animation: none;
    }
}
</style>
