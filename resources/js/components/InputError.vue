<script setup lang="ts">
defineProps<{
    message?: string;
}>();
</script>

<template>
    <!-- role="alert" : l'erreur est lue dès qu'elle apparaît. Son id est relié au champ par aria-describedby. -->
    <p v-if="message" role="alert" class="text-sm font-medium text-statut-erreur-texte">
        {{ message }}
    </p>
</template>
