<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { apercu, couts, documents, utilisateurs } from '@/routes/admin';

const { isCurrentUrl } = useCurrentUrl();

const onglets = [
    // Le détail des coûts s'ouvre depuis les statistiques
    { titre: 'Statistiques', href: apercu(), aussi: couts() },
    { titre: 'Utilisateurs', href: utilisateurs() },
    { titre: 'Documents', href: documents() },
];
</script>

<template>
    <div class="page">
        <h1 class="titre-page">Administration</h1>
        <nav aria-label="Administration" class="mt-6 flex gap-4 border-b border-slate-300 min-[375px]:gap-6">
            <Link
                v-for="onglet in onglets"
                :key="onglet.titre"
                :href="onglet.href"
                :aria-current="isCurrentUrl(onglet.href) ? 'page' : undefined"
                class="-mb-px inline-flex min-h-12 items-center border-b-2 font-semibold transition duration-200 motion-reduce:transition-none max-[374px]:text-[15px]"
                :class="
                    isCurrentUrl(onglet.href) || (onglet.aussi && isCurrentUrl(onglet.aussi))
                        ? 'border-indigo-600 text-indigo-800'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                "
            >
                {{ onglet.titre }}
            </Link>
        </nav>
        <div class="mt-8">
            <slot />
        </div>
    </div>
</template>
