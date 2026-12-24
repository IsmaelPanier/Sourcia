<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { ArrowUpRight, X } from '@lucide/vue';
import {
    DialogContent,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
} from 'reka-ui';
import { computed, nextTick, ref, watch } from 'vue';
import FeuilletDocument from '@/components/FeuilletDocument.vue';
import TuileFormat from '@/components/TuileFormat.vue';
import type { Source } from '@/lib/conversationsDemo';
import { trouverDocument } from '@/lib/documentsDemo';

/*
 * Document cité par une réponse, ouvert au passage utilisé.
 * Grand écran : panneau à droite de la conversation. En dessous : feuille qui monte du bas.
 */
const props = defineProps<{
    source: Source | null;
    // Adresse du document en entier
    lien: string;
    aCote: boolean;
    // Ouvert tout seul avec la réponse : le focus reste dans la conversation
    automatique: boolean;
    // Faux à l'arrivée sur la page : le document est déjà là, il ne glisse pas
    anime: boolean;
}>();

const emit = defineEmits<{ fermer: [] }>();

const document = computed(() =>
    props.source ? trouverDocument(props.source.document) : undefined,
);
const page = computed(() =>
    document.value?.pages?.find((p) => p.numero === props.source?.page),
);

const panneau = ref<HTMLElement | null>(null);
const titre = ref<HTMLElement | null>(null);

// Le passage surligné doit être visible, même en bas d'une longue page
watch(
    () => [props.source, props.aCote],
    async () => {
        await nextTick();

        if (!props.source || !props.aCote || !panneau.value) {
            return;
        }

        const zone = panneau.value;
        zone.scrollTop = 0;
        const passage = zone.querySelector('mark')?.getBoundingClientRect();

        if (passage) {
            zone.scrollTop = Math.max(
                0,
                passage.bottom - zone.getBoundingClientRect().bottom + 80,
            );
        }

        if (!props.automatique) {
            titre.value?.focus({ preventScroll: true });
        }
    },
    { immediate: true },
);

const surOuverture = (ouvert: boolean) => {
    if (!ouvert) {
        emit('fermer');
    }
};
</script>

<template>
    <Transition name="panneau" :css="anime">
        <aside
            v-if="document && page && source && aCote"
            ref="panneau"
            aria-labelledby="panneau-titre"
            class="w-[31rem] shrink-0 overflow-y-auto border-l border-slate-200 bg-slate-50 px-5 pb-5"
            @keydown.esc="emit('fermer')"
        >
            <div class="sticky top-0 z-10 -mx-5 bg-slate-50 px-5 pt-5 pb-4">
                <div class="flex items-center justify-between gap-3">
                    <div class="flex min-w-0 items-center gap-3">
                        <TuileFormat
                            :format="document.format"
                            class="bg-indigo-100"
                        />
                        <h2
                            id="panneau-titre"
                            ref="titre"
                            tabindex="-1"
                            class="text-lg leading-snug font-semibold tracking-tight"
                        >
                            {{ document.titre }}
                        </h2>
                    </div>
                    <button
                        type="button"
                        aria-label="Fermer le document"
                        class="-mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-slate-700 transition duration-200 hover:bg-slate-200/70 motion-reduce:transition-none"
                        @click="emit('fermer')"
                    >
                        <X class="size-5" aria-hidden="true" />
                    </button>
                </div>
                <Link :href="lien" class="lien-action mt-2">
                    Ouvrir le document
                    <ArrowUpRight class="size-4" aria-hidden="true" />
                </Link>
            </div>
            <FeuilletDocument
                :key="source.extrait"
                class="feuillet"
                :page="page"
                :extrait="source.extrait"
            />
        </aside>
    </Transition>

    <DialogRoot :open="source !== null && !aCote" @update:open="surOuverture">
        <DialogPortal>
            <DialogOverlay class="voile" />
            <DialogContent
                v-if="document && page && source"
                class="fenetre bg-slate-50! pt-0! sm:w-[min(36rem,calc(100vw-2rem))]!"
                :aria-describedby="undefined"
                @close-auto-focus.prevent
            >
                <div
                    class="sticky top-0 z-10 -mx-5 bg-slate-50 px-5 pt-5 pb-3 sm:-mx-6 sm:px-6"
                >
                    <div class="flex items-center justify-between gap-3">
                        <div class="flex min-w-0 items-center gap-3">
                            <TuileFormat
                                :format="document.format"
                                class="bg-indigo-100"
                            />
                            <DialogTitle
                                class="text-lg leading-snug font-semibold tracking-tight"
                                >{{ document.titre }}</DialogTitle
                            >
                        </div>
                        <button
                            type="button"
                            aria-label="Fermer le document"
                            class="-mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-slate-700 hover:bg-slate-200/70"
                            @click="emit('fermer')"
                        >
                            <X class="size-5" aria-hidden="true" />
                        </button>
                    </div>
                    <Link :href="lien" class="lien-action mt-1">
                        Ouvrir le document
                        <ArrowUpRight class="size-4" aria-hidden="true" />
                    </Link>
                </div>
                <FeuilletDocument :page="page" :extrait="source.extrait" />
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>

<style scoped>
/* Le panneau pousse la conversation en glissant, au lieu d'apparaître d'un coup */
.panneau-enter-active,
.panneau-leave-active {
    transition:
        margin-right 600ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 400ms ease-out;
}

.panneau-enter-from,
.panneau-leave-to {
    margin-right: -31rem;
    opacity: 0;
}

.feuillet {
    animation: apparaitre 350ms ease-out;
}

@keyframes apparaitre {
    from {
        opacity: 0;
    }
}

@media (prefers-reduced-motion: reduce) {
    .panneau-enter-active,
    .panneau-leave-active {
        transition: none;
    }

    .feuillet {
        animation: none;
    }
}
</style>
