<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { Menu, X } from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import LogoSourcia from '@/components/LogoSourcia.vue';
import { apropos, dashboard, home, login, register } from '@/routes';

defineProps<{
    // Lien à surligner dans le menu, par exemple « À propos » sur sa page
    actif?: string;
}>();

const page = usePage();
const connecte = computed(() => Boolean(page.props.auth.user));
const menuOuvert = ref(false);

const liens = [
    { titre: 'Comment ça marche', href: `${home().url}#fonctionnement` },
    { titre: 'Avantages', href: `${home().url}#avantages` },
    { titre: 'Tarifs', href: `${home().url}#tarifs` },
    { titre: 'À propos', href: apropos().url },
];

// Le menu se cache quand on descend, et revient dès qu'on remonte
const cache = ref(false);
let dernierePosition = 0;

function surDefilement() {
    const position = window.scrollY;

    if (position < 80 || menuOuvert.value) {
        // En haut de la page, ou menu burger ouvert : toujours visible
        cache.value = false;
    } else if (position > dernierePosition + 6) {
        cache.value = true;
    } else if (position < dernierePosition - 6) {
        cache.value = false;
    }

    dernierePosition = position;
}

onMounted(() => {
    dernierePosition = window.scrollY;
    window.addEventListener('scroll', surDefilement, { passive: true });
});

onBeforeUnmount(() => {
    window.removeEventListener('scroll', surDefilement);
});
</script>

<template>
    <header
        class="sticky top-0 z-40 transition-transform duration-300 ease-out motion-reduce:transition-none"
        :class="cache ? '-translate-y-full' : 'translate-y-0'"
        @focusin="cache = false"
        @keydown.esc="menuOuvert = false"
    >
        <div class="verre border-b border-slate-200/70">
            <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
                <Link :href="home()" aria-label="Sourcia, accueil" class="flex min-h-11 items-center">
                    <LogoSourcia />
                </Link>

                <!-- Liens : grand écran -->
                <nav aria-label="Sections" class="hidden gap-1 lg:flex">
                    <a
                        v-for="lien in liens"
                        :key="lien.titre"
                        :href="lien.href"
                        :aria-current="actif === lien.titre ? 'page' : undefined"
                        class="flex min-h-11 items-center rounded-xl px-3.5 font-medium text-slate-700 transition duration-200 hover:bg-slate-200/50 hover:text-slate-900 aria-[current=page]:bg-indigo-50 aria-[current=page]:text-indigo-800 motion-reduce:transition-none"
                    >
                        {{ lien.titre }}
                    </a>
                </nav>

                <div class="flex items-center gap-2">
                    <Link v-if="connecte" :href="dashboard()" class="btn btn-action min-h-11 px-4 max-sm:hidden">Mon espace</Link>
                    <template v-else>
                        <Link :href="login()" class="btn btn-texte min-h-11 px-4 max-sm:hidden">Se connecter</Link>
                        <Link :href="register()" class="btn btn-action min-h-11 px-4 max-sm:hidden">Créer un compte</Link>
                    </template>

                    <!-- Bouton du menu : petit écran -->
                    <button
                        type="button"
                        class="-mr-2 grid size-11 cursor-pointer place-items-center rounded-xl text-slate-900 hover:bg-slate-200/50 lg:hidden"
                        :aria-expanded="menuOuvert"
                        aria-controls="menu-mobile"
                        :aria-label="menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'"
                        @click="menuOuvert = !menuOuvert"
                    >
                        <X v-if="menuOuvert" class="size-6" aria-hidden="true" />
                        <Menu v-else class="size-6" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </div>

        <!-- Menu déroulant : petit écran -->
        <nav
            v-if="menuOuvert"
            id="menu-mobile"
            aria-label="Menu"
            class="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-slate-200 bg-white px-4 pt-2 pb-5 shadow-[0_24px_40px_rgb(79_70_229/.12)] duration-200 animate-in fade-in slide-in-from-top-2 motion-reduce:animate-none sm:px-8 lg:hidden"
        >
            <a
                v-for="lien in liens"
                :key="lien.titre"
                :href="lien.href"
                :aria-current="actif === lien.titre ? 'page' : undefined"
                class="flex min-h-13 items-center border-b border-slate-200 text-lg font-medium aria-[current=page]:text-indigo-700"
                @click="menuOuvert = false"
            >
                {{ lien.titre }}
            </a>
            <div class="mt-5 grid gap-2 sm:hidden">
                <Link v-if="connecte" :href="dashboard()" class="btn btn-action">Mon espace</Link>
                <template v-else>
                    <Link :href="register()" class="btn btn-action">Créer un compte</Link>
                    <Link :href="login()" class="btn btn-contour">Se connecter</Link>
                </template>
            </div>
        </nav>
    </header>
</template>
