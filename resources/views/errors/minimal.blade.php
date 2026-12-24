{{--
    Gabarit commun à toutes les pages d'erreur de Laravel (404, 403, 419, 500…).
    Il remplace celui du framework.
    HTML et CSS simples, sans JavaScript ni Vite : la page s'affiche même si l'application plante.
--}}
@php
    $code = trim($__env->yieldContent('code'));

    $erreurs = [
        '401' => ['Connexion requise', 'Connectez-vous pour accéder à cette page.'],
        '402' => ['Paiement requis', 'Cette page demande un paiement.'],
        '403' => ['Accès refusé', "Vous n'avez pas l'autorisation de voir cette page."],
        '404' => ["Cette page n'existe pas", "Elle a peut-être été déplacée, ou l'adresse contient une faute de frappe."],
        '419' => ['Votre session a expiré', 'Pour votre sécurité, la page a expiré. Rechargez-la, puis réessayez.'],
        '429' => ['Trop de demandes', 'Vous avez fait beaucoup de demandes en peu de temps. Patientez une minute, puis réessayez.'],
        '500' => ['Une erreur est survenue', 'Le problème vient de notre côté. Réessayez dans quelques instants.'],
        '503' => ['Sourcia est en maintenance', 'Nous améliorons le service. Revenez dans quelques minutes.'],
    ];

    [$titre, $texte] = $erreurs[$code] ?? ['Une erreur est survenue', 'Réessayez dans quelques instants.'];
@endphp
<!DOCTYPE html>
<html lang="fr">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="robots" content="noindex">
        <title>{{ $titre }} - Sourcia</title>
        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link rel="stylesheet" href="https://fonts.bunny.net/css?family=inter:400,600&display=swap">
        <style>
            * { box-sizing: border-box; margin: 0; }

            html { color-scheme: light; }

            body {
                min-height: 100vh;
                min-height: 100svh;
                display: flex;
                flex-direction: column;
                padding: 0 clamp(16px, 5vw, 72px);
                font-family: Inter, ui-sans-serif, system-ui, sans-serif;
                font-size: 18px;
                line-height: 1.6;
                color: #0f172a;
                /* La même lumière que dans l'application */
                background:
                    radial-gradient(closest-side, rgb(255 220 90 / 0.36), transparent) right -12rem top -14rem / 48rem 36rem no-repeat,
                    radial-gradient(closest-side, rgb(90 140 255 / 0.22), transparent) right 14rem top -18rem / 40rem 32rem no-repeat,
                    #ffffff;
            }

            a:focus-visible { outline: 3px solid #1450e6; outline-offset: 2px; }

            /* Visible seulement quand on l'atteint au clavier */
            .evitement {
                position: absolute;
                top: 12px;
                left: 12px;
                z-index: 10;
                padding: 10px 20px;
                border-radius: 12px;
                background: #0042c8;
                color: #ffffff;
                font-weight: 600;
                text-decoration: none;
                transform: translateY(-80px);
            }

            .evitement:focus { transform: none; }

            header { padding: 20px 0; }

            .logo {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                min-height: 44px;
                color: inherit;
                font-weight: 600;
                letter-spacing: -0.025em;
                text-decoration: none;
            }

            .logo span {
                display: grid;
                place-items: center;
                width: 32px;
                height: 32px;
                border-radius: 10px;
                background: #0042c8;
            }

            main {
                flex: 1;
                display: flex;
                flex-direction: column;
                justify-content: center;
                padding: 32px 0 64px;
            }

            .code { font-weight: 600; }

            .code span { position: relative; padding: 2px 10px; }

            /* Trait de feutre, comme sur le reste du site */
            .code span::before {
                content: '';
                position: absolute;
                inset: 0;
                z-index: -1;
                background: #ffdc4a;
                clip-path: polygon(1% 16%, 99% 0, 97% 34%, 100% 58%, 98% 84%, 2% 100%, 3% 66%, 0 40%);
            }

            h1 {
                max-width: 16em;
                margin-top: 4px;
                font-size: clamp(34px, 6vw, 60px);
                font-weight: 600;
                line-height: 1.1;
                letter-spacing: -0.025em;
                text-wrap: balance;
            }

            .texte { max-width: 34em; margin-top: 16px; color: #475569; }

            .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }

            .bouton {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                min-height: 52px;
                padding: 0 24px;
                border-radius: 12px;
                font-weight: 600;
                text-decoration: none;
            }

            .principal {
                background: linear-gradient(120deg, #1450e6, #0042c8);
                box-shadow: 0 4px 14px rgb(15 23 42 / 0.25);
                color: #ffffff;
            }

            .secondaire { color: #334155; }

            .secondaire:hover { background: #f1f5f9; }

            footer { padding: 20px 0; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; }

            @media (max-width: 639px) {
                body { background-size: 22rem 22rem, 20rem 20rem, auto; background-position: right -11rem top -8rem, right 0 top -14rem, 0 0; }
                .bouton { width: 100%; }
            }
        </style>
    </head>
    <body>
        <a href="#contenu" class="evitement">Aller au contenu</a>

        <header>
            <a href="{{ url('/') }}" class="logo" aria-label="Sourcia, accueil">
                <span aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke-linecap="round" stroke-width="2.6"><path d="M2 3.5h16" stroke="#fff" /><path d="M2 10h12" stroke="#ffdc4a" stroke-width="5" /><path d="M2 16.5h9" stroke="#fff" /></svg>
                </span>
                Sourcia
            </a>
        </header>

        <main id="contenu" tabindex="-1">
            <p class="code"><span>Erreur {{ $code }}</span></p>
            <h1>{{ $titre }}</h1>
            <p class="texte">{{ $texte }}</p>

            <div class="actions">
                <a href="{{ url('/') }}" class="bouton principal">Retour à l'accueil</a>
                <a href="javascript:history.back()" class="bouton secondaire">Page précédente</a>
            </div>
        </main>

        <footer>© {{ date('Y') }} Sourcia. Tous droits réservés.</footer>
    </body>
</html>
