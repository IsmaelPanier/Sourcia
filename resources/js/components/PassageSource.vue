<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { FileText, X } from '@lucide/vue';
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
} from 'reka-ui';
import { computed, nextTick, ref, watch } from 'vue';
import { documents } from '@/routes';

export type Source = {
    document: string;
    fichier: string;
    passage: number;
    // Phrase utilisée pour répondre, et le texte qui l'entoure dans le document
    extrait: string;
    avant?: string;
    apres?: string;
};

const source = defineModel<Source | null>('source', { default: null });

const props = defineProps<{
    // Vrai sur grand écran : panneau à côté de la conversation. Faux : fenêtre qui monte du bas.
    aCote: boolean;
}>();

const fenetreOuverte = computed({
    get: () => source.value !== null && !props.aCote,
    set: (ouvert) => {
        if (!ouvert) {
            source.value = null;
        }
    },
});

// Panneau : le focus y entre, puis revient sur la source cliquée.
// La fenêtre du téléphone le fait toute seule.
const titre = ref<HTMLElement | null>(null);
let retour: HTMLElement | null = null;

watch(source, async (nouvelle, ancienne) => {
    if (!props.aCote) {
        return;
    }

    if (nouvelle) {
        if (!ancienne) {
            retour = document.activeElement as HTMLElement | null;
        }

        await nextTick();
        titre.value?.focus();
    } else {
        await nextTick();
        retour?.focus();
        retour = null;
    }
});
</script>

<template>
    <!-- Grand écran : la conversation reste lisible à côté -->
    <aside
        v-if="source && aCote"
        aria-labelledby="passage-titre"
        class="flex w-[clamp(300px,30vw,400px)] shrink-0 flex-col gap-5 overflow-y-auto border-l border-border bg-white p-6 animate-in fade-in slide-in-from-right-4 duration-200 motion-reduce:animate-none"
        @keydown.esc="source = null"
    >
        <div class="flex items-start justify-between gap-3">
            <div class="flex min-w-0 flex-col gap-1">
                <h2 id="passage-titre" ref="titre" tabindex="-1" class="text-lg font-semibold">{{ source.document }}</h2>
                <p class="text-sm break-words text-muted-foreground">{{ source.fichier }}, passage {{ source.passage }}</p>
            </div>
            <button
                type="button"
                aria-label="Fermer le passage"
                class="-mt-1.5 -mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted"
                @click="source = null"
            >
                <X class="size-5" :stroke-width="2.2" aria-hidden="true" />
            </button>
        </div>

        <div class="flex flex-col gap-3 text-base leading-relaxed">
            <p v-if="source.avant" class="text-muted-foreground">{{ source.avant }}</p>
            <p><mark class="rounded-[3px] bg-anis box-decoration-clone px-1 py-0.5 text-foreground">{{ source.extrait }}</mark></p>
            <p v-if="source.apres" class="text-muted-foreground">{{ source.apres }}</p>
        </div>

        <p class="text-sm text-muted-foreground">Surligné&nbsp;: la phrase utilisée pour répondre.</p>
        <Link
            :href="documents()"
            class="flex min-h-11 items-center gap-2 self-start text-[15px] font-semibold text-marine underline underline-offset-4 hover:text-marine-fonce"
        >
            <FileText class="size-[18px]" aria-hidden="true" />
            Voir mes documents
        </Link>
    </aside>

    <!-- Téléphone et tablette : fenêtre qui monte du bas -->
    <DialogRoot v-model:open="fenetreOuverte">
        <DialogPortal>
            <DialogOverlay
                class="fixed inset-0 z-50 bg-[#26386a]/55 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none!"
            />
            <DialogContent
                v-if="source"
                class="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85svh] max-w-[640px] flex-col gap-4 overflow-y-auto rounded-t-3xl bg-white px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom-10 data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-10 data-[state=open]:fade-in-0 motion-reduce:animate-none!"
            >
                <span aria-hidden="true" class="mx-auto h-1.5 w-10 shrink-0 rounded-full bg-[#c9d3e6]"></span>

                <div class="flex items-start justify-between gap-3">
                    <div class="flex min-w-0 flex-col gap-1">
                        <DialogTitle class="text-xl font-semibold">{{ source.document }}</DialogTitle>
                        <DialogDescription class="text-sm break-words text-muted-foreground">
                            {{ source.fichier }}, passage {{ source.passage }}
                        </DialogDescription>
                    </div>
                    <DialogClose
                        aria-label="Fermer le passage"
                        class="-mt-1.5 -mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted"
                    >
                        <X class="size-5" :stroke-width="2.2" aria-hidden="true" />
                    </DialogClose>
                </div>

                <div class="flex flex-col gap-3 text-base leading-relaxed">
                    <p v-if="source.avant" class="text-muted-foreground">{{ source.avant }}</p>
                    <p><mark class="rounded-[3px] bg-anis box-decoration-clone px-1 py-0.5 text-foreground">{{ source.extrait }}</mark></p>
                    <p v-if="source.apres" class="text-muted-foreground">{{ source.apres }}</p>
                </div>
                <p class="text-sm text-muted-foreground">Surligné&nbsp;: la phrase utilisée pour répondre.</p>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
