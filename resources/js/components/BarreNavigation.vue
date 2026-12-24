<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { useMediaQuery } from '@vueuse/core';
import { Menu, SquarePen, X } from '@lucide/vue';
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
    DialogTrigger,
} from 'reka-ui';
import { ref, watch } from 'vue';
import LogoSourcia from '@/components/LogoSourcia.vue';
import MenuNavigation from '@/components/MenuNavigation.vue';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { chat, dashboard } from '@/routes';

/*
 * Ordinateur (1024 px et plus) : barre latérale à gauche.
 * Téléphone et tablette : barre du haut, dont le bouton ouvre le même menu en tiroir.
 */
const tiroirOuvert = ref(false);
const grandEcran = useMediaQuery('(min-width: 1024px)');
const { isCurrentUrl } = useCurrentUrl();

// Si l'écran s'agrandit, la barre latérale prend le relais
watch(grandEcran, (grand) => {
    if (grand) {
        tiroirOuvert.value = false;
    }
});
</script>

<template>
    <aside class="verre sticky top-0 z-30 hidden h-svh w-68 shrink-0 border-r border-slate-200 lg:block">
        <MenuNavigation nom="Navigation principale" />
    </aside>

    <header class="verre fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-1 border-b border-slate-200 px-2 lg:hidden">
        <DialogRoot v-model:open="tiroirOuvert">
            <DialogTrigger
                aria-label="Ouvrir le menu"
                class="grid size-11 cursor-pointer place-items-center rounded-xl text-slate-800 transition duration-200 hover:bg-white motion-reduce:transition-none"
            >
                <Menu class="size-6" aria-hidden="true" />
            </DialogTrigger>
            <DialogPortal>
                <DialogOverlay
                    class="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none!"
                />
                <DialogContent
                    class="fixed inset-y-0 left-0 z-50 w-[min(20rem,86vw)] border-r border-slate-200 bg-slate-50/95 backdrop-blur-lg duration-200 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left motion-reduce:animate-none!"
                >
                    <DialogTitle class="sr-only">Menu</DialogTitle>
                    <DialogDescription class="sr-only">Pages, solde de crédits et compte</DialogDescription>
                    <MenuNavigation nom="Menu" @naviguer="tiroirOuvert = false">
                        <template #fermer>
                            <DialogClose
                                aria-label="Fermer le menu"
                                class="grid size-11 cursor-pointer place-items-center rounded-xl text-slate-700 transition duration-200 hover:bg-white motion-reduce:transition-none"
                            >
                                <X class="size-5" aria-hidden="true" />
                            </DialogClose>
                        </template>
                    </MenuNavigation>
                </DialogContent>
            </DialogPortal>
        </DialogRoot>

        <Link :href="dashboard()" class="flex min-h-11 items-center rounded-xl px-1">
            <LogoSourcia />
        </Link>

        <Link
            v-if="isCurrentUrl(chat())"
            :href="`${chat().url}?nouvelle=1`"
            aria-label="Nouvelle question"
            class="ml-auto grid size-11 place-items-center rounded-xl text-indigo-700 transition duration-200 hover:bg-white motion-reduce:transition-none"
        >
            <SquarePen class="size-6" aria-hidden="true" />
        </Link>
    </header>
</template>
