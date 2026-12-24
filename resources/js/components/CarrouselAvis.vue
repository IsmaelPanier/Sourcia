<script setup lang="ts">
import { ArrowLeft, ArrowRight, Pause, Play } from '@lucide/vue';
import { useDocumentVisibility, useIntersectionObserver, useIntervalFn, useMediaQuery } from '@vueuse/core';
import { computed, ref } from 'vue';

/*
 * Avis d'EXEMPLE : les personnes sont inventées, et la page le dit.
 * À remplacer par de vrais avis, ou à retirer, avant toute mise en ligne publique.
 */
const avis = [
    { avant: 'Avant, on m’appelait dix fois par semaine pour les congés. Maintenant, ', fort: 'chacun trouve la règle tout seul', apres: '.', nom: 'Nadia', role: 'Responsable RH, 45 salariés' },
    { avant: 'Je ne crois une réponse que si je peux la vérifier. Là, ', fort: 'la phrase du contrat est surlignée', apres: ' sous mes yeux.', nom: 'Marc', role: 'Gérant, entreprise de nettoyage' },
    { avant: 'Le jour où il n’a pas trouvé, ', fort: 'il me l’a dit franchement', apres: '. C’est là que j’ai commencé à lui faire confiance.', nom: 'Inès', role: 'Comptable, bureau d’études' },
    { avant: 'J’ai déposé nos procédures le matin. ', fort: 'L’après-midi, l’équipe s’en servait', apres: ', sans formation.', nom: 'Thomas', role: 'Chef d’atelier, menuiserie' },
];

const index = ref(0);
const actuel = computed(() => avis[index.value]);
const sens = ref(1);

function aller(pas: number) {
    sens.value = pas;
    index.value = (index.value + pas + avis.length) % avis.length;
}

// Défilement automatique : seulement à l'écran, jamais pendant la lecture au survol ou au clavier
const calme = useMediaQuery('(prefers-reduced-motion: reduce)');
const enPause = ref(false);
const survole = ref(false);
const aLEcran = ref(false);
const section = ref<HTMLElement | null>(null);
const onglet = useDocumentVisibility();
const defile = computed(() => !enPause.value && !calme.value);

useIntersectionObserver(section, ([entree]) => (aLEcran.value = entree?.isIntersecting ?? false), { threshold: 0.4 });
useIntervalFn(() => {
    if (defile.value && !survole.value && aLEcran.value && onglet.value === 'visible') {
        aller(1);
    }
}, 7000);

// Dès qu'on choisit soi-même, le carrousel s'arrête
function choisir(pas: number) {
    enPause.value = true;
    aller(pas);
}

const bouton =
    'grid size-12 cursor-pointer place-items-center rounded-full border border-white/40 text-white transition duration-200 hover:border-marqueur hover:bg-marqueur hover:text-indigo-950 motion-reduce:transition-none';
</script>

<template>
    <section
        ref="section"
        aria-roledescription="carrousel"
        aria-labelledby="avis-titre"
        class="fond-sombre overflow-hidden bg-indigo-950 text-white"
        @pointerenter="survole = true"
        @pointerleave="survole = false"
        @focusin="survole = true"
        @focusout="survole = false"
    >
        <div class="mx-auto max-w-6xl px-4 py-16 sm:px-8 lg:py-24">
            <h2 id="avis-titre" class="text-lg font-semibold text-indigo-200">Ce qu’ils pourraient en dire</h2>

            <!-- Tous les avis occupent la même case : la hauteur ne bouge pas d'un avis à l'autre -->
            <div :aria-live="defile ? 'off' : 'polite'" class="mt-6 grid">
                <figure
                    v-for="(element, i) in avis"
                    :key="element.nom"
                    :aria-hidden="i !== index"
                    class="col-start-1 row-start-1 transition duration-500 ease-out motion-reduce:transition-none"
                    :class="i === index ? '' : 'invisible opacity-0'"
                    :style="{ transform: i === index ? 'none' : `translateX(${sens * -3}rem)` }"
                >
                    <blockquote class="max-w-5xl text-[clamp(1.6rem,4vw,3.25rem)] leading-[1.25] font-semibold tracking-tight">
                        «&nbsp;{{ element.avant }}<span
                            class="surligne text-indigo-950 transition-[background-size,color]!"
                            :class="i === index ? 'surligne-trace' : ''"
                            :style="{ transitionDelay: i === index ? '450ms' : '0ms', color: i === index ? undefined : '#fff' }"
                            >{{ element.fort }}</span
                        >{{ element.apres }}&nbsp;»
                    </blockquote>
                    <figcaption class="mt-8">
                        <span class="block text-lg font-semibold">{{ element.nom }}</span>
                        <span class="text-indigo-200">{{ element.role }}</span>
                    </figcaption>
                </figure>
            </div>

            <div class="mt-10 flex flex-wrap items-center gap-3">
                <button type="button" aria-label="Avis précédent" :class="bouton" @click="choisir(-1)">
                    <ArrowLeft class="size-5" aria-hidden="true" />
                </button>
                <button type="button" aria-label="Avis suivant" :class="bouton" @click="choisir(1)">
                    <ArrowRight class="size-5" aria-hidden="true" />
                </button>
                <button
                    v-if="!calme"
                    type="button"
                    :aria-label="enPause ? 'Reprendre le défilement' : 'Mettre en pause le défilement'"
                    :class="bouton"
                    @click="enPause = !enPause"
                >
                    <Play v-if="enPause" class="size-5" aria-hidden="true" />
                    <Pause v-else class="size-5" aria-hidden="true" />
                </button>
                <p class="ml-1 text-indigo-200 tabular-nums"><span class="sr-only">Avis </span>{{ index + 1 }} sur {{ avis.length }}<span class="sr-only">, {{ actuel.nom }}</span></p>
                <p class="text-sm text-indigo-200 sm:ml-auto">Avis d’exemple, personnes fictives</p>
            </div>
        </div>
    </section>
</template>
