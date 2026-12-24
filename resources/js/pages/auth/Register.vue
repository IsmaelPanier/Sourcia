<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import TextLink from '@/components/TextLink.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

defineProps<{
    passwordRules: string;
}>();

defineOptions({
    layout: {
        title: 'Créer un compte',
        description: 'Quelques informations pour commencer à interroger vos documents.',
    },
});
</script>

<template>
    <Head title="Inscription" />

    <!-- novalidate : pas de bulle du navigateur, Laravel valide et répond en français sous chaque champ -->
    <Form
        v-bind="store.form()"
        novalidate
        :reset-on-success="['password', 'password_confirmation']"
        v-slot="{ errors, processing }"
        class="flex flex-col gap-6"
    >
        <div class="grid gap-6">
            <div class="grid gap-2">
                <Label for="name">Nom</Label>
                <Input
                    id="name"
                    type="text"
                    required
                    v-focus
                    autocomplete="name"
                    name="name"
                    placeholder="Prénom Nom"
                    :aria-invalid="errors.name ? true : undefined"
                    :aria-describedby="errors.name ? 'name-erreur' : undefined"
                />
                <InputError id="name-erreur" :message="errors.name" />
            </div>

            <div class="grid gap-2">
                <Label for="email">Adresse email</Label>
                <Input
                    id="email"
                    type="email"
                    required
                    autocomplete="email"
                    name="email"
                    placeholder="vous@exemple.fr"
                    :aria-invalid="errors.email ? true : undefined"
                    :aria-describedby="errors.email ? 'email-erreur' : undefined"
                />
                <InputError id="email-erreur" :message="errors.email" />
            </div>

            <div class="grid gap-2">
                <Label for="password">Mot de passe</Label>
                <PasswordInput
                    id="password"
                    required
                    autocomplete="new-password"
                    name="password"
                    placeholder="Choisissez un mot de passe"
                    :passwordrules="passwordRules"
                    :aria-invalid="errors.password ? true : undefined"
                    :aria-describedby="errors.password ? 'password-erreur' : undefined"
                />
                <InputError id="password-erreur" :message="errors.password" />
            </div>

            <div class="grid gap-2">
                <Label for="password_confirmation">Confirmer le mot de passe</Label>
                <PasswordInput
                    id="password_confirmation"
                    required
                    autocomplete="new-password"
                    name="password_confirmation"
                    placeholder="Retapez le mot de passe"
                    :passwordrules="passwordRules"
                    :aria-invalid="errors.password_confirmation ? true : undefined"
                    :aria-describedby="errors.password_confirmation ? 'password_confirmation-erreur' : undefined"
                />
                <InputError id="password_confirmation-erreur" :message="errors.password_confirmation" />
            </div>

            <Button
                type="submit"
                class="mt-2 h-11 w-full text-[15px]"
                :disabled="processing"
                data-test="register-user-button"
            >
                <Spinner v-if="processing" />
                Créer mon compte
            </Button>
        </div>

        <div class="text-center text-sm text-muted-foreground">
            Déjà un compte ?
            <TextLink
                :href="login()"
                class="underline underline-offset-4"
                >Se connecter</TextLink
            >
        </div>
    </Form>
</template>
