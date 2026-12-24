<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import Fenetre from '@/components/Fenetre.vue';
import { euros } from '@/lib/offres';

export type OffreChoisie = {
    nom: string;
    prix: number;
    credits: number;
    type: 'pack' | 'abonnement';
};

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    offre: OffreChoisie | null;
}>();

const emit = defineEmits<{
    paye: [];
}>();

const parMois = computed(() => (props.offre?.type === 'abonnement' ? ' par mois' : ''));

// Paiement simulé : un court « Paiement en cours… » avant de confirmer
const enCours = ref(false);

watch(open, (ouvert) => {
    if (ouvert) {
        enCours.value = false;
    }
});

function payer() {
    if (enCours.value) {
        return;
    }

    enCours.value = true;

    window.setTimeout(() => {
        open.value = false;
        emit('paye');
    }, 1500);
}
</script>

<template>
    <Fenetre v-model:open="open" titre="Confirmer l’achat" :verrouillee="enCours">
        <template v-if="offre">
            <dl class="mt-5 border-b border-slate-200">
                <div class="flex justify-between gap-4 border-t border-slate-200 py-3">
                    <dt class="text-slate-600">{{ offre.type === 'pack' ? 'Offre' : 'Abonnement' }}</dt>
                    <dd>{{ offre.nom }}</dd>
                </div>
                <div class="flex justify-between gap-4 border-t border-slate-200 py-3">
                    <dt class="text-slate-600">Crédits</dt>
                    <dd>{{ offre.credits }}{{ parMois }}</dd>
                </div>
                <div class="flex justify-between gap-4 border-t border-slate-200 py-3 text-lg font-semibold">
                    <dt>Total</dt>
                    <dd>{{ euros(offre.prix) }}{{ parMois }}</dd>
                </div>
            </dl>
            <p class="mt-4 text-[15px] text-slate-600">Paiement simulé&nbsp;: aucune carte n’est débitée.</p>
            <div class="mt-6 flex gap-3">
                <button type="button" class="btn btn-texte" :disabled="enCours" @click="open = false">Annuler</button>
                <button type="button" class="btn btn-action flex-1" :aria-busy="enCours" @click="payer">
                    {{ enCours ? 'Paiement en cours…' : `Payer ${euros(offre.prix)}` }}
                </button>
            </div>
            <p class="sr-only" role="status">{{ enCours ? 'Paiement en cours' : '' }}</p>
        </template>
    </Fenetre>
</template>
