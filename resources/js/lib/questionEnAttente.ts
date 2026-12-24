/*
 * Question tapée sur le tableau de bord, à envoyer dès l'arrivée dans le Chat.
 * Elle ne passe pas par l'adresse de la page : elle resterait dans l'historique du navigateur.
 */
let question = '';

export function deposerQuestion(texte: string) {
    question = texte.trim();
}

// La question ne sert qu'une fois
export function prendreQuestion() {
    const texte = question;
    question = '';

    return texte;
}
