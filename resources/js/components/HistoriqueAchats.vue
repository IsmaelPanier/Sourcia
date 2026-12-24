<script setup lang="ts">
import { toast } from 'vue-sonner';
import type { Achat } from '@/lib/compteDemo';
import { dateLongue } from '@/lib/dates';
import { euros } from '@/lib/offres';

defineProps<{
    achats: Achat[];
}>();

const formats = ['PDF', 'XML'] as const;

// À remplacer par le téléchargement réel dès que le serveur produit les factures
const telecharger = () => toast.info('Le téléchargement des factures n’est pas encore disponible.');
</script>

<template>
    <section aria-labelledby="achats-titre">
        <h2 id="achats-titre" class="titre-section">Paiements</h2>

        <p v-if="achats.length === 0" class="mt-3 text-slate-600">Aucun paiement pour le moment. Vos factures apparaîtront ici.</p>

        <ul v-else class="mt-3 border-b border-slate-200">
            <li v-for="achat in achats" :key="achat.id" class="flex flex-wrap items-center gap-x-4 border-t border-slate-200 py-3">
                <p class="min-w-0 flex-1">
                    <span class="block font-semibold">{{ achat.offre }}</span>
                    <span class="text-[15px] text-slate-600">{{ dateLongue(achat.date) }}</span>
                </p>
                <p class="font-medium tabular-nums">{{ euros(achat.montant) }}</p>
                <p class="flex max-sm:w-full sm:ml-4">
                    <span class="self-center text-[15px] text-slate-600 sm:sr-only">Facture&nbsp;:</span>
                    <button
                        v-for="format in formats"
                        :key="format"
                        type="button"
                        :aria-label="`Télécharger la facture ${format}, ${achat.offre} du ${dateLongue(achat.date)}`"
                        class="lien-action min-w-11 justify-center px-2"
                        @click="telecharger"
                    >
                        {{ format }}
                    </button>
                </p>
            </li>
        </ul>
    </section>
</template>
