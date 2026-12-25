# Запуск в Docker на сервере

Репозиторий: `/opt/lending-en`. Существующий Nginx сервера продолжает обслуживать 80/443.

```sh
cd /opt/lending-en
git pull --ff-only
docker compose version
ss -ltnp 'sport = :18081'
```

Если порт 18081 свободен:

```sh
docker compose up -d --build
docker compose ps
curl -f http://127.0.0.1:18081/healthz
curl -I http://127.0.0.1:18081/
```

Docker собирает Node.js-приложение, выполняет тесты и TypeScript-проверку, затем копирует только сборку в Nginx-образ. Node.js на хосте не требуется. Порт опубликован на loopback, а не на внешнем интерфейсе. Домен и TLS настраиваются в существующем Nginx хоста.

Для другого свободного порта задайте `LENDING_PORT` в `.env` (например, `LENDING_PORT=18082`), перезапустите Compose и используйте тот же порт в конфиге Nginx хоста.

В блоке выбранного домена хостовый Nginx должен передавать запросы:

```nginx
location / {
    proxy_pass http://127.0.0.1:18081;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Это фрагмент для существующего server-блока, а не полный конфиг. Перед изменением нужно проверить конфиг домена и сохранить его копию. Сохраняйте имеющиеся настройки сертификатов, HTTPS и ACME. После изменения: `nginx -t && systemctl reload nginx`.

Обновление сайта:

```sh
cd /opt/lending-en
git pull --ff-only
docker compose up -d --build
```

Не выполняйте `docker compose down` перед обновлением: сборка может идти при работающем старом контейнере. При замене одного контейнера возможен короткий перерыв.

Диагностика:

```sh
docker compose ps
docker compose logs --tail=100 web
```

Форма остаётся демонстрационной и не отправляет заявки.
