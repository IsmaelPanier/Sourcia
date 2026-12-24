<script setup lang="ts">
/*
 * Illustration de la page À propos : un surligneur passe sur la phrase qui répond.
 * Décorative : le titre à côté dit déjà la même chose.
 */
</script>

<template>
    <div aria-hidden="true" class="relative w-[17.5rem] select-none sm:w-80">
        <!-- Deux feuilles dessous, pour l'épaisseur du dossier -->
        <div class="absolute inset-0 -rotate-6 rounded-lg border border-slate-200 bg-slate-50 shadow-md"></div>
        <div class="absolute inset-0 -rotate-2 rounded-lg border border-slate-200 bg-white shadow-md"></div>

        <div class="relative rotate-2 rounded-lg border border-slate-200 bg-white px-7 pt-8 pb-10 shadow-xl sm:px-8">
            <p class="text-lg font-semibold tracking-tight">Contrat de nettoyage</p>
            <div class="mt-4 space-y-2.5">
                <div class="h-2 w-full rounded-full bg-slate-100"></div>
                <div class="h-2 w-11/12 rounded-full bg-slate-100"></div>
                <div class="h-2 w-2/3 rounded-full bg-slate-100"></div>
            </div>

            <p class="mt-7 text-sm font-semibold">4. Résiliation</p>
            <div class="mt-3 h-2 w-10/12 rounded-full bg-slate-100"></div>
            <p class="relative mt-3 w-fit text-[15px] font-medium whitespace-nowrap">
                <span class="trait">Le préavis est de trois mois.</span>

                <!-- Le stylo est accroché au bout du trait : sa pointe suit la phrase -->
                <svg viewBox="0 0 72 300" class="stylo absolute bottom-0 w-12 sm:w-14" fill="none">
                    <defs>
                        <linearGradient id="stylo-corps" x1="0" x2="1" y1="0" y2="0">
                            <stop offset="0" stop-color="var(--color-indigo-800)" />
                            <stop offset="0.22" stop-color="var(--color-indigo-600)" />
                            <stop offset="0.36" stop-color="var(--color-indigo-400)" />
                            <stop offset="0.5" stop-color="var(--color-indigo-600)" />
                            <stop offset="1" stop-color="var(--color-indigo-900)" />
                        </linearGradient>
                        <linearGradient id="stylo-col" x1="0" x2="1" y1="0" y2="0">
                            <stop offset="0" stop-color="var(--color-indigo-950)" />
                            <stop offset="0.35" stop-color="var(--color-indigo-700)" />
                            <stop offset="1" stop-color="var(--color-indigo-950)" />
                        </linearGradient>
                        <linearGradient id="stylo-bague" x1="0" x2="1" y1="0" y2="0">
                            <stop offset="0" stop-color="#e0b41f" />
                            <stop offset="0.36" stop-color="#fff0a8" />
                            <stop offset="0.6" stop-color="#ffdc4a" />
                            <stop offset="1" stop-color="#d9a90f" />
                        </linearGradient>
                    </defs>
                    <!-- Pointe biseautée -->
                    <path d="M26 262h20v22L26 298z" fill="url(#stylo-bague)" />
                    <!-- Col -->
                    <path d="M8 214h56l-8 34q-2 16-8 16H24q-6 0-8-16z" fill="url(#stylo-col)" />
                    <!-- Corps, bague et bouchon arrière -->
                    <rect x="4" y="10" width="64" height="198" rx="9" fill="url(#stylo-corps)" />
                    <rect x="12" y="0" width="48" height="16" rx="6" fill="url(#stylo-col)" />
                    <rect x="4" y="198" width="64" height="18" rx="3" fill="url(#stylo-bague)" />
                    <text x="0" y="0" transform="translate(46 172) rotate(-90)" fill="#fff" font-size="30" font-weight="600" letter-spacing="-0.5">Sourcia</text>
                </svg>
            </p>
            <div class="mt-4 space-y-2.5">
                <div class="h-2 w-full rounded-full bg-slate-100"></div>
                <div class="h-2 w-9/12 rounded-full bg-slate-100"></div>
                <div class="h-2 w-10/12 rounded-full bg-slate-100"></div>
                <div class="h-2 w-1/2 rounded-full bg-slate-100"></div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.trait {
    padding: 0.2em 0.35em 0.25em;
    margin-left: -0.35em;
    background: var(--trait-feutre) no-repeat 0 0 / 100% 100%;
}

.stylo {
    left: 100%;
    translate: -50% 0;
    rotate: 34deg;
    transform-origin: 50% 100%;
    filter: drop-shadow(10px 14px 10px rgb(15 23 42 / 0.28));
}

@media (prefers-reduced-motion: no-preference) {
    .trait {
        animation: surligner 1100ms 800ms cubic-bezier(0.5, 0, 0.2, 1) backwards;
    }

    .stylo {
        animation: glisser 1100ms 800ms cubic-bezier(0.5, 0, 0.2, 1) backwards;
    }
}

@keyframes surligner {
    from {
        background-size: 0 100%;
    }
}

@keyframes glisser {
    from {
        left: 0;
    }
}
</style>
