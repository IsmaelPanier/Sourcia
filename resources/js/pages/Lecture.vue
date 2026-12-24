<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import { ArrowLeft, Download } from '@lucide/vue';
import { computed, onMounted, ref } from 'vue';
import { toast } from 'vue-sonner';
import FeuilletDocument from '@/components/FeuilletDocument.vue';
import TuileFormat from '@/components/TuileFormat.vue';
import { conversations } from '@/lib/conversationsDemo';
import { trouverDocument } from '@/lib/documentsDemo';
import { chat, documents } from '@/routes';

/*
 * Document en entier, ouvert depuis une réponse du Chat.
 * Adresse : /documents/3?conversation=1&message=2&source=0
 * En démo, tout est lu dans l'adresse. Plus tard, le contrôleur enverra le document,
 * après avoir vérifié qu'il appartient bien à la personne connectée.
 */
const adresse = new URL(usePage().url, 'http://localhost');
const document = computed(() => trouverDocument(Number(adresse.pathname.split('/').at(-1))));

const conversation = adresse.searchParams.get('conversation');
const source = computed(
    () =>
        conversations.value
            .find((c) => c.id === Number(conversation))
            ?.messages.find((m) => m.id === Number(adresse.searchParams.get('message')))?.sources?.[
            Number(adresse.searchParams.get('source'))
        ],
);

const retour = conversation
    ? { texte: 'Retour au chat', href: `${chat().url}?conversation=${conversation}` }
    : { texte: 'Retour aux documents', href: documents().url };

const pagesNumerotees = computed(() => document.value?.pages?.filter((p) => p.numero !== null).length ?? 0);

// On arrive directement sur le passage cité
const pages = ref<HTMLElement | null>(null);
onMounted(() => pages.value?.querySelector('mark')?.scrollIntoView({ block: 'center' }));

// À remplacer par le téléchargement réel
const telecharger = () => toast.info('Le téléchargement n’est pas encore disponible.');
</script>

<template>
    <Head :title="document?.titre ?? 'Document introuvable'" />

    <div class="flex-1 bg-slate-50">
        <div class="mx-auto w-full max-w-3xl px-4 pt-4 pb-20 sm:px-8 lg:px-10 lg:pt-10">
            <Link :href="retour.href" class="lien-action">
                <ArrowLeft class="size-4" aria-hidden="true" />
                {{ retour.texte }}
            </Link>

            <template v-if="document?.pages">
                <div class="mt-3 flex flex-wrap items-center justify-between gap-4">
                    <div class="flex min-w-0 items-center gap-4">
                        <TuileFormat :format="document.format" class="bg-indigo-100" />
                        <div class="min-w-0">
                            <h1 class="text-2xl font-semibold tracking-tight wrap-anywhere sm:text-3xl">{{ document.titre }}</h1>
                            <p v-if="pagesNumerotees > 0" class="mt-0.5 text-slate-600">
                                {{ pagesNumerotees }} {{ pagesNumerotees > 1 ? 'pages' : 'page' }}
                            </p>
                        </div>
                    </div>
                    <button type="button" class="btn btn-contour max-sm:w-full" @click="telecharger">
                        <Download class="size-5" aria-hidden="true" />
                        Télécharger
                    </button>
                </div>
                <div ref="pages" class="mt-8 space-y-6">
                    <FeuilletDocument
                        v-for="(page, index) in document.pages"
                        :key="index"
                        :page="page"
                        :extrait="source && source.page === page.numero ? source.extrait : undefined"
                    />
                </div>
            </template>

            <template v-else>
                <h1 class="titre-page mt-3">Document introuvable</h1>
                <p class="mt-2 text-[17px] text-slate-600">Il a peut-être été supprimé.</p>
            </template>
        </div>
    </div>
</template>
