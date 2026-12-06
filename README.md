# GAMEbro

Telegram-бот на Cloudflare Workers + D1. Worker name: `mybot`.

## Команды

- `работать` или `фарма` — случайный результат «ЗАЧЁТ / НЕЗАЧЁТ». При зачёте начисляется 300–400 🌀, бонус 500 🌀 и 1–100 кровавых кристаллов. Следующая попытка доступна через 30 минут.
- `профиль` или `мой профиль` — показывает баланс, голд, кровавые кристаллы, экипировку, описание, рыбалку и достижения.
- `топ бота` или `топ` — рейтинг до 10 игроков по балансу.
- `кубы` или `кубик` — бесплатный бросок двух кубиков без ставок и денежных наград.
- `мой id` или `id` — показывает твой Telegram ID, чтобы указать владельца для роли создателя.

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

В настройках Worker должны быть Secret `BOT_TOKEN` и binding D1 `shop_db`. Не добавляй токен в GitHub или исходный код.

Чтобы в профиле отображалась роль создателя, задай обычную переменную Worker `CREATOR_TELEGRAM_ID` со своим числовым Telegram ID. Без неё профиль показывает роль «Игрок».

## Webhook

Webhook: `https://mybot.boberbuset132013.workers.dev/telegram`.

Для установки webhook Worker использует защищённый маршрут `POST /admin/setup-webhook` и Secret `WEBHOOK_SETUP_KEY`. Сам Worker обращается к Telegram API; прямые запросы с компьютера к Telegram API не требуются.

## Проверка

Открой `https://mybot.boberbuset132013.workers.dev/health`. Успешный ответ содержит `"ok": true` и `"database": "connected"`.
