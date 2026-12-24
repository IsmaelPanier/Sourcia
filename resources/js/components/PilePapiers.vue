<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core';
import { ref } from 'vue';

/*
 * Décor de l'accueil : trois documents s'ouvrent en éventail et chacun reçoit son coup de surligneur.
 * Ils suivent un peu la souris. Purement décoratif, donc caché aux lecteurs d'écran.
 */
const papiers = [
    { titre: 'Contrat de nettoyage', format: 'PDF', lignes: [92, 78, 86, 60], phrase: 'Préavis de trois mois', classe: 'papier-gauche', force: 0.5 },
    { titre: 'Charte de télétravail', format: 'DOCX', lignes: [84, 90, 70, 80], phrase: 'Deux jours par semaine', classe: 'papier-droite', force: 0.8 },
    { titre: 'Notes de frais', format: 'PDF', lignes: [88, 74, 92, 64], phrase: 'Dans les 30 jours', classe: 'papier-centre', force: 1.3 },
];

const calme = useMediaQuery('(prefers-reduced-motion: reduce)');
const decalage = ref({ x: 0, y: 0 });

function suivre(evenement: PointerEvent) {
    if (calme.value || evenement.pointerType !== 'mouse') {
        return;
    }

    const cadre = (evenement.currentTarget as HTMLElement).getBoundingClientRect();
    decalage.value = {
        x: ((evenement.clientX - cadre.left) / cadre.width - 0.5) * 24,
        y: ((evenement.clientY - cadre.top) / cadre.height - 0.5) * 24,
    };
}
</script>

<template>
    <div aria-hidden="true" class="relative h-[27rem] select-none" @pointermove="suivre" @pointerleave="decalage = { x: 0, y: 0 }">
        <div
            v-for="(papier, index) in papiers"
            :key="papier.titre"
            class="absolute inset-0 grid place-items-center transition-transform duration-500 ease-out"
            :style="{ transform: `translate(${decalage.x * papier.force}px, ${decalage.y * papier.force}px)` }"
        >
            <div
                class="papier w-60 rounded-lg border border-slate-200 bg-white p-6 shadow-[0_18px_44px_rgb(49_46_129/.16)]"
                :class="papier.classe"
                :style="{ animationDelay: `${150 + index * 130}ms` }"
            >
                <p class="text-xs font-semibold text-indigo-700">{{ papier.format }}</p>
                <p class="mt-1 font-semibold tracking-tight">{{ papier.titre }}</p>
                <span v-for="largeur in papier.lignes.slice(0, 2)" :key="largeur" class="mt-3 block h-2 rounded-full bg-slate-200" :style="{ width: `${largeur}%` }"></span>
                <p class="mt-3.5 text-[15px] font-medium whitespace-nowrap">
                    <span class="trace" :style="{ animationDelay: `${1000 + index * 260}ms` }">{{ papier.phrase }}</span>
                </p>
                <span v-for="largeur in papier.lignes.slice(2)" :key="largeur" class="mt-3 block h-2 rounded-full bg-slate-200" :style="{ width: `${largeur}%` }"></span>
                <span class="mt-3 block h-2 w-2/5 rounded-full bg-slate-200"></span>
            </div>
        </div>
    </div>
</template>

<style scoped>
.papier {
    animation: eventail 900ms cubic-bezier(0.2, 0.9, 0.25, 1.15) backwards;
}

.papier-gauche {
    transform: translate(-5.5rem, -2.5rem) rotate(-11deg);
}

.papier-droite {
    transform: translate(5.5rem, -1rem) rotate(9deg);
}

.papier-centre {
    transform: translate(0, 3rem) rotate(-2deg);
}

@keyframes eventail {
    from {
        opacity: 0;
        transform: translate(0, 9rem) rotate(0deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .papier {
        animation: none;
    }
}
</style>
