#!/usr/bin/env bash
# Tests applicatifs Sourcia, lancés par ci/verify.sh (CI GitHub) ou à la main.
# Tout s'exécute dans l'image Docker de dev : même PHP, Node et extensions que l'équipe.
set -euo pipefail

IMAGE=sourcia-ci

# Construit l'image avec l'UID de la machine, pour que les fichiers créés lui appartiennent
docker build -q -t "$IMAGE" \
  --build-arg UID="$(id -u)" \
  --build-arg GID="$(id -g)" \
  docker/app

# Lance une commande dans un conteneur jetable, avec le projet monté
run() {
  docker run --rm -u app -v "$PWD":/var/www/html -w /var/www/html "$IMAGE" "$@"
}

# Dépendances PHP
run composer install --no-interaction --prefer-dist --no-progress

# .env de test : créé seulement s'il n'existe pas (ne touche jamais un .env existant)
if [[ ! -f .env ]]; then
  cp .env.example .env
  run php artisan key:generate --ansi
fi

# Dépendances JS (versions exactes du package-lock.json) et compilation du front
run npm ci
run npm run build

# Formatage (Pint), analyse statique (PHPStan) et tests
run composer test
