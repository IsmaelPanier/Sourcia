<script setup lang="ts">
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';

/*
 * Fenêtre commune : feuille qui monte du bas sur téléphone, centrée sur ordinateur.
 * Le style est dans app.css (.voile et .fenetre).
 */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    titre: string;
    description?: string;
    // Vrai pendant une action en cours : la fenêtre ne peut plus être fermée
    verrouillee?: boolean;
}>();

const emit = defineEmits<{
    // Permet à la page de choisir où replacer le focus
    fermeture: [evenement: Event];
}>();

function retenir(evenement: Event) {
    if (props.verrouillee) {
        evenement.preventDefault();
    }
}
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay class="voile" />
            <DialogContent
                class="fenetre"
                v-bind="description ? {} : { 'aria-describedby': undefined }"
                @escape-key-down="retenir"
                @interact-outside="retenir"
                @close-auto-focus="emit('fermeture', $event)"
            >
                <DialogTitle class="titre-section">{{ titre }}</DialogTitle>
                <DialogDescription v-if="description" class="mt-2 text-slate-600">{{ description }}</DialogDescription>
                <slot />
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
