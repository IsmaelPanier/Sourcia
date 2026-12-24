<script setup lang="ts">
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
import type { Component } from 'vue';

/*
 * Demande de confirmation, commune aux actions de l'espace admin.
 * AlertDialog : annoncé comme une alerte par les lecteurs d'écran,
 * et un clic à côté ne le ferme pas par erreur.
 * Le texte d'explication se place dans le slot.
 */
const open = defineModel<boolean>('open', { default: false });

withDefaults(
    defineProps<{
        titre: string;
        action: string;
        icone: Component;
        // « danger » : action définitive, en rouge
        ton?: 'normal' | 'danger';
    }>(),
    { ton: 'normal' },
);

const emit = defineEmits<{
    confirme: [];
    // Permet à la page de choisir où replacer le focus
    fermeture: [evenement: Event];
}>();
</script>

<template>
    <AlertDialogRoot v-model:open="open">
        <AlertDialogPortal>
            <AlertDialogOverlay
                class="fixed inset-0 z-50 bg-[#26386a]/55 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none!"
            />
            <!--
                Téléphone : panneau qui monte du bas de l'écran.
                À partir de 640 px : fenêtre centrée.
            -->
            <AlertDialogContent
                class="fixed inset-x-0 bottom-0 z-50 flex max-h-[90svh] flex-col gap-5 overflow-y-auto rounded-t-3xl bg-white px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(31,41,55,0.25)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-10 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-10 motion-reduce:animate-none! sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[calc(100%-2rem)] sm:max-w-[460px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:p-8 sm:shadow-[0_24px_60px_rgba(31,41,55,0.35)]"
                @close-auto-focus="emit('fermeture', $event)"
            >
                <!-- Poignée du panneau : téléphone seulement -->
                <span aria-hidden="true" class="mx-auto h-1.5 w-10 shrink-0 rounded-full bg-[#c9d3e6] sm:hidden"></span>

                <div class="flex flex-col items-center gap-3 text-center">
                    <span
                        aria-hidden="true"
                        class="flex size-14 items-center justify-center rounded-2xl border"
                        :class="
                            ton === 'danger'
                                ? 'border-[#f6c9cf] bg-statut-erreur text-statut-erreur-texte'
                                : 'border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]'
                        "
                    >
                        <component :is="icone" class="size-7" />
                    </span>
                    <AlertDialogTitle class="text-xl font-semibold text-balance sm:text-2xl">{{ titre }}</AlertDialogTitle>
                    <AlertDialogDescription class="text-[15px] leading-normal text-muted-foreground">
                        <slot />
                    </AlertDialogDescription>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <AlertDialogCancel
                        class="h-12 cursor-pointer rounded-xl bg-background px-3 text-[15px] font-semibold text-marine transition-colors hover:bg-ciel-pale"
                    >
                        Annuler
                    </AlertDialogCancel>
                    <AlertDialogAction
                        class="h-12 cursor-pointer rounded-xl px-3 text-[15px] font-semibold text-white transition"
                        :class="
                            ton === 'danger'
                                ? 'bg-statut-erreur-texte shadow-[0_8px_18px_rgba(159,29,45,0.28)] hover:bg-[#7f1724]'
                                : 'bg-marine shadow-[0_8px_18px_rgba(54,76,132,0.28)] hover:bg-marine-fonce'
                        "
                        @click="emit('confirme')"
                    >
                        {{ action }}
                    </AlertDialogAction>
                </div>
            </AlertDialogContent>
        </AlertDialogPortal>
    </AlertDialogRoot>
</template>
