<script setup lang="ts">
import { Head, usePage } from '@inertiajs/vue3';
import { Database, MousePointer2, TextSearch } from '@lucide/vue';
import { computed } from 'vue';
import AppelFinal from '@/components/AppelFinal.vue';
import Apparition from '@/components/Apparition.vue';
import LienEvitement from '@/components/LienEvitement.vue';
import MurDocuments from '@/components/MurDocuments.vue';
import SiteFooter from '@/components/SiteFooter.vue';
import SiteHeader from '@/components/SiteHeader.vue';
import Surligne from '@/components/Surligne.vue';
import { dashboard, register } from '@/routes';

const page = usePage();
const connecte = computed(() => Boolean(page.props.auth.user));

// Bouton final : créer un compte, ou aller dans son espace si on est connecté
const actionPrincipale = computed(() =>
    connecte.value
        ? { titre: 'Accéder à mon espace', href: dashboard().url }
        : { titre: 'Créer un compte gratuit', href: register().url },
);

const coulisses = [
    { titre: 'Sourcia lit', texte: 'Il extrait le texte de votre document et le découpe en courts passages.' },
    { titre: 'Il compare', texte: 'Votre question est rapprochée de chaque passage, même si les mots sont différents.' },
    { titre: 'Il choisit', texte: 'Seuls les passages les plus proches servent à écrire la réponse.' },
    { titre: 'Il prouve', texte: 'La réponse arrive avec le passage utilisé, surligné dans le document.' },
];

const refus = [
    { barre: 'Inventer une réponse', titre: 'Fiabilité', texte: 'Si vos documents ne disent rien, il vous répond qu’il n’a pas trouvé.' },
    { barre: 'Répondre sans preuve', titre: 'Transparence', texte: 'Chaque réponse renvoie au passage qui la justifie. À vous de vérifier.' },
    { barre: 'Mélanger vos fichiers avec ceux des autres', titre: 'Confidentialité', texte: 'Chaque compte interroge seulement ses propres documents.' },
];

const equipe = [
    { prenom: 'Ismael', role: 'Ingénieur IA', texte: 'Conçoit la recherche dans vos documents et la rédaction des réponses.', icone: TextSearch, fond: 'bg-indigo-600 text-white', penche: 'hover:-rotate-2' },
    { prenom: 'Hans', role: 'Développeur backend', texte: 'Construit l’API, la base de données et la sécurité des comptes.', icone: Database, fond: 'bg-indigo-950 text-white', penche: 'hover:rotate-1' },
    { prenom: 'Ryme', role: 'Développeuse front-end et UX', texte: 'Dessine et développe l’interface que vous utilisez chaque jour.', icone: MousePointer2, fond: 'bg-marqueur text-indigo-950', penche: 'hover:rotate-2' },
];
</script>

