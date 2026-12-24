<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { ChevronsUpDown, CreditCard, Files, LayoutDashboard, MessageCircle, Plus, ShieldCheck } from '@lucide/vue';
import { computed } from 'vue';
import LogoSourcia from '@/components/LogoSourcia.vue';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import UserMenuContent from '@/components/UserMenuContent.vue';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { useCompte } from '@/lib/compteDemo';
import { conversations, idConversation } from '@/lib/conversationsDemo';
import { jourEtMois } from '@/lib/dates';
import { accord } from '@/lib/texte';
import { chat, credits, dashboard, documents } from '@/routes';
import { apercu } from '@/routes/admin';

// Contenu commun à la barre latérale (ordinateur) et au tiroir (téléphone et tablette)
defineProps<{ nom: string }>();

// Prévient le tiroir qu'il doit se fermer, même si le lien mène à la page déjà ouverte
const emit = defineEmits<{ naviguer: [] }>();

const liens = [
    { titre: 'Tableau de bord', href: dashboard(), icone: LayoutDashboard },
    { titre: 'Documents', href: documents(), icone: Files },
    { titre: 'Chat', href: chat(), icone: MessageCircle },
    { titre: 'Crédits', href: credits(), icone: CreditCard },
];

const page = usePage();
const user = computed(() => page.props.auth.user);
const initiale = computed(() => user.value.name.charAt(0).toUpperCase());
const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();
const dansChat = computed(() => isCurrentUrl(chat()));

const compte = useCompte();
const pourcentage = computed(() =>
    compte.value.creditsTotal === 0
        ? 0
        : Math.min(100, (compte.value.creditsRestants / compte.value.creditsTotal) * 100),
);
const echeance = computed(() => {
    const abonnement = compte.value.abonnement;

    if (!abonnement) {
        return null;
    }

    return `${abonnement.resilie ? 'Utilisables jusqu’au' : 'Renouvelés le'} ${jourEtMois(abonnement.renouvellement)}`;
});

const ligne =
    'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition duration-200 active:scale-[.98] motion-reduce:transition-none motion-reduce:active:scale-100';
const etat = (actif: boolean) =>
    actif ? 'bg-indigo-950 text-white [&>svg]:text-marqueur' : 'text-slate-700 hover:bg-white hover:text-slate-900';
</script>

