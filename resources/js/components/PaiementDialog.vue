<script setup lang="ts">
import { CreditCard, Info, LoaderCircle, Lock, X } from '@lucide/vue';
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
} from 'reka-ui';
import { ref, watch } from 'vue';

export type OffreChoisie = {
    nom: string;
    prix: number;
    credits: number;
    type: 'pack' | 'abonnement';
};

const open = defineModel<boolean>('open', { default: false });

defineProps<{
    offre: OffreChoisie | null;
}>();

const emit = defineEmits<{
    paye: [];
}>();

const euros = (montant: number) =>
    montant.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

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
        emit('paye');
        open.value = false;
    }, 1000);
}
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay
                class="fixed inset-0 z-50 bg-[#26386a]/55 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
            />
            <!--
                Téléphone : panneau qui monte du bas de l'écran.
                À partir de 640 px : fenêtre centrée.
            -->
            <DialogContent
                v-if="offre"
                class="fixed inset-x-0 bottom-0 z-50 flex max-h-[92svh] flex-col gap-5 overflow-y-auto rounded-t-3xl bg-[linear-gradient(180deg,#e8eefb_0%,#ffffff_150px)] px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(31,41,55,0.25)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-10 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-10 sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:max-h-[calc(100svh-2rem)] sm:w-[calc(100%-2rem)] sm:max-w-[520px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:gap-[22px] sm:rounded-3xl sm:p-8 sm:shadow-[0_24px_60px_rgba(31,41,55,0.35)]"
            >
                <!-- Poignée du panneau : téléphone seulement -->
                <span aria-hidden="true" class="mx-auto h-1.5 w-10 shrink-0 rounded-full bg-[#c9d3e6] sm:hidden"></span>

                <!-- En-tête -->
                <div class="flex items-start justify-between gap-3 sm:gap-4">
                    <div class="flex items-center gap-3 sm:gap-4">
                        <span
                            aria-hidden="true"
                            class="flex size-11 shrink-0 items-center justify-center rounded-[13px] bg-marine shadow-[0_8px_18px_rgba(54,76,132,0.28)] sm:size-[52px] sm:rounded-[15px]"
                        >
                            <CreditCard class="size-[22px] text-anis sm:size-[26px]" :stroke-width="2.2" />
                        </span>
                        <div class="flex flex-col gap-1">
                            <DialogTitle class="text-xl font-semibold sm:text-[26px]">Confirmer l'achat</DialogTitle>
                            <DialogDescription class="text-sm text-muted-foreground sm:text-[15px]">
                                Vérifiez votre commande avant de payer.
                            </DialogDescription>
                        </div>
                    </div>
                    <DialogClose
                        aria-label="Fermer"
                        class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-white"
                    >
                        <X class="size-5" :stroke-width="2.2" />
                    </DialogClose>
                </div>

                <!-- Récapitulatif -->
                <div class="flex flex-col gap-3 rounded-2xl border border-[#f0ecdc] bg-creme p-4 sm:p-5">
                    <div class="flex justify-between gap-3 text-[15px]">
                        <span class="flex items-center gap-2 font-semibold">
                            {{ offre.type === 'pack' ? 'Pack' : 'Abonnement' }}
                            <span class="rounded-full bg-marine px-2.5 py-0.5 text-[13px] font-bold text-anis">{{ offre.nom }}</span>
                        </span>
                        <span>{{ euros(offre.prix) }}{{ offre.type === 'abonnement' ? ' / mois' : '' }}</span>
                    </div>
                    <p class="text-sm text-muted-foreground">
                        {{ offre.credits }} crédits ajoutés à votre solde{{ offre.type === 'abonnement' ? ' chaque mois' : '' }}
                        (1 crédit = 1 question)
                    </p>
                    <div class="h-px bg-[#ede8d4]"></div>
                    <div class="flex justify-between gap-3 text-[17px] font-bold">
                        <span>Total</span>
                        <span>{{ euros(offre.prix) }}</span>
                    </div>
                </div>

                <!-- Paiement simulé -->
                <div role="note" class="flex items-start gap-3 rounded-[14px] bg-ciel-pale px-4 py-3.5 text-marine-fonce">
                    <Info class="mt-px size-5 shrink-0" aria-hidden="true" />
                    <span class="text-sm leading-normal">
                        Paiement simulé : aucune carte n'est débitée. Après l'achat, vos factures PDF et XML seront
                        disponibles dans l'historique des achats.
                    </span>
                </div>

                <!-- Boutons : côte à côte en pleine largeur sur téléphone -->
                <div class="grid grid-cols-2 gap-3 sm:flex sm:justify-end">
                    <DialogClose
                        type="button"
                        :disabled="enCours"
                        class="h-12 cursor-pointer rounded-xl bg-background px-5 text-[15px] font-semibold text-marine transition-colors hover:bg-ciel-pale disabled:cursor-not-allowed disabled:opacity-50 sm:h-[46px]"
                    >
                        Annuler
                    </DialogClose>
                    <button
                        type="button"
                        :aria-busy="enCours"
                        class="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-marine px-4 text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.28)] transition hover:bg-marine-fonce sm:h-[46px] sm:px-[22px]"
                        @click="payer"
                    >
                        <LoaderCircle v-if="enCours" class="size-[18px] animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        <Lock v-else class="size-[18px]" :stroke-width="2.2" aria-hidden="true" />
                        {{ enCours ? 'Paiement en cours…' : `Payer ${euros(offre.prix)}` }}
                    </button>
                </div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
