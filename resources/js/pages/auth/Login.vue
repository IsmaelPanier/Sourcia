<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import TextLink from '@/components/TextLink.vue';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
/* @chisel-registration */
import { register } from '@/routes';
/* @end-chisel-registration */
import { store } from '@/routes/login';
import { request } from '@/routes/password';
/* @chisel-passkeys */
import PasskeyVerify from '@/components/PasskeyVerify.vue';
/* @end-chisel-passkeys */

defineOptions({
    layout: {
        title: 'Connexion',
        description: 'Saisissez votre email et votre mot de passe pour accéder à vos documents.',
    },
});

defineProps<{
    status?: string;
    canResetPassword: boolean;
}>();
</script>

<template>
    <Head title="Connexion" />

    <div
        v-if="status"
        role="status"
        class="rounded-xl bg-statut-ok px-4 py-3 text-center text-sm font-medium text-statut-ok-texte"
    >
        {{ status }}
    </div>

    <!-- @chisel-passkeys -->
    <PasskeyVerify />
    <!-- @end-chisel-passkeys -->

    <!-- novalidate : pas de bulle du navigateur, Laravel valide et répond en français sous chaque champ -->
    <Form
        v-bind="store.form()"
        novalidate
        :reset-on-success="['password']"
        v-slot="{ errors, processing }"
        class="flex flex-col gap-6"
    >
        <div class="grid gap-6">
            <div class="grid gap-2">
                <Label for="email">Adresse email</Label>
                <Input
                    id="email"
                    type="email"
                    name="email"
                    required
                    v-focus
                    autocomplete="email"
                    placeholder="vous@exemple.fr"
                    :aria-invalid="errors.email ? true : undefined"
                    :aria-describedby="errors.email ? 'email-erreur' : undefined"
                />
                <InputError id="email-erreur" :message="errors.email" />
            </div>

            <div class="grid gap-2">
                <div class="-my-2 flex flex-wrap items-center justify-between gap-x-3">
                    <Label for="password">Mot de passe</Label>
                    <TextLink
                        v-if="canResetPassword"
                        :href="request()"
                        class="text-sm"
                    >
                        Mot de passe oublié ?
                    </TextLink>
                </div>
                <PasswordInput
                    id="password"
                    name="password"
                    required
                    autocomplete="current-password"
                    placeholder="Votre mot de passe"
                    :aria-invalid="errors.password ? true : undefined"
                    :aria-describedby="errors.password ? 'password-erreur' : undefined"
                />
                <InputError id="password-erreur" :message="errors.password" />
            </div>

            <div class="flex items-center justify-between">
                <Label for="remember" class="flex min-h-11 cursor-pointer items-center space-x-3">
                    <Checkbox id="remember" name="remember" />
                    <span>Se souvenir de moi</span>
                </Label>
            </div>

            <Button
                type="submit"
                class="mt-4 h-11 w-full text-[15px]"
                :disabled="processing"
                data-test="login-button"
            >
                <Spinner v-if="processing" />
                Se connecter
            </Button>
        </div>

        <!-- @chisel-registration -->
        <div class="text-center text-sm text-muted-foreground">
            Pas encore de compte ?
            <TextLink :href="register()">Créer un compte</TextLink>
        </div>
        <!-- @end-chisel-registration -->
    </Form>
</template>
