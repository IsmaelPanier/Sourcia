<script setup lang="ts">
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import {
    ArrowRight,
    CalendarDays,
    ChartColumn,
    CreditCard,
    FileText,
    MessageCircle,
    Plus,
    Search,
    Upload,
} from '@lucide/vue';
import { computed, ref } from 'vue';
import Apparition from '@/components/Apparition.vue';
import { chat, credits, documents } from '@/routes';

const page = usePage();
const prenom = computed(() => page.props.auth.user.name.split(' ')[0]);

const liens = {
    chat: chat().url,
    nouvelleQuestion: `${chat().url}?nouvelle=1`,
    documents: documents().url,
    depot: `${documents().url}?depot=1`,
    credits: credits().url,
};

const lienConversation = (id: number) => `${chat().url}?conversation=${id}`;

// Recherche : ouvre la page Documents, déjà filtrée (/documents?recherche=…)
const recherche = ref('');

function rechercher() {
    const texte = recherche.value.trim();

    router.visit(texte === '' ? liens.documents : `${liens.documents}?recherche=${encodeURIComponent(texte)}`);
}

const raccourcis = [
    { titre: 'Déposer un document', icone: Upload, fond: 'bg-ciel-pale', href: liens.depot },
    { titre: 'Poser une question', icone: MessageCircle, fond: 'border border-anis-bord bg-anis', href: liens.nouvelleQuestion },
    { titre: 'Mes documents', icone: FileText, fond: 'bg-ciel-pale', href: liens.documents },
    { titre: 'Acheter des crédits', icone: CreditCard, fond: 'border border-anis-bord bg-anis', href: liens.credits },
];

// Données de démo, à remplacer par celles envoyées par le contrôleur.
// conversationId correspond aux conversations de démo du Chat.
const dernieresQuestions = [
    { conversationId: 2, question: 'Quel est le délai pour envoyer mon justificatif\u00a0?', detail: 'Source : procedure.txt · 16 déc.', fond: 'border border-anis-bord bg-anis' },
    { conversationId: 3, question: 'Quelle est la procédure de remboursement\u00a0?', detail: 'Source : procedure.txt · 15 déc.', fond: 'bg-ciel-pale' },
    { conversationId: 4, question: 'Quels délais de préavis dans mes contrats\u00a0?', detail: '2 sources · 12 déc.', fond: 'border border-anis-bord bg-anis' },
];

// Démo : « total » sera le nombre de crédits de la dernière recharge
const solde = { restantes: 12, total: 20 };
const pourcentage = Math.round((solde.restantes / solde.total) * 100);

// Chaque mini-carte a sa couleur : pastille de l'icône et léger dégradé de fond.
// « unite » s'affiche en petit juste après le chiffre (« 8 questions »).
const miniChiffres = [
    {
        libelle: 'Documents',
        valeur: '4',
        unite: '',
        icone: FileText,
        pastille: 'bg-ciel-pale text-marine',
        fond: 'bg-[linear-gradient(160deg,#ffffff_45%,#e8eefb_100%)]',
    },
    {
        libelle: 'posées ce mois-ci',
        valeur: '8',
        unite: 'questions',
        icone: ChartColumn,
        pastille: 'border border-anis-bord bg-anis text-marine-fonce',
        fond: 'bg-[linear-gradient(160deg,#ffffff_45%,#f3f8d4_100%)]',
    },
    {
        libelle: 'Dernier dépôt',
        valeur: '15 déc.',
        unite: '',
        icone: CalendarDays,
        pastille: 'border border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]',
        fond: 'bg-[linear-gradient(160deg,#ffffff_45%,#fff8e6_100%)]',
    },
];
</script>

