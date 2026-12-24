<script setup lang="ts">
import AppContent from '@/components/AppContent.vue';
import AppShell from '@/components/AppShell.vue';
import LienEvitement from '@/components/LienEvitement.vue';
import SourciaRail from '@/components/SourciaRail.vue';
import { Toaster } from '@/components/ui/sonner';
import type { BreadcrumbItem } from '@/types';

type Props = {
    breadcrumbs?: BreadcrumbItem[];
};

withDefaults(defineProps<Props>(), {
    breadcrumbs: () => [],
});
</script>

<template>
    <AppShell variant="sidebar">
        <LienEvitement />
        <SourciaRail />
        <AppContent variant="sidebar" class="min-w-0 overflow-x-clip">
            <!-- Sur téléphone : marge en bas pour que la barre de navigation ne cache pas le contenu -->
            <div
                id="contenu"
                tabindex="-1"
                class="flex flex-1 flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0"
            >
                <slot />
            </div>
        </AppContent>
        <!-- Sur téléphone : au-dessus de la barre de navigation -->
        <Toaster container-aria-label="Notifications" :mobile-offset="{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }" />
    </AppShell>
</template>
