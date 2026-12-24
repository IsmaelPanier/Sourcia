// Dates reçues au format AAAA-MM-JJ. Midi évite de changer de jour selon le fuseau horaire.
const lire = (jour: string) => new Date(`${jour}T12:00:00`);

const UN_JOUR = 24 * 60 * 60 * 1000;

const versIso = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const aujourdhui = () => versIso(new Date());

// « 1er janvier », « 10 janvier »
export const jourEtMois = (jour: string) =>
    lire(jour).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');

// « jeudi 24 décembre »
export const jourComplet = (jour: string) =>
    lire(jour).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

// « 10 déc. 2026 »
export const dateCourte = (jour: string) =>
    lire(jour).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

// « 16 déc. »
export const jourCourt = (jour: string) =>
    lire(jour).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }).replace(/^1 /, '1er ');

// « 10 décembre 2026 »
export const dateLongue = (jour: string) =>
    lire(jour).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');

export const ecartEnJours = (debut: string, fin: string) =>
    Math.round((lire(fin).getTime() - lire(debut).getTime()) / UN_JOUR);

export function ajouterJours(jour: string, nombre: number) {
    const date = lire(jour);
    date.setDate(date.getDate() + nombre);

    return versIso(date);
}

// Même jour du mois suivant, ou son dernier jour s'il est plus court (31 janvier → 28 février)
export function moisSuivant(jour: string) {
    const date = lire(jour);
    const numero = date.getDate();
    date.setDate(1);
    date.setMonth(date.getMonth() + 1);
    date.setDate(Math.min(numero, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));

    return versIso(date);
}
