<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import MarqueSourcia from '@/components/MarqueSourcia.vue';

const props = defineProps<{ occupe?: boolean }>();

const bulle = ref<HTMLElement | null>(null);
const contenu = ref<HTMLElement | null>(null);
const devoile = ref(false);

/*
 * Quand la recherche se termine, la même bulle s'agrandit jusqu'à la taille de la réponse,
 * et le texte se dévoile de haut en bas. Rien ne disparaît, rien ne saute.
 */
watch(
    () => props.occupe,
    async (occupe) => {
        if (occupe || !bulle.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const { width: largeur, height: hauteur } = bulle.value.getBoundingClientRect();

        devoile.value = true;
        await nextTick();

        if (!bulle.value || !contenu.value) {
            return;
        }

        const zone = bulle.value;
        const texte = contenu.value;
        const arrivee = zone.getBoundingClientRect();

        // Le texte garde sa largeur finale, pour ne pas changer de lignes pendant le mouvement
        texte.style.width = `${texte.getBoundingClientRect().width}px`;
        zone.style.overflow = 'hidden';

        const mouvement = zone.animate(
            [
                { width: `${largeur}px`, height: `${hauteur}px` },
                { width: `${arrivee.width}px`, height: `${arrivee.height}px` },
            ],
            { duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        );

        mouvement.onfinish = mouvement.oncancel = () => {
            texte.style.width = '';
            zone.style.overflow = '';
        };
    },
);
</script>

<template>
    <!-- Message de Sourcia : à gauche, avec son symbole -->
    <div class="flex items-end gap-2.5">
        <MarqueSourcia :occupe="occupe" />
        <div ref="bulle" class="w-fit max-w-[85%] min-w-0 rounded-3xl rounded-bl-md bg-slate-100 px-4 py-3 text-[17px] leading-relaxed sm:px-5">
            <div ref="contenu" :class="{ devoile }" @animationend.self="devoile = false">
                <span class="sr-only">Sourcia&nbsp;: </span>
                <slot />
            </div>
        </div>
    </div>
</template>

<style scoped>
.devoile {
    mask: linear-gradient(#000 33%, transparent 66%) 0 0 / 100% 300% no-repeat;
    animation: devoiler 800ms 80ms ease-out backwards;
}

@keyframes devoiler {
    from {
        mask-position: 0 100%;
    }
}
</style>
