<script setup lang="ts">
import { Search } from '@lucide/vue';

// Champ de recherche des listes de l'espace admin
const recherche = defineModel<string>({ required: true });

defineProps<{
    // « Rechercher par nom ou email » : lu par les lecteurs d'écran et affiché dans le champ
    libelle: string;
}>();
</script>

<template>
    <label
        class="flex h-[46px] w-full items-center gap-2.5 rounded-xl bg-white px-4 text-muted-foreground transition border border-input focus-within:border-marine focus-within:ring-2 focus-within:ring-marine"
    >
        <Search class="size-[18px] shrink-0" aria-hidden="true" />
        <span class="sr-only">{{ libelle }}</span>
        <input
            v-model="recherche"
            type="search"
            :placeholder="`${libelle}…`"
            class="h-full min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none"
        />
    </label>
</template>
