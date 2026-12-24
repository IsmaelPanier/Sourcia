<script setup lang="ts">
import { Building2, Check, Rocket, Sprout } from '@lucide/vue';
import type { Component } from 'vue';
import { computed, ref } from 'vue';
import Apparition from '@/components/Apparition.vue';
import { avantagesOffres, euros } from '@/lib/offres';
import type { Offre, TypeOffre } from '@/lib/offres';

/*
 * Grille des offres, partagée par l'accueil et la page Crédits.
 * Téléphone : lignes à sélectionner et un seul bouton.
 * À partir de 768 px : trois cartes côte à côte.
 */
const props = defineProps<{
    offres: Offre[];
    // Formule déjà souscrite : elle ne peut pas être choisie une deuxième fois
    actuelle?: Offre['code'];
}>();

// Type d'offre affiché : packs ou abonnement
const type = defineModel<TypeOffre>('type', { default: 'pack' });

const emit = defineEmits<{
    choisir: [offre: Offre, type: TypeOffre];
}>();

// Icône et couleur de chaque offre
const styles: Record<Offre['code'], { icone: Component; pastille: string }> = {
    decouverte: { icone: Sprout, pastille: 'bg-ciel-pale text-marine' },
    pro: { icone: Rocket, pastille: 'border border-anis-bord bg-anis text-marine-fonce' },
    entreprise: { icone: Building2, pastille: 'border border-[#efe3bf] bg-[#fbf3dc] text-[#8a6a1f]' },
};

const libelleBouton = computed(() => (type.value === 'pack' ? 'Choisir' : "S'abonner à"));

// Téléphone : offre sélectionnée (la recommandée par défaut)
const selection = ref(Math.max(0, props.offres.findIndex((o) => o.recommandee)));
const offreSelectionnee = computed(() => props.offres[selection.value]);

const estActuelle = (offre: Offre) => type.value === 'abonnement' && offre.code === props.actuelle;

function choisir(offre: Offre) {
    emit('choisir', offre, type.value);
}
</script>

