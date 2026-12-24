<script setup lang="ts">
import { useIntersectionObserver, useMediaQuery } from '@vueuse/core';
import { computed, onBeforeUnmount, ref } from 'vue';
import BulleSourcia from '@/components/BulleSourcia.vue';
import FeuilletDocument from '@/components/FeuilletDocument.vue';
import TuileFormat from '@/components/TuileFormat.vue';

/*
 * Démonstration de l'accueil : on choisit une question, la réponse arrive
 * et le passage utilisé est surligné dans le document.
 * Exemples écrits ici : ils ne dépendent d'aucun compte.
 */
const exemples = [
    {
        question: 'Quel est le délai pour envoyer une note de frais\u00a0?',
        avant: 'Vous avez ',
        cle: '30 jours',
        apres: ' après la dépense.',
        titre: 'Procédure de notes de frais',
        format: 'PDF',
        extrait: 'La note de frais doit être envoyée dans les 30 jours suivant la dépense.',
        page: {
            numero: 2,
            blocs: [
                '# 4. Délai d’envoi',
                'La note de frais doit être envoyée dans les 30 jours suivant la dépense.',
                'Le remboursement est versé avec le salaire du mois suivant.',
                '# 5. Justificatifs',
                'Chaque dépense est accompagnée d’un reçu lisible.',
            ],
        },
    },
    {
        question: 'Combien de jours de télétravail par semaine\u00a0?',
        avant: 'Vous pouvez télétravailler ',
        cle: 'deux jours',
        apres: ' par semaine.',
        titre: 'Charte de télétravail',
        format: 'DOCX',
        extrait: 'Le télétravail est possible deux jours par semaine, en accord avec le responsable.',
        page: {
            numero: 1,
            blocs: [
                '# Jours de télétravail',
                'Le télétravail est possible deux jours par semaine, en accord avec le responsable.',
                'Les jours choisis sont indiqués dans le planning de l’équipe.',
                '# Horaires',
                'Les horaires habituels restent les mêmes à distance.',
            ],
        },
    },
    {
        question: 'Quel préavis pour résilier le contrat de nettoyage\u00a0?',
        avant: 'Le préavis est de ',
        cle: 'trois mois',
        apres: ' avant la date anniversaire.',
        titre: 'Contrat de nettoyage',
        format: 'PDF',
        extrait: 'Chaque partie peut y mettre fin en respectant un préavis de trois mois avant la date anniversaire.',
        page: {
            numero: 3,
            blocs: [
                '# Article 7. Durée',
                'Le contrat est conclu pour un an et se renouvelle tacitement.',
                '# Article 8. Préavis',
                'Chaque partie peut y mettre fin en respectant un préavis de trois mois avant la date anniversaire.',
                'Pendant le préavis, les conditions du contrat restent les mêmes.',
            ],
        },
    },
] as const;

const choix = ref(0);
const exemple = computed(() => exemples[choix.value]);
const page = computed(() => ({ numero: exemple.value.page.numero, blocs: [...exemple.value.page.blocs] }));

// La réponse arrive après un court temps de recherche, puis le passage se surligne
const cherche = ref(false);
const calme = useMediaQuery('(prefers-reduced-motion: reduce)');
let minuteur: number | undefined;

function jouer(index: number) {
    choix.value = index;
    window.clearTimeout(minuteur);
    cherche.value = !calme.value;
    minuteur = window.setTimeout(() => (cherche.value = false), 1100);
}

const demo = ref<HTMLElement | null>(null);
const { stop } = useIntersectionObserver(
    demo,
    ([entree]) => {
        if (entree?.isIntersecting) {
            jouer(choix.value);
            stop();
        }
    },
    { threshold: 0.35 },
);

onBeforeUnmount(() => window.clearTimeout(minuteur));
</script>

<template>
    <div ref="demo" class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgb(79_70_229/.12)] lg:grid lg:grid-cols-[1.1fr_1fr]">
        <div class="flex flex-col p-4 sm:p-8">
            <div aria-live="polite" class="flex flex-1 flex-col justify-center lg:min-h-64">
                <div :key="choix" class="space-y-4 duration-300 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none">
                    <p class="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-md bg-indigo-600 px-4 py-3 text-[17px] text-white sm:px-5">
                        <span class="sr-only">Question&nbsp;: </span>{{ exemple.question }}
                    </p>
                    <BulleSourcia :occupe="cherche" class="relative">
                        <span v-if="cherche" class="absolute text-slate-600">Je cherche…</span>
                        <span :class="{ invisible: cherche }">{{ exemple.avant }}<strong class="font-semibold">{{ exemple.cle }}</strong>{{ exemple.apres }}
                        <span class="mt-2 block text-[15px] font-semibold text-indigo-700">{{ exemple.titre }}, page {{ exemple.page.numero }}</span></span>
                    </BulleSourcia>
                </div>
            </div>

            <div role="group" aria-labelledby="demo-questions" class="mt-8 border-t border-slate-200 pt-4">
                <p id="demo-questions" class="text-[15px] font-semibold">Essayez une question</p>
                <button
                    v-for="(proposition, index) in exemples"
                    :key="proposition.question"
                    type="button"
                    :aria-pressed="choix === index"
                    class="-mx-3 mt-1 flex min-h-11 w-[calc(100%+1.5rem)] cursor-pointer items-center rounded-xl px-3 py-2 text-left text-slate-700 transition duration-200 hover:bg-slate-100 aria-pressed:bg-indigo-50 aria-pressed:font-semibold aria-pressed:text-indigo-800 motion-reduce:transition-none"
                    @click="jouer(index)"
                >
                    {{ proposition.question }}
                </button>
            </div>
        </div>

        <div class="border-t border-slate-200 bg-slate-50 p-4 sm:p-8 lg:border-t-0 lg:border-l">
            <p class="mb-5 flex items-center gap-3 font-semibold">
                <TuileFormat :format="exemple.format" />
                {{ exemple.titre }}
            </p>
            <FeuilletDocument
                :key="choix"
                :page="page"
                :extrait="cherche ? undefined : exemple.extrait"
                class="duration-300 animate-in fade-in motion-reduce:animate-none"
            />
        </div>
    </div>
</template>
