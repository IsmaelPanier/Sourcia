<script setup lang="ts">
import { computed, ref } from 'vue';

export type PointGraphique = {
    // Sous la barre : « 24 »
    repere: string;
    // Dans la bulle et le tableau : « jeudi 24 décembre »
    libelle: string;
    valeur: number;
};

const props = defineProps<{
    points: PointGraphique[];
    // Valeur en toutes lettres : « 5 questions »
    format: (valeur: number) => string;
    // Chiffre court au-dessus de la plus haute barre : « 6 »
    etiquette?: (valeur: number) => string;
    // Titres des colonnes du tableau
    colonnes: [string, string];
}>();

const maximum = computed(() => Math.max(...props.points.map((p) => p.valeur), 0));
const indexMaximum = computed(() => (maximum.value === 0 ? -1 : props.points.findIndex((p) => p.valeur === maximum.value)));
const hauteur = (valeur: number) => (maximum.value === 0 ? 0 : (valeur / maximum.value) * 100);

// Barre survolée ou touchée
const actif = ref<number | null>(null);

// La bulle reste dans la carte, même sur la première et la dernière barre
const positionBulle = computed(() => {
    const centre = (((actif.value ?? 0) + 0.5) / props.points.length) * 100;

    return { left: `${centre}%`, transform: `translateX(-${centre}%)` };
});
</script>

<template>
    <div>
        <!-- Dessin caché aux lecteurs d'écran : le tableau juste après donne les mêmes chiffres -->
        <div aria-hidden="true" class="relative pt-14" @pointerleave="actif = null">
            <div
                v-if="actif !== null"
                class="pointer-events-none absolute top-0 z-10 flex flex-col rounded-xl bg-marine-fonce px-3 py-1.5 whitespace-nowrap text-white shadow-[0_8px_18px_rgba(38,56,106,0.3)]"
                :style="positionBulle"
            >
                <span class="text-sm font-semibold">{{ format(points[actif].valeur) }}</span>
                <span class="text-xs text-[#dce4f6]">{{ points[actif].libelle }}</span>
            </div>

            <div class="flex h-32 items-stretch border-b border-[#d5ddec]">
                <div
                    v-for="(point, index) in points"
                    :key="point.libelle"
                    class="flex min-w-0 flex-1 items-end justify-center px-px"
                    @pointerenter="actif = index"
                    @pointerdown="actif = index"
                >
                    <!-- Seul le jour le plus fort porte son chiffre, les autres sont dans la bulle et le tableau -->
                    <div
                        class="barre relative w-full max-w-7 rounded-t-[4px] transition-colors motion-reduce:transition-none"
                        :class="actif === index ? 'bg-marine-fonce' : 'bg-[#4a64a8]'"
                        :style="{ height: `${hauteur(point.valeur)}%` }"
                    >
                        <span
                            v-if="index === indexMaximum && actif === null"
                            class="absolute bottom-full left-1/2 -translate-x-1/2 pb-1 text-sm font-semibold whitespace-nowrap text-foreground"
                        >
                            {{ etiquette ? etiquette(point.valeur) : point.valeur }}
                        </span>
                    </div>
                </div>
            </div>

            <div class="mt-1.5 flex">
                <span
                    v-for="(point, index) in points"
                    :key="point.libelle"
                    class="min-w-0 flex-1 text-center text-xs"
                    :class="actif === index ? 'font-semibold text-foreground' : 'text-muted-foreground'"
                >
                    {{ point.repere }}
                </span>
            </div>
        </div>

        <details class="mt-2 text-sm">
            <summary
                class="inline-flex min-h-11 cursor-pointer items-center rounded-lg font-semibold text-marine hover:text-marine-fonce"
            >
                Voir le tableau des chiffres
            </summary>
            <table class="w-full">
                <thead>
                    <tr class="text-left text-[13px] text-muted-foreground">
                        <th scope="col" class="py-1.5 font-semibold">{{ colonnes[0] }}</th>
                        <th scope="col" class="py-1.5 text-right font-semibold">{{ colonnes[1] }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="point in points" :key="point.libelle" class="border-t border-[#eef0f5]">
                        <th scope="row" class="py-1.5 text-left font-normal">{{ point.libelle }}</th>
                        <td class="py-1.5 text-right font-semibold tabular-nums">{{ format(point.valeur) }}</td>
                    </tr>
                </tbody>
            </table>
        </details>
    </div>
</template>

<style scoped>
/* Les barres montent à l'arrivée sur la page */
.barre {
    animation: monter 700ms 200ms ease-out both;
    transform-origin: bottom;
}

@keyframes monter {
    from {
        transform: scaleY(0);
    }
}

@media (prefers-reduced-motion: reduce) {
    .barre {
        animation: none;
    }
}
</style>
