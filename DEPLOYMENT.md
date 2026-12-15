# MarginBridge – Ubuntu 24.04 VPS Telepítés

1. PostgreSQL adatbázis: `CREATE USER marginbridge WITH PASSWORD '...'; CREATE DATABASE marginbridge_prod OWNER marginbridge;`
2. Klónozás: `git clone https://github.com/BaloghDominikAdam/marginbridge.git /var/www/marginbridge`
3. Környezet: `cp .env.example .env && composer install --no-dev --optimize-autoloader && php artisan key:generate`
4. Adatbázis & Build: `php artisan migrate --force && npm ci && npm run build`
5. Frissítésekhez használd a `./deploy.sh` szkriptet.
