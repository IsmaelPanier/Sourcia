<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import InputError from '@/components/InputError.vue';
import TextLink from '@/components/TextLink.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { email } from '@/routes/password';

defineOptions({
    layout: {
        title: 'Mot de passe oublié',
        description: 'Indiquez votre email : nous vous enverrons un lien pour choisir un nouveau mot de passe.',
    },
});

defineProps<{
    status?: string;
}>();
</script>

<template>
    <Head title="Mot de passe oublié" />

    <div
        v-if="status"
        role="status"
        class="rounded-xl bg-statut-ok px-4 py-3 text-center text-sm font-medium text-statut-ok-texte"
    >
        {{ status }}
    </div>

    <div class="space-y-6">
        <Form v-bind="email.form()" novalidate v-slot="{ errors, processing }">
            <div class="grid gap-2">
                <Label for="email">Adresse email</Label>
                <Input
                    id="email"
                    type="email"
                    name="email"
                    autocomplete="off"
                    v-focus
                    placeholder="vous@exemple.fr"
                    :aria-invalid="errors.email ? true : undefined"
                    :aria-describedby="errors.email ? 'email-erreur' : undefined"
                />
                <InputError id="email-erreur" :message="errors.email" />
            </div>

            <div class="my-6 flex items-center justify-start">
                <Button
                    class="h-11 w-full text-[15px]"
                    :disabled="processing"
                    data-test="email-password-reset-link-button"
                >
                    <Spinner v-if="processing" />
                    Envoyer le lien
                </Button>
            </div>
        </Form>

        <div class="text-center text-sm text-muted-foreground">
            <TextLink :href="login()">Retour à la connexion</TextLink>
        </div>
    </div>
</template>
