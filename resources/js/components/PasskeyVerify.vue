<script setup lang="ts">
import type { UrlMethodPair } from '@inertiajs/core';
import { router } from '@inertiajs/vue3';
import { usePasskeyVerify } from '@laravel/passkeys/vue';
import { KeyRound } from '@lucide/vue';
import { computed } from 'vue';
import InputError from '@/components/InputError.vue';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    routes?: {
        options: UrlMethodPair;
        submit: UrlMethodPair;
    };
    label?: string;
    loadingLabel?: string;
    separator?: string;
};

const props = defineProps<Props>();

const { verify, isLoading, error, isSupported } = usePasskeyVerify({
    ...(props.routes
        ? {
              routes: {
                  options: props.routes.options.url,
                  submit: props.routes.submit.url,
              },
          }
        : {}),
    onSuccess: (response) => {
        router.visit(response.redirect ?? '/dashboard');
    },
});

// La bibliothèque renvoie ses erreurs en anglais : on affiche un message français, sans détail technique.
const messageErreur = computed(() =>
    error.value
        ? 'La connexion avec une clé d’accès n’a pas abouti. Réessayez, ou utilisez votre email.'
        : undefined,
);
</script>

<template>
    <div v-if="isSupported">
        <div class="grid gap-2">
            <Button
                type="button"
                variant="outline"
                class="h-11 w-full bg-white text-[15px]"
                @click="verify"
                :disabled="isLoading"
            >
                <Spinner v-if="isLoading" />
                <KeyRound v-else class="h-4 w-4" />
                {{
                    isLoading
                        ? (props.loadingLabel ?? 'Vérification…')
                        : (props.label ?? 'Se connecter avec une clé d’accès')
                }}
            </Button>

            <div v-if="messageErreur" class="text-center">
                <InputError :message="messageErreur" />
            </div>
        </div>

        <!-- Séparateur : un trait de chaque côté du texte, sans fond -->
        <div class="my-6 flex items-center gap-3 text-sm text-muted-foreground">
            <span class="h-px flex-1 bg-input" aria-hidden="true"></span>
            {{ props.separator ?? 'ou' }}
            <span class="h-px flex-1 bg-input" aria-hidden="true"></span>
        </div>
    </div>
</template>
