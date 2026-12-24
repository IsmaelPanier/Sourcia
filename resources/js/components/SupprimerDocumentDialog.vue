<script setup lang="ts">
import { Trash2 } from '@lucide/vue';
import {
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogOverlay,
    AlertDialogPortal,
    AlertDialogRoot,
    AlertDialogTitle,
} from 'reka-ui';

/*
 * Confirmation de suppression.
 * AlertDialog : annoncé comme une alerte par les lecteurs d'écran,
 * et un clic à côté ne le ferme pas par erreur.
 */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    document: { id: number; titre: string } | null;
}>();

const emit = defineEmits<{
    supprime: [id: number];
}>();

function supprimer() {
    if (props.document) {
        emit('supprime', props.document.id);
    }
}
</script>

<template>
    <AlertDialogRoot v-model:open="open">
        <AlertDialogPortal>
            <AlertDialogOverlay
                class="fixed inset-0 z-50 bg-[#26386a]/55 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none!"
            />
            <!--
                Téléphone : panneau qui monte du bas de l'écran.
                À partir de 640 px : fenêtre centrée.
            -->
            <AlertDialogContent
                v-if="document"
                class="fixed inset-x-0 bottom-0 z-50 flex flex-col gap-5 rounded-t-3xl bg-white px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(31,41,55,0.25)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-10 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-10 sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:w-[calc(100%-2rem)] sm:max-w-[460px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:p-8 sm:shadow-[0_24px_60px_rgba(31,41,55,0.35)] motion-reduce:animate-none!"
            >
                <!-- Poignée du panneau : téléphone seulement -->
                <span aria-hidden="true" class="mx-auto h-1.5 w-10 shrink-0 rounded-full bg-[#c9d3e6] sm:hidden"></span>

                <div class="flex flex-col items-center gap-3 text-center">
                    <span
                        aria-hidden="true"
                        class="flex size-14 items-center justify-center rounded-2xl border border-[#f6c9cf] bg-statut-erreur"
                    >
                        <Trash2 class="size-7 text-statut-erreur-texte" />
                    </span>
                    <AlertDialogTitle class="text-xl font-semibold sm:text-2xl">Supprimer ce document&nbsp;?</AlertDialogTitle>
                    <AlertDialogDescription class="text-[15px] leading-normal text-muted-foreground">
                        «&nbsp;<strong class="text-foreground">{{ document.titre }}</strong>&nbsp;» sera supprimé définitivement,
                        avec son analyse. Sourcia ne pourra plus s'en servir pour répondre à vos questions.
                    </AlertDialogDescription>
                </div>

                <!-- Boutons : côte à côte en pleine largeur -->
                <div class="grid grid-cols-2 gap-3">
                    <AlertDialogCancel
                        class="h-12 cursor-pointer rounded-xl border border-input bg-white px-5 text-[15px] font-semibold text-marine transition-colors hover:bg-ciel-pale"
                    >
                        Annuler
                    </AlertDialogCancel>
                    <AlertDialogAction
                        class="h-12 cursor-pointer rounded-xl bg-statut-erreur-texte px-5 text-[15px] font-semibold text-white transition hover:bg-[#7f1724]"
                        @click="supprimer"
                    >
                        Supprimer
                    </AlertDialogAction>
                </div>
            </AlertDialogContent>
        </AlertDialogPortal>
    </AlertDialogRoot>
</template>