<template>
    <Head title="Tableau de bord" />

    <div class="flex flex-1 flex-col gap-6 px-[clamp(16px,3.5vw,48px)] pt-5 pb-8 sm:gap-7 sm:pt-7 sm:pb-10">
        <!-- Recherche et bouton principal : l'un sous l'autre sur téléphone -->
        <Apparition class="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <form role="search" class="w-full sm:w-auto sm:flex-[0_1_340px]" @submit.prevent="rechercher">
                <div
                    class="flex h-[46px] items-center gap-2.5 rounded-xl bg-white pr-[3px] pl-4 text-muted-foreground shadow-[0_4px_14px_rgba(54,76,132,0.06)] transition focus-within:shadow-[0_0_0_2px_#95b1ee,0_4px_14px_rgba(54,76,132,0.06)]"
                >
                    <Search class="size-[18px] shrink-0" aria-hidden="true" />
                    <label for="recherche-documents" class="sr-only">Rechercher un document par titre</label>
                    <input
                        id="recherche-documents"
                        v-model="recherche"
                        type="search"
                        enterkeyhint="search"
                        placeholder="Rechercher un document…"
                        class="h-full min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none"
                    />
                    <!-- Flèche de validation : apparaît dès qu'on a tapé quelque chose -->
                    <Transition
                        enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
                        enter-from-class="scale-75 opacity-0"
                        leave-active-class="transition duration-150 ease-in motion-reduce:transition-none"
                        leave-to-class="scale-75 opacity-0"
                    >
                        <button
                            v-if="recherche.trim() !== ''"
                            type="submit"
                            aria-label="Lancer la recherche"
                            class="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-marine text-white shadow-[0_4px_10px_rgba(54,76,132,0.25)] transition-colors hover:bg-marine-fonce"
                        >
                            <ArrowRight class="size-[18px]" :stroke-width="2.2" aria-hidden="true" />
                        </button>
                    </Transition>
                </div>
            </form>
            <Link
                :href="liens.nouvelleQuestion"
                class="group flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-marine px-5 text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.28)] transition hover:-translate-y-0.5 hover:bg-marine-fonce sm:w-auto"
            >
                <Plus class="size-[18px] text-anis transition-transform group-hover:rotate-90" aria-hidden="true" />
                Nouvelle question
            </Link>
        </Apparition>

        <div class="flex flex-wrap gap-6 sm:gap-7">
            <!-- Accueil -->
            <Apparition
                as="section"
                :delai="80"
                class="flex min-w-0 flex-[2_1_460px] flex-wrap items-center gap-6 rounded-3xl bg-white px-5 py-6 shadow-[0_10px_30px_rgba(54,76,132,0.08)] sm:px-10 sm:py-9"
            >
                <div class="flex min-w-0 flex-[1_1_300px] flex-col gap-2.5">
                    <h1 class="text-[clamp(28px,6vw,40px)] leading-tight font-semibold">Bonjour {{ prenom }}&nbsp;!</h1>
                    <p class="mb-3 text-base text-muted-foreground sm:mb-[18px] sm:text-[17px]">
                        Que cherchez-vous dans vos documents aujourd'hui&nbsp;?
                    </p>
                    <!-- Téléphone : tuiles 2×2. À partir de 640 px : lignes, comme sur la maquette -->
                    <div class="grid grid-cols-2 gap-2.5 sm:gap-x-6 sm:gap-y-2.5">
                        <Link
                            v-for="raccourci in raccourcis"
                            :key="raccourci.titre"
                            :href="raccourci.href"
                            class="group flex min-h-11 flex-col items-center justify-center gap-2 rounded-2xl border border-[#e3e8f2] bg-[#f7f9fe] p-3 text-center text-sm font-medium text-foreground transition-colors hover:border-ciel hover:text-marine sm:flex-row sm:justify-start sm:gap-2.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-left sm:text-[15px] sm:font-normal"
                        >
                            <span
                                class="flex size-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110 sm:size-7 sm:rounded-lg"
                                :class="raccourci.fond"
                            >
                                <component :is="raccourci.icone" class="size-[18px] text-marine sm:size-4" aria-hidden="true" />
                            </span>
                            {{ raccourci.titre }}
                        </Link>
                    </div>
                </div>

                <!-- Illustration : masquée sur téléphone -->
                <svg
                    width="220"
                    height="190"
                    viewBox="0 0 220 190"
                    aria-hidden="true"
                    class="hidden max-w-full flex-[0_1_220px] sm:block"
                >
                    <circle cx="112" cy="98" r="84" fill="#EEF2FA" />
                    <g class="document-flotte">
                        <rect x="52" y="44" width="96" height="120" rx="14" fill="#95B1EE" transform="rotate(-8 100 104)" />
                        <rect x="72" y="36" width="96" height="120" rx="14" fill="#FFFFFF" stroke="#364C84" stroke-width="3" />
                        <path d="M90 66h60M90 82h44M90 98h52M90 114h36" stroke="#364C84" stroke-width="4" stroke-linecap="round" />
                        <rect x="88" y="126" width="46" height="14" rx="7" fill="#E7F1A8" />
                    </g>
                    <path class="etincelle" d="M178 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="#E7F1A8" stroke="#364C84" stroke-width="2.5" stroke-linejoin="round" />
                    <circle cx="48" cy="150" r="7" fill="#364C84" />
                </svg>
            </Apparition>

            <!-- Dernières questions -->
            <Apparition as="section" :delai="160" class="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5">
                <div class="flex items-center justify-between gap-2">
                    <h2 class="text-[19px] font-semibold">Dernières questions</h2>
                    <Link :href="liens.chat" class="text-sm font-semibold text-marine hover:text-marine-fonce">Tout voir</Link>
                </div>
                <Link
                    v-for="item in dernieresQuestions"
                    :key="item.question"
                    :href="lienConversation(item.conversationId)"
                    class="flex items-center gap-3.5 rounded-[18px] bg-white p-4 text-foreground shadow-[0_6px_18px_rgba(54,76,132,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(54,76,132,0.12)]"
                >
                    <span
                        class="flex size-[42px] shrink-0 items-center justify-center rounded-xl"
                        :class="item.fond"
                    >
                        <MessageCircle class="size-5 text-marine" aria-hidden="true" />
                    </span>
                    <span class="flex min-w-0 flex-col gap-1">
                        <span class="text-[15px] font-medium">{{ item.question }}</span>
                        <span class="text-[13px] text-muted-foreground">{{ item.detail }}</span>
                    </span>
                </Link>
            </Apparition>
        </div>

        <!--
            Chiffres.
            Téléphone : carte vedette en pleine largeur, puis 3 mini-cartes en ligne.
            Grand écran : les 4 sur une ligne (lg:contents fait des mini-cartes des cases de la grille).
        -->
        <section aria-label="En chiffres" class="grid gap-3 sm:gap-6 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <!-- Carte vedette : questions restantes -->
            <Apparition
                :delai="240"
                class="relative flex flex-col gap-3 overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_55%,#26386a_100%)] p-5 text-white shadow-[0_16px_34px_rgba(54,76,132,0.3)] sm:p-6"
            >
                <!-- Décor : cercles et grande bulle en filigrane -->
                <span aria-hidden="true" class="absolute -top-10 -right-8 size-36 rounded-full bg-white/8"></span>
                <span aria-hidden="true" class="absolute -bottom-14 left-1/3 size-32 rounded-full bg-anis/10"></span>
                <MessageCircle aria-hidden="true" class="absolute right-4 bottom-3 size-20 text-white/10" :stroke-width="1.5" />

                <div class="relative flex items-center justify-between gap-3">
                    <span class="flex items-center gap-2 text-[15px] font-medium text-[#dce4f6]">
                        <span aria-hidden="true" class="flex size-8 items-center justify-center rounded-lg bg-white/12">
                            <MessageCircle class="size-[18px] text-anis" />
                        </span>
                        Questions restantes
                    </span>
                    <Link
                        :href="liens.credits"
                        class="group flex h-9 items-center gap-1.5 rounded-full border border-anis-bord bg-anis px-3.5 text-sm font-bold text-marine-fonce transition hover:bg-[#dbe890]"
                    >
                        Recharger
                        <ArrowRight class="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                </div>

                <p class="relative flex items-baseline gap-2">
                    <span class="text-[42px] leading-none font-semibold">{{ solde.restantes }}</span>
                    <span class="text-[15px] text-[#dce4f6]">sur {{ solde.total }}</span>
                </p>

                <div
                    class="relative h-2 overflow-hidden rounded-full bg-white/18"
                    role="progressbar"
                    :aria-valuenow="solde.restantes"
                    :aria-valuemin="0"
                    :aria-valuemax="solde.total"
                    aria-label="Questions restantes"
                >
                    <div class="jauge h-full rounded-full bg-anis" :style="{ width: `${pourcentage}%` }"></div>
                </div>
            </Apparition>

            <!-- Mini-cartes : 3 en ligne sur téléphone -->
            <div class="grid grid-cols-3 gap-3 sm:gap-6 lg:contents">
                <Apparition
                    v-for="(chiffre, index) in miniChiffres"
                    :key="chiffre.libelle"
                    :delai="320 + index * 80"
                    class="flex min-w-0 flex-col gap-2 rounded-[20px] border border-white p-3 shadow-[0_8px_22px_rgba(54,76,132,0.07)] hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(54,76,132,0.12)] sm:gap-3 sm:p-5"
                    :class="chiffre.fond"
                >
                    <span
                        aria-hidden="true"
                        class="flex size-8 items-center justify-center rounded-[10px] sm:size-10 sm:rounded-xl"
                        :class="chiffre.pastille"
                    >
                        <component :is="chiffre.icone" class="size-[18px] sm:size-5" />
                    </span>
                    <span class="flex flex-wrap items-baseline gap-x-1">
                        <span class="text-xl leading-tight font-semibold sm:text-[26px]">{{ chiffre.valeur }}</span>
                        <span v-if="chiffre.unite" class="text-xs font-semibold text-foreground/80 sm:text-sm">{{ chiffre.unite }}</span>
                    </span>
                    <span class="text-xs leading-snug text-muted-foreground sm:text-sm">{{ chiffre.libelle }}</span>
                </Apparition>
            </div>
        </section>
    </div>
</template>

<style scoped>
/* Le document de l'illustration flotte doucement */
.document-flotte {
    animation: flotter 6s ease-in-out infinite;
}

/* L'étoile scintille */
.etincelle {
    transform-box: fill-box;
    transform-origin: center;
    animation: scintiller 3s ease-in-out infinite;
}

/* La jauge se remplit à l'arrivée sur la page */
.jauge {
    animation: remplir 1.2s 0.5s ease-out both;
    transform-origin: left;
}

@keyframes flotter {
    0%,
    100% {
        transform: translateY(0);
    }

    50% {
        transform: translateY(-6px);
    }
}

@keyframes scintiller {
    0%,
    100% {
        transform: scale(1) rotate(0deg);
    }

    50% {
        transform: scale(1.18) rotate(12deg);
    }
}

@keyframes remplir {
    from {
        transform: scaleX(0);
    }

    to {
        transform: scaleX(1);
    }
}

@media (prefers-reduced-motion: reduce) {
    .document-flotte,
    .etincelle,
    .jauge {
        animation: none;
    }
}
</style>
