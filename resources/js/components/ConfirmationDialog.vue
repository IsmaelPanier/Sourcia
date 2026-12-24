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

/*
 * Demande de confirmation avant une action importante.
 * AlertDialog : annoncé comme une alerte par les lecteurs d'écran,
 * et un clic à côté ne le ferme pas par erreur.
 * Le texte d'explication se place dans le slot.
 */
const open = defineModel<boolean>('open', { default: false });

withDefaults(
    defineProps<{
        titre: string;
        action: string;
        annuler?: string;
    }>(),
    { annuler: 'Annuler' },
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
            <AlertDialogOverlay class="voile" />
            <AlertDialogContent class="fenetre" @close-auto-focus="emit('fermeture', $event)">
                <AlertDialogTitle class="titre-section text-balance">{{ titre }}</AlertDialogTitle>
                <AlertDialogDescription class="mt-3 text-slate-600">
                    <slot />
                </AlertDialogDescription>
                <div class="mt-6 flex flex-wrap gap-3 sm:justify-end">
                    <AlertDialogCancel class="btn btn-texte max-sm:flex-1">{{ annuler }}</AlertDialogCancel>
                    <AlertDialogAction class="btn btn-danger max-sm:flex-1" @click="emit('confirme')">{{ action }}</AlertDialogAction>
                </div>
            </AlertDialogContent>
        </AlertDialogPortal>
    </AlertDialogRoot>
</template>
