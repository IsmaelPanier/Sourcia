<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = withDefaults(
    defineProps<{
        // Délai avant l'apparition, en millisecondes
        delai?: number;
        // Balise à créer : div, section, article…
        as?: string;
    }>(),
    { delai: 0, as: 'div' },
);

/*
 * « entree »  : état du HTML envoyé par le serveur. Le bloc s'anime en CSS
 *               dès l'affichage, sans attendre le JavaScript.
 * « cache »   : bloc plus bas dans la page, caché une fois Vue démarré.
 * « visible » : bloc apparu au défilement.
 */
const etat = ref<'entree' | 'cache' | 'visible'>('entree');
const element = ref<HTMLElement | null>(null);
let observateur: IntersectionObserver | null = null;

onMounted(() => {
    const el = element.value;

    if (!el || !('IntersectionObserver' in window)) {
        return;
    }

    // Déjà à l'écran : l'animation CSS s'en occupe, on n'y touche pas
    if (el.getBoundingClientRect().top < window.innerHeight) {
        return;
    }

    // Plus bas dans la page : on le cache (hors de l'écran, personne ne le voit)
    etat.value = 'cache';

    observateur = new IntersectionObserver(
        (entrees) => {
            if (entrees.some((entree) => entree.isIntersecting)) {
                etat.value = 'visible';
                observateur?.disconnect();
            }
        },
        { threshold: 0.15 },
    );

    observateur.observe(el);
});

onBeforeUnmount(() => {
    observateur?.disconnect();
});
</script>

<template>
    <component
        :is="props.as"
        ref="element"
        class="transition duration-700 ease-out motion-reduce:transition-none"
        :class="{
            'apparition-entree': etat === 'entree',
            'translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100': etat === 'cache',
        }"
        :style="etat === 'entree' ? { animationDelay: `${props.delai}ms` } : { transitionDelay: `${props.delai}ms` }"
    >
        <slot />
    </component>
</template>

<style>
/* Apparition du premier écran, en CSS : ne dépend pas du JavaScript */
@keyframes apparition {
    from {
        opacity: 0;
        transform: translateY(1.5rem);
    }

    to {
        opacity: 1;
        transform: none;
    }
}

.apparition-entree {
    animation: apparition 700ms ease-out both;
}

@media (prefers-reduced-motion: reduce) {
    .apparition-entree {
        animation: none;
    }
}
</style>
