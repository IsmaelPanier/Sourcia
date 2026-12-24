<script setup lang="ts">
import MarqueSourcia from '@/components/MarqueSourcia.vue';

/*
 * Illustration de la page À propos : une question, la phrase trouvée dans le document, la réponse.
 * Décorative : le titre à côté dit déjà la même chose.
 */
</script>

<template>
    <div aria-hidden="true" class="relative w-full max-w-80 pt-7 pb-10 select-none lg:max-w-96">
        <div class="mx-5 rounded-2xl border border-slate-200 bg-white px-6 pt-12 pb-16 shadow-xl lg:px-8">
            <p class="font-semibold tracking-tight">Contrat de nettoyage</p>
            <div class="mt-4 space-y-2.5">
                <div class="h-1.5 w-full rounded-full bg-slate-100"></div>
                <div class="h-1.5 w-11/12 rounded-full bg-slate-100"></div>
                <div class="h-1.5 w-3/5 rounded-full bg-slate-100"></div>
            </div>
            <p class="mt-6 text-[15px] font-medium whitespace-nowrap"><span class="trait">Le préavis est de trois mois.</span></p>
            <div class="mt-6 space-y-2.5">
                <div class="h-1.5 w-full rounded-full bg-slate-100"></div>
                <div class="h-1.5 w-4/5 rounded-full bg-slate-100"></div>
            </div>
        </div>

        <p class="question absolute top-0 right-0 rounded-3xl rounded-br-md bg-indigo-600 px-5 py-3 font-medium text-white shadow-lg">
            Quel est le préavis&nbsp;?
        </p>

        <div class="reponse absolute bottom-0 left-0 flex items-end gap-2">
            <MarqueSourcia />
            <p class="rounded-3xl rounded-bl-md border border-slate-200 bg-white px-5 py-3 font-semibold shadow-lg">Trois mois.</p>
        </div>
    </div>
</template>

<style scoped>
.trait {
    padding: 0.2em 0.4em 0.25em;
    margin-left: -0.4em;
    background: var(--trait-feutre) no-repeat 0 0 / 100% 100%;
}

@media (prefers-reduced-motion: no-preference) {
    .question {
        animation: poser 600ms 300ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
    }

    .trait {
        animation: surligner 900ms 1000ms cubic-bezier(0.5, 0, 0.2, 1) backwards;
    }

    .reponse {
        animation: poser 600ms 1800ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
    }
}

@keyframes poser {
    from {
        opacity: 0;
        transform: translateY(14px);
    }
}

@keyframes surligner {
    from {
        background-size: 0 100%;
    }
}
</style>
