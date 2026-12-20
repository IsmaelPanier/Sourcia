<script setup lang="ts">
import AppContent from '@/components/AppContent.vue';
import AppShell from '@/components/AppShell.vue';
import SourciaRail from '@/components/SourciaRail.vue';
import { Toaster } from '@/components/ui/sonner';
import type { BreadcrumbItem } from '@/types';

type Props = {
    breadcrumbs?: BreadcrumbItem[];
};

withDefaults(defineProps<Props>(), {
    breadcrumbs: () => [],
});

// Fond commun des maquettes : halos bleu clair et vert anis.
const fond = [
    'radial-gradient(ellipse 55% 40% at 50% 0%, rgba(149,177,238,0.45) 0%, rgba(149,177,238,0) 70%)',
    'radial-gradient(ellipse 35% 35% at 100% 100%, rgba(231,241,168,0.55) 0%, rgba(231,241,168,0) 70%)',
    '#eef2fa',
].join(', ');
</script>

<template>
    <AppShell variant="sidebar">
        <SourciaRail />
        <AppContent variant="sidebar" class="min-w-0 overflow-x-clip">
            <!-- Sur téléphone : marge en bas pour que la barre de navigation ne cache pas le contenu -->
            <div
                class="flex flex-1 flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0"
                :style="{ background: fond }"
            >
                <slot />
            </div>
        </AppContent>
        <Toaster />
    </AppShell>
</template>
