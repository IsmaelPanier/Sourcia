<script setup lang="ts">
import { FileText, FileUp } from '@lucide/vue';
import { useIntersectionObserver } from '@vueuse/core';
import { ref } from 'vue';
import MarqueSourcia from '@/components/MarqueSourcia.vue';

// Petite scène animée d'une étape de l'accueil. Elle se joue à l'arrivée et se rejoue au survol.
defineProps<{ etape: number }>();

const element = ref<HTMLElement | null>(null);
const vue = ref(false);
const lecture = ref(0);

const { stop } = useIntersectionObserver(
    element,
    ([entree]) => {
        if (entree?.isIntersecting) {
            vue.value = true;
            stop();
        }
    },
    { threshold: 0.5 },
);
</script>

<template>
    <div
        ref="element"
        aria-hidden="true"
        class="relative grid h-52 place-items-center overflow-hidden rounded-2xl bg-indigo-50 select-none"
        :class="{ joue: vue }"
        @pointerenter="lecture++"
    >
        <!-- 1. Le document tombe dans la zone de dépôt -->
        <div v-if="etape === 0" :key="lecture" class="relative grid h-32 w-52 place-items-center rounded-xl border-2 border-dashed border-indigo-300">
            <FileUp class="size-7 text-indigo-400" />
            <span class="tombe absolute flex items-center gap-2.5 rounded-xl bg-white px-4 py-3 font-semibold shadow-lg">
                <FileText class="size-5 text-indigo-700" />
                contrat.pdf
            </span>
        </div>

        <!-- 2. La question s'écrit -->
        <div v-else-if="etape === 1" :key="`q${lecture}`" class="w-60 space-y-3">
            <p class="ml-auto w-fit rounded-3xl rounded-br-md bg-indigo-600 px-4 py-2.5 text-white">
                <span class="ecrit">Quel préavis&nbsp;?</span>
            </p>
            <p class="repond flex items-end gap-2">
                <MarqueSourcia />
                <span class="rounded-3xl rounded-bl-md bg-white px-4 py-2.5 font-semibold shadow-sm">Trois mois.</span>
            </p>
        </div>

        <!-- 3. Le passage est surligné dans la page -->
        <div v-else :key="`s${lecture}`" class="mt-14 w-56 space-y-3 self-start rounded-lg bg-white p-5 shadow-lg">
            <span class="block h-2 w-11/12 rounded-full bg-slate-200"></span>
            <span class="block h-2 w-3/4 rounded-full bg-slate-200"></span>
            <p class="text-[15px] font-medium whitespace-nowrap"><span class="trace-etape">Préavis de trois mois</span></p>
            <span class="block h-2 w-5/6 rounded-full bg-slate-200"></span>
            <span class="block h-2 w-2/3 rounded-full bg-slate-200"></span>
        </div>
    </div>
</template>

<style scoped>
.ecrit {
    display: inline-block;
    white-space: nowrap;
}

.trace-etape {
    padding: 0.1em 0.2em;
    background: linear-gradient(var(--color-marqueur), var(--color-marqueur)) no-repeat 0 0 / 100% 100%;
}

@media (prefers-reduced-motion: no-preference) {
    .tombe,
    .ecrit,
    .repond,
    .trace-etape {
        animation: 800ms 250ms ease-out both paused;
    }

    .joue :is(.tombe, .ecrit, .repond, .trace-etape) {
        animation-play-state: running;
    }

    .tombe {
        animation-name: tomber;
        animation-timing-function: cubic-bezier(0.3, 1.3, 0.5, 1);
    }

    .ecrit {
        animation-name: ecrire;
        animation-timing-function: steps(16);
    }

    .repond {
        animation-name: repondre;
        animation-duration: 350ms;
        animation-delay: 1400ms;
    }

    .trace-etape {
        animation-name: tracer;
        animation-delay: 500ms;
    }
}

@keyframes tomber {
    from {
        opacity: 0;
        transform: translateY(-8rem) rotate(-14deg);
    }
}

@keyframes ecrire {
    from {
        clip-path: inset(0 100% 0 0);
    }

    to {
        clip-path: inset(0);
    }
}

@keyframes repondre {
    from {
        opacity: 0;
        transform: translateY(0.75rem);
    }
}

@keyframes tracer {
    from {
        background-size: 0 100%;
    }
}
</style>
