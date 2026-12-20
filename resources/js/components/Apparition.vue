<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

// Fait apparaître son contenu en glissant vers le haut quand il entre à l'écran.
const props = withDefaults(defineProps<{ delai?: number; as?: string }>(), {
    delai: 0,
    as: 'div',
});

const element = ref<HTMLElement | null>(null);
const visible = ref(false);
let observateur: IntersectionObserver | null = null;

onMounted(() => {
    if (!element.value || !('IntersectionObserver' in window)) {
        visible.value = true;

        return;
    }

    observateur = new IntersectionObserver(
        ([entree]) => {
            if (entree.isIntersecting) {
                visible.value = true;
                observateur?.disconnect();
            }
        },
        { threshold: 0.15 },
    );
    observateur.observe(element.value);
});

onBeforeUnmount(() => observateur?.disconnect());
</script>

<template>
    <component
        :is="props.as"
        ref="element"
        class="transition duration-700 ease-out motion-reduce:transition-none"
        :class="
            visible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'
        "
        :style="{ transitionDelay: `${props.delai}ms` }"
    >
        <slot />
    </component>
</template>
