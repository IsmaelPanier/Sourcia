<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import BulleSourcia from '@/components/BulleSourcia.vue';
import LienEvitement from '@/components/LienEvitement.vue';
import LogoSourcia from '@/components/LogoSourcia.vue';
import Surligne from '@/components/Surligne.vue';
import { home } from '@/routes';

defineProps<{
    title?: string;
    description?: string;
}>();
</script>

<template>
    <div class="flex min-h-svh flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <LienEvitement />

        <!-- Rappel du produit : grand écran seulement -->
        <aside class="relative hidden flex-col justify-between overflow-hidden border-r border-slate-200 bg-slate-50 p-12 lg:flex xl:p-16">
            <div class="halo" aria-hidden="true"></div>
            <Link :href="home()" aria-label="Sourcia, accueil" class="relative inline-flex min-h-11 items-center self-start">
                <LogoSourcia />
            </Link>
            <p class="relative max-w-lg text-[clamp(2rem,3.2vw,3.25rem)] leading-[1.1] font-semibold tracking-tight text-balance">
                Interrogez vos documents, obtenez des réponses <Surligne :delai="500">sourcées</Surligne>
            </p>
            <div aria-hidden="true" class="relative max-w-lg space-y-4 [&_.bg-slate-100]:bg-white">
                <p class="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-md bg-indigo-600 px-5 py-3 text-[17px] text-white">
                    Quel est le délai pour envoyer une note de frais&nbsp;?
                </p>
                <BulleSourcia>
                    Vous avez <strong class="font-semibold">30 jours</strong> après la dépense.
                    <span class="mt-1 block text-[15px] font-semibold text-indigo-700">Procédure de notes de frais, page 2</span>
                </BulleSourcia>
            </div>
        </aside>

        <!-- Formulaire -->
        <main id="contenu" tabindex="-1" class="flex min-w-0 flex-1 flex-col px-4 pt-6 pb-12 min-[375px]:px-6 lg:justify-center lg:p-10">
            <Link :href="home()" aria-label="Sourcia, accueil" class="inline-flex min-h-11 items-center self-start lg:hidden">
                <LogoSourcia />
            </Link>
            <div class="mx-auto mt-10 w-full max-w-[400px] sm:mt-20 lg:mt-0">
                <h1 class="titre-page">{{ title }}</h1>
                <p class="mt-2 mb-8 text-slate-600">{{ description }}</p>
                <div class="flex flex-col gap-8">
                    <slot />
                </div>
            </div>
        </main>
    </div>
</template>
