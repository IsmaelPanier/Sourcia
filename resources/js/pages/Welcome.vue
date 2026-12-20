<script setup lang="ts">
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import { ArrowRight, Check, FileText } from '@lucide/vue';
import { computed, ref } from 'vue';
import Apparition from '@/components/Apparition.vue';
import GrilleOffres from '@/components/GrilleOffres.vue';
import SiteFooter from '@/components/SiteFooter.vue';
import SiteHeader from '@/components/SiteHeader.vue';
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
    { numero: 1, titre: 'Déposez vos documents', texte: 'PDF texte, DOCX ou TXT. Sourcia en extrait le texte et le prépare pour la recherche.', fond: 'bg-ciel-pale text-marine' },
    { numero: 2, titre: 'Posez votre question', texte: 'En langage courant, comme à un collègue\u00a0: «\u00a0Quels délais de préavis dans mes contrats\u00a0?\u00a0»', fond: 'border border-anis-bord bg-anis text-marine-fonce' },
    { numero: 3, titre: 'Vérifiez la source', texte: 'Chaque réponse indique le document et le passage utilisés. Un clic suffit pour contrôler.', fond: 'bg-ciel-pale text-marine' },
];

const avantages = [
    { titre: 'Uniquement vos documents', texte: "Les réponses s'appuient sur vos fichiers, pas sur des connaissances générales." },
    { titre: 'Chaque réponse cite ses sources', texte: "Document, passage et extrait : vous vérifiez en un coup d'œil." },
    { titre: 'Vos documents restent à vous', texte: "Chacun n'interroge que ses propres documents." },
];

const documentsDemo = [
    { nom: 'procedure.txt', etat: 'Prêt', classe: 'bg-statut-ok text-statut-ok-texte' },
    { nom: 'contrat-cdi.pdf', etat: 'Prêt', classe: 'bg-statut-ok text-statut-ok-texte' },
    { nom: 'reglement.docx', etat: 'Analyse…', classe: 'bg-statut-info text-statut-info-texte' },
];
</script>

