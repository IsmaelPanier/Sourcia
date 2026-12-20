<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import Heading from '@/components/Heading.vue';
import { Separator } from '@/components/ui/separator';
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
    <div class="px-[clamp(16px,3.5vw,48px)] pt-5 pb-8 sm:pt-7">
        <Heading
            title="Paramètres"
            description="Gérez votre profil et la sécurité de votre compte"
        />

        <div class="flex flex-col lg:flex-row lg:space-x-12">
            <aside class="w-full max-w-xl lg:w-48">
                <!-- Onglets : côte à côte sur téléphone, en colonne sur grand écran -->
                <nav
                    class="flex gap-2 lg:flex-col lg:gap-1"
                    aria-label="Paramètres"
                >
                    <Link
                        v-for="item in sidebarNavItems"
                        :key="toUrl(item.href)"
                        :href="item.href"
                        :aria-current="isCurrentOrParentUrl(item.href) ? 'page' : undefined"
                        class="flex h-11 items-center rounded-xl px-4 text-[15px] font-semibold transition-colors"
                        :class="
                            isCurrentOrParentUrl(item.href)
                                ? 'bg-ciel-pale text-marine'
                                : 'text-muted-foreground hover:bg-white hover:text-marine'
                        "
                    >
                        {{ item.title }}
                    </Link>
                </nav>
            </aside>

            <Separator class="my-6 lg:hidden" />

            <div class="flex-1 md:max-w-2xl">
                <section class="max-w-xl space-y-12">
                    <slot />
                </section>
            </div>
        </div>
    </div>
</template>
