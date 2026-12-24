<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import { ArrowUp } from '@lucide/vue';
import { useMediaQuery } from '@vueuse/core';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import BulleSourcia from '@/components/BulleSourcia.vue';
import PanneauDocument from '@/components/PanneauDocument.vue';
import { useCompte, utiliserCredit } from '@/lib/compteDemo';
import {
    conversations,
    idConversation,
    repondre,
    texteSimple,
} from '@/lib/conversationsDemo';
import type { Message, Source } from '@/lib/conversationsDemo';
import { aujourdhui, jourEtMois } from '@/lib/dates';
import { trouverDocument } from '@/lib/documentsDemo';
import { prendreQuestion } from '@/lib/questionEnAttente';
import { credits, documents, lecture } from '@/routes';

// Exemples proposés dans une nouvelle conversation
const suggestions = [
    'Combien de jours de télétravail par semaine\u00a0?',
    'Quel est le délai pour envoyer une note de frais\u00a0?',
    'Quel préavis pour résilier le contrat de nettoyage\u00a0?',
];

const page = usePage();
const prenom = computed(() => page.props.auth.user.name.split(' ')[0]);

// Solde du compte (1 crédit = 1 question)
const compte = useCompte();
const abonnement = computed(() => compte.value.abonnement);

const conversation = computed(
    () =>
        conversations.value.find((c) => c.id === idConversation.value) ?? null,
);
const messages = computed(() => conversation.value?.messages ?? []);
const jour = computed(() => {
    if (!conversation.value) {
        return '';
    }

    return conversation.value.date === aujourdhui()
        ? 'Aujourd’hui'
        : jourEtMois(conversation.value.date);
});

const question = ref('');
// Réponse en cours de recherche, et la conversation qui l'attend
const attente = ref<{ conversation: number; message: number } | null>(null);
const enReflexion = computed(() => attente.value !== null);

// La bulle « Je cherche… » porte déjà l'identifiant de la réponse : c'est elle qui se transforme
type MessageAffiche = Omit<Message, 'etat'> & {
    etat?: Message['etat'] | 'recherche';
};
const fileMessages = computed<MessageAffiche[]>(() =>
    attente.value && attente.value.conversation === conversation.value?.id
        ? [
              ...messages.value,
              {
                  id: attente.value.message,
                  auteur: 'ia',
                  texte: '',
                  etat: 'recherche',
              },
          ]
        : messages.value,
);
// Lu par les lecteurs d'écran : la réponse, une fois arrivée
const annonce = ref('');

const zoneMessages = ref<HTMLElement | null>(null);
const fil = ref<HTMLElement | null>(null);
// Pas de glissement du document à l'arrivée sur la page
const anime = ref(false);
const champQuestion = ref<HTMLTextAreaElement | null>(null);

// Découpe « texte **gras** et mot [1]. » en morceaux, sans HTML injecté.
// Le numéro garde avec lui le mot d'avant et la ponctuation d'après, pour ne jamais être seul à la ligne.
type Morceau = {
    type: 'texte' | 'gras' | 'source';
    valeur: string;
    avant?: string;
    apres?: string;
};

const morceaux = (texte: string): Morceau[] =>
    texte
        .split(/(\*\*.+?\*\*|[^\s*]* ?\[\d\][.,;]?)/)
        .filter((partie) => partie !== '')
        .map((partie) => {
            if (partie.startsWith('**')) {
                return { type: 'gras', valeur: partie.slice(2, -2) };
            }

            const [, avant, numero, apres] =
                partie.match(/^([^\s*]*) ?\[(\d)\]([.,;]?)$/) ?? [];

            return numero
                ? { type: 'source', valeur: numero, avant, apres }
                : { type: 'texte', valeur: partie };
        });

const nomSource = (source: Source) =>
    trouverDocument(source.document)?.titre ?? 'Document supprimé';

/*
 * Document cité.
 * Grand écran : il s'ouvre à droite avec chaque réponse, sauf si la personne l'a fermé.
 * En dessous : il s'ouvre seulement quand on touche la citation.
 */
