<script setup lang="ts">
import MarqueSourcia from '@/components/MarqueSourcia.vue';

defineProps<{ occupe?: boolean }>();
</script>

<template>
    <!-- Message de Sourcia : à gauche, avec son symbole -->
    <div class="flex items-end gap-2.5">
        <MarqueSourcia :occupe="occupe" />
        <div class="w-fit max-w-[85%] min-w-0 rounded-3xl rounded-bl-md bg-slate-100 px-4 py-3 text-[17px] leading-relaxed sm:px-5">
            <span class="sr-only">Sourcia&nbsp;: </span>
            <slot />
        </div>
    </div>
</template>
