<script setup lang="ts">
import { FileText, Pencil, X } from '@lucide/vue';
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
} from 'reka-ui';
import { computed, ref, watch } from 'vue';

export type DocumentModifiable = {
    id: number;
    titre: string;
    description: string;
    format: string;
};

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    document: DocumentModifiable | null;
}>();

const emit = defineEmits<{
    enregistre: [donnees: { id: number; titre: string; description: string }];
}>();

const titre = ref('');
const description = ref('');

// À chaque ouverture : les valeurs actuelles du document
watch(open, (ouvert) => {
    if (ouvert && props.document) {
        titre.value = props.document.titre;
        description.value = props.document.description;
    }
});

// Enregistrer seulement si le titre est rempli et que quelque chose a changé
const peutEnregistrer = computed(
    () =>
        props.document !== null &&
        titre.value.trim() !== '' &&
        (titre.value.trim() !== props.document.titre || description.value.trim() !== props.document.description),
);

function enregistrer() {
    if (!props.document || !peutEnregistrer.value) {
        return;
    }

    emit('enregistre', {
        id: props.document.id,
        titre: titre.value.trim(),
        description: description.value.trim(),
    });
    open.value = false;
}
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay
                class="fixed inset-0 z-50 bg-[#26386a]/55 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none!"
            />
            <!--
                Téléphone : panneau qui monte du bas de l'écran.
                À partir de 640 px : fenêtre centrée.
            -->
            <DialogContent
                v-if="document"
                class="fixed inset-x-0 bottom-0 z-50 flex max-h-[92svh] flex-col gap-5 overflow-y-auto rounded-t-3xl bg-white px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(31,41,55,0.25)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-10 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-10 sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:max-h-[calc(100svh-2rem)] sm:w-[calc(100%-2rem)] sm:max-w-[560px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:gap-[22px] sm:rounded-3xl sm:p-8 sm:shadow-[0_24px_60px_rgba(31,41,55,0.35)] motion-reduce:animate-none!"
            >
                <!-- Poignée du panneau : téléphone seulement -->
                <span aria-hidden="true" class="mx-auto h-1.5 w-10 shrink-0 rounded-full bg-[#c9d3e6] sm:hidden"></span>

                <form class="contents" novalidate @submit.prevent="enregistrer">
                    <!-- En-tête -->
                    <div class="flex items-start justify-between gap-3 sm:gap-4">
                        <div class="flex items-center gap-3 sm:gap-4">
                            <span
                                aria-hidden="true"
                                class="flex size-11 shrink-0 items-center justify-center rounded-[13px] bg-marine sm:size-[52px] sm:rounded-[15px]"
                            >
                                <Pencil class="size-[22px] text-anis sm:size-6" :stroke-width="2.2" />
                            </span>
                            <div class="flex flex-col gap-1">
                                <DialogTitle class="text-xl font-semibold sm:text-[26px]">Modifier le document</DialogTitle>
                                <DialogDescription class="text-sm text-muted-foreground sm:text-[15px]">
                                    Changez son titre ou sa description.
                                </DialogDescription>
                            </div>
                        </div>
                        <DialogClose
                            aria-label="Fermer"
                            class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted"
                        >
                            <X class="size-5" :stroke-width="2.2" />
                        </DialogClose>
                    </div>

                    <!-- Fichier : en lecture seule -->
                    <div class="flex items-center gap-3 rounded-[14px] border border-[#f0ecdc] bg-creme px-3.5 py-3">
                        <span aria-hidden="true" class="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-anis-bord bg-anis">
                            <FileText class="size-5 text-marine-fonce" />
                        </span>
                        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span class="text-[15px] font-semibold">Fichier {{ document.format }}</span>
                            <span class="text-[13px] text-muted-foreground">
                                Pour remplacer le fichier, supprimez ce document puis déposez la nouvelle version.
                            </span>
                        </span>
                    </div>

                    <!-- Champs -->
                    <label class="flex flex-col gap-2">
                        <span class="text-[15px] font-semibold">
                            Titre <span class="text-statut-erreur-texte" aria-hidden="true">*</span>
                            <span class="sr-only">(obligatoire)</span>
                        </span>
                        <input
                            v-model="titre"
                            type="text"
                            required
                            :aria-invalid="titre.trim() === ''"
                            :aria-describedby="titre.trim() === '' ? 'titre-erreur' : undefined"
                            class="h-12 rounded-xl border-[1.5px] border-input bg-white px-3.5 text-[15px] transition-colors focus:border-marine"
                        />
                        <span v-if="titre.trim() === ''" id="titre-erreur" class="text-sm font-medium text-statut-erreur-texte">
                            Le titre est obligatoire.
                        </span>
                    </label>

                    <label class="flex flex-col gap-2">
                        <span class="text-[15px] font-semibold">
                            Description <span class="font-normal text-muted-foreground">(facultatif)</span>
                        </span>
                        <textarea
                            v-model="description"
                            rows="3"
                            placeholder="Ex. : notes de frais et justificatifs"
                            class="resize-y rounded-xl border-[1.5px] border-input bg-white px-3.5 py-3 text-[15px] transition-colors focus:border-marine"
                        ></textarea>
                    </label>

                    <!-- Boutons : côte à côte en pleine largeur sur téléphone -->
                    <div class="grid grid-cols-2 gap-3 sm:flex sm:justify-end">
                        <DialogClose
                            type="button"
                            class="h-12 cursor-pointer rounded-xl border border-input bg-white px-5 text-[15px] font-semibold text-marine transition-colors hover:bg-ciel-pale sm:h-[46px]"
                        >
                            Annuler
                        </DialogClose>
                        <button
                            type="submit"
                            :disabled="!peutEnregistrer"
                            class="h-12 cursor-pointer rounded-xl bg-marine px-[22px] text-[15px] font-semibold text-white transition hover:bg-marine-fonce disabled:cursor-not-allowed disabled:opacity-50 sm:h-[46px]"
                        >
                            Enregistrer
                        </button>
                    </div>
                </form>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