<template>
    <div class="flex h-full flex-col">
        <div class="flex items-center justify-between px-5 pt-4 pb-3">
            <Link :href="dashboard()" class="flex min-h-11 items-center rounded-xl" @click="emit('naviguer')">
                <LogoSourcia />
            </Link>
            <slot name="fermer" />
        </div>

        <div class="px-3 pb-3">
            <Link
                :href="`${chat().url}?nouvelle=1`"
                :class="ligne"
                class="justify-center border border-indigo-200 bg-white text-indigo-700 shadow-sm hover:border-indigo-300 hover:bg-indigo-50"
                @click="emit('naviguer')"
            >
                <Plus class="size-5" aria-hidden="true" />
                Nouvelle question
            </Link>
        </div>

        <nav :aria-label="nom" class="min-h-0 flex-1 overflow-y-auto px-3 pt-1 pb-3 [scrollbar-width:thin]">
            <ul class="space-y-1">
                <li v-for="lien in liens" :key="lien.titre">
                    <Link
                        :href="lien.href"
                        :aria-current="isCurrentUrl(lien.href) ? 'page' : undefined"
                        :class="[ligne, etat(isCurrentUrl(lien.href))]"
                        @click="emit('naviguer')"
                    >
                        <component :is="lien.icone" class="size-5 shrink-0" aria-hidden="true" />
                        {{ lien.titre }}
                    </Link>

                    <!-- Dans le Chat : les conversations sont ici, pour ne jamais avoir deux menus -->
                    <div
                        v-if="lien.titre === 'Chat' && dansChat && conversations.length > 0"
                        class="mt-1 mb-2 ml-5 border-l border-slate-200 pl-3"
                    >
                        <p class="px-2 pt-2 pb-1 text-[13px] font-semibold text-slate-600">Mes conversations</p>
                        <ul>
                            <li v-for="conversation in conversations" :key="conversation.id">
                                <Link
                                    :href="`${chat().url}?conversation=${conversation.id}`"
                                    :title="conversation.titre"
                                    :aria-current="conversation.id === idConversation ? 'true' : undefined"
                                    class="flex min-h-11 items-center rounded-lg px-2 text-sm transition duration-200 motion-reduce:transition-none"
                                    :class="
                                        conversation.id === idConversation
                                            ? 'bg-white font-medium text-slate-900 shadow-sm'
                                            : 'text-slate-600 hover:bg-white hover:text-slate-900'
                                    "
                                    @click="emit('naviguer')"
                                >
                                    <span class="truncate">{{ conversation.titre }}</span>
                                </Link>
                            </li>
                        </ul>
                    </div>
                </li>
            </ul>

            <!-- Admins seulement. Le vrai contrôle d'accès se fait côté serveur. -->
            <template v-if="user.est_admin">
                <p class="mt-5 mb-1 px-3 text-[13px] font-semibold text-slate-600">Réservé aux admins</p>
                <Link
                    :href="apercu()"
                    :aria-current="isCurrentOrParentUrl(apercu()) ? 'page' : undefined"
                    :class="[ligne, etat(isCurrentOrParentUrl(apercu()))]"
                    @click="emit('naviguer')"
                >
                    <ShieldCheck class="size-5 shrink-0" aria-hidden="true" />
                    Administration
                </Link>
            </template>
        </nav>

        <section aria-label="Votre solde" class="border-t border-slate-200 px-5 py-4">
            <div class="flex items-center justify-between text-sm">
                <p>
                    <span class="font-semibold">
                        {{ compte.creditsRestants }} {{ accord(compte.creditsRestants, 'crédit', 'crédits') }}
                    </span>
                    <span class="text-slate-600"> sur {{ compte.creditsTotal }}</span>
                </p>
                <Link
                    :href="credits()"
                    class="-my-3 inline-flex min-h-11 items-center font-semibold text-indigo-700 hover:underline"
                    @click="emit('naviguer')"
                >
                    Recharger
                </Link>
            </div>
            <!-- La barre répète le chiffre juste au-dessus : inutile de la lire deux fois -->
            <div aria-hidden="true" class="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                    class="degrade-marque h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
                    :style="{ width: `${pourcentage}%` }"
                ></div>
            </div>
            <p v-if="echeance" class="mt-2 text-[13px] text-slate-600">{{ echeance }}</p>
        </section>

        <div class="border-t border-slate-200 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <DropdownMenu>
                <DropdownMenuTrigger as-child>
                    <button
                        type="button"
                        :aria-label="`Menu du compte : ${user.name}`"
                        :class="ligne"
                        class="min-h-14 cursor-pointer text-left text-slate-900 hover:bg-white"
                    >
                        <span
                            aria-hidden="true"
                            class="grid size-9 shrink-0 place-items-center rounded-full bg-slate-900 text-sm font-semibold text-white"
                        >
                            {{ initiale }}
                        </span>
                        <span class="min-w-0 flex-1">
                            <span class="block truncate">{{ user.name }}</span>
                            <span class="block truncate text-[13px] font-normal text-slate-600">{{ user.email }}</span>
                        </span>
                        <ChevronsUpDown class="size-4 shrink-0 text-slate-600" aria-hidden="true" />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    side="top"
                    align="start"
                    :side-offset="8"
                    class="w-(--reka-dropdown-menu-trigger-width) rounded-xl p-1.5"
                >
                    <UserMenuContent :user="user" @naviguer="emit('naviguer')" />
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    </div>
</template>
