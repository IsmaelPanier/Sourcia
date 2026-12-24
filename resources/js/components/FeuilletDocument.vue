<script setup lang="ts">
import type { PageDocument } from '@/lib/documentsDemo';

// Une page de document sur fond blanc, avec le passage utilisé surligné
defineProps<{
    page: PageDocument;
    extrait?: string;
}>();
</script>

<template>
    <article
        :aria-label="page.numero ? `Page ${page.numero}` : 'Contenu du document'"
        class="rounded-md border border-slate-200 bg-white px-6 pt-7 pb-6 shadow-[0_10px_30px_rgb(99_102_241/.14)] sm:px-9 sm:pt-9"
    >
        <div class="space-y-4 text-base leading-[1.75] text-slate-700">
            <template v-for="bloc in page.blocs" :key="bloc">
                <h3 v-if="bloc.startsWith('# ')" class="pt-2 font-semibold text-slate-900 first:pt-0">{{ bloc.slice(2) }}</h3>
                <p v-else-if="bloc === extrait">
                    <mark class="bg-indigo-100 box-decoration-clone px-1 py-0.5 font-medium text-slate-900">{{ bloc }}</mark>
                </p>
                <p v-else>{{ bloc }}</p>
            </template>
        </div>
        <p v-if="page.numero" class="mt-8 text-center text-sm text-slate-600">Page {{ page.numero }}</p>
    </article>
</template>
