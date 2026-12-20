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
                class="grid w-full grid-cols-2 rounded-full bg-white/85 p-[5px] shadow-[0_4px_14px_rgba(54,76,132,0.08)] sm:flex sm:w-auto"
            >
                <button
                    v-for="t in (['pack', 'abonnement'] as const)"
                    :key="t"
                    type="button"
                    :aria-pressed="type === t"
                    class="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors sm:px-[22px] sm:text-[15px]"
                    :class="type === t ? 'bg-marine text-white shadow-[0_6px_14px_rgba(54,76,132,0.25)]' : 'text-marine hover:bg-ciel-pale'"
                    @click="type = t"
                >
                    {{ t === 'pack' ? 'Packs de crédits' : 'Abonnement mensuel' }}
                    <span
                        v-if="t === 'abonnement'"
                        class="rounded-full border border-anis-bord bg-anis px-1.5 py-0.5 text-[11px] font-bold text-marine-fonce"
                    >
                        −20&nbsp;%
                    </span>
                </button>
            </div>
        </div>

        <!-- ===== Téléphone : offres en lignes à sélectionner, un seul bouton ===== -->
        <Apparition :delai="80" as="section" aria-label="Offres" class="flex flex-col gap-4 md:hidden">
            <div role="radiogroup" aria-label="Choisir une offre" class="flex flex-col gap-3">
                <button
                    v-for="(offre, index) in offres"
                    :key="offre.code"
                    type="button"
                    role="radio"
                    :aria-checked="selection === index"
                    class="relative flex cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-3.5 py-3 text-left transition"
                    :class="
                        selection === index
                            ? 'border-marine bg-[#f3f6fd] shadow-[0_8px_20px_rgba(54,76,132,0.14)]'
                            : 'border-[#e3e8f2] bg-white hover:border-ciel'
                    "
                    @click="selection = index"
                >
                    <span
                        v-if="offre.recommandee"
                        class="absolute -top-2.5 right-4 rounded-full border border-anis-bord bg-anis px-2 py-0.5 text-[11px] font-bold text-marine-fonce"
                    >
                        Recommandé
                    </span>

                    <!-- Rond de sélection -->
                    <span
                        aria-hidden="true"
                        class="size-5 shrink-0 rounded-full border-marine transition-all duration-200"
                        :class="selection === index ? 'border-[6px]' : 'border-2 border-[#c9d3e6]'"
                    ></span>

                    <span aria-hidden="true" class="flex size-10 shrink-0 items-center justify-center rounded-xl" :class="styles[offre.code].pastille">
                        <component :is="styles[offre.code].icone" class="size-5" />
                    </span>

                    <span class="flex min-w-0 flex-1 flex-col">
                        <span class="text-base font-semibold">{{ offre.nom }}</span>
                        <span class="text-[13px] text-muted-foreground">
                            {{ offre.credits }} crédits{{ type === 'abonnement' ? ' par mois' : '' }}
                        </span>
                    </span>

                    <span :key="type" class="flex flex-col items-end animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
                        <span class="text-base font-bold">{{ euros(offre.prix[type]) }}</span>
                        <span v-if="type === 'abonnement'" class="text-xs text-muted-foreground">/ mois</span>
                    </span>
                </button>
            </div>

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
                class="flex h-[54px] cursor-pointer items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_60%,#26386a_100%)] px-4 text-base font-semibold text-white shadow-[0_12px_26px_rgba(54,76,132,0.32)] transition active:scale-[0.99]"
                @click="choisir(offreSelectionnee)"
            >
                <span :key="`${selection}-${type}`" class="animate-in fade-in duration-200 motion-reduce:animate-none">
                    {{ libelleBouton }} {{ offreSelectionnee.nom }}
                    <span class="text-anis">· {{ euros(offreSelectionnee.prix[type]) }}{{ type === 'abonnement' ? ' / mois' : '' }}</span>
                </span>
            </button>
        </Apparition>

        <!-- ===== À partir de 768 px : les trois cartes côte à côte ===== -->
        <section aria-label="Offres" class="hidden flex-wrap items-stretch justify-center gap-6 pt-3.5 md:flex">
            <Apparition
                v-for="(offre, index) in offres"
                :key="offre.code"
                as="article"
                :delai="80 + index * 100"
                class="flex flex-[1_1_290px] flex-col gap-4"
                :class="
                    offre.recommandee
                        ? 'max-w-[360px] -translate-y-3.5 rounded-[28px] bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_55%,#2a3c6b_100%)] p-7 text-white shadow-[0_30px_60px_rgba(54,76,132,0.35)]'
                        : 'max-w-[340px] rounded-[26px] border border-white/95 bg-white/80 px-[26px] py-6 shadow-[0_18px_40px_rgba(54,76,132,0.12)] backdrop-blur-[14px] hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(54,76,132,0.16)]'
                "
            >
                <div class="flex items-center justify-between gap-3">
                    <span
                        aria-hidden="true"
                        class="flex size-11 items-center justify-center rounded-[13px]"
                        :class="offre.recommandee ? 'bg-white/12 text-anis' : styles[offre.code].pastille"
                    >
                        <component :is="styles[offre.code].icone" class="size-[22px]" />
                    </span>
                    <span
                        v-if="offre.recommandee"
                        class="rounded-full border border-anis-bord bg-anis px-3 py-1.5 text-[13px] font-bold text-marine-fonce"
                    >
                        Recommandé
                    </span>
                </div>
                <div class="flex flex-col gap-1.5">
                    <h3 class="font-semibold" :class="offre.recommandee ? 'text-[22px]' : 'text-[21px]'">{{ offre.nom }}</h3>
                    <p class="text-[15px]" :class="offre.recommandee ? 'text-[#dce4f6]' : 'text-muted-foreground'">
                        {{ offre.description }}
                    </p>
                </div>
                <!-- Le prix change avec une petite animation quand on bascule entre pack et abonnement -->
                <p :key="type" class="flex items-baseline gap-1.5 animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
                    <span class="font-bold" :class="offre.recommandee ? 'text-[44px]' : 'text-[40px]'">
                        {{ euros(offre.prix[type]) }}
                    </span>
                    <span v-if="type === 'abonnement'" class="text-[15px] opacity-80">/ mois</span>
                </p>
                <ul class="flex flex-col gap-3">
                    <li class="flex gap-2.5 text-[15px] font-semibold">
                        <Check class="size-[18px] shrink-0" :class="offre.recommandee ? 'text-anis' : 'text-marine'" :stroke-width="2.4" aria-hidden="true" />
                        {{ offre.credits }} crédits{{ type === 'abonnement' ? ' par mois' : '' }}
                    </li>
                    <li v-for="avantage in avantagesOffres" :key="avantage" class="flex items-start gap-2.5 text-[15px]">
                        <Check class="size-[18px] shrink-0" :class="offre.recommandee ? 'text-anis' : 'text-marine'" :stroke-width="2.4" aria-hidden="true" />
                        {{ avantage }}
                    </li>
                </ul>
                <button
                    type="button"
                    class="mt-auto flex cursor-pointer items-center justify-center rounded-[14px] transition hover:-translate-y-0.5"
                    :class="
                        offre.recommandee
                            ? 'h-[52px] border border-anis-bord bg-anis text-base font-bold text-marine-fonce shadow-[0_10px_22px_rgba(0,0,0,0.18)] hover:bg-[#dbe890]'
                            : 'h-[50px] bg-marine text-[15px] font-semibold text-white hover:bg-marine-fonce'
                    "
                    @click="choisir(offre)"
                >
                    {{ libelleBouton }} {{ offre.nom }}
                </button>
            </Apparition>
        </section>
    </div>
</template>
