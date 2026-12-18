<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import TextLink from '@/components/TextLink.vue';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

defineOptions({
    layout: {
        title: 'Validez votre email',
        description:
            'Nous vous avons envoyé un lien par email. Cliquez dessus pour activer votre compte.',
    },
});

defineProps<{
    status?: string;
}>();
</script>

<template>
    <Head title="Validation de l'email" />

    <div
        v-if="status === 'verification-link-sent'"
        role="status"
        class="rounded-xl bg-statut-ok px-4 py-3 text-center text-sm font-medium text-statut-ok-texte"
    >
        Un nouveau lien de validation vient d'être envoyé à votre adresse email.
    </div>

    <Form
        v-bind="send.form()"
        class="space-y-6 text-center"
        v-slot="{ processing }"
    >
        <Button :disabled="processing" variant="secondary" class="h-11 w-full text-[15px]">
            <Spinner v-if="processing" />
            Renvoyer l'email
        </Button>

        <TextLink :href="logout()" as="button" class="mx-auto block text-sm">
            Se déconnecter
        </TextLink>
    </Form>
</template>
