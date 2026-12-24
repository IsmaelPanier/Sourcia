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
        <link rel="stylesheet" href="https://fonts.bunny.net/css?family=instrument-sans:400,600&display=swap">
        <style>
            * { box-sizing: border-box; margin: 0; }

            html { color-scheme: light; }

            body {
                min-height: 100vh;
                min-height: 100svh;
                display: flex;
                flex-direction: column;
                font-family: 'Instrument Sans', ui-sans-serif, system-ui, sans-serif;
                color: #1f2937;
                background: #f6f8fc;
            }

            /* Visible seulement quand on l'atteint au clavier */
            .evitement {
                position: absolute;
                top: 12px;
                left: 12px;
                z-index: 10;
                padding: 12px 20px;
                border-radius: 12px;
                background: #364c84;
                color: #ffffff;
                font-weight: 600;
                text-decoration: none;
                transform: translateY(-80px);
            }

            .evitement:focus { transform: none; }

            /* En-tête : le logo, comme dans le menu du site */
            header { padding: 20px clamp(16px, 4vw, 40px); }

            .logo {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                color: #364c84;
                font-size: 18px;
                font-weight: 600;
                text-decoration: none;
                min-height: 44px;
            }

            .logo span {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 38px;
                height: 38px;
                border-radius: 11px;
                background: #364c84;
                color: #e7f1a8;
                font-size: 20px;
                font-weight: 700;
            }

            main {
                position: relative;
                flex: 1;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 16px;
                padding: 24px 20px 48px;
                text-align: center;
                overflow: hidden;
            }

            /* Le code en très grand et très pâle, en filigrane */
            .filigrane {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -62%);
                font-size: clamp(150px, 42vw, 340px);
                font-weight: 600;
                letter-spacing: -0.04em;
                line-height: 1;
                color: rgba(54, 76, 132, 0.07);
                pointer-events: none;
                user-select: none;
            }

            .illustration {
                position: relative;
                width: clamp(140px, 36vw, 190px);
                height: auto;
                animation: flotter 6s ease-in-out 2;
            }

            .pastille {
                position: relative;
                padding: 5px 12px;
                border: 1px solid #c5d36a;
                border-radius: 999px;
                background: #e7f1a8;
                color: #26386a;
                font-size: 13px;
                font-weight: 600;
            }

            h1 {
                position: relative;
                max-width: 560px;
                font-size: clamp(26px, 6vw, 40px);
                font-weight: 600;
                line-height: 1.15;
                letter-spacing: -0.01em;
                text-wrap: balance;
            }

            p {
                position: relative;
                max-width: 440px;
                font-size: 17px;
                line-height: 1.55;
                color: #4b5563;
            }

            .actions {
                position: relative;
                margin-top: 10px;
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
                gap: 10px;
                width: 100%;
                max-width: 420px;
            }

            .bouton {
                flex: 1 1 180px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                height: 50px;
                padding: 0 22px;
                border-radius: 14px;
                font-size: 16px;
                font-weight: 600;
                text-decoration: none;
                transition: background-color 0.15s ease-out, border-color 0.15s ease-out;
            }

            a:focus-visible { outline: 3px solid #364c84; outline-offset: 2px; }

            .principal {
                background: #364c84;
                color: #ffffff;
            }

            .principal:hover { background: #26386a; }

            .secondaire {
                border: 1.5px solid #7a8bb0;
                background: #ffffff;
                color: #364c84;
            }

            .secondaire:hover { border-color: #364c84; }

            footer {
                padding: 20px;
                text-align: center;
                font-size: 13px;
                color: #4b5563;
            }

            main > :not(.filigrane) { animation: apparaitre 0.6s ease-out both; }
            main > :nth-child(3) { animation-delay: 0.08s; }
            main > :nth-child(4) { animation-delay: 0.16s; }
            main > :nth-child(5) { animation-delay: 0.24s; }
            main > :nth-child(6) { animation-delay: 0.32s; }

            @keyframes flotter {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-8px); }
            }

            @keyframes apparaitre {
                from { opacity: 0; transform: translateY(12px); }
                to { opacity: 1; transform: none; }
            }

            @media (prefers-reduced-motion: reduce) {
                .illustration,
                main > :not(.filigrane) { animation: none; }
                .bouton { transition: none; }
            }
        </style>
    </head>
    <body>
        <a href="#contenu" class="evitement">Aller au contenu</a>

        <header>
            <a href="{{ url('/') }}" class="logo" aria-label="Sourcia, accueil">
                <span aria-hidden="true">S</span>
                Sourcia
            </a>
        </header>

        <main id="contenu" tabindex="-1">
            <div class="filigrane" aria-hidden="true">{{ $code }}</div>

            <!-- Un document et une loupe, dans le style des illustrations du site -->
            <svg class="illustration" viewBox="0 0 200 170" aria-hidden="true">
                <rect x="38" y="28" width="92" height="116" rx="14" fill="#95B1EE" transform="rotate(-8 84 86)" />
                <rect x="56" y="20" width="92" height="116" rx="14" fill="#FFFFFF" stroke="#364C84" stroke-width="3" />
                <path d="M74 48h56M74 64h40M74 80h48M74 96h30" stroke="#C9D3E6" stroke-width="5" stroke-linecap="round" />
                <circle cx="140" cy="112" r="26" fill="#E7F1A8" stroke="#364C84" stroke-width="4" />
                <path d="M159 131l18 18" stroke="#364C84" stroke-width="7" stroke-linecap="round" />
                <path d="M133 104c1-6 13-6 13 1 0 5-6 5-6 10M140 121v1" stroke="#364C84" stroke-width="3.5" stroke-linecap="round" fill="none" />
                <circle cx="30" cy="140" r="6" fill="#364C84" />
            </svg>

            <span class="pastille">Erreur {{ $code }}</span>
            <h1>{{ $titre }}</h1>
            <p>{{ $texte }}</p>

            <div class="actions">
                <a href="{{ url('/') }}" class="bouton principal">Retour à l'accueil</a>
                <a href="javascript:history.back()" class="bouton secondaire">Page précédente</a>
            </div>
        </main>

        <footer>© {{ date('Y') }} Sourcia. Tous droits réservés.</footer>
    </body>
</html>
