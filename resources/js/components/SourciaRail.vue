<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { CreditCard, FileText, LayoutGrid, MessageCircle, ShieldCheck } from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import UserMenuContent from '@/components/UserMenuContent.vue';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { chat, credits, dashboard, documents } from '@/routes';
import { apercu } from '@/routes/admin';

// « court » : libellé affiché sous l'icône sur téléphone
const items = [
    { title: 'Tableau de bord', court: 'Accueil', href: dashboard(), icon: LayoutGrid },
    { title: 'Documents', court: 'Documents', href: documents(), icon: FileText },
    { title: 'Chat', court: 'Chat', href: chat(), icon: MessageCircle },
    { title: 'Crédits', court: 'Crédits', href: credits(), icon: CreditCard },
];

const page = usePage();
const user = computed(() => page.props.auth.user);
const initiale = computed(() => user.value.name.charAt(0).toUpperCase());

const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();

// Menu du compte : vers la droite sur ordinateur, vers le haut sur téléphone
const cote = ref<'right' | 'top'>('right');
let requete: MediaQueryList | null = null;

function majCote() {
    cote.value = requete?.matches ? 'right' : 'top';
}

onMounted(() => {
    requete = window.matchMedia('(min-width: 768px)');
    majCote();
    requete.addEventListener('change', majCote);
});

onBeforeUnmount(() => {
    requete?.removeEventListener('change', majCote);
});
</script>

<template>
    <!--
        Téléphone : barre fixe en bas de l'écran.
        Ordinateur (md, 768 px et plus) : barre d'icônes à gauche, comme sur la maquette.
    -->
    <nav
        aria-label="Navigation principale"
        class="fixed inset-x-0 bottom-0 z-40 flex items-center gap-1 border-t border-[#e3e8f2] bg-white/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(54,76,132,0.06)] backdrop-blur-md md:sticky md:inset-auto md:top-0 md:h-svh md:w-22 md:shrink-0 md:flex-col md:gap-9 md:border-t-0 md:bg-white md:px-0 md:py-6 md:shadow-none md:backdrop-blur-none"
    >
        <Link
            :href="dashboard()"
            aria-label="Sourcia, accueil"
            title="Sourcia"
            class="hidden size-11 items-center justify-center rounded-[13px] bg-marine text-2xl font-bold text-anis md:flex"
        >
            S
        </Link>

        <div class="flex flex-1 items-center justify-around md:flex-col md:justify-start md:gap-2.5">
            <Link
                v-for="item in items"
                :key="item.title"
                :href="item.href"
                :title="item.title"
                :aria-current="isCurrentUrl(item.href) ? 'page' : undefined"
                class="flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[14px] transition-colors md:size-12 md:flex-none md:gap-0"
                :class="
                    isCurrentUrl(item.href)
                        ? 'bg-ciel-pale text-marine'
                        : 'text-muted-foreground hover:bg-muted hover:text-marine'
                "
            >
                <component :is="item.icon" class="size-[22px]" aria-hidden="true" />
                <span class="text-[11px] leading-none font-semibold max-[359px]:text-[10px] md:sr-only">
                    <span class="md:hidden">{{ item.court }}</span>
                    <span class="hidden md:inline">{{ item.title }}</span>
                </span>
            </Link>

            <!-- Admins seulement. Sur ordinateur, à l'écart des autres, en bas du rail -->
            <Link
                v-if="user.est_admin"
                :href="apercu()"
                title="Administration"
                :aria-current="isCurrentOrParentUrl(apercu()) ? 'page' : undefined"
                class="flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[14px] transition-colors md:mt-auto md:size-12 md:flex-none md:gap-0"
                :class="
                    isCurrentOrParentUrl(apercu())
                        ? 'bg-ciel-pale text-marine'
                        : 'text-muted-foreground hover:bg-muted hover:text-marine'
                "
            >
                <ShieldCheck class="size-[22px]" aria-hidden="true" />
                <span class="text-[11px] leading-none font-semibold max-[359px]:text-[10px] md:sr-only">
                    <span class="md:hidden">Admin</span>
                    <span class="hidden md:inline">Administration</span>
                </span>
            </Link>
        </div>

        <DropdownMenu>
            <DropdownMenuTrigger as-child>
                <button
                    type="button"
                    :aria-label="`Menu du compte : ${user.name}`"
                    :title="user.name"
                    class="mx-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ciel text-base font-bold text-foreground shadow-[0_0_0_3px_#fff,0_0_0_5px_#e8eefb] md:mx-0 md:size-12 md:text-lg"
                >
                    {{ initiale }}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                :side="cote"
                align="end"
                :side-offset="12"
                class="min-w-56 rounded-lg"
            >
                <UserMenuContent :user="user" />
            </DropdownMenuContent>
        </DropdownMenu>
    </nav>
</template>
