<script setup lang="ts">
import { Building2, Check, Rocket, Sprout } from '@lucide/vue';
import type { Component } from 'vue';
import { computed, ref, watch } from 'vue';
import Apparition from '@/components/Apparition.vue';
import { avantagesOffres, euros } from '@/lib/offres';
import type { Offre, TypeOffre } from '@/lib/offres';

/*
 * Offres, partagées par l'accueil et la page Crédits.
 * Place suffisante : trois cartes côte à côte.
 * Sinon : une ligne par offre et un seul bouton, pour ne pas empiler trois cartes sur un téléphone.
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

const icones: Record<Offre['code'], Component> = { decouverte: Sprout, pro: Rocket, entreprise: Building2 };

const estActuelle = (offre: Offre) => type.value === 'abonnement' && offre.code === props.actuelle;
const parMois = computed(() => (type.value === 'abonnement' ? ' par mois' : ''));
const badge = (offre: Offre) => (estActuelle(offre) ? 'Votre offre' : offre.recommandee ? 'Recommandé' : '');
const libelle = (offre: Offre) => (type.value === 'pack' ? `Choisir ${offre.nom}` : `S’abonner à ${offre.nom}`);

// Lignes : l'offre conseillée est choisie au départ, jamais l'offre en cours
const parDefaut = () =>
    props.offres.find((offre) => offre.recommandee && !estActuelle(offre)) ??
    props.offres.findLast((offre) => !estActuelle(offre)) ??
    props.offres[0];

const code = ref(parDefaut().code);
const choisie = computed(() => props.offres.find((offre) => offre.code === code.value) ?? parDefaut());

watch([type, () => props.actuelle], () => {
    code.value = parDefaut().code;
});
</script>

<template>
    <div class="@container">
        <div role="group" aria-label="Type d’offre" class="relative mx-auto grid max-w-lg grid-cols-2 rounded-full bg-slate-100 p-1">
            <!-- La pastille glisse d'un choix à l'autre -->
            <span
                aria-hidden="true"
                class="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-indigo-950 transition-transform duration-300 ease-out motion-reduce:transition-none"
                :class="{ 'translate-x-full': type === 'abonnement' }"
            ></span>
            <button
                v-for="choix in (['pack', 'abonnement'] as const)"
                :key="choix"
                type="button"
                :aria-pressed="type === choix"
                class="relative flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-full px-1 font-semibold max-sm:text-[15px] sm:gap-2 transition-colors duration-300 aria-pressed:text-white motion-reduce:transition-none"
                @click="type = choix"
            >
                {{ choix === 'pack' ? 'Packs' : 'Abonnement' }}
                <span
                    v-if="choix === 'abonnement'"
                    class="rounded-full bg-marqueur px-1.5 py-0.5 text-xs whitespace-nowrap sm:px-2 sm:text-[13px] text-indigo-950"
                >−20&nbsp;%</span>
            </button>
        </div>

        <!-- Trois cartes -->
        <ul class="mt-9 hidden grid-cols-3 items-stretch gap-4 @2xl:grid @4xl:gap-6">
            <Apparition v-for="(offre, index) in offres" :key="offre.code" as="li" :delai="index * 110" class="flex">
                <article
                    :aria-labelledby="`offre-${offre.code}`"
                    class="relative flex w-full flex-col rounded-2xl p-5 transition duration-300 ease-out hover:-translate-y-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 @4xl:p-7"
                    :class="
                        offre.recommandee
                            ? 'fond-sombre bg-indigo-950 text-white shadow-[0_24px_50px_rgb(49_46_129/.3)]'
                            : 'border border-slate-200 bg-white hover:shadow-[0_24px_50px_rgb(49_46_129/.12)]'
                    "
                >
                    <span
                        v-if="badge(offre)"
                        class="absolute -top-3.5 left-5 -rotate-2 rounded-md bg-marqueur px-2.5 py-1 text-sm font-semibold text-indigo-950 @4xl:left-7"
                    >
                        {{ badge(offre) }}
                    </span>
                    <component
                        :is="icones[offre.code]"
                        class="size-7"
                        :class="offre.recommandee ? 'text-marqueur' : 'text-indigo-700'"
                        aria-hidden="true"
                    />
                    <h3 :id="`offre-${offre.code}`" class="mt-4 text-xl font-semibold tracking-tight">{{ offre.nom }}</h3>
                    <p class="mt-1 text-[15px]" :class="offre.recommandee ? 'text-indigo-200' : 'text-slate-600'">{{ offre.description }}</p>
                    <p class="mt-5">
                        <span :key="type" class="prix block text-3xl font-semibold tracking-tight whitespace-nowrap tabular-nums @4xl:text-[2.75rem] @4xl:leading-none">{{ euros(offre.prix[type]) }}</span>
                        <span class="mt-1 block text-[15px]" :class="offre.recommandee ? 'text-indigo-200' : 'text-slate-600'">
                            {{ type === 'abonnement' ? 'par mois' : 'une seule fois' }}
                        </span>
                    </p>
                    <ul class="mt-5 mb-7 space-y-2.5 text-[15px]">
                        <li
                            v-for="(avantage, rang) in [`${offre.credits} crédits${parMois}`, ...avantagesOffres]"
                            :key="rang"
                            class="flex items-start gap-2.5"
                            :class="{ 'font-semibold': rang === 0 }"
                        >
                            <Check class="mt-0.5 size-[18px] shrink-0" :class="offre.recommandee ? 'text-marqueur' : 'text-indigo-700'" aria-hidden="true" />
                            {{ avantage }}
                        </li>
                    </ul>
                    <button
                        type="button"
                        :disabled="estActuelle(offre)"
                        class="btn mt-auto w-full px-3 text-[15px] leading-tight"
                        :class="offre.recommandee ? 'bg-marqueur text-indigo-950 hover:brightness-105 disabled:bg-white/15 disabled:text-white disabled:opacity-100 disabled:hover:brightness-100' : 'btn-contour'"
                        @click="emit('choisir', offre, type)"
                    >
                        {{ estActuelle(offre) ? 'Votre offre actuelle' : libelle(offre) }}
                    </button>
                </article>
            </Apparition>
        </ul>

        <!-- Lignes et bouton unique -->
        <div class="mt-4 @2xl:hidden">
            <fieldset>
                <legend class="sr-only">Choisir une offre</legend>
                <label
                    v-for="offre in offres"
                    :key="offre.code"
                    class="flex min-h-18 items-center gap-4 border-b border-slate-200 py-3 text-left"
                    :class="{ 'cursor-pointer': !estActuelle(offre) }"
                >
                    <input v-model="code" type="radio" name="offre" :value="offre.code" :disabled="estActuelle(offre)" class="size-5 shrink-0 accent-indigo-600" />
                    <span class="min-w-0 flex-1">
                        <span class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[17px] font-semibold">
                            {{ offre.nom }}
                            <span v-if="badge(offre)" class="-rotate-2 rounded-md bg-marqueur px-2 py-0.5 text-[13px] text-indigo-950">{{ badge(offre) }}</span>
                        </span>
                        <span class="text-slate-600">{{ offre.credits }} crédits{{ parMois }}</span>
                    </span>
                    <span :key="type" class="prix text-lg font-semibold tabular-nums">{{ euros(offre.prix[type]) }}</span>
                </label>
            </fieldset>
            <button type="button" class="btn btn-action mt-5 min-h-13 w-full text-[17px]" @click="emit('choisir', choisie, type)">
                {{ type === 'pack' ? 'Choisir' : 'Prendre' }} {{ choisie.nom }}, {{ euros(choisie.prix[type]) }}{{ parMois }}
            </button>
        </div>
    </div>
</template>

<style scoped>
/* Le prix change en douceur entre pack et abonnement */
.prix {
    animation: prix 300ms ease-out;
}

@keyframes prix {
    from {
        opacity: 0;
        transform: translateY(0.6rem);
    }
}

@media (prefers-reduced-motion: reduce) {
    .prix {
        animation: none;
    }
}
</style>
