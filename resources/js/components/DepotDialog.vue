<script setup lang="ts">
import { Upload, X } from '@lucide/vue';
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
} from 'reka-ui';
import { computed, ref, watch } from 'vue';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    // Fichier déjà glissé sur la page avant l'ouverture de la fenêtre
    fichierDepose?: File | null;
}>();

const emit = defineEmits<{
    depose: [donnees: { fichier: File; titre: string; description: string }];
}>();

const FORMATS = ['pdf', 'docx', 'txt'];
const TAILLE_MAX = 20 * 1024 * 1024; // 20 Mo

const fichier = ref<File | null>(null);
const titre = ref('');
const description = ref('');
const erreur = ref('');
const enSurvol = ref(false);

const extension = (f: File) => f.name.split('.').pop()?.toLowerCase() ?? '';

function choisir(f: File | null | undefined) {
    erreur.value = '';

    if (!f) {
        return;
    }

    if (!FORMATS.includes(extension(f))) {
        erreur.value = 'Format non accepté : choisissez un PDF, un DOCX ou un TXT.';

        return;
    }

    if (f.size > TAILLE_MAX) {
        erreur.value = 'Fichier trop lourd : 20 Mo maximum.';

        return;
    }

    fichier.value = f;

    // Titre proposé à partir du nom du fichier, si l'utilisateur n'en a pas encore écrit
    if (titre.value.trim() === '') {
        titre.value = f.name.replace(/\.[^.]+$/, '');
    }
}

function surChoix(e: Event) {
    const input = e.target as HTMLInputElement;
    choisir(input.files?.[0]);
    input.value = '';
}

function surDepot(e: DragEvent) {
    enSurvol.value = false;
    choisir(e.dataTransfer?.files[0]);
}

const taille = computed(() => {
    if (!fichier.value) {
        return '';
    }

    const octets = fichier.value.size;

    return octets < 1024 * 1024
        ? `${Math.max(1, Math.round(octets / 1024))} Ko`
        : `${(octets / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
});

const peutDeposer = computed(() => fichier.value !== null && titre.value.trim() !== '');

// À chaque ouverture : formulaire vide, avec le fichier glissé s'il y en a un
watch(open, (ouvert) => {
    if (ouvert) {
        fichier.value = null;
        titre.value = '';
        description.value = '';
        erreur.value = '';
        choisir(props.fichierDepose);
    }
});

function deposer() {
    if (!fichier.value || titre.value.trim() === '') {
        return;
    }

    emit('depose', {
        fichier: fichier.value,
        titre: titre.value.trim(),
        description: description.value.trim(),
    });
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
                class="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-[580px] -translate-x-1/2 -translate-y-1/2 flex-col gap-[22px] overflow-y-auto rounded-3xl bg-[linear-gradient(180deg,#e8eefb_0%,#ffffff_150px)] p-8 shadow-[0_24px_60px_rgba(31,41,55,0.35)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            >
                <form class="contents" @submit.prevent="deposer">
                    <!-- En-tête -->
                    <div class="flex items-start justify-between gap-4">
                        <div class="flex items-center gap-4">
                            <span
                                aria-hidden="true"
                                class="flex size-[52px] shrink-0 items-center justify-center rounded-[15px] bg-marine shadow-[0_8px_18px_rgba(54,76,132,0.28)]"
                            >
                                <Upload class="size-[26px] text-anis" :stroke-width="2.2" />
                            </span>
                            <div class="flex flex-col gap-1.5">
                                <DialogTitle class="text-[26px] font-semibold">Déposer un document</DialogTitle>
                                <DialogDescription class="text-[15px] text-muted-foreground">
                                    Il sera analysé pour que vous puissiez l'interroger.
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

                    <!-- Zone de dépôt -->
                    <label
                        class="flex cursor-pointer flex-col items-center gap-2.5 rounded-[18px] border-2 border-dashed bg-[linear-gradient(135deg,#eef3fd_0%,#f7fae4_100%)] px-5 py-8 text-center transition-colors"
                        :class="enSurvol ? 'border-marine' : 'border-ciel'"
                        @dragover.prevent="enSurvol = true"
                        @dragleave="enSurvol = false"
                        @drop.prevent="surDepot"
                    >
                        <span class="flex size-14 items-center justify-center rounded-2xl bg-white shadow-[0_6px_16px_rgba(54,76,132,0.12)]">
                            <Upload class="size-7 text-marine" aria-hidden="true" />
                        </span>
                        <span class="text-base font-medium">
                            Glissez votre fichier ici, ou
                            <span class="font-semibold text-marine underline">parcourez vos fichiers</span>
                        </span>
                        <span class="text-sm text-muted-foreground">PDF texte, DOCX ou TXT · 20 Mo maximum</span>
                        <input type="file" accept=".pdf,.docx,.txt" class="sr-only" @change="surChoix" />
                    </label>

                    <p v-if="erreur" role="alert" class="-mt-2 text-sm font-medium text-statut-erreur-texte">
                        {{ erreur }}
                    </p>

                    <!-- Fichier choisi -->
                    <div
                        v-if="fichier"
                        class="flex items-center gap-3 rounded-[14px] border border-[#f0ecdc] bg-creme px-3.5 py-3"
                    >
                        <span class="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-anis text-[11px] font-bold text-marine-fonce">
                            {{ extension(fichier).toUpperCase() }}
                        </span>
                        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span class="truncate text-[15px] font-semibold">{{ fichier.name }}</span>
                            <span class="text-[13px] text-muted-foreground">{{ taille }}</span>
                        </span>
                        <button
                            type="button"
                            :aria-label="`Retirer ${fichier.name}`"
                            class="flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-muted-foreground hover:bg-white"
                            @click="fichier = null"
                        >
                            <X class="size-[18px]" :stroke-width="2.2" />
                        </button>
                    </div>

                    <!-- Champs -->
                    <label class="flex flex-col gap-2">
                        <span class="text-[15px] font-semibold">
                            Titre <span class="text-statut-erreur-texte" aria-hidden="true">*</span>
                            <span class="sr-only">(obligatoire)</span>
                        </span>
                        <input
                            v-model="titre"
                            type="text"
                            required
                            class="h-12 rounded-xl border-[1.5px] border-input bg-white px-3.5 text-[15px]"
                        />
                    </label>

                    <label class="flex flex-col gap-2">
                        <span class="text-[15px] font-semibold">
                            Description <span class="font-normal text-muted-foreground">(facultatif)</span>
                        </span>
                        <textarea
                            v-model="description"
                            rows="3"
                            placeholder="Ex. : notes de frais et justificatifs"
                            class="resize-y rounded-xl border-[1.5px] border-input bg-white px-3.5 py-3 text-[15px]"
                        ></textarea>
                    </label>

                    <!-- Boutons -->
                    <div class="flex flex-wrap justify-end gap-3">
                        <DialogClose
                            type="button"
                            class="h-[46px] cursor-pointer rounded-xl bg-background px-5 text-[15px] font-semibold text-marine hover:bg-ciel-pale"
                        >
                            Annuler
                        </DialogClose>
                        <button
                            type="submit"
                            :disabled="!peutDeposer"
                            class="h-[46px] cursor-pointer rounded-xl bg-marine px-[22px] text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(54,76,132,0.28)] hover:bg-marine-fonce disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Déposer
                        </button>
                    </div>
                </form>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
