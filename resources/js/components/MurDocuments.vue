<script setup lang="ts">
import Surligne from '@/components/Surligne.vue';

/*
 * « Chercher sans fouiller », en image : un mur de phrases tirées de documents d'entreprise,
 * et une seule qui répond à la question. Le mur est décoratif, le texte utile est à côté.
 */
const lignes = [
    ['Les factures sont payées à 30 jours.', 'Le badge est rendu le dernier jour.', 'La date anniversaire est fixée au 1er avril.'],
    ['Chaque dépense est accompagnée d’un reçu lisible.', 'Les prix sont indiqués hors taxes.', 'Le devis est valable 30 jours.'],
    ['Les horaires sont affichés à l’accueil.', '*Le préavis est de trois mois.', 'Toute absence est signalée le matin même.'],
    ['Le contrat se renouvelle tacitement.', 'Le matériel est prêté par l’entreprise.', 'Les locaux ferment à 19 heures.'],
    ['Une remise s’applique à partir de 50 unités.', 'Les congés se posent deux semaines avant.', 'Le parking est réservé aux visiteurs.'],
];
</script>

<template>
    <div aria-hidden="true" class="mur space-y-4 overflow-hidden text-xl font-medium whitespace-nowrap select-none sm:text-3xl sm:leading-relaxed">
        <p v-for="(ligne, index) in lignes" :key="index" class="flex justify-center gap-8 sm:gap-12" :class="index === 2 ? 'translate-x-7 sm:-translate-x-6' : index % 2 ? 'translate-x-10' : '-translate-x-6'">
            <span v-for="phrase in ligne" :key="phrase" :class="phrase.startsWith('*') ? 'text-indigo-950' : 'text-indigo-300/45'">
                <Surligne v-if="phrase.startsWith('*')" :delai="600">{{ phrase.slice(1) }}</Surligne>
                <template v-else>{{ phrase }}</template>
            </span>
        </p>
    </div>
</template>

<style scoped>
.mur {
    mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}
</style>