<template>
    <Head title="À propos" />

    <div class="relative overflow-x-clip">
        <div class="halo" aria-hidden="true"></div>
        <LienEvitement />
        <SiteHeader actif="À propos" />

        <main id="contenu" tabindex="-1" class="relative">
            <section class="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.5fr_1fr]">
                <div>
                    <Apparition>
                        <h1 class="text-[clamp(2.25rem,5.6vw,4.5rem)] leading-[1.06] font-semibold tracking-tight">
                            La réponse est déjà dans vos documents. On&nbsp;la <Surligne :delai="700">surligne</Surligne>.
                        </h1>
                    </Apparition>
                    <Apparition :delai="120">
                        <p class="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
                            Sourcia est un assistant qui répond aux équipes à partir de leurs propres documents, et seulement d’eux.
                        </p>
                    </Apparition>
                </div>

                <!-- Notre symbole, en grand -->
                <figure class="flex flex-col items-center gap-6 max-lg:flex-row max-lg:gap-5">
                    <svg
                        viewBox="0 0 220 260"
                        aria-hidden="true"
                        class="symbole w-24 shrink-0 rotate-6 transition duration-500 ease-out hover:rotate-0 motion-reduce:transition-none lg:w-60"
                        fill="none"
                        stroke-linecap="round"
                    >
                        <rect width="220" height="260" rx="30" fill="var(--color-indigo-700)" />
                        <g stroke="#fff" stroke-width="14">
                            <path d="M46 60h128" />
                            <path d="M46 96h92" />
                            <path d="M46 176h118" />
                            <path d="M46 212h64" />
                        </g>
                        <path class="ligne-jaune" d="M46 139L150 132" stroke="var(--color-marqueur)" stroke-width="30" pathLength="1" />
                    </svg>
                    <figcaption class="max-w-52 text-slate-600 lg:text-center">Notre symbole&nbsp;: une page, et la ligne qui vous répond.</figcaption>
                </figure>
            </section>

            <!-- Mission -->
            <section aria-labelledby="mission-titre" class="mt-20 overflow-hidden bg-indigo-950 py-16 text-white lg:mt-28 lg:py-24">
                <MurDocuments />
                <div class="mx-auto mt-14 grid max-w-6xl gap-6 px-4 sm:px-8 lg:mt-20 lg:grid-cols-2 lg:gap-16">
                    <h2 id="mission-titre" class="titre-site">Trouver la bonne phrase, sans fouiller</h2>
                    <div class="space-y-4 text-lg leading-relaxed text-indigo-100">
                        <p>
                            Une PME accumule des procédures, des contrats, des devis et des factures. La réponse est souvent quelque part
                            dedans, mais personne ne sait où.
                        </p>
                        <p>Avec Sourcia, chacun pose sa question avec ses mots et reçoit la bonne phrase, dans le bon document.</p>
                    </div>
                </div>
            </section>

            <!-- Coulisses -->
            <section aria-labelledby="coulisses-titre" class="mx-auto mt-20 max-w-6xl px-4 sm:px-8 lg:mt-32">
                <h2 id="coulisses-titre" class="titre-site">Ce qui se passe quand vous posez une question</h2>
                <ol class="mt-12 grid gap-x-8 md:grid-cols-4">
                    <Apparition
                        v-for="(etape, index) in coulisses"
                        :key="etape.titre"
                        as="li"
                        :delai="index * 160"
                        class="etape relative pb-9 pl-16 md:pt-20 md:pb-0 md:pl-0"
                    >
                        <span
                            aria-hidden="true"
                            class="absolute top-0 left-0 z-10 grid size-12 place-items-center rounded-full text-lg font-semibold"
                            :class="index === coulisses.length - 1 ? 'bg-marqueur text-indigo-950' : 'bg-indigo-700 text-white'"
                        >
                            {{ index + 1 }}
                        </span>
                        <h3 class="text-xl font-semibold tracking-tight">{{ etape.titre }}</h3>
                        <p class="mt-2 text-[17px] leading-relaxed text-slate-600">{{ etape.texte }}</p>
                    </Apparition>
                </ol>
            </section>

            <!-- Engagements, dits par ce que Sourcia refuse de faire -->
            <section aria-labelledby="refus-titre" class="mx-auto mt-20 max-w-6xl px-4 sm:px-8 lg:mt-32">
                <h2 id="refus-titre" class="titre-site">Ce que Sourcia ne fera <Surligne>jamais</Surligne></h2>
                <ul class="mt-10 border-b border-slate-200">
                    <Apparition
                        v-for="(element, index) in refus"
                        :key="element.titre"
                        as="li"
                        :delai="index * 120"
                        class="grid gap-x-16 gap-y-4 border-t border-slate-200 py-8 lg:grid-cols-[1.3fr_1fr] lg:items-center"
                    >
                        <p class="text-2xl leading-snug font-semibold tracking-tight sm:text-4xl">
                            <span class="barre">{{ element.barre }}</span>
                        </p>
                        <div>
                            <h3 class="text-lg font-semibold">{{ element.titre }}</h3>
                            <p class="mt-1 text-[17px] leading-relaxed text-slate-600">{{ element.texte }}</p>
                        </div>
                    </Apparition>
                </ul>
            </section>

            <!-- Équipe -->
            <section aria-labelledby="equipe-titre" class="mx-auto mt-20 max-w-6xl px-4 pb-24 sm:px-8 lg:mt-32 lg:pb-32">
                <h2 id="equipe-titre" class="titre-site">Trois personnes, un même objectif</h2>
                <p class="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
                    Sourcia est né à l’EPITA, d’un projet web mené à trois&nbsp;: une personne pour l’IA, une pour le serveur, une pour l’interface.
                </p>
                <ul class="mt-10 grid gap-8 md:grid-cols-3">
                    <Apparition v-for="(membre, index) in equipe" :key="membre.prenom" as="li" :delai="index * 130" class="max-md:flex max-md:items-center max-md:gap-5">
                        <div
                            aria-hidden="true"
                            class="relative overflow-hidden rounded-3xl transition duration-300 ease-out motion-reduce:transition-none max-md:size-24 max-md:shrink-0 md:aspect-[5/4]"
                            :class="[membre.fond, membre.penche]"
                        >
                            <span class="absolute -bottom-3 left-3 text-8xl leading-none font-semibold tracking-tighter md:-bottom-8 md:left-5 md:text-[13rem]">
                                {{ membre.prenom.charAt(0) }}
                            </span>
                            <component :is="membre.icone" class="absolute top-6 right-6 size-10 max-md:hidden" :stroke-width="1.75" />
                        </div>
                        <div class="md:mt-5">
                            <h3 class="text-xl font-semibold tracking-tight">{{ membre.prenom }}</h3>
                            <p class="mt-0.5 font-medium text-indigo-700">{{ membre.role }}</p>
                            <p class="mt-2 text-[17px] leading-relaxed text-slate-600">{{ membre.texte }}</p>
                        </div>
                    </Apparition>
                </ul>
            </section>

            <AppelFinal :titre="actionPrincipale.titre" :href="actionPrincipale.href" />
        </main>
    </div>

    <SiteFooter />
</template>

<style scoped>
/* Le trait qui relie les étapes : vertical sur téléphone, horizontal ensuite */
.etape:not(:last-child)::before {
    content: '';
    position: absolute;
    top: 3rem;
    bottom: 0;
    left: 1.4375rem;
    border-left: 2px dashed var(--color-indigo-300);
}

@media (min-width: 48rem) {
    .etape:not(:last-child)::before {
        top: 1.4375rem;
        right: -2rem;
        bottom: auto;
        left: 3rem;
        border-top: 2px dashed var(--color-indigo-300);
        border-left: 0;
    }
}

/* Phrase rayée au feutre, un peu de travers */
.barre {
    background: linear-gradient(177.5deg, transparent 46%, var(--color-indigo-600) 47%, var(--color-indigo-600) 56%, transparent 57%) no-repeat 0 0 / 100% 100%;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
}

.ligne-jaune {
    stroke-dasharray: 1;
}

@media (prefers-reduced-motion: no-preference) {
    .ligne-jaune {
        animation: dessiner 900ms 700ms cubic-bezier(0.5, 0, 0.15, 1) backwards;
    }
}

@keyframes dessiner {
    from {
        stroke-dashoffset: 1;
        stroke-width: 0;
    }
}
</style>
