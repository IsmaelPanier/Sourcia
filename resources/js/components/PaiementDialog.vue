<script setup lang="ts">
import { CreditCard, Info, Lock, X } from '@lucide/vue';
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
} from 'reka-ui';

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

function payer() {
    emit('paye');
    open.value = false;
}
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay
                class="fixed inset-0 z-50 bg-[#26386a]/55 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
            />
            <DialogContent
                v-if="offre"
                class="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-[520px] -translate-x-1/2 -translate-y-1/2 flex-col gap-[22px] overflow-y-auto rounded-3xl bg-[linear-gradient(180deg,#e8eefb_0%,#ffffff_150px)] p-8 shadow-[0_24px_60px_rgba(31,41,55,0.35)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            >
                <!-- En-tête -->
                <div class="flex items-start justify-between gap-4">
                    <div class="flex items-center gap-4">
                        <span
                            aria-hidden="true"
                            class="flex size-[52px] shrink-0 items-center justify-center rounded-[15px] bg-marine shadow-[0_8px_18px_rgba(54,76,132,0.28)]"
                        >
                            <CreditCard class="size-[26px] text-anis" :stroke-width="2.2" />
                        </span>
                        <div class="flex flex-col gap-1.5">
                            <DialogTitle class="text-[26px] font-semibold">Confirmer l'achat</DialogTitle>
                            <DialogDescription class="text-[15px] text-muted-foreground">
                                Vérifiez votre commande avant de payer.
                            </DialogDescription>
                        </div>
                    </div>
                    <DialogClose
                        aria-label="Fermer"
                        class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-white"
                    >
                        <X class="size-5" :stroke-width="2.2" />
                    </DialogClose>
                </div>

                <!-- Récapitulatif -->
                <div class="flex flex-col gap-3 rounded-2xl border border-[#f0ecdc] bg-creme p-5">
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

                <!-- Boutons -->
                <div class="flex flex-wrap justify-end gap-3">
                    <DialogClose
                        type="button"
                        class="h-[46px] cursor-pointer rounded-xl bg-background px-5 text-[15px] font-semibold text-marine hover:bg-ciel-pale"
                    >
                        Annuler
                    </DialogClose>
                    <button
                        type="button"
                        class="flex h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-marine px-[22px] text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.28)] hover:bg-marine-fonce"
                        @click="payer"
                    >
                        <Lock class="size-[18px]" :stroke-width="2.2" aria-hidden="true" />
                        Payer {{ euros(offre.prix) }}
                    </button>
                </div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
