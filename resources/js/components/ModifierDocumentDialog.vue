<script setup lang="ts">
import { ref, watch } from 'vue';
import Fenetre from '@/components/Fenetre.vue';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    document: { id: number; titre: string; description: string } | null;
}>();

const emit = defineEmits<{
    enregistre: [donnees: { id: number; titre: string; description: string }];
    fermeture: [evenement: Event];
}>();

const titre = ref('');
const description = ref('');
const erreur = ref('');
const champTitre = ref<HTMLInputElement | null>(null);

// À chaque ouverture : les valeurs actuelles du document
watch(open, (ouvert) => {
    if (ouvert && props.document) {
        titre.value = props.document.titre;
        description.value = props.document.description;
        erreur.value = '';
    }
});

function enregistrer() {
    if (!props.document) {
        return;
    }

    if (titre.value.trim() === '') {
        erreur.value = 'Donnez un titre au document.';
        champTitre.value?.focus();

        return;
    }

    emit('enregistre', {
        id: props.document.id,
        titre: titre.value.trim(),
        description: description.value.trim(),
    });
    open.value = false;
}
</script>

<template>
    <Fenetre v-model:open="open" titre="Modifier le document" @fermeture="emit('fermeture', $event)">
        <form novalidate @submit.prevent="enregistrer">
            <label for="modifier-titre" class="mt-5 block text-[15px] font-medium">Titre</label>
            <div class="champ mt-1.5 rounded-xl px-3">
                <input
                    id="modifier-titre"
                    ref="champTitre"
                    v-model="titre"
                    type="text"
                    autocomplete="off"
                    :aria-invalid="erreur !== ''"
                    :aria-describedby="erreur ? 'modifier-titre-erreur' : undefined"
                    class="min-h-12 w-full bg-transparent"
                    @input="erreur = ''"
                />
            </div>
            <p v-if="erreur" id="modifier-titre-erreur" role="alert" class="mt-1.5 text-[15px] font-medium text-red-700">{{ erreur }}</p>

            <label for="modifier-description" class="mt-4 block text-[15px] font-medium">
                Description <span class="font-normal text-slate-600">(facultatif)</span>
            </label>
            <div class="champ mt-1.5 rounded-xl px-3">
                <input id="modifier-description" v-model="description" type="text" autocomplete="off" class="min-h-12 w-full bg-transparent" />
            </div>

            <div class="mt-6 flex gap-3 sm:justify-end">
                <button type="button" class="btn btn-texte max-sm:flex-1" @click="open = false">Annuler</button>
                <button type="submit" class="btn btn-action max-sm:flex-1">Enregistrer</button>
            </div>
        </form>
    </Fenetre>
</template>
