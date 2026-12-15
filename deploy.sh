#!/usr/bin/env bash
set -euo pipefail

cd /var/www/marginbridge
php artisan down --retry=60 || true
trap 'php artisan up || true' EXIT

git pull --ff-only origin main
composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan queue:restart || true
sudo systemctl reload php8.4-fpm
php artisan up
