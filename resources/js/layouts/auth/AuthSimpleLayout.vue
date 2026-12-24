<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { Check, FileText } from '@lucide/vue';
import LienEvitement from '@/components/LienEvitement.vue';
import { home } from '@/routes';

defineProps<{
    title?: string;
    description?: string;
}>();
</script>

<template>
    <div class="flex min-h-svh">
        <LienEvitement />

        <!-- Partie visuelle : plus étroite, contenu centré, masquée sur petit écran -->
        <aside
            class="sur-marine relative hidden w-[44%] max-w-[720px] shrink-0 flex-col items-center justify-center gap-10 overflow-hidden bg-marine p-12 text-center text-white lg:flex"
        >
            <Link :href="home()" aria-label="Sourcia, accueil" class="relative flex items-center gap-3">
                <span
                    aria-hidden="true"
                    class="flex size-12 items-center justify-center rounded-[14px] bg-white/15 text-[26px] font-bold text-anis ring-1 ring-white/25"
                >
                    S
                </span>
                <span class="text-xl font-semibold">Sourcia</span>
            </Link>

            <p class="relative max-w-[440px] text-[clamp(26px,2.4vw,34px)] leading-tight font-semibold">
                Interrogez vos documents, obtenez des réponses <span class="text-anis">sourcées</span>.
            </p>

            <!-- Aperçu du Chat -->
            <div
                aria-hidden="true"
                class="relative flex w-full max-w-[440px] flex-col gap-3 rounded-3xl bg-white/10 p-5 text-left ring-1 ring-white/20"
            >
                <div class="max-w-[85%] self-end rounded-[16px_16px_4px_16px] bg-white px-4 py-2.5 text-[15px] text-marine-fonce">
                    Quel est le délai pour envoyer mon justificatif&nbsp;?
                </div>
                <div class="flex items-start gap-2.5">
                    <span class="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-anis text-base font-bold text-marine-fonce">S</span>
                    <div class="flex flex-col gap-2.5 rounded-[4px_16px_16px_16px] bg-creme px-4 py-3 text-[15px] text-foreground">
                        <p>Le justificatif doit être envoyé <strong>dans les 30 jours</strong> suivant la dépense.</p>
                        <span class="inline-flex items-center gap-1.5 self-start rounded-full bg-anis px-2.5 py-1 text-[13px] font-bold text-marine-fonce">
                            <Check class="size-3.5" :stroke-width="2.4" />
                            1 source
                        </span>
                        <span class="flex items-center gap-2 text-[13px] text-muted-foreground">
                            <FileText class="size-4 text-marine" />
                            Procédure de remboursement · passage 1
                        </span>
                    </div>
                </div>
            </div>
        </aside>

        <!-- Formulaire -->
        <main
            id="contenu"
            tabindex="-1"
            class="flex min-w-0 flex-1 flex-col items-center justify-center px-4 py-8 min-[375px]:px-6 md:p-10"
        >
            <div class="flex w-full max-w-[400px] flex-col gap-8">
                <div class="flex flex-col gap-5">
                    <!-- Logo visible seulement quand la partie visuelle est masquée -->
                    <Link :href="home()" aria-label="Sourcia, accueil" class="flex items-center gap-3 self-start lg:hidden">
                        <span
                            aria-hidden="true"
                            class="flex size-11 items-center justify-center rounded-[13px] bg-marine text-2xl font-bold text-anis"
                        >
                            S
                        </span>
                        <span class="text-xl font-semibold text-marine">Sourcia</span>
                    </Link>
                    <div class="space-y-2">
                        <h1 class="text-[30px] font-semibold">{{ title }}</h1>
                        <p class="text-[15px] text-muted-foreground">{{ description }}</p>
                    </div>
                </div>
                <slot />
            </div>
        </main>
    </div>
</template>
