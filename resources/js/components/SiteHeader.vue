<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { Menu, X } from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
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
        class="sticky top-4 z-40 mx-auto w-full max-w-[1180px] transition-transform duration-300 ease-out motion-reduce:transition-none"
        :class="cache ? '-translate-y-[calc(100%+2rem)]' : 'translate-y-0'"
    >
        <div
            class="flex items-center justify-between gap-4 rounded-[20px] border border-[#dfe6f3] bg-white/95 py-2.5 pr-3 pl-4 shadow-[0_10px_28px_rgba(54,76,132,0.14)] backdrop-blur-md"
        >
            <Link :href="home()" aria-label="Sourcia, accueil" class="flex items-center gap-2.5 text-marine">
                <span
                    aria-hidden="true"
                    class="flex size-[38px] items-center justify-center rounded-[11px] bg-marine text-xl font-bold text-anis"
                >
                    S
                </span>
                <span class="text-lg font-semibold">Sourcia</span>
            </Link>

            <!-- Liens : grand écran -->
            <nav aria-label="Sections" class="hidden gap-1.5 lg:flex">
                <a
                    v-for="lien in liens"
                    :key="lien.titre"
                    :href="lien.href"
                    :aria-current="actif === lien.titre ? 'page' : undefined"
                    class="rounded-[10px] px-3.5 py-2.5 text-[15px] transition-colors"
                    :class="actif === lien.titre ? 'bg-ciel-pale font-semibold text-marine' : 'text-muted-foreground hover:bg-ciel-pale/60 hover:text-marine'"
                >
                    {{ lien.titre }}
                </a>
            </nav>

            <div class="hidden gap-2 sm:flex">
                <Link
                    v-if="connecte"
                    :href="dashboard()"
                    class="flex h-[42px] items-center rounded-xl bg-marine px-[18px] text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.28)] transition hover:-translate-y-0.5 hover:bg-marine-fonce"
                >
                    Mon espace
                </Link>
                <template v-else>
                    <Link
                        :href="login()"
                        class="flex h-[42px] items-center rounded-xl border-[1.5px] border-[#d5ddec] bg-white px-4 text-[15px] font-semibold text-marine transition hover:border-ciel"
                    >
                        Se connecter
                    </Link>
                    <Link
                        :href="register()"
                        class="flex h-[42px] items-center rounded-xl bg-marine px-[18px] text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.28)] transition hover:-translate-y-0.5 hover:bg-marine-fonce"
                    >
                        Créer un compte
                    </Link>
                </template>
            </div>

            <!-- Bouton du menu : petit écran -->
            <button
                type="button"
                class="flex size-11 cursor-pointer items-center justify-center rounded-xl text-marine hover:bg-ciel-pale lg:hidden"
                :aria-expanded="menuOuvert"
                aria-controls="menu-mobile"
                :aria-label="menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'"
                @click="menuOuvert = !menuOuvert"
            >
                <X v-if="menuOuvert" class="size-6" />
                <Menu v-else class="size-6" />
            </button>
        </div>

        <!-- Menu déroulant : petit écran -->
        <nav
            v-if="menuOuvert"
            id="menu-mobile"
            aria-label="Menu"
            class="mt-2 flex flex-col gap-1 rounded-[20px] border border-[#dfe6f3] bg-white p-3 shadow-[0_16px_40px_rgba(54,76,132,0.18)] animate-in fade-in slide-in-from-top-2 lg:hidden"
        >
            <a
                v-for="lien in liens"
                :key="lien.titre"
                :href="lien.href"
                :aria-current="actif === lien.titre ? 'page' : undefined"
                class="rounded-xl px-4 py-3 text-base hover:bg-ciel-pale"
                :class="actif === lien.titre ? 'bg-ciel-pale font-semibold text-marine' : 'text-foreground'"
                @click="menuOuvert = false"
            >
                {{ lien.titre }}
            </a>
            <div class="mt-2 flex flex-col gap-2 border-t border-[#eef0f5] pt-3 sm:hidden">
                <Link
                    v-if="connecte"
                    :href="dashboard()"
                    class="flex h-12 items-center justify-center rounded-xl bg-marine text-base font-semibold text-white"
                >
                    Mon espace
                </Link>
                <template v-else>
                    <Link
                        :href="login()"
                        class="flex h-12 items-center justify-center rounded-xl border-[1.5px] border-[#d5ddec] bg-white text-base font-semibold text-marine"
                    >
                        Se connecter
                    </Link>
                    <Link
                        :href="register()"
                        class="flex h-12 items-center justify-center rounded-xl bg-marine text-base font-semibold text-white"
                    >
                        Créer un compte
                    </Link>
                </template>
            </div>
        </nav>
    </header>
</template>
