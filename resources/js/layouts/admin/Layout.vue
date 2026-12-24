<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { ChartColumn, FileText, LayoutGrid, ShieldCheck, Users } from '@lucide/vue';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { apercu, couts, documents, utilisateurs } from '@/routes/admin';

const onglets = [
    { titre: 'Aperçu', href: apercu(), icone: LayoutGrid },
    { titre: 'Utilisateurs', href: utilisateurs(), icone: Users },
    { titre: 'Documents', href: documents(), icone: FileText },
    { titre: 'Coûts IA', href: couts(), icone: ChartColumn },
];

const { isCurrentUrl } = useCurrentUrl();
</script>

<template>
    <div class="flex flex-1 flex-col gap-5 px-[clamp(16px,3.5vw,48px)] pt-5 pb-8 sm:gap-7 sm:pt-7 sm:pb-10">
        <header class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div class="flex items-center gap-3.5">
                <span
                    aria-hidden="true"
                    class="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#4a64a8_0%,#364c84_55%,#26386a_100%)] shadow-[0_8px_18px_rgba(54,76,132,0.28)]"
                >
                    <ShieldCheck class="size-6 text-anis" />
                </span>
                <div class="min-w-0">
                    <h1 class="text-[clamp(24px,4vw,32px)] leading-tight font-semibold">Administration</h1>
                    <p class="text-sm text-muted-foreground sm:text-[15px]">Comptes, documents et coûts de l'IA</p>
                </div>
            </div>

            <!-- Téléphone : 4 onglets égaux, icône au-dessus du texte, pour qu'aucun ne soit caché -->
            <nav
                aria-label="Administration"
                class="grid grid-cols-4 gap-1 rounded-2xl bg-white p-1.5 shadow-[0_6px_18px_rgba(54,76,132,0.06)] sm:flex sm:self-start lg:self-auto"
            >
                <Link
                    v-for="onglet in onglets"
                    :key="onglet.titre"
                    :href="onglet.href"
                    :aria-current="isCurrentUrl(onglet.href) ? 'page' : undefined"
                    class="flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition-colors min-[375px]:text-xs sm:min-h-11 sm:flex-row sm:gap-2 sm:px-4 sm:text-[15px] sm:whitespace-nowrap lg:px-3 xl:px-4"
                    :class="
                        isCurrentUrl(onglet.href)
                            ? 'bg-ciel-pale text-marine'
                            : 'text-muted-foreground hover:bg-muted hover:text-marine'
                    "
                >
                    <component :is="onglet.icone" class="size-[18px] shrink-0" aria-hidden="true" />
                    {{ onglet.titre }}
                </Link>
            </nav>
        </header>

        <slot />
    </div>
</template>
