#!/usr/bin/env bash
# Installation et mise à jour de l'environnement de dev Sourcia (Docker).
# Relançable sans risque : ne supprime rien, ne remplace jamais un .env existant.
set -euo pipefail

# Toujours travailler depuis la racine du projet, d'où que le script soit lancé
cd "$(dirname "$0")"

info() { printf '\n==> %s\n' "$1"; }
fail() { printf '\nErreur : %s\n' "$1" >&2; exit 1; }

# 1. Prérequis
command -v docker >/dev/null 2>&1 || fail "Docker n'est pas installé."
docker compose version >/dev/null 2>&1 || fail "Docker Compose n'est pas installé (paquet docker-compose sur Arch)."
docker info >/dev/null 2>&1 || fail "Docker ne répond pas : service arrêté, ou utilisateur absent du groupe docker."

# 2. UID/GID de l'hôte, pour que les fichiers créés dans le conteneur vous appartiennent
export HOST_UID="$(id -u)"
export HOST_GID="$(id -g)"

# 3. Fichier .env : créé seulement s'il n'existe pas
if [[ ! -f .env ]]; then
  cp .env.example .env
  info ".env créé à partir de .env.example"
else
  info ".env existant conservé"
fi

# 4. Conteneurs : construction si besoin, démarrage, attente que la base soit prête.
#    --remove-orphans supprime les conteneurs d'anciens services (jamais les données).
info "Construction et démarrage des conteneurs"
docker compose up -d --build --wait --remove-orphans

# 5. Dépendances PHP
info "Dépendances PHP"
./run composer install --no-interaction

# 6. Clé de l'application : générée seulement si elle est vide
if ! grep -qE '^APP_KEY=.+' .env; then
  info "Génération de APP_KEY"
  ./run php artisan key:generate --ansi
fi

# 7. Base de données : applique uniquement les nouvelles migrations
info "Migrations"
./run php artisan migrate

# 8. Comptes de test Alice et Bruno (créés ou remis à zéro, sans doublon)
info "Comptes de test"
./run php artisan db:seed

# 9. Dépendances JS : réinstallées seulement si package-lock.json a changé
if [[ ! -d node_modules || package-lock.json -nt node_modules/.package-lock.json ]]; then
  info "Dépendances JS (arrêtez Vite s'il tourne)"
  ./run npm ci
else
  info "Dépendances JS déjà à jour"
fi

info "Prêt !"
cat <<'MSG'
  Site     : http://localhost:8000
  Mails    : http://localhost:8025
  Comptes  : alice@sourcia.test et bruno@sourcia.test, mot de passe "password"
  Ensuite  : ./run npm run dev
MSG