<template>
    <Head title="Sourcia, l'assistant documentaire des PME">
        <link rel="preconnect" href="https://fonts.bunny.net" />
        <link rel="stylesheet" href="https://fonts.bunny.net/css?family=instrument-serif:400i" />
    </Head>

    <div
        class="min-h-svh px-4 pt-4 text-foreground sm:px-5 sm:pt-5"
        style="background: radial-gradient(ellipse 60% 35% at 50% 12%, rgba(149,177,238,0.55) 0%, rgba(149,177,238,0) 70%), radial-gradient(ellipse 35% 25% at 85% 35%, rgba(231,241,168,0.6) 0%, rgba(231,241,168,0) 70%), radial-gradient(ellipse 30% 22% at 10% 50%, rgba(149,177,238,0.35) 0%, rgba(149,177,238,0) 70%), #eef2fa"
    >
        <SiteHeader />

        <main>
            <!-- Accroche -->
            <section class="mx-auto flex max-w-[900px] flex-col items-center gap-4 pt-10 text-center sm:gap-[22px] sm:pt-16 md:pt-[72px]">
                <Apparition>
                    <span
                        class="inline-flex items-center gap-2 rounded-full bg-white/85 py-1.5 pr-3.5 pl-1.5 text-[11px] font-semibold tracking-[0.04em] whitespace-nowrap text-marine-fonce uppercase shadow-[0_4px_14px_rgba(54,76,132,0.08)] sm:text-[13px]"
                    >
                        <span aria-hidden="true" class="flex size-6 items-center justify-center rounded-full border border-anis-bord bg-anis">
                            <Check class="size-3.5" :stroke-width="2.6" />
                        </span>
                        <span class="sm:hidden">Assistant documentaire</span>
                        <span class="hidden sm:inline">L'assistant documentaire des PME</span>
                    </span>
                </Apparition>
                <Apparition :delai="100">
                    <h1 class="text-[clamp(30px,5.4vw,68px)] leading-[1.08] font-semibold tracking-[-0.02em] text-balance">
                        Interrogez vos documents,<br class="hidden sm:block" />
                        obtenez des réponses
                        <span class="font-['Instrument_Serif',Georgia,serif] font-normal text-marine italic">sourcées</span>.
                    </h1>
                </Apparition>
                <Apparition :delai="200">
                    <p class="max-w-[620px] text-base leading-normal text-muted-foreground sm:text-lg md:text-[19px]">
                        Déposez vos procédures, contrats et factures. Posez vos questions en langage courant&nbsp;:
                        Sourcia répond à partir de vos documents et vous montre d'où vient chaque réponse.
                    </p>
                </Apparition>
                <Apparition :delai="300" class="mt-1.5 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                    <Link
                        :href="actionPrincipale.href"
                        class="group flex h-[50px] items-center justify-center gap-2 rounded-[14px] bg-marine px-6 text-base font-semibold text-white shadow-[0_10px_22px_rgba(54,76,132,0.3)] transition hover:-translate-y-0.5 hover:bg-marine-fonce"
                    >
                        {{ actionPrincipale.titre }}
                        <ArrowRight class="size-[18px] text-anis transition-transform group-hover:translate-x-1" :stroke-width="2.4" aria-hidden="true" />
                    </Link>
                    <a
                        href="#fonctionnement"
                        class="flex h-[50px] items-center justify-center rounded-[14px] border-[1.5px] border-[#d5ddec] bg-white px-[22px] text-base font-semibold text-marine transition hover:-translate-y-0.5 hover:border-ciel"
                    >
                        Voir comment ça marche
                    </a>
                </Apparition>
            </section>

            <!-- Aperçu du produit -->
            <Apparition :delai="400" as="section" aria-label="Aperçu de Sourcia" class="relative mx-auto mt-10 max-w-[1040px] sm:mt-14">
                <div
                    aria-hidden="true"
                    class="absolute top-[45%] left-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(149,177,238,0.55),rgba(231,241,168,0.25),rgba(238,242,250,0))] blur-[10px]"
                ></div>

                <!-- Fenêtre du Chat -->
                <div aria-hidden="true" class="relative mx-auto max-w-[580px] overflow-hidden rounded-3xl border border-[#e3e9f5] bg-white shadow-[0_30px_70px_rgba(54,76,132,0.18)]">
                    <div class="flex items-center gap-2 border-b border-[#eef0f5] px-[18px] py-3.5">
                        <span class="size-2.5 rounded-full bg-[#f3b8bf]"></span>
                        <span class="size-2.5 rounded-full bg-[#f5e1a4]"></span>
                        <span class="size-2.5 rounded-full bg-[#bfe3c8]"></span>
                        <span class="flex-1 text-center text-sm font-semibold text-muted-foreground">Chat</span>
                        <span class="w-[46px]"></span>
                    </div>
                    <div class="flex flex-col gap-3.5 bg-[linear-gradient(180deg,#f7f9fe_0%,#ffffff_100%)] p-4 text-left sm:p-[22px]">
                        <div class="max-w-[85%] self-end rounded-[16px_16px_4px_16px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_70%)] px-4 py-3 text-[15px] text-white">
                            Quel est le délai pour envoyer mon justificatif&nbsp;?
                        </div>
                        <div class="flex items-start gap-2.5">
                            <span class="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-marine text-base font-bold text-anis">S</span>
                            <div class="flex flex-1 flex-col gap-2.5 rounded-[4px_16px_16px_16px] border border-[#f0ecdc] bg-creme px-4 py-3.5">
                                <p class="text-[15px] leading-normal">
                                    Le justificatif doit être envoyé <strong>dans les 30 jours</strong> suivant la dépense.
                                </p>
                                <span class="inline-flex items-center gap-1.5 self-start rounded-full border border-anis-bord bg-anis px-2.5 py-1 text-[13px] font-bold text-marine-fonce">
                                    <Check class="size-3.5" :stroke-width="2.6" />
                                    1 source
                                </span>
                            </div>
                        </div>
                        <div class="mt-1 flex items-center gap-2.5 rounded-[14px] border-[1.5px] border-[#d5ddec] bg-white py-2 pr-2 pl-4">
                            <span class="flex-1 truncate text-sm text-[#6b7280]">Posez votre question sur vos documents…</span>
                            <span class="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-marine">
                                <ArrowRight class="size-4 text-white" :stroke-width="2.4" />
                            </span>
                        </div>
                    </div>
                </div>

                <!-- Cartes flottantes : seulement sur grand écran -->
                <div
                    aria-hidden="true"
                    class="flotte absolute top-[60px] -left-10 hidden w-[210px] flex-col gap-2.5 rounded-[18px] border border-white bg-white/92 p-4 text-left shadow-[0_18px_40px_rgba(54,76,132,0.16)] lg:flex"
                >
                    <span class="text-[13px] font-semibold text-muted-foreground">Mes documents</span>
                    <div v-for="doc in documentsDemo" :key="doc.nom" class="flex items-center justify-between gap-2 text-sm">
                        <span class="font-semibold">{{ doc.nom }}</span>
                        <span class="rounded-full px-2 py-0.5 text-xs font-semibold" :class="doc.classe">{{ doc.etat }}</span>
                    </div>
                </div>
                <div
                    aria-hidden="true"
                    class="flotte flotte-decalee absolute top-[150px] -right-10 hidden w-[230px] flex-col gap-2 rounded-[18px] border border-white bg-white/92 p-4 text-left shadow-[0_18px_40px_rgba(54,76,132,0.16)] lg:flex"
                >
                    <span class="flex items-center gap-2 text-[13px] font-semibold text-muted-foreground">
                        <FileText class="size-[15px] text-marine" />
                        Source utilisée
                    </span>
                    <span class="text-[15px] font-semibold">Procédure de remboursement</span>
                    <span class="text-[13px] text-muted-foreground">Passage 1</span>
                    <span class="rounded-[10px] border border-[#dce6a0] bg-[#f7fae4] px-3 py-2.5 text-[13px] text-muted-foreground italic">
                        «&nbsp;… dans les 30 jours suivant la dépense.&nbsp;»
                    </span>
                </div>
            </Apparition>

            <!--
                Sections du menu : l'espace avant chaque section est une marge extérieure (mt),
                pour que le lien du menu s'arrête au début du contenu.
                scroll-mt-20 laisse la place du menu s'il est visible.
            -->

            <!-- Comment ça marche -->
            <section id="fonctionnement" aria-labelledby="fonctionnement-titre" class="mx-auto mt-20 flex max-w-[1180px] scroll-mt-20 flex-col items-center gap-9 md:mt-[110px]">
                <Apparition class="flex flex-col items-center gap-2.5 text-center">
                    <span class="text-sm font-bold tracking-[0.06em] text-marine uppercase">Comment ça marche</span>
                    <h2 id="fonctionnement-titre" class="text-[clamp(26px,3.2vw,38px)] font-semibold tracking-[-0.01em] text-balance">
                        Trois étapes, aucune configuration
                    </h2>
                </Apparition>
                <div class="grid w-full gap-6 md:grid-cols-3">
                    <Apparition
                        v-for="(etape, index) in etapes"
                        :key="etape.numero"
                        :delai="index * 120"
                        as="article"
                        class="flex flex-col gap-3.5 rounded-3xl bg-white p-7 shadow-[0_10px_30px_rgba(54,76,132,0.08)] hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(54,76,132,0.14)]"
                    >
                        <span class="flex size-12 items-center justify-center rounded-[14px] text-xl font-bold" :class="etape.fond">
                            {{ etape.numero }}
                        </span>
                        <h3 class="text-[21px] font-semibold">{{ etape.titre }}</h3>
                        <p class="text-base leading-relaxed text-muted-foreground">{{ etape.texte }}</p>
                    </Apparition>
                </div>
            </section>

            <!-- Avantages -->
            <section id="avantages" aria-labelledby="avantages-titre" class="mx-auto mt-20 max-w-[1180px] scroll-mt-20 md:mt-[100px]">
                <Apparition
                    class="flex flex-wrap items-center gap-8 rounded-[28px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_55%,#26386a_100%)] p-6 text-white shadow-[0_30px_60px_rgba(54,76,132,0.3)] sm:p-8 md:gap-10 md:rounded-[32px] md:p-12"
                >
                    <div class="flex flex-[1_1_280px] flex-col gap-3.5">
                        <h2 id="avantages-titre" class="text-[clamp(26px,3vw,36px)] leading-tight font-semibold">
                            Des réponses fiables,
                            <span class="font-['Instrument_Serif',Georgia,serif] font-normal text-anis italic">ou rien</span>.
                        </h2>
                        <p class="text-base leading-relaxed text-[#dce4f6] sm:text-[17px]">
                            Sourcia n'invente pas. Quand vos documents ne contiennent pas la réponse, il vous le dit.
                        </p>
                    </div>
                    <ul class="flex flex-[1_1_280px] flex-col gap-3.5">
                        <li
                            v-for="avantage in avantages"
                            :key="avantage.titre"
                            class="flex items-start gap-3.5 rounded-[18px] border border-white/18 bg-white/10 p-4 transition hover:bg-white/15 sm:p-[18px]"
                        >
                            <span aria-hidden="true" class="flex size-7 shrink-0 items-center justify-center rounded-full bg-anis">
                                <Check class="size-[15px] text-marine-fonce" :stroke-width="2.6" />
                            </span>
                            <span class="flex flex-col gap-1">
                                <strong class="text-base sm:text-[17px]">{{ avantage.titre }}</strong>
                                <span class="text-[15px] text-[#dce4f6]">{{ avantage.texte }}</span>
                            </span>
                        </li>
                    </ul>
                </Apparition>
            </section>

            <!-- Tarifs : la même grille que la page Crédits -->
            <section id="tarifs" aria-labelledby="tarifs-titre" class="mx-auto mt-20 flex max-w-[1180px] scroll-mt-20 flex-col gap-6 pb-20 md:mt-[100px] md:pb-[100px]">
                <Apparition class="flex flex-col items-center gap-3 text-center">
                    <span class="text-sm font-bold tracking-[0.06em] text-marine uppercase">Tarifs</span>
                    <h2 id="tarifs-titre" class="text-[clamp(26px,3.2vw,38px)] font-semibold tracking-[-0.01em]">Commencez gratuitement</h2>
                    <p class="max-w-[560px] text-base leading-normal text-muted-foreground sm:text-lg">
                        Des questions offertes à l'inscription. Ensuite, rechargez avec un pack de crédits ou passez à
                        l'abonnement mensuel.
                    </p>
                </Apparition>

                <GrilleOffres v-model:type="typeOffre" :offres="offres" @choisir="choisirOffre" />

                <Apparition class="flex flex-col items-center gap-3 text-center md:-mt-3">
                    <p class="text-[13px] text-muted-foreground">1 crédit = 1 question · Sans engagement</p>
                    <Link
                        v-if="!connecte"
                        :href="register()"
                        class="text-[15px] font-semibold text-marine underline underline-offset-4 hover:text-marine-fonce"
                    >
                        Ou créez un compte gratuit pour essayer d'abord
                    </Link>
                </Apparition>
            </section>
        </main>
    </div>

    <SiteFooter />
</template>

<style scoped>
/* Les cartes flottantes ondulent doucement */
.flotte {
    animation: flotter 6s ease-in-out infinite;
}

.flotte-decalee {
    animation-delay: -3s;
}

@keyframes flotter {
    0%,
    100% {
        transform: translateY(0);
    }

    50% {
        transform: translateY(-10px);
    }
}

/* Défilement doux vers les sections du menu */
:global(html) {
    scroll-behavior: smooth;
}

@media (prefers-reduced-motion: reduce) {
    .flotte {
        animation: none;
    }

    :global(html) {
        scroll-behavior: auto;
    }
}
</style>
