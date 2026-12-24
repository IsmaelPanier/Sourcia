<script setup lang="ts">
import { FileCheck, FileUp } from '@lucide/vue';
import { computed, nextTick, ref, watch } from 'vue';
import Fenetre from '@/components/Fenetre.vue';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    // Fichier déjà glissé sur la page avant l'ouverture de la fenêtre
    fichierDepose?: File | null;
}>();

const emit = defineEmits<{
    depose: [donnees: { fichier: File; titre: string }];
    fermeture: [evenement: Event];
}>();

const FORMATS = ['pdf', 'docx', 'txt'];
const TAILLE_MAX = 20 * 1024 * 1024; // 20 Mo

const fichier = ref<File | null>(null);
const titre = ref('');
const erreurFichier = ref('');
const erreurTitre = ref('');
const enSurvol = ref(false);
const selecteur = ref<HTMLInputElement | null>(null);
const champTitre = ref<HTMLInputElement | null>(null);

async function choisir(f: File | null | undefined) {
    if (!f) {
        return;
    }

    const extension = f.name.split('.').pop()?.toLowerCase() ?? '';

    if (!FORMATS.includes(extension)) {
        erreurFichier.value = 'Ce format n’est pas accepté. Choisissez un PDF, un DOCX ou un TXT.';

        return;
    }

    if (f.size > TAILLE_MAX) {
        erreurFichier.value = 'Ce fichier dépasse 20\u00a0Mo.';

        return;
    }

    erreurFichier.value = '';
    erreurTitre.value = '';
    fichier.value = f;

    // Titre proposé à partir du nom du fichier : « note-de-frais.pdf » → « Note de frais »
    const nom = f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
    titre.value = nom.charAt(0).toUpperCase() + nom.slice(1);

    await nextTick();
    champTitre.value?.focus();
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
    const octets = fichier.value?.size ?? 0;

    return octets < 1024 * 1024
        ? `${Math.max(1, Math.round(octets / 1024))}\u00a0Ko`
        : `${(octets / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}\u00a0Mo`;
});

// À chaque ouverture : fenêtre vide, avec le fichier glissé s'il y en a un
watch(open, (ouvert) => {
    if (ouvert) {
        fichier.value = null;
        titre.value = '';
        erreurFichier.value = '';
        erreurTitre.value = '';
        choisir(props.fichierDepose);
    }
});

function deposer() {
    if (!fichier.value) {
        return;
    }

    if (titre.value.trim() === '') {
        erreurTitre.value = 'Donnez un titre au document.';
        champTitre.value?.focus();

        return;
    }

    emit('depose', { fichier: fichier.value, titre: titre.value.trim() });
    open.value = false;
}
</script>

<template>
    <Fenetre v-model:open="open" titre="Déposer un document" @fermeture="emit('fermeture', $event)">
        <form novalidate @submit.prevent="deposer">
            <input ref="selecteur" type="file" accept=".pdf,.docx,.txt" class="hidden" @change="surChoix" />

            <button
                v-if="!fichier"
                type="button"
                class="depot mt-5 flex w-full flex-col items-center gap-1 rounded-xl px-4 py-9 text-center"
                :class="{ 'border-indigo-600 bg-indigo-50': enSurvol }"
                @click="selecteur?.click()"
                @dragover.prevent="enSurvol = true"
                @dragleave="enSurvol = false"
                @drop.prevent.stop="surDepot"
            >
                <FileUp class="size-7 text-indigo-600" aria-hidden="true" />
                <span class="mt-2 font-semibold">
                    <span class="sm:hidden">Choisir un fichier</span>
                    <span class="max-sm:hidden">
                        Glissez un fichier ici, ou <span class="text-indigo-700 underline underline-offset-4">parcourez</span>
                    </span>
                </span>
                <span class="text-sm text-slate-600">PDF, DOCX ou TXT, 20&nbsp;Mo maximum</span>
            </button>

            <template v-else>
                <div class="mt-5 flex items-center gap-3">
                    <FileCheck class="size-6 shrink-0 text-indigo-600" aria-hidden="true" />
                    <p class="min-w-0 flex-1">
                        <span class="block truncate font-medium">{{ fichier.name }}</span>
                        <span class="text-sm text-slate-600">{{ taille }}</span>
                    </p>
                    <button type="button" class="lien-action" @click="selecteur?.click()">Changer</button>
                </div>
                <label for="depot-titre" class="mt-5 block text-[15px] font-medium">Titre</label>
                <div class="champ mt-1.5 rounded-xl px-3">
                    <input
                        id="depot-titre"
                        ref="champTitre"
                        v-model="titre"
                        type="text"
                        autocomplete="off"
                        :aria-invalid="erreurTitre !== ''"
                        :aria-describedby="erreurTitre ? 'depot-titre-erreur' : undefined"
                        class="min-h-12 w-full bg-transparent"
                        @input="erreurTitre = ''"
                    />
                </div>
                <p v-if="erreurTitre" id="depot-titre-erreur" role="alert" class="mt-1.5 text-[15px] font-medium text-red-700">
                    {{ erreurTitre }}
                </p>
            </template>

            <p v-if="erreurFichier" role="alert" class="mt-3 text-[15px] font-medium text-red-700">{{ erreurFichier }}</p>

            <div class="mt-6 flex gap-3 sm:justify-end">
                <button type="button" class="btn btn-texte max-sm:flex-1" @click="open = false">Annuler</button>
                <button v-if="fichier" type="submit" class="btn btn-action max-sm:flex-1">Déposer</button>
            </div>
        </form>
    </Fenetre>
</template>
