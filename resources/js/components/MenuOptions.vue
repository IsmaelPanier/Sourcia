<script setup lang="ts">
import { Ellipsis } from '@lucide/vue';
import { ref } from 'vue';
import type { Component } from 'vue';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export type Option = {
    texte: string;
    icone: Component;
    danger?: boolean;
    action: () => void;
};

// Bouton « ⋯ » au bout d'une ligne
defineProps<{
    // Élément concerné, lu par les lecteurs d'écran : « Options de Règlement intérieur »
    nom: string;
    options: Option[];
}>();

// L'action part une fois le menu fermé et le focus rendu au bouton « ⋯ » :
// si elle ouvre une fenêtre, celle-ci saura où rendre le focus à son tour.
const bouton = ref<HTMLElement | null>(null);
let choisie: Option | null = null;

function surFermeture(evenement: Event) {
    evenement.preventDefault();
    bouton.value?.focus({ preventScroll: true });
    choisie?.action();
    choisie = null;
}
</script>

<template>
    <DropdownMenu :modal="false">
        <DropdownMenuTrigger as-child>
            <button
                ref="bouton"
                type="button"
                :aria-label="`Options de ${nom}`"
                class="-mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-slate-600 transition duration-200 hover:bg-slate-200/70 hover:text-slate-900 motion-reduce:transition-none"
            >
                <Ellipsis class="size-5" aria-hidden="true" />
            </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
            align="end"
            class="w-48 rounded-xl border-slate-200 p-1.5 shadow-[0_12px_32px_rgb(79_70_229/.16)] motion-reduce:animate-none!"
            @close-auto-focus="surFermeture"
        >
            <DropdownMenuItem
                v-for="option in options"
                :key="option.texte"
                class="min-h-11 cursor-pointer gap-3 rounded-lg px-3 text-[15px] font-medium"
                :class="option.danger ? 'text-red-700 focus:bg-red-50 focus:text-red-800' : 'text-slate-700 focus:bg-slate-100 focus:text-slate-900'"
                @select="choisie = option"
            >
                <component :is="option.icone" class="size-4 text-current" aria-hidden="true" />
                {{ option.texte }}
            </DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
</template>
