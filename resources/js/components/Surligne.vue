<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core';
import { ref } from 'vue';

/*
 * Le coup de surligneur de Sourcia, tracé quand le texte arrive à l'écran.
 * À garder rare : un ou deux mots par écran.
 */
withDefaults(defineProps<{ delai?: number }>(), { delai: 250 });

const element = ref<HTMLElement | null>(null);
const vu = ref(false);

const { stop } = useIntersectionObserver(
    element,
    ([entree]) => {
        if (entree?.isIntersecting) {
            vu.value = true;
            stop();
        }
    },
    { threshold: 0.6 },
);
</script>

<template>
    <span ref="element" class="surligne" :class="{ 'surligne-trace': vu }" :style="{ transitionDelay: `${delai}ms` }"><slot /></span>
</template>
