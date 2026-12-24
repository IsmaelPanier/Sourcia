<script setup lang="ts">
import { computed } from 'vue';

// « 62 sur 100 » et sa barre, communs au tableau de bord et à la page Crédits
const props = defineProps<{
    restants: number;
    total: number;
}>();

const pourcentage = computed(() =>
    props.total === 0 ? 0 : Math.min(100, Math.round((props.restants / props.total) * 100)),
);
</script>

<template>
    <div class="flex flex-col gap-3">
        <p class="flex items-baseline gap-2">
            <span class="text-[44px] leading-none font-semibold tabular-nums">{{ restants }}</span>
            <span class="text-base text-muted-foreground">sur {{ total }}</span>
        </p>
        <!-- La barre répète le chiffre juste au-dessus : inutile de la lire deux fois -->
        <div aria-hidden="true" class="h-2.5 overflow-hidden rounded-full bg-[#e1e7f3]">
            <div
                class="h-full rounded-full bg-marine transition-[width] duration-500 motion-reduce:transition-none"
                :style="{ width: `${pourcentage}%` }"
            ></div>
        </div>
    </div>
</template>
