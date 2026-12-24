<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue';
import type { Component } from 'vue';

// Titre d'un groupe de lignes : icône, nom et nombre d'éléments
defineProps<{
    titre: string;
    nombre: number;
    icone: Component;
    // Couleur de l'icône : « text-red-700 »
    ton: string;
}>();
</script>

<template>
    <h2 class="mb-2 flex items-center gap-2.5 text-lg font-semibold tracking-tight">
        <component :is="icone" class="size-5 shrink-0" :class="[ton, { 'motion-safe:animate-spin': icone === LoaderCircle }]" aria-hidden="true" />
        <span>{{ titre }} <span class="font-normal text-slate-600">{{ nombre }}</span></span>
    </h2>
</template>
