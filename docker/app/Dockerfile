# Image de développement Sourcia
# PHP 8.4 + Apache (comme la prod Debian 13) + Node (Vite appelle PHP via Wayfinder)

FROM node:24-trixie-slim AS node

FROM php:8.4-apache-trixie

# UID/GID de l'utilisateur hôte, pour que les fichiers créés lui appartiennent
ARG UID=1000
ARG GID=1000

# Extensions PHP : MariaDB, zip (Composer), intl (Laravel)
RUN apt-get update \
    && apt-get install -y --no-install-recommends git unzip libzip-dev libicu-dev \
    && docker-php-ext-install pdo_mysql zip intl \
    && rm -rf /var/lib/apt/lists/*

# Réglages PHP : mémoire (PHPStan) et taille des fichiers déposés
COPY php.ini /usr/local/etc/php/conf.d/sourcia.ini

# Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Node et npm, copiés depuis l'image officielle Node
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# Apache sert uniquement le dossier public/ de Laravel, avec la réécriture d'URL
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf \
    && a2enmod rewrite

# Utilisateur "app" avec l'UID de l'hôte : Apache et les commandes tournent avec lui
RUN groupadd -g ${GID} app && useradd -m -u ${UID} -g app app
ENV APACHE_RUN_USER=app
ENV APACHE_RUN_GROUP=app

WORKDIR /var/www/html
