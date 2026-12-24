<script setup lang="ts">
import { computed } from 'vue';
import { accord } from '@/lib/texte';

// Le solde en grand et sa barre
const props = defineProps<{
    restants: number;
    total: number;
}>();

const pourcentage = computed(() =>
    props.total === 0 ? 0 : Math.min(100, Math.round((props.restants / props.total) * 100)),
);
</script>

<template>
    <div>
        <p class="flex flex-wrap items-baseline gap-x-3">
            <span class="chiffre-marque text-6xl font-semibold tracking-tight tabular-nums">{{ restants }}</span>
            <span class="text-lg text-slate-700">
                {{ accord(restants, 'crédit restant', 'crédits restants') }}
                <template v-if="restants !== total">sur {{ total }}</template>
            </span>
        </p>
        <!-- La barre répète le chiffre juste au-dessus : inutile de la lire deux fois -->
        <div aria-hidden="true" class="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div
                class="degrade-marque h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
                :style="{ width: `${pourcentage}%` }"
            ></div>
        </div>
    </div>
</template>
