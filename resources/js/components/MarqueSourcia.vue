<script setup lang="ts">
// Le symbole de Sourcia : une page, et la ligne qui répond à la question, surlignée.
// « occupe » : le surligneur parcourt la page pendant que Sourcia cherche.
defineProps<{ occupe?: boolean }>();
</script>

<template>
    <span aria-hidden="true" class="inline-grid size-8 shrink-0 place-items-center rounded-[10px] bg-indigo-700">
        <svg viewBox="0 0 20 20" class="size-[62%]" :class="{ occupe }" fill="none" stroke-linecap="round" stroke-width="2.6">
            <path class="trait" d="M2 3.5h16" stroke="#fff" />
            <path class="trait surlignee" d="M2 10h12" stroke="var(--color-marqueur)" stroke-width="5" />
            <path class="trait" d="M2 16.5h9" stroke="#fff" />
        </svg>
    </span>
</template>

<style scoped>
.occupe .surlignee {
    stroke-dasharray: 12 40;
    animation: chercher 1500ms ease-in-out infinite;
}

/* Le trait se dessine, puis s'efface par le même côté, sans à-coup */
@keyframes chercher {
    from {
        stroke-dashoffset: 15;
    }

    45%,
    55% {
        stroke-dashoffset: 0;
    }

    to {
        stroke-dashoffset: -15;
    }
}

@media (prefers-reduced-motion: reduce) {
    .occupe .surlignee {
        animation: none;
    }
}
</style>
