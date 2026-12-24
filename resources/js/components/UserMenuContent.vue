<script setup lang="ts">
import { Link, router } from '@inertiajs/vue3';
import { LockKeyhole, LogOut, UserRound } from '@lucide/vue';
import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import { edit as securite } from '@/routes/security';
import type { User } from '@/types';

type Props = {
    user: User;
};

const emit = defineEmits<{ naviguer: [] }>();

const handleLogout = () => {
    router.flushAll();
};

defineProps<Props>();
</script>

<template>
    <DropdownMenuGroup>
        <DropdownMenuItem :as-child="true" class="min-h-11 rounded-lg px-3 text-[15px]">
            <Link class="flex w-full cursor-pointer items-center" :href="edit()" prefetch @click="emit('naviguer')">
                <UserRound class="mr-2 size-5" aria-hidden="true" />
                Mon profil
            </Link>
        </DropdownMenuItem>
        <DropdownMenuItem :as-child="true" class="min-h-11 rounded-lg px-3 text-[15px]">
            <Link class="flex w-full cursor-pointer items-center" :href="securite()" @click="emit('naviguer')">
                <LockKeyhole class="mr-2 size-5" aria-hidden="true" />
                Sécurité
            </Link>
        </DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuItem :as-child="true" class="min-h-11 rounded-lg px-3 text-[15px]">
        <Link
            class="flex w-full cursor-pointer items-center"
            :href="logout()"
            @click="handleLogout"
            as="button"
            data-test="logout-button"
        >
            <LogOut class="mr-2 size-5" aria-hidden="true" />
            Se déconnecter
        </Link>
    </DropdownMenuItem>
</template>