const grandEcran = useMediaQuery('(min-width: 1280px)');
const ouverte = ref<{ message: number; index: number } | null>(null);
const automatique = ref(false);
let refuse = false;

const sourceOuverte = computed(() => {
    const message = messages.value.find((m) => m.id === ouverte.value?.message);

    return message?.sources?.[ouverte.value?.index ?? 0] ?? null;
});
const lienDocument = computed(() => {
    if (!sourceOuverte.value || !ouverte.value) {
        return documents().url;
    }

    const { message, index } = ouverte.value;

    return `${lecture(sourceOuverte.value.document).url}?conversation=${idConversation.value}&message=${message}&source=${index}`;
});

const estOuverte = (message: number, index: number) =>
    ouverte.value?.message === message && ouverte.value.index === index;
const idCitation = (message: number, index: number) =>
    `citation-${message}-${index}`;

function ouvrirSource(message: number, index: number) {
    refuse = false;
    anime.value = true;
    automatique.value = false;
    ouverte.value = { message, index };
}

async function fermerSource() {
    const { message, index } = ouverte.value ?? { message: 0, index: 0 };
    refuse = true;
    anime.value = true;
    ouverte.value = null;
    await nextTick();
    document
        .getElementById(idCitation(message, index))
        ?.focus({ preventScroll: true });
}

function montrerDerniereSource() {
    if (!grandEcran.value || refuse) {
        return;
    }

    const dernier = messages.value.at(-1);

    automatique.value = true;
    ouverte.value = dernier?.sources?.some((s) => trouverDocument(s.document))
        ? { message: dernier.id, index: 0 }
        : null;
}

watch(grandEcran, () => {
    if (!ouverte.value) {
        montrerDerniereSource();
    } else if (!grandEcran.value && automatique.value) {
        // Une feuille ne s'ouvre jamais toute seule
        ouverte.value = null;
    }
});

const sansMouvement = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function defilerEnBas() {
    await nextTick();
    zoneMessages.value?.scrollTo({ top: zoneMessages.value.scrollHeight });
}

// Garde le bas de la conversation en vue pendant qu'une bulle ou le panneau s'agrandit
function suivreLeBas(duree: number) {
    const fin = performance.now() + duree;

    const suivre = () => {
        zoneMessages.value?.scrollTo({ top: zoneMessages.value.scrollHeight });

        if (performance.now() < fin) {
            requestAnimationFrame(suivre);
        }
    };

    suivre();
}

// Ajoute un message : les précédents glissent vers le haut au lieu de sauter
async function ajouterEnDouceur(ajouter: () => void) {
    const avant = fil.value?.getBoundingClientRect().top;

    ajouter();
    await defilerEnBas();

    if (
        avant === undefined ||
        !fil.value ||
        !zoneMessages.value ||
        sansMouvement()
    ) {
        return;
    }

    const ecart = Math.min(
        avant - fil.value.getBoundingClientRect().top,
        zoneMessages.value.clientHeight,
    );

    fil.value.animate(
        [{ transform: `translateY(${ecart}px)` }, { transform: 'none' }],
        {
            duration: 500,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        },
    );
}

// Arrivée depuis une autre page ou le menu : /chat?nouvelle=1 ou /chat?conversation=2
onMounted(async () => {
    // Question tapée sur le tableau de bord : on l'envoie tout de suite
    const questionTapee = prendreQuestion();

    if (questionTapee !== '') {
        idConversation.value = null;
        envoyer(questionTapee);

        return;
    }

    const parametres = new URLSearchParams(window.location.search);

    if (parametres.get('nouvelle') === '1') {
        idConversation.value = null;
        await nextTick();
        champQuestion.value?.focus();

        return;
    }

    const id = Number(parametres.get('conversation'));

    if (conversations.value.some((c) => c.id === id)) {
        idConversation.value = id;
    }

    montrerDerniereSource();
    defilerEnBas();
});

