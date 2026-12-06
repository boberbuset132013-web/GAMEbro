# GAMEbro

Telegram-бот на Cloudflare Workers + D1. Worker name: `mybot`.

## Команды первой версии

- `работать` или `фарма` — начисляет 120–300 🌀; повторная работа доступна через 30 минут.
- `профиль` или `мой профиль` — показывает имя, username, баланс, золото и число выполненных работ.

Игрок создаётся в базе при первом использовании одной из этих команд. Другие игровые системы в этой версии не подключены.

## Структура

- `src/index.js` — Worker и Telegram webhook.
- `schema.sql` — схема таблицы игроков.
- `wrangler.jsonc` — имя Worker, точка входа и D1 binding.
- `package.json` — скрипты и Wrangler.
- `.gitignore` — исключает локальные секреты из Git.

## Cloudflare

Workers Builds должны использовать:
- Branch: `main`
- Root directory: `/`
- Build command: пусто
- Deploy command: `npx wrangler deploy`

Файл `wrangler.jsonc` указывает Wrangler запускать именно `src/index.js`. Без этого файла Wrangler не знает точку входа Worker.

В конфигурации объявлен D1 binding с именем `shop_db` и названием базы `shop-db`. Wrangler 4 поддерживает автоматическое создание D1-ресурса при deploy, если для него не указан ID. Проверь в Cloudflare Dashboard → D1, какая база фактически связана с Worker после публикации.

В настройках Worker должен быть Secret `BOT_TOKEN` — токен Telegram-бота. Не добавляй токен в GitHub или исходный код. `keep_vars` включён, чтобы сохранить обычные переменные, заданные в Dashboard; секреты Wrangler не удаляет при обычном deploy.

## Инициализация базы

После того как база `shop-db` доступна в Cloudflare D1, открой её Console и выполни содержимое `schema.sql`. Это создаст таблицу `users`.

## Установка Telegram webhook через Cloudflare

Прямые запросы с компьютера к api.telegram.org не нужны. Worker сам вызывает Telegram API со своей стороны.

1. В Cloudflare Worker mybot → Settings → Variables and Secrets добавь Secret с именем WEBHOOK_SETUP_KEY и придумай длинное случайное значение.
2. Убедись, что Secret BOT_TOKEN уже существует в Worker.
3. После публикации нового кода отправь POST-запрос только на адрес Worker: /admin/setup-webhook. Передай WEBHOOK_SETUP_KEY в заголовке X-Setup-Key.
4. Worker сам вызовет Telegram setWebhook и getWebhookInfo и вернёт статус установки.

Не публикуй WEBHOOK_SETUP_KEY или BOT_TOKEN. После успешной установки WEBHOOK_SETUP_KEY можно удалить из Secrets и убрать маршрут настройки отдельным коммитом.

## Telegram webhook

После успешной публикации установи webhook на:

`https://mybot.boberbuset132013.workers.dev/telegram`

Используй Telegram Bot API `setWebhook`. Не публикуй URL запроса с настоящим токеном. Если задан Secret `TELEGRAM_WEBHOOK_SECRET`, установи webhook с таким же `secret_token`; иначе дополнительная проверка webhook-секрета отключена.

## Проверка

Открой:

`https://mybot.boberbuset132013.workers.dev/health`

Успешный ответ содержит `"ok": true` и `"database": "connected"`. Если ответ содержит `"database": "not_ready"`, проверь D1 binding `shop_db` и выполни `schema.sql`.

## Локальные команды

```bash
npm install
npm run check
```

Для локального запуска потребуется Cloudflare-конфигурация и локальные секреты в `.dev.vars`. Этот файл исключён из Git.
