<script setup lang="ts">
import { Search } from '@lucide/vue';

// Champ de recherche au-dessus d'une liste
const recherche = defineModel<string>({ required: true });

defineProps<{
    // « Rechercher un document » : lu par les lecteurs d'écran et affiché dans le champ
    libelle: string;
}>();
</script>

<template>
    <label class="champ flex items-center gap-2 rounded-xl px-3">
        <Search class="size-5 shrink-0 text-slate-600" aria-hidden="true" />
        <span class="sr-only">{{ libelle }}</span>
        <input
            v-model="recherche"
            type="search"
            autocomplete="off"
            :placeholder="libelle"
            class="min-h-12 min-w-0 flex-1 bg-transparent text-base placeholder:text-slate-500"
        />
    </label>
</template>