function envoyer(saisie: string) {
    const texte = saisie.trim();

    if (enReflexion.value || compte.value.creditsRestants <= 0) {
        return;
    }

    if (texte === '') {
        champQuestion.value?.focus();

        return;
    }

    if (!conversation.value) {
        conversations.value.unshift({
            id: Date.now(),
            titre: texte,
            date: aujourdhui(),
            messages: [],
        });
        idConversation.value = conversations.value[0].id;
    }

    // On garde la version réactive de la conversation, pour que l'ajout différé s'affiche
    const encours = conversation.value!;

    const idReponse = Date.now() + 1;

    anime.value = true;
    annonce.value = '';
    ajouterEnDouceur(() => {
        encours.messages.push({
            id: idReponse - 1,
            auteur: 'utilisateur',
            texte,
        });
        utiliserCredit(compte.value);
        question.value = '';
        attente.value = { conversation: encours.id, message: idReponse };
    });

    // En démo : la réponse arrive après un court délai.
    window.setTimeout(() => {
        const reponse = {
            id: idReponse,
            auteur: 'ia' as const,
            ...repondre(texte),
        };

        encours.messages.push(reponse);
        attente.value = null;
        annonce.value = `Réponse de Sourcia : ${texteSimple(reponse)}`;

        // La personne a pu ouvrir une autre conversation entre-temps
        if (encours.id !== idConversation.value) {
            return;
        }

        suivreLeBas(650);

        // D'abord la réponse, ensuite seulement le document qui la prouve
        window.setTimeout(() => {
            if (
                encours.id === idConversation.value &&
                encours.messages.at(-1)?.id === idReponse &&
                ouverte.value?.message !== idReponse
            ) {
                montrerDerniereSource();
                suivreLeBas(700);
            }
        }, 750);
    }, 1800);
}

function surTouche(e: KeyboardEvent) {
    // isComposing : la touche Entrée valide un accent ou un caractère, elle n'envoie pas
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        envoyer(question.value);
    }
}
</script>

