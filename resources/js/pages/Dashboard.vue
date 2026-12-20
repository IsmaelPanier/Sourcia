<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import {
    CalendarDays,
    ChartColumn,
    CreditCard,
    FileText,
    MessageCircle,
    Plus,
    Search,
    Upload,
} from '@lucide/vue';
import { computed } from 'vue';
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

const raccourcis = [
    { titre: 'Déposer un document', icone: Upload, fond: 'bg-ciel-pale', href: liens.depot },
    { titre: 'Poser une question', icone: MessageCircle, fond: 'bg-anis', href: liens.nouvelleQuestion },
    { titre: 'Mes documents', icone: FileText, fond: 'bg-ciel-pale', href: liens.documents },
    { titre: 'Acheter des crédits', icone: CreditCard, fond: 'bg-anis', href: liens.credits },
];

// Données de démo, à remplacer par celles envoyées par le contrôleur.
// conversationId correspond aux conversations de démo du Chat.
const dernieresQuestions = [
    { conversationId: 2, question: 'Quel est le délai pour envoyer mon justificatif ?', detail: 'Source : procedure.txt · 16 déc.', fond: 'bg-anis' },
    { conversationId: 3, question: 'Quelle est la procédure de remboursement ?', detail: 'Source : procedure.txt · 15 déc.', fond: 'bg-ciel-pale' },
    { conversationId: 4, question: 'Quels délais de préavis dans mes contrats ?', detail: '2 sources · 12 déc.', fond: 'bg-anis' },
];

const chiffres = [
    { libelle: 'Mes documents', valeur: '4', icone: FileText, fond: 'bg-ciel-pale' },
    { libelle: 'Questions restantes', valeur: '12', icone: MessageCircle, fond: 'bg-anis' },
    { libelle: 'Questions ce mois-ci', valeur: '8', icone: ChartColumn, fond: 'bg-ciel-pale' },
    { libelle: 'Dernier dépôt', valeur: '15 déc.', icone: CalendarDays, fond: 'bg-anis' },
];
</script>

<template>
    <Head title="Tableau de bord" />

    <div class="flex flex-1 flex-col gap-7 px-[clamp(20px,3.5vw,48px)] pt-7 pb-10">
        <!-- Recherche et bouton principal -->
        <div class="flex flex-wrap items-center justify-between gap-4">
            <label
                class="flex h-[46px] flex-[0_1_340px] items-center gap-2.5 rounded-xl bg-white px-4 text-muted-foreground shadow-[0_4px_14px_rgba(54,76,132,0.06)]"
            >
                <Search class="size-[18px]" aria-hidden="true" />
                <span class="sr-only">Rechercher</span>
                <input
                    type="search"
                    placeholder="Rechercher un document…"
                    class="min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-offset-4"
                />
            </label>
            <Link
                :href="liens.nouvelleQuestion"
                class="flex h-[46px] items-center gap-2 rounded-xl bg-marine px-5 text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.28)] hover:bg-marine-fonce"
            >
                <Plus class="size-[18px]" aria-hidden="true" />
                Nouvelle question
            </Link>
        </div>

        <div class="flex flex-wrap gap-7">
            <!-- Accueil -->
            <section
                class="flex flex-[2_1_460px] flex-wrap items-center gap-6 rounded-3xl bg-white px-10 py-9 shadow-[0_10px_30px_rgba(54,76,132,0.08)]"
            >
                <div class="flex flex-[1_1_300px] flex-col gap-2.5">
                    <h1 class="text-[40px] font-semibold">Bonjour {{ prenom }} !</h1>
                    <p class="mb-[18px] text-[17px] text-muted-foreground">
                        Que cherchez-vous dans vos documents aujourd'hui ?
                    </p>
                    <div class="grid grid-cols-2 gap-x-6 gap-y-2.5">
                        <Link
                            v-for="raccourci in raccourcis"
                            :key="raccourci.titre"
                            :href="raccourci.href"
                            class="flex min-h-11 items-center gap-2.5 text-[15px] text-foreground hover:text-marine"
                        >
                            <span
                                class="flex size-7 shrink-0 items-center justify-center rounded-lg"
                                :class="raccourci.fond"
                            >
                                <component :is="raccourci.icone" class="size-4 text-marine" aria-hidden="true" />
                            </span>
                            {{ raccourci.titre }}
                        </Link>
                    </div>
                </div>
                <svg
                    width="220"
                    height="190"
                    viewBox="0 0 220 190"
                    aria-hidden="true"
                    class="max-w-full flex-[0_1_220px]"
                >
                    <circle cx="112" cy="98" r="84" fill="#EEF2FA" />
                    <rect x="52" y="44" width="96" height="120" rx="14" fill="#95B1EE" transform="rotate(-8 100 104)" />
                    <rect x="72" y="36" width="96" height="120" rx="14" fill="#FFFFFF" stroke="#364C84" stroke-width="3" />
                    <path d="M90 66h60M90 82h44M90 98h52M90 114h36" stroke="#364C84" stroke-width="4" stroke-linecap="round" />
                    <rect x="88" y="126" width="46" height="14" rx="7" fill="#E7F1A8" />
                    <path d="M178 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="#E7F1A8" stroke="#364C84" stroke-width="2.5" stroke-linejoin="round" />
                    <circle cx="48" cy="150" r="7" fill="#364C84" />
                </svg>
            </section>

            <!-- Dernières questions -->
            <section class="flex flex-[1_1_300px] flex-col gap-3.5">
                <div class="flex items-center justify-between gap-2">
                    <h2 class="text-[19px] font-semibold">Dernières questions</h2>
                    <Link :href="liens.chat" class="text-sm font-semibold text-marine hover:text-marine-fonce">Tout voir</Link>
                </div>
                <Link
                    v-for="item in dernieresQuestions"
                    :key="item.question"
                    :href="lienConversation(item.conversationId)"
                    class="flex items-center gap-3.5 rounded-[18px] bg-white p-4 text-foreground shadow-[0_6px_18px_rgba(54,76,132,0.06)]"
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
            </section>
        </div>

        <!-- Chiffres : contenu centré dans chaque carte -->
        <section aria-label="En chiffres" class="flex flex-wrap gap-6">
            <div
                v-for="chiffre in chiffres"
                :key="chiffre.libelle"
                class="flex flex-[1_1_200px] flex-col items-center gap-3.5 rounded-[20px] bg-white p-6 text-center shadow-[0_8px_22px_rgba(54,76,132,0.07)]"
            >
                <span
                    class="flex size-11 items-center justify-center rounded-xl"
                    :class="chiffre.fond"
                >
                    <component :is="chiffre.icone" class="size-[22px] text-marine" aria-hidden="true" />
                </span>
                <span class="text-[15px] text-muted-foreground">{{ chiffre.libelle }}</span>
                <span class="text-[28px] font-semibold">{{ chiffre.valeur }}</span>
            </div>
        </section>
    </div>
</template>
