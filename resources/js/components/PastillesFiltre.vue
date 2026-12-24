<script setup lang="ts" generic="T extends string">
// Filtre en pastilles, avec le nombre d'éléments de chaque choix
const choix = defineModel<T>({ required: true });

defineProps<{
    // « Filtrer par état »
    libelle: string;
    options: { valeur: T; libelle: string; nombre: number; point: string }[];
}>();
</script>

<template>
    <div role="group" :aria-label="libelle" class="flex flex-wrap gap-1.5 sm:gap-2">
        <button
            v-for="option in options"
            :key="option.valeur"
            type="button"
            :aria-pressed="choix === option.valeur"
            class="flex h-11 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-3 text-sm font-semibold transition"
            :class="
                choix === option.valeur
                    ? 'border-marine bg-marine text-white shadow-[0_6px_14px_rgba(54,76,132,0.25)]'
                    : 'border-[#d5ddec] bg-white text-foreground hover:border-ciel'
            "
            @click="choix = option.valeur"
        >
            <span v-if="option.point" class="size-2 rounded-full" :class="option.point" aria-hidden="true"></span>
            {{ option.libelle }}
            <span
                class="rounded-full px-1.5 text-xs"
                :class="choix === option.valeur ? 'bg-white/20 text-white' : 'bg-ciel-pale text-marine'"
            >
                {{ option.nombre }}
            </span>
        </button>
    </div>
</template>