<template>
    <div class="flex flex-col gap-5 sm:gap-8">
        <!-- Packs ou abonnement -->
        <div class="flex justify-center">
            <div
                role="group"
                aria-label="Type d'offre"
                class="grid w-full grid-cols-2 rounded-full bg-white p-[5px] border border-border sm:flex sm:w-auto"
            >
                <button
                    v-for="t in (['pack', 'abonnement'] as const)"
                    :key="t"
                    type="button"
                    :aria-pressed="type === t"
                    class="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors sm:px-[22px] sm:text-[15px]"
                    :class="type === t ? 'bg-marine text-white' : 'text-marine hover:bg-ciel-pale'"
                    @click="type = t"
                >
                    {{ t === 'pack' ? 'Packs de crédits' : 'Abonnement mensuel' }}
                    <span
                        v-if="t === 'abonnement'"
                        class="rounded-full border border-anis-bord bg-anis px-1.5 py-0.5 text-xs font-bold text-marine-fonce"
                    >
                        −20&nbsp;%
                    </span>
                </button>
            </div>
        </div>

        <!-- ===== Téléphone : offres en lignes à sélectionner, un seul bouton ===== -->
        <Apparition :delai="80" as="section" aria-label="Offres" class="flex flex-col gap-4 md:hidden">
            <fieldset class="flex flex-col gap-3">
                <legend class="sr-only">Choisir une offre</legend>
                <!-- Vrais boutons radio : les flèches du clavier passent d'une offre à l'autre -->
                <label
                    v-for="(offre, index) in offres"
                    :key="offre.code"
                    class="relative flex cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-3.5 py-3 text-left transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-marine"
                    :class="selection === index ? 'border-marine bg-[#f3f6fd]' : 'border-input bg-white hover:border-marine'"
                >
                    <input v-model="selection" type="radio" name="offre" :value="index" class="sr-only" />
                    <span
                        v-if="estActuelle(offre) || offre.recommandee"
                        class="absolute -top-2.5 right-4 rounded-full border border-anis-bord bg-anis px-2 py-0.5 text-xs font-bold text-marine-fonce"
                    >
                        {{ estActuelle(offre) ? 'Votre formule' : 'Recommandé' }}
                    </span>

                    <!-- Rond de sélection -->
                    <span
                        aria-hidden="true"
                        class="size-5 shrink-0 rounded-full"
                        :class="selection === index ? 'border-[6px] border-marine' : 'border-2 border-input'"
                    ></span>

                    <span class="flex min-w-0 flex-1 flex-col">
                        <span class="text-base font-semibold">{{ offre.nom }}</span>
                        <span class="text-sm text-muted-foreground">
                            {{ offre.credits }} crédits{{ type === 'abonnement' ? ' par mois' : '' }}
                        </span>
                    </span>

                    <span class="flex flex-col items-end">
                        <span class="text-base font-bold whitespace-nowrap">{{ euros(offre.prix[type]) }}</span>
                        <span v-if="type === 'abonnement'" class="text-xs text-muted-foreground">par mois</span>
                    </span>
                </label>
            </fieldset>

            <!-- Inclus dans toutes les offres -->
            <ul class="flex flex-col gap-1.5 px-1" aria-label="Inclus dans toutes les offres">
                <li v-for="avantage in avantagesOffres" :key="avantage" class="flex items-center gap-2 text-sm">
                    <Check class="size-4 shrink-0 text-marine" :stroke-width="2.6" aria-hidden="true" />
                    {{ avantage }}
                </li>
            </ul>

            <!-- Un seul bouton, qui reprend l'offre et le prix choisis -->
            <button
                type="button"
                :disabled="estActuelle(offreSelectionnee)"
                class="flex min-h-[52px] cursor-pointer items-center justify-center rounded-xl bg-marine px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-marine-fonce disabled:cursor-not-allowed disabled:bg-[#e1e7f3] disabled:text-muted-foreground"
                @click="choisir(offreSelectionnee)"
            >
                <template v-if="estActuelle(offreSelectionnee)">Votre formule actuelle</template>
                <template v-else>
                    {{ libelleBouton }} {{ offreSelectionnee.nom }} · {{ euros(offreSelectionnee.prix[type]) }}{{ type === 'abonnement' ? ' par mois' : '' }}
                </template>
            </button>
        </Apparition>

        <!-- ===== À partir de 768 px : les trois cartes côte à côte ===== -->
        <section aria-label="Offres" class="hidden gap-5 md:grid md:grid-cols-3 lg:gap-6">
            <Apparition
                v-for="(offre, index) in offres"
                :key="offre.code"
                as="article"
                :delai="80 + index * 80"
                class="flex min-w-0 flex-col gap-4 rounded-2xl bg-white p-5 lg:p-6"
                :class="offre.recommandee ? 'border-2 border-marine' : 'border border-border'"
            >
                <div class="flex min-h-11 flex-wrap items-center justify-between gap-2">
                    <span aria-hidden="true" class="flex size-11 items-center justify-center rounded-[13px]" :class="styles[offre.code].pastille">
                        <component :is="styles[offre.code].icone" class="size-[22px]" />
                    </span>
                    <span
                        v-if="estActuelle(offre) || offre.recommandee"
                        class="rounded-full border border-anis-bord bg-anis px-3 py-1 text-[13px] font-bold text-marine-fonce"
                    >
                        {{ estActuelle(offre) ? 'Votre formule' : 'Recommandé' }}
                    </span>
                </div>
                <div class="flex flex-col gap-1.5">
                    <h3 class="text-[21px] font-semibold">{{ offre.nom }}</h3>
                    <p class="text-[15px] text-muted-foreground">{{ offre.description }}</p>
                </div>
                <p class="flex flex-wrap items-baseline gap-x-1.5">
                    <span class="text-[clamp(28px,3.4vw,38px)] leading-tight font-bold whitespace-nowrap">{{ euros(offre.prix[type]) }}</span>
                    <span v-if="type === 'abonnement'" class="text-[15px] text-muted-foreground">par mois</span>
                </p>
                <ul class="flex flex-col gap-3 text-[15px]">
                    <li
                        v-for="(avantage, rang) in [`${offre.credits} crédits${type === 'abonnement' ? ' par mois' : ''}`, ...avantagesOffres]"
                        :key="rang"
                        class="flex items-start gap-2.5"
                        :class="{ 'font-semibold': rang === 0 }"
                    >
                        <Check class="mt-0.5 size-[18px] shrink-0 text-marine" :stroke-width="2.4" aria-hidden="true" />
                        {{ avantage }}
                    </li>
                </ul>
                <button
                    type="button"
                    :disabled="estActuelle(offre)"
                    class="mt-auto flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-3 py-2 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-[#e1e7f3] disabled:text-muted-foreground"
                    :class="
                        offre.recommandee
                            ? 'bg-marine text-white hover:bg-marine-fonce'
                            : 'border border-input bg-white text-marine hover:bg-ciel-pale'
                    "
                    @click="choisir(offre)"
                >
                    {{ estActuelle(offre) ? 'Votre formule actuelle' : `${libelleBouton} ${offre.nom}` }}
                </button>
            </Apparition>
        </section>
    </div>
</template>
