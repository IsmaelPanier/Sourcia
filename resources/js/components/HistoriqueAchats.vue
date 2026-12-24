<script setup lang="ts">
import { Download } from '@lucide/vue';
import { toast } from 'vue-sonner';
import type { Achat } from '@/lib/compteDemo';
import { dateCourte } from '@/lib/dates';
import { euros } from '@/lib/offres';

defineProps<{
    achats: Achat[];
}>();

const formats = ['PDF', 'XML'] as const;

// À remplacer par le téléchargement réel dès que le serveur produit les factures
function telecharger(format: string, achat: Achat) {
    toast.info(`Facture ${format} « ${achat.offre} » : le téléchargement n'est pas encore disponible.`);
}
</script>

<template>
    <section aria-labelledby="achats-titre" class="flex flex-col gap-4">
        <h2 id="achats-titre" class="text-xl font-semibold sm:text-[22px]">Paiements et factures</h2>

        <p v-if="achats.length === 0" class="rounded-2xl border border-border bg-white p-5 text-[15px] text-muted-foreground">
            Aucun paiement pour le moment. Vos factures apparaîtront ici.
        </p>

        <template v-else>
            <!-- Téléphone : une carte par achat -->
            <ul class="flex flex-col gap-3 md:hidden">
                <li v-for="achat in achats" :key="achat.id" class="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4">
                    <div class="flex items-start justify-between gap-3 text-base font-semibold">
                        <span>{{ achat.offre }}</span>
                        <span class="whitespace-nowrap">{{ euros(achat.montant) }}</span>
                    </div>
                    <div class="flex items-center justify-between gap-3">
                        <span class="text-sm text-muted-foreground">{{ dateCourte(achat.date) }}</span>
                        <span class="inline-flex items-center gap-2 rounded-full bg-statut-ok px-3 py-1 text-sm font-semibold text-statut-ok-texte">
                            <span class="size-2 rounded-full bg-[#2e8b4a]" aria-hidden="true"></span>
                            Payé
                        </span>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <button
                            v-for="format in formats"
                            :key="format"
                            type="button"
                            :aria-label="`Facture ${format}, ${achat.offre} du ${dateCourte(achat.date)}`"
                            class="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-input bg-white px-2 text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                            @click="telecharger(format, achat)"
                        >
                            <Download class="size-4 shrink-0" aria-hidden="true" />
                            Facture {{ format }}
                        </button>
                    </div>
                </li>
            </ul>

            <!-- À partir de 768 px : tableau -->
            <div class="hidden overflow-x-auto rounded-2xl border border-border bg-white md:block">
                <table class="w-full text-[15px]">
                    <thead>
                        <tr class="border-b border-border text-left text-sm text-muted-foreground">
                            <th scope="col" class="px-5 py-3.5 font-semibold">Date</th>
                            <th scope="col" class="px-5 py-3.5 font-semibold">Offre</th>
                            <th scope="col" class="px-5 py-3.5 text-right font-semibold">Montant</th>
                            <th scope="col" class="px-5 py-3.5 font-semibold">État</th>
                            <th scope="col" class="px-5 py-3.5 text-right font-semibold">Factures</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="achat in achats" :key="achat.id" class="border-b border-border last:border-b-0">
                            <td class="px-5 py-3 whitespace-nowrap text-muted-foreground">{{ dateCourte(achat.date) }}</td>
                            <th scope="row" class="px-5 py-3 text-left font-semibold">{{ achat.offre }}</th>
                            <td class="px-5 py-3 text-right whitespace-nowrap tabular-nums">{{ euros(achat.montant) }}</td>
                            <td class="px-5 py-3">
                                <span class="inline-flex items-center gap-2 rounded-full bg-statut-ok px-3 py-1 text-sm font-semibold text-statut-ok-texte">
                                    <span class="size-2 rounded-full bg-[#2e8b4a]" aria-hidden="true"></span>
                                    Payé
                                </span>
                            </td>
                            <td class="px-5 py-3">
                                <div class="flex justify-end gap-2">
                                    <button
                                        v-for="format in formats"
                                        :key="format"
                                        type="button"
                                        :aria-label="`Facture ${format}, ${achat.offre} du ${dateCourte(achat.date)}`"
                                        class="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-input bg-white px-3.5 text-sm font-semibold text-marine transition-colors hover:bg-ciel-pale"
                                        @click="telecharger(format, achat)"
                                    >
                                        <Download class="size-4" aria-hidden="true" />
                                        {{ format }}
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </template>
    </section>
</template>