<template>
    <Head title="Chat" />

    <!-- Hauteur : tout l'écran, moins la barre du haut sur téléphone et tablette -->
    <div class="flex h-[calc(100dvh-4rem)] flex-none overflow-x-clip lg:h-svh">
        <section
            aria-labelledby="chat-titre"
            class="flex min-w-0 flex-1 flex-col"
        >
            <h1 id="chat-titre" class="sr-only">Chat</h1>

            <div
                ref="zoneMessages"
                tabindex="0"
                role="region"
                aria-label="Messages"
                class="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto focus-visible:-outline-offset-4"
            >
                <!-- Les messages partent du bas, comme dans une messagerie -->
                <div
                    class="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-end px-4 pt-8 pb-6 sm:px-8 lg:px-10"
                >
                    <template v-if="messages.length === 0">
                        <BulleSourcia
                            >Bonjour {{ prenom }}. Que cherchez-vous dans vos
                            documents&nbsp;?</BulleSourcia
                        >
                        <ul
                            v-if="compte.creditsRestants > 0"
                            aria-label="Exemples de questions"
                            class="mt-6 flex flex-col items-end gap-2.5"
                        >
                            <li
                                v-for="suggestion in suggestions"
                                :key="suggestion"
                                class="max-w-[85%]"
                            >
                                <button
                                    type="button"
                                    class="min-h-12 cursor-pointer rounded-3xl rounded-br-md border border-indigo-300 bg-white px-4 py-2.5 text-left font-medium text-indigo-800 transition duration-200 hover:border-indigo-600 hover:bg-indigo-50 motion-reduce:transition-none sm:px-5"
                                    @click="envoyer(suggestion)"
                                >
                                    {{ suggestion }}
                                </button>
                            </li>
                        </ul>
                    </template>

                    <div v-else ref="fil">
                        <p class="mb-6 text-center text-sm text-slate-600">
                            {{ jour }}
                        </p>
                        <div class="flex flex-col gap-5">
                            <template
                                v-for="message in fileMessages"
                                :key="message.id"
                            >
                                <p
                                    v-if="message.auteur === 'utilisateur'"
                                    class="message ml-auto w-fit max-w-[80%] rounded-3xl rounded-br-md bg-indigo-600 px-4 py-3 text-[17px] leading-relaxed wrap-anywhere text-white sm:px-5"
                                >
                                    <span class="sr-only">Vous&nbsp;: </span
                                    >{{ message.texte }}
                                </p>

                                <BulleSourcia
                                    v-else
                                    :occupe="message.etat === 'recherche'"
                                    class="message"
                                    :class="{
                                        'message-attente':
                                            message.etat === 'recherche',
                                    }"
                                >
                                    <p
                                        v-if="message.etat === 'recherche'"
                                        role="status"
                                        class="recherche"
                                    >
                                        Je cherche dans vos documents…
                                    </p>

                                    <template
                                        v-else-if="
                                            message.etat === 'introuvable'
                                        "
                                    >
                                        <p>
                                            Je ne trouve pas cette information
                                            dans vos documents. Essayez avec
                                            d’autres mots, ou déposez le
                                            document qui en parle.
                                        </p>
                                        <Link
                                            :href="`${documents().url}?depot=1`"
                                            class="lien-action mt-1 text-base"
                                            >Déposer un document</Link
                                        >
                                    </template>

                                    <template
                                        v-else-if="message.etat === 'analyse'"
                                    >
                                        <p>
                                            «&nbsp;{{
                                                trouverDocument(
                                                    message.documentEnAnalyse ??
                                                        0,
                                                )?.titre ?? 'Ce document'
                                            }}&nbsp;» est encore en cours
                                            d’analyse. Reposez-moi la question
                                            dans quelques minutes.
                                        </p>
                                        <Link
                                            :href="documents()"
                                            class="lien-action mt-1 text-base"
                                            >Suivre l’analyse</Link
                                        >
                                    </template>

                                    <template v-else>
                                        <p>
                                            <template
                                                v-for="(morceau, i) in morceaux(
                                                    message.texte,
                                                )"
                                                :key="i"
                                            >
                                                <strong
                                                    v-if="
                                                        morceau.type === 'gras'
                                                    "
                                                    class="font-semibold"
                                                    >{{
                                                        morceau.valeur
                                                    }}</strong
                                                >
                                                <span
                                                    v-else-if="
                                                        morceau.type ===
                                                        'source'
                                                    "
                                                    class="whitespace-nowrap"
                                                    >{{ morceau.avant
                                                    }}<button
                                                        type="button"
                                                        :aria-label="`Voir la source ${morceau.valeur}`"
                                                        :aria-expanded="
                                                            estOuverte(
                                                                message.id,
                                                                Number(
                                                                    morceau.valeur,
                                                                ) - 1,
                                                            )
                                                        "
                                                        class="ml-1.5 inline-grid h-6 min-w-6 cursor-pointer place-items-center rounded-md border border-indigo-200 bg-indigo-50 px-1 align-[1px] text-[13px] font-semibold text-indigo-700 transition duration-200 hover:border-indigo-500 aria-expanded:border-indigo-950 aria-expanded:bg-marqueur aria-expanded:text-indigo-950 motion-reduce:transition-none"
                                                        @click="
                                                            ouvrirSource(
                                                                message.id,
                                                                Number(
                                                                    morceau.valeur,
                                                                ) - 1,
                                                            )
                                                        "
                                                    >
                                                        {{
                                                            morceau.valeur
                                                        }}</button
                                                    >{{ morceau.apres }}</span
                                                >
                                                <template v-else>{{
                                                    morceau.valeur
                                                }}</template>
                                            </template>
                                        </p>

                                        <!-- La phrase du document : toute la citation s'ouvre -->
                                        <button
                                            v-for="(
                                                source, index
                                            ) in message.sources"
                                            :id="idCitation(message.id, index)"
                                            :key="index"
                                            type="button"
                                            :aria-expanded="
                                                estOuverte(message.id, index)
                                            "
                                            class="group mt-3 block w-full cursor-pointer border-l-[3px] border-indigo-400 py-0.5 pl-3 text-left transition duration-200 hover:border-indigo-600 aria-expanded:border-indigo-600 motion-reduce:transition-none"
                                            @click="
                                                ouvrirSource(message.id, index)
                                            "
                                        >
                                            <span
                                                class="block text-base leading-relaxed text-slate-700"
                                                >«&nbsp;{{
                                                    source.extrait
                                                }}&nbsp;»</span
                                            >
                                            <span
                                                class="mt-1 block text-[15px] font-semibold text-indigo-700 group-hover:underline"
                                            >
                                                {{ nomSource(source)
                                                }}<template v-if="source.page"
                                                    >,
                                                    <span
                                                        class="whitespace-nowrap"
                                                        >page
                                                        {{ source.page }}</span
                                                    ></template
                                                >
                                            </span>
                                        </button>
                                    </template>
                                </BulleSourcia>
                            </template>
                        </div>
                    </div>
                    <p class="sr-only" aria-live="polite">{{ annonce }}</p>
                </div>
            </div>

            <!-- Champ de question : toujours en bas -->
            <div
                class="mx-auto w-full max-w-3xl px-4 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-8 sm:pb-6 lg:px-10"
            >
                <!-- Plus de crédits : on dit pourquoi, et quoi faire -->
                <div
                    v-if="compte.creditsRestants <= 0 && !enReflexion"
                    role="status"
                    class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-slate-200 pt-5"
                >
                    <p>
                        <span class="block font-semibold"
                            >Vous n’avez plus de crédits.</span
                        >
                        <span
                            v-if="abonnement && !abonnement.resilie"
                            class="text-slate-600"
                        >
                            Ils seront renouvelés le
                            {{ jourEtMois(abonnement.renouvellement) }}.
                        </span>
                    </p>
                    <Link
                        :href="`${credits().url}#offres`"
                        class="btn btn-action max-sm:w-full"
                        >Voir les offres</Link
                    >
                </div>
                <form v-else @submit.prevent="envoyer(question)">
                    <label for="question" class="sr-only">Votre question</label>
                    <div
                        class="champ flex items-end gap-2 rounded-2xl p-2 pl-4 shadow-[0_8px_24px_rgb(15_23_42/.12)]"
                    >
                        <!-- Le champ grandit avec le texte (jusqu'à environ 6 lignes) -->
                        <textarea
                            id="question"
                            ref="champQuestion"
                            v-model="question"
                            rows="1"
                            enterkeyhint="send"
                            placeholder="Écrivez votre question"
                            class="field-sizing-content max-h-40 min-h-12 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-base leading-7 placeholder:text-slate-500 sm:text-lg"
                            @keydown="surTouche"
                        ></textarea>
                        <button
                            type="submit"
                            aria-label="Demander"
                            :disabled="enReflexion"
                            class="btn btn-action size-12 shrink-0 px-0"
                        >
                            <ArrowUp class="size-5" aria-hidden="true" />
                        </button>
                    </div>
                </form>
            </div>
        </section>

        <PanneauDocument
            :source="sourceOuverte"
            :lien="lienDocument"
            :a-cote="grandEcran"
            :automatique="automatique"
            :anime="anime"
            @fermer="fermerSource"
        />
    </div>
</template>

<style scoped>
.message {
    animation: arriver 400ms ease-out backwards;
}

/* Sourcia réagit juste après la question, pas en même temps */
.message-attente {
    animation-delay: 300ms;
}

@keyframes arriver {
    from {
        opacity: 0;
    }
}

/* Un reflet passe sur le texte pendant la recherche */
.recherche {
    color: transparent;
    background: linear-gradient(
            100deg,
            var(--color-slate-600) 40%,
            var(--color-indigo-400) 50%,
            var(--color-slate-600) 60%
        )
        100% 0 / 300% 100%;
    background-clip: text;
    animation: reflet 2s linear infinite;
}

@keyframes reflet {
    to {
        background-position: 0 0;
    }
}

@media (prefers-reduced-motion: reduce) {
    .message,
    .recherche {
        animation: none;
    }
}

@media (forced-colors: active) {
    .recherche {
        color: CanvasText;
        background: none;
    }
}
</style>
