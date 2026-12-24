// Valeur que l'on ne connaît pas : ne jamais l'afficher comme un zéro
export const INCONNU = 'Inconnu';

// Choisit le singulier ou le pluriel. En français, 0 et 1 sont au singulier.
export const accord = (nombre: number | null, singulier: string, pluriel: string) =>
    nombre === null || nombre > 1 ? pluriel : singulier;

// Pour chercher sans tenir compte des majuscules, des accents ni du type d'apostrophe
export const normaliser = (texte: string) =>
    texte
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .replaceAll('’', "'")
        .toLowerCase()
        .trim();
