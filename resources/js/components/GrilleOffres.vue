<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { euros } from '@/lib/offres';
import type { Offre, TypeOffre } from '@/lib/offres';

/*
 * Choix d'une offre, partagé par l'accueil et la page Crédits :
 * une ligne par offre et un seul bouton, qui reprend l'offre et le prix choisis.
 */
const props = defineProps<{
    offres: Offre[];
    // Formule déjà souscrite : elle ne peut pas être choisie une deuxième fois
    actuelle?: Offre['code'];
}>();

const type = defineModel<TypeOffre>('type', { default: 'pack' });

const emit = defineEmits<{
    choisir: [offre: Offre, type: TypeOffre];
}>();

const types = [
    { valeur: 'pack', titre: 'Une seule fois' },
    { valeur: 'abonnement', titre: 'Par mois' },
] as const;

const estActuelle = (offre: Offre) => type.value === 'abonnement' && offre.code === props.actuelle;
const parMois = computed(() => (type.value === 'abonnement' ? ' par mois' : ''));

const parDefaut = () =>
    props.offres.find((offre) => offre.recommandee && !estActuelle(offre)) ??
    props.offres.findLast((offre) => !estActuelle(offre)) ??
    props.offres[0];

const code = ref(parDefaut().code);
const choisie = computed(() => props.offres.find((offre) => offre.code === code.value) ?? parDefaut());

// Changement de type ou de formule : on repart de l'offre conseillée
watch([type, () => props.actuelle], () => {
    code.value = parDefaut().code;
});

const mention = (offre: Offre) => {
    if (estActuelle(offre)) {
        return 'Votre offre actuelle';
    }

    return offre.recommandee ? 'Recommandé' : '';
};
</script>

<template>
    <div>
        <div role="group" aria-label="Type d’offre" class="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
                v-for="choix in types"
                :key="choix.valeur"
                type="button"
                :aria-pressed="type === choix.valeur"
                class="min-h-11 cursor-pointer rounded-lg px-2 font-semibold text-slate-600 transition duration-200 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm motion-reduce:transition-none"
                @click="type = choix.valeur"
            >
                {{ choix.titre }}
                <span v-if="choix.valeur === 'abonnement'" class="ml-0.5 whitespace-nowrap text-emerald-800">−20&nbsp;%</span>
            </button>
        </div>

        <fieldset class="mt-3">
            <legend class="sr-only">Choisir une offre</legend>
            <label
                v-for="offre in offres"
                :key="offre.code"
                class="flex min-h-18 items-center gap-4 border-b border-slate-200 py-3 text-left"
                :class="{ 'cursor-pointer': !estActuelle(offre) }"
            >
                <input
                    v-model="code"
                    type="radio"
                    name="offre"
                    :value="offre.code"
                    :disabled="estActuelle(offre)"
                    class="size-5 shrink-0 accent-indigo-600"
                />
                <span class="min-w-0 flex-1">
                    <span class="block text-[17px] font-semibold">{{ offre.nom }}</span>
                    <span class="text-slate-600">{{ offre.credits }} crédits{{ parMois }}</span>
                </span>
                <span class="text-right">
                    <span class="block text-[17px] font-semibold tabular-nums">{{ euros(offre.prix[type]) }}</span>
                    <span class="text-sm font-medium text-indigo-700">{{ mention(offre) }}</span>
                </span>
            </label>
        </fieldset>

        <button type="button" class="btn btn-action mt-5 min-h-13 w-full text-[17px]" @click="emit('choisir', choisie, type)">
            Choisir {{ choisie.nom }}, {{ euros(choisie.prix[type]) }}{{ parMois }}
        </button>
    </div>
</template>
