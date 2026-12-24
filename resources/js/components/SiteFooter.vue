<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import LogoSourcia from '@/components/LogoSourcia.vue';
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
    <footer class="border-t border-slate-200 bg-slate-50">
        <div class="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-8">
            <div class="flex flex-wrap justify-between gap-x-10 gap-y-8">
                <div class="max-w-xs flex-[1_1_16rem]">
                    <Link :href="home()" aria-label="Sourcia, accueil" class="inline-flex min-h-11 items-center">
                        <LogoSourcia />
                    </Link>
                    <p class="mt-2 text-slate-600">Des réponses tirées de vos documents, avec leurs sources.</p>
                </div>
                <nav v-for="colonne in colonnes" :key="colonne.titre" :aria-label="colonne.titre" class="flex flex-col">
                    <strong class="mb-1 font-semibold">{{ colonne.titre }}</strong>
                    <a
                        v-for="lien in colonne.liens"
                        :key="lien.titre"
                        :href="lien.href"
                        class="flex min-h-11 items-center text-slate-600 hover:text-indigo-700 hover:underline"
                    >
                        {{ lien.titre }}
                    </a>
                </nav>
            </div>
            <p class="mt-10 border-t border-slate-200 pt-5 text-sm text-slate-600">© 2026 Sourcia. Tous droits réservés.</p>
        </div>
    </footer>
</template>
