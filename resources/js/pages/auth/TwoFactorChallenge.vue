<script setup lang="ts">
import { Form, Head, setLayoutProps } from '@inertiajs/vue3';
import { computed, ref, watchEffect } from 'vue';
import InputError from '@/components/InputError.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { store } from '@/routes/two-factor/login';
import type { TwoFactorConfigContent } from '@/types';

const showRecoveryInput = ref<boolean>(false);
const code = ref<string>('');

const authConfigContent = computed<TwoFactorConfigContent>(() => {
    if (showRecoveryInput.value) {
        return {
            title: 'Code de récupération',
            description:
                'Confirmez l’accès à votre compte avec l’un de vos codes de récupération.',
            buttonText: 'utiliser le code de votre application',
        };
    }

    return {
        title: 'Code de vérification',
        description:
            'Saisissez le code à 6 chiffres affiché par votre application d’authentification.',
        buttonText: 'utiliser un code de récupération',
    };
});

watchEffect(() => {
    setLayoutProps({
        title: authConfigContent.value.title,
        description: authConfigContent.value.description,
    });
});

const toggleRecoveryMode = (clearErrors: () => void): void => {
    showRecoveryInput.value = !showRecoveryInput.value;
    clearErrors();
    code.value = '';
};
</script>

<template>
    <Head title="Double authentification" />

    <div class="space-y-6">
        <template v-if="!showRecoveryInput">
            <Form
                v-bind="store.form()"
                class="space-y-4"
                reset-on-error
                @error="code = ''"
                #default="{ errors, processing, clearErrors }"
            >
                <input type="hidden" name="code" :value="code" />
                <div
                    class="flex flex-col items-center justify-center space-y-3 text-center"
                >
                    <div class="flex w-full items-center justify-center">
                        <InputOTP
                            id="otp"
                            v-model="code"
                            :maxlength="6"
                            :disabled="processing"
                            autofocus
                            aria-label="Code à 6 chiffres"
                            :aria-invalid="errors.code ? true : undefined"
                            :aria-describedby="errors.code ? 'code-erreur' : undefined"
                        >
                            <InputOTPGroup>
                                <InputOTPSlot
                                    v-for="index in 6"
                                    :key="index"
                                    :index="index - 1"
                                />
                            </InputOTPGroup>
                        </InputOTP>
                    </div>
                    <InputError id="code-erreur" :message="errors.code" />
                </div>
                <Button type="submit" class="h-12 w-full text-base" :disabled="processing"
                    >Continuer</Button
                >
                <div class="text-center text-sm text-muted-foreground">
                    <span>ou </span>
                    <button
                        type="button"
                        class="min-h-11 cursor-pointer text-indigo-700 underline underline-offset-4 hover:text-indigo-900"
                        @click="() => toggleRecoveryMode(clearErrors)"
                    >
                        {{ authConfigContent.buttonText }}
                    </button>
                </div>
            </Form>
        </template>

        <template v-else>
            <Form
                v-bind="store.form()"
                novalidate
                class="space-y-4"
                reset-on-error
                #default="{ errors, processing, clearErrors }"
            >
                <Input
                    name="recovery_code"
                    type="text"
                    aria-label="Code de récupération"
                    placeholder="Code de récupération"
                    v-focus
                    required
                    :aria-invalid="errors.recovery_code ? true : undefined"
                    :aria-describedby="errors.recovery_code ? 'recovery_code-erreur' : undefined"
                />
                <InputError id="recovery_code-erreur" :message="errors.recovery_code" />
                <Button type="submit" class="h-12 w-full text-base" :disabled="processing"
                    >Continuer</Button
                >

                <div class="text-center text-sm text-muted-foreground">
                    <span>ou </span>
                    <button
                        type="button"
                        class="min-h-11 cursor-pointer text-indigo-700 underline underline-offset-4 hover:text-indigo-900"
                        @click="() => toggleRecoveryMode(clearErrors)"
                    >
                        {{ authConfigContent.buttonText }}
                    </button>
                </div>
            </Form>
        </template>
    </div>
</template>
