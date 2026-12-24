<script setup lang="ts">
import { Sparkles } from '@lucide/vue';
</script>

<template>
    <!-- Message de Sourcia : à gauche, avec son avatar -->
    <div class="flex items-end gap-2.5">
        <span aria-hidden="true" class="degrade-marque grid size-8 shrink-0 place-items-center rounded-full text-white">
            <Sparkles class="size-4" />
        </span>
        <div class="w-fit max-w-[85%] min-w-0 rounded-3xl rounded-bl-md bg-slate-100 px-4 py-3 text-[17px] leading-relaxed sm:px-5">
            <span class="sr-only">Sourcia&nbsp;: </span>
            <slot />
        </div>
    </div>
</template>
