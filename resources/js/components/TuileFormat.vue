<script setup lang="ts">
// Format du fichier, à gauche d'un document : le même repère sur tous les écrans
defineProps<{ format: string }>();
</script>

<template>
    <span class="grid h-11 w-12 shrink-0 place-items-center rounded-lg bg-indigo-50 text-xs font-semibold text-indigo-800">
        {{ format }}
    </span>
</template>
