<script setup lang="ts">
import AppContent from '@/components/AppContent.vue';
import AppShell from '@/components/AppShell.vue';
import BarreNavigation from '@/components/BarreNavigation.vue';
import LienEvitement from '@/components/LienEvitement.vue';
import { Toaster } from '@/components/ui/sonner';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { chat } from '@/routes';
import type { BreadcrumbItem } from '@/types';

type Props = {
    breadcrumbs?: BreadcrumbItem[];
};

withDefaults(defineProps<Props>(), {
    breadcrumbs: () => [],
});

const { isCurrentUrl } = useCurrentUrl();
</script>

<template>
    <AppShell variant="sidebar">
        <LienEvitement />
        <BarreNavigation />
        <AppContent variant="sidebar" class="min-w-0 overflow-x-clip pt-16 lg:pt-0">
            <!-- Lumière douce en haut à droite, jamais derrière une conversation -->
            <div v-if="!isCurrentUrl(chat())" class="halo" aria-hidden="true"></div>
            <div
                id="contenu"
                tabindex="-1"
                class="relative flex flex-1 flex-col"
            >
                <slot />
            </div>
        </AppContent>
        <Toaster container-aria-label="Notifications" />
    </AppShell>
</template>
