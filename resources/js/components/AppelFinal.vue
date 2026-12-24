<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { ArrowRight } from '@lucide/vue';
import Apparition from '@/components/Apparition.vue';

// Dernière invitation des pages publiques, sur la couleur du surligneur
defineProps<{ titre: string; href: string }>();
</script>

<template>
    <section aria-labelledby="action-titre" class="relative bg-marqueur text-indigo-950">
        <Apparition class="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-8 px-4 py-16 sm:px-8 lg:py-24">
            <div>
                <h2 id="action-titre" class="max-w-2xl text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.05] font-semibold tracking-tight text-balance">
                    Et vos documents, ils disent quoi&nbsp;?
                </h2>
                <p class="mt-4 text-lg">Des questions sont offertes à l’inscription, sans carte bancaire.</p>
            </div>
            <Link :href="href" class="group btn min-h-14 bg-indigo-950 px-7 text-[17px] text-white hover:bg-indigo-900 max-sm:w-full">
                {{ titre }}
                <ArrowRight class="size-5 transition duration-200 group-hover:translate-x-1.5 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
        </Apparition>
    </section>
</template>
