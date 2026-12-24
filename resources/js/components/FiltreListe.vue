<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';

// Filtre en liste déroulante : « Format : Tous »
const choix = defineModel<string>({ required: true });

defineProps<{
    libelle: string;
    options: { valeur: string; libelle: string }[];
}>();
</script>

<template>
    <label
        class="relative flex h-11 shrink-0 items-center rounded-xl border-[1.5px] border-input bg-white pl-3.5 text-sm text-muted-foreground transition focus-within:border-marine focus-within:ring-2 focus-within:ring-marine hover:border-marine"
    >
        <span class="shrink-0">{{ libelle }}&nbsp;:</span>
        <select
            v-model="choix"
            class="h-full min-w-0 flex-1 cursor-pointer text-ellipsis appearance-none rounded-xl bg-transparent pr-9 pl-1.5 font-semibold text-foreground outline-none"
        >
            <option v-for="option in options" :key="option.valeur" :value="option.valeur">{{ option.libelle }}</option>
        </select>
        <ChevronDown class="pointer-events-none absolute right-3.5 size-3.5" aria-hidden="true" />
    </label>
</template>
