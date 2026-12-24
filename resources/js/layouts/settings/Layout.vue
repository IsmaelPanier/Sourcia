<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { toUrl } from '@/lib/utils';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profil',
        href: editProfile(),
    },
    {
        title: 'Sécurité',
        href: editSecurity(),
    },
];

const { isCurrentOrParentUrl } = useCurrentUrl();
</script>

<template>
    <div class="page">
        <h1 class="titre-page">Paramètres</h1>
        <nav aria-label="Paramètres" class="mt-6 flex gap-6 border-b border-slate-300">
            <Link
                v-for="item in sidebarNavItems"
                :key="toUrl(item.href)"
                :href="item.href"
                :aria-current="isCurrentOrParentUrl(item.href) ? 'page' : undefined"
                class="-mb-px inline-flex min-h-12 items-center border-b-2 font-semibold transition duration-200 motion-reduce:transition-none"
                :class="
                    isCurrentOrParentUrl(item.href)
                        ? 'border-indigo-600 text-indigo-800'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                "
            >
                {{ item.title }}
            </Link>
        </nav>
        <section class="mt-8 max-w-xl space-y-12">
            <slot />
        </section>
    </div>
</template>
