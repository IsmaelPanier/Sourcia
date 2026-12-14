#!/usr/bin/env bash
set -euo pipefail
test -s README.md
git check-ignore -q --no-index .env
if [[ -n "$(git ls-files -- '*.pem' '*.key' '.env' '*/.env' '.env.*' '*/.env.*' ':!.env.example' ':!**/.env.example')" ]]; then
  echo "Fichier de configuration privé ou clé suivi dans Git."
  exit 1
fi
mapfile -d '' -t files < <(git ls-files -z -- '*.php')
for file in "${files[@]}"; do php -l "./$file"; done
if [[ -s ci/test.sh ]]; then
  bash -euo pipefail ci/test.sh
elif (( ${#files[@]} )); then
  echo "Ajouter les tests applicatifs dans ci/test.sh avant de fusionner du PHP."
  exit 1
else
  echo "Initialisation du dépôt uniquement. Aucun test applicatif exécuté."
fi
