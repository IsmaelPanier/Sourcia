# Sourcia · Assistant documentaire

Projet Web 2A — EPITA. Chaque utilisateur pose des questions sur ses documents et peut vérifier les passages utilisés dans la réponse.

## Équipe et relecture

Les contributions détaillées et le circuit de relecture restent à confirmer en équipe. Chacun utilise son propre compte GitHub.

| Membre | Responsabilité | Contribution IA | Relit le travail de |
| --- | --- | --- | --- |
| Ismael Panier (@IsmaelPanier) | Intelligence artificielle (RAG) | Vectorisation, recherche des passages et génération des réponses sourcées | Ryme |
| Hans Hookoom (@HansHookoom) | Backend, API, SQL et authentification | Isolation des documents par propriétaire avant la recherche | Ismael |
| Ryme Lehna (@Rymuu) | Frontend, connexion, documents et conversation | Affichage des réponses et des références | Hans |

## Production et accès

- Dépôt commun privé [IsmaelPanier/Sourcia](https://github.com/IsmaelPanier/Sourcia), branche principale `main`.
- Adresse HTTPS du VPS de démonstration **à renseigner avant le développement**.
- Déploiement proposé à Ismael, avec Hans en relais. Chacun doit pouvoir remettre en ligne la même révision avec son propre accès.
- [ ] Confirmer que le trinôme et le professeur peuvent ouvrir le dépôt et son historique.
- [ ] Transmettre au professeur le lien GitHub, l’adresse HTTPS et la répartition confirmée avant de coder.
- [ ] Tester le relais sur le VPS. Le second opérateur redéploie la version validée puis vérifie le parcours ci-dessous et consigne le SHA et le résultat.

## Premier test commun

1. Créer deux comptes de test distincts, Alice et Bruno.
2. Alice dépose `procedure.txt` contenant « Le justificatif doit être envoyé dans les 30 jours suivant la dépense. »
3. Alice demande « Quel est le délai pour envoyer mon justificatif ? ». Attendre « 30 jours » avec une référence vérifiable à `procedure.txt` et au passage 1.
4. Bruno pose la même question sans avoir déposé de document. Attendre une indication de sources insuffisantes, sans extrait, nom de fichier ou lien appartenant à Alice.
5. Le relecteur note dans la pull request la révision, le résultat observé et la preuve qu’il expliquera en soutenance.

## Premier jalon · H0 à H1

- Web — lancer le site en HTTPS et préparer les deux comptes.
- Données — fixer le schéma SQL, vectoriser le passage et vérifier la dimension du vecteur.
- IA — interroger le modèle sur ce passage connu et vérifier la réponse sourcée. Garder la clé côté serveur dans un fichier `.env` exclu de Git.

Format proposé pour un passage interne : `{"owner_id":1,"document_id":42,"source":"procedure.txt","passage":1,"text":"…"}`. Le serveur déduit le propriétaire de la session et filtre avant le classement. La réponse expose `answer` et `sources`, chaque source identifiant le document et le passage.

## Du changement à la production

Créer une branche par tâche, ouvrir une pull request vers `main` puis attendre les contrôles et la relecture d’un autre membre. Celui-ci teste aussi le code généré par IA. Déployer uniquement la révision validée après fusion. Ne jamais déposer de clé, mot de passe ou document privé dans Git.

## Lancer le projet en local

Prérequis : Docker et Docker Compose. PHP et Node ne sont pas nécessaires sur la machine, tout tourne dans les conteneurs.

### Installation et mise à jour

```bash
git clone git@github.com:IsmaelPanier/Sourcia.git
cd Sourcia
./setup.sh
```

Le script se relance sans risque, par exemple après un `git pull` : il ne supprime rien et ne remplace jamais un `.env` existant. Il vérifie Docker, crée le `.env` s'il manque, construit l'image avec votre UID, attend que la base soit prête, installe les dépendances, génère la clé si elle manque et applique les nouvelles migrations.

### Au quotidien

```bash
docker compose up -d      # démarre web, db et mailpit
./run npm run dev         # Vite, à laisser ouvert dans un terminal
docker compose stop       # arrête tout, la base est conservée
```

Toute commande PHP, Composer, npm ou Artisan passe par `./run`, qui l'exécute dans le conteneur `web` avec le bon utilisateur. Exemples : `./run php artisan migrate`, `./run composer require <paquet>`, `./run npm install <paquet>`.

Après une modification du Dockerfile, relancer `./setup.sh` pour reconstruire l'image avec le bon UID.

### Adresses

| Service | Adresse |
| --- | --- |
| Site | http://localhost:8000 |
| Mails de dev (Mailpit) | http://localhost:8025 |
| MariaDB (outil SQL) | `127.0.0.1:3307`, base `sourcia`, utilisateur `sourcia`, mot de passe `sourcia` |

### Tests

```bash
bash ci/test.sh
```

Arrêter Vite avant : le script réinstalle `node_modules/`. Il lance Pint, PHPStan et les tests, comme la CI.

Ne jamais utiliser `docker compose down -v` : l'option `-v` supprime la base de données.

### Comptes de test

`./setup.sh` crée deux comptes déjà vérifiés, pour le premier test commun : `alice@sourcia.test` et `bruno@sourcia.test`, mot de passe `password`. Pour le développement uniquement : jamais sur le VPS de production avec ce mot de passe.
