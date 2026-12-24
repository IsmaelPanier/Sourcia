<script setup lang="ts">
type Props = {
    title: string;
    description?: string;
    variant?: 'default' | 'small';
};

withDefaults(defineProps<Props>(), {
    variant: 'default',
});
</script>

<template>
    <header :class="variant === 'small' ? '' : 'mb-8 space-y-0.5'">
        <!-- « default » : titre de la page. « small » : titre d'une partie. -->
        <component
            :is="variant === 'small' ? 'h2' : 'h1'"
            :class="
                variant === 'small'
                    ? 'mb-0.5 text-lg font-semibold'
                    : 'text-[clamp(24px,4vw,32px)] leading-tight font-semibold'
            "
        >
            {{ title }}
        </component>
        <p v-if="description" class="text-[15px] text-muted-foreground">
            {{ description }}
        </p>
    </header>
</template>
