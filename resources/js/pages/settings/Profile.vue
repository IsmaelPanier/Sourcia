<script setup lang="ts">
import { Form, Head, usePage } from '@inertiajs/vue3';
/* @chisel-email-verification */
import { Link } from '@inertiajs/vue3';
/* @end-chisel-email-verification */
import { computed } from 'vue';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/DeleteUser.vue';
import Heading from '@/components/Heading.vue';
import InputError from '@/components/InputError.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
/* @chisel-email-verification */
import { send } from '@/routes/verification';
/* @end-chisel-email-verification */

defineOptions({
    layout: {
        breadcrumbs: [
            {
                title: 'Paramètres du profil',
                href: edit(),
            },
        ],
    },
});

const page = usePage();
const user = computed(() => page.props.auth.user);
</script>

<template>
    <Head title="Profil" />

    <div class="flex flex-col space-y-6">
        <Heading
            variant="small"
            title="Profil"
            description="Modifiez votre nom et votre adresse email"
        />

        <Form
            v-bind="ProfileController.update.form()"
            class="space-y-6"
            novalidate
            v-slot="{ errors, processing }"
        >
            <div class="grid gap-2">
                <Label for="name">Nom</Label>
                <Input
                    id="name"
                    class="mt-1 block w-full"
                    name="name"
                    :default-value="user.name"
                    required
                    autocomplete="name"
                    placeholder="Prénom Nom"
                    :aria-invalid="errors.name ? true : undefined"
                    :aria-describedby="errors.name ? 'name-erreur' : undefined"
                />
                <InputError id="name-erreur" class="mt-2" :message="errors.name" />
            </div>

            <div class="grid gap-2">
                <Label for="email">Adresse email</Label>
                <Input
                    id="email"
                    type="email"
                    class="mt-1 block w-full"
                    name="email"
                    :default-value="user.email"
                    required
                    autocomplete="username"
                    placeholder="vous@exemple.fr"
                    :aria-invalid="errors.email ? true : undefined"
                    :aria-describedby="errors.email ? 'email-erreur' : undefined"
                />
                <InputError id="email-erreur" class="mt-2" :message="errors.email" />
            </div>

            <!-- @chisel-email-verification -->
            <div v-if="page.props.mustVerifyEmail && !user.email_verified_at">
                <p class="-mt-4 text-sm text-muted-foreground">
                    Votre adresse email n'est pas encore vérifiée.
                    <Link
                        :href="send()"
                        as="button"
                        class="text-indigo-700 underline underline-offset-4 transition-colors hover:text-indigo-900"
                    >
                        Renvoyer l'email de vérification
                    </Link>
                </p>

                <div
                    v-if="page.props.status === 'verification-link-sent'"
                    class="mt-2 rounded-xl bg-emerald-100 px-3.5 py-2.5 text-sm font-medium text-emerald-800"
                >
                    Un nouveau lien de vérification vient d'être envoyé à votre adresse email.
                </div>
            </div>
            <!-- @end-chisel-email-verification -->

            <div class="flex items-center gap-4">
                <Button :disabled="processing" data-test="update-profile-button"
                    >Enregistrer</Button
                >
            </div>
        </Form>
    </div>

    <DeleteUser />
</template>
