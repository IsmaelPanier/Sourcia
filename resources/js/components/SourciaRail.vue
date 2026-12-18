<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { CreditCard, FileText, LayoutGrid, MessageCircle } from '@lucide/vue';
import { computed } from 'vue';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import UserMenuContent from '@/components/UserMenuContent.vue';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { chat, credits, dashboard, documents } from '@/routes';
import type { NavItem } from '@/types';

const items: NavItem[] = [
    {
        title: 'Tableau de bord',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Documents',
        href: documents(),
        icon: FileText,
    },
    {
        title: 'Chat',
        href: chat(),
        icon: MessageCircle,
    },
    {
        title: 'Crédits',
        href: credits(),
        icon: CreditCard,
    },
];

const page = usePage();
const user = computed(() => page.props.auth.user);
const initiale = computed(() => user.value.name.charAt(0).toUpperCase());

const { isCurrentUrl } = useCurrentUrl();
</script>

<template>
    <nav
        aria-label="Navigation principale"
        class="sticky top-0 flex h-svh w-22 shrink-0 flex-col items-center gap-9 bg-white py-6"
    >
        <Link
            :href="dashboard()"
            aria-label="Sourcia, accueil"
            title="Sourcia"
            class="flex size-11 items-center justify-center rounded-[13px] bg-marine text-2xl font-bold text-anis"
        >
            S
        </Link>

        <div class="flex flex-1 flex-col items-center gap-2.5">
            <Link
                v-for="item in items"
                :key="item.title"
                :href="item.href"
                :aria-label="item.title"
                :title="item.title"
                :aria-current="isCurrentUrl(item.href) ? 'page' : undefined"
                class="flex size-12 items-center justify-center rounded-[14px] transition-colors"
                :class="
                    isCurrentUrl(item.href)
                        ? 'bg-ciel-pale text-marine'
                        : 'text-muted-foreground hover:bg-muted hover:text-marine'
                "
            >
                <component :is="item.icon" class="size-[22px]" />
            </Link>
        </div>

        <DropdownMenu>
            <DropdownMenuTrigger as-child>
                <button
                    type="button"
                    :aria-label="`Menu du compte : ${user.name}`"
                    :title="user.name"
                    class="flex size-12 cursor-pointer items-center justify-center rounded-full bg-ciel text-lg font-bold text-foreground shadow-[0_0_0_3px_#fff,0_0_0_5px_#e8eefb]"
                >
                    {{ initiale }}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                side="right"
                align="end"
                :side-offset="12"
                class="min-w-56 rounded-lg"
            >
                <UserMenuContent :user="user" />
            </DropdownMenuContent>
        </DropdownMenu>
    </nav>
</template>
