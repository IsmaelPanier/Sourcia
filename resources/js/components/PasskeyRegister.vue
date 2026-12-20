<script setup lang="ts">
import { usePasskeyRegister } from '@laravel/passkeys/vue';
import { ref } from 'vue';
import InputError from '@/components/InputError.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const emit = defineEmits<{
    success: [];
}>();

// Nom proposé par défaut, par exemple « Chrome sur Windows »
const getDefaultPasskeyName = () => {
    const ua = navigator.userAgent;

    const browser = [
        { pattern: /Edg|Edge/, name: 'Edge' },
        { pattern: /OPR|Opera|OPiOS/, name: 'Opera' },
        { pattern: /Firefox|FxiOS/, name: 'Firefox' },
        { pattern: /Chrome|CriOS/, name: 'Chrome' },
        { pattern: /Safari/, name: 'Safari' },
    ].find(({ pattern }) => pattern.test(ua))?.name;

    const os = [
        { pattern: /iPhone/, name: 'iPhone' },
        { pattern: /iPad|Macintosh(?=.*Mobile)/, name: 'iPad' },
        { pattern: /Android/, name: 'Android' },
        { pattern: /Mac/, name: 'Mac' },
        { pattern: /Windows/, name: 'Windows' },
    ].find(({ pattern }) => pattern.test(ua))?.name;

    return [browser, os].filter(Boolean).join(' sur ') || '';
};

const name = ref(getDefaultPasskeyName());
const showForm = ref(false);

const { register, isLoading, error, isSupported } = usePasskeyRegister({
    onSuccess: () => {
        name.value = '';
        showForm.value = false;
        emit('success');
    },
});

const handleSubmit = async (event: Event) => {
    event.preventDefault();

    if (!name.value.trim()) {
        return;
    }

    await register(name.value);
};

const handleCancel = () => {
    showForm.value = false;
    name.value = '';
};
</script>

<template>
    <div v-if="!isSupported" class="text-sm text-muted-foreground">
        Votre navigateur ne prend pas en charge les clés d'accès.
    </div>

    <Button v-else-if="!showForm" variant="outline" @click="showForm = true">
        Ajouter une clé d'accès
    </Button>

    <form
        v-else
        @submit="handleSubmit"
        class="space-y-4 rounded-2xl border border-border bg-white p-4"
    >
        <div class="grid gap-2">
            <Label for="passkey-name">Nom de la clé</Label>
            <Input
                id="passkey-name"
                type="text"
                v-model="name"
                placeholder="Ex. : PC portable, iPhone"
                class="mt-1 block w-full"
                v-focus
            />
            <p class="text-xs text-muted-foreground">
                Un nom vous aidera à reconnaître cette clé plus tard.
            </p>
        </div>

        <!-- Le message de la bibliothèque est technique et en anglais : on affiche le nôtre -->
        <InputError
            v-if="error"
            message="L'ajout de la clé d'accès n'a pas abouti. Réessayez, ou annulez."
        />

        <div class="flex gap-2">
            <Button type="submit" :disabled="isLoading || !name.trim()">
                {{ isLoading ? 'Enregistrement…' : 'Enregistrer la clé' }}
            </Button>
            <Button type="button" variant="ghost" @click="handleCancel">
                Annuler
            </Button>
        </div>
    </form>
</template>
