<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { apropos, home, login, register } from '@/routes';

const colonnes = [
    {
        titre: 'Produit',
        liens: [
            { titre: 'Comment ça marche', href: `${home().url}#fonctionnement` },
            { titre: 'Avantages', href: `${home().url}#avantages` },
            { titre: 'Tarifs', href: `${home().url}#tarifs` },
        ],
    },
    {
        titre: 'Compte',
        liens: [
            { titre: 'Se connecter', href: login().url },
            { titre: 'Créer un compte', href: register().url },
        ],
    },
    {
        titre: 'Entreprise',
        liens: [{ titre: 'À propos', href: apropos().url }],
    },
];
</script>

<template>
    <footer class="bg-[linear-gradient(160deg,#2f4378_0%,#26386a_60%,#1e2c55_100%)] px-5 pt-14 pb-7 text-[#dce4f6]">
        <div class="mx-auto flex max-w-[1180px] flex-col gap-10">
            <div class="flex flex-wrap justify-between gap-10">
                <div class="flex max-w-[340px] flex-[1_1_280px] flex-col gap-3.5">
                    <Link :href="home()" aria-label="Sourcia, accueil" class="flex items-center gap-2.5 text-white">
                        <span
                            aria-hidden="true"
                            class="flex size-[38px] items-center justify-center rounded-[11px] bg-white/12 text-xl font-bold text-anis"
                        >
                            S
                        </span>
                        <span class="text-lg font-semibold">Sourcia</span>
                    </Link>
                    <p class="text-[15px] leading-relaxed">
                        L'assistant documentaire qui répond à partir de vos documents, et cite ses sources.
                    </p>
                </div>
                <nav
                    v-for="colonne in colonnes"
                    :key="colonne.titre"
                    :aria-label="colonne.titre"
                    class="flex flex-col gap-2.5 text-[15px]"
                >
                    <strong class="text-white">{{ colonne.titre }}</strong>
                    <a
                        v-for="lien in colonne.liens"
                        :key="lien.titre"
                        :href="lien.href"
                        class="text-[#dce4f6] transition-colors hover:text-anis"
                    >
                        {{ lien.titre }}
                    </a>
                </nav>
            </div>
            <p class="border-t border-white/15 pt-5 text-sm text-[#b8c6e8]">© 2026 Sourcia. Tous droits réservés.</p>
        </div>
    </footer>
</template>
