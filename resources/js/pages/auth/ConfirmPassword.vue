<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/password/confirm';
/* @chisel-passkeys */
import {
    index as confirmOptions,
    store as confirmStore,
} from '@/actions/Laravel/Passkeys/Http/Controllers/PasskeyConfirmationController';
import PasskeyVerify from '@/components/PasskeyVerify.vue';
/* @end-chisel-passkeys */

defineOptions({
    layout: {
        title: 'Confirmez votre mot de passe',
        description:
            'Cette partie est protégée. Confirmez votre mot de passe pour continuer.',
    },
});
</script>

<template>
    <Head title="Confirmation du mot de passe" />

    <!-- @chisel-passkeys -->
    <PasskeyVerify
        :routes="{
            options: confirmOptions(),
            submit: confirmStore(),
        }"
        label="Confirmer avec une clé d’accès"
        loading-label="Confirmation…"
        separator="ou"
    />
    <!-- @end-chisel-passkeys -->

    <Form
        v-bind="store.form()"
        novalidate
        reset-on-success
        v-slot="{ errors, processing }"
    >
        <div class="space-y-6">
            <div class="grid gap-2">
                <Label htmlFor="password">Mot de passe</Label>
                <PasswordInput
                    id="password"
                    name="password"
                    class="mt-1 block w-full"
                    required
                    autocomplete="current-password"
                    autofocus
                    :aria-invalid="errors.password ? true : undefined"
                    :aria-describedby="errors.password ? 'password-erreur' : undefined"
                />

                <InputError id="password-erreur" :message="errors.password" />
            </div>

            <div class="flex items-center">
                <Button
                    class="h-11 w-full text-[15px]"
                    :disabled="processing"
                    data-test="confirm-password-button"
                >
                    <Spinner v-if="processing" />
                    Confirmer
                </Button>
            </div>
        </div>
    </Form>
</template>
