<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';

// Filtre en liste déroulante : « Modèle : Tous »
const choix = defineModel<string>({ required: true });

defineProps<{
    libelle: string;
    options: { valeur: string; libelle: string }[];
}>();
</script>

<template>
    <label class="champ relative flex min-h-11 items-center rounded-xl pl-3.5 text-[15px] text-slate-600">
        <span class="shrink-0">{{ libelle }}&nbsp;:</span>
        <select
            v-model="choix"
            class="min-h-11 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-9 pl-1.5 font-semibold text-ellipsis text-slate-900"
        >
            <option v-for="option in options" :key="option.valeur" :value="option.valeur">{{ option.libelle }}</option>
        </select>
        <ChevronDown class="pointer-events-none absolute right-3 size-4" aria-hidden="true" />
    </label>
</template>
