# GAMEbro

Telegram-бот на Cloudflare Workers + D1. Код рассчитан на Worker с именем mybot.

## Команды первой версии

- Работать или фарма — начисляет 120–300 🌀; повторная работа доступна через 30 минут.
- Профиль или мой профиль — показывает имя, username, баланс, золото и число выполненных работ.

Игрок создаётся в базе при первом использовании одной из этих команд. Другие игровые системы в этой версии не подключены.

## Структура проекта

- src/index.js — обработчик Cloudflare Worker и Telegram webhook.
- schema.sql — таблица игроков для D1.
- package.json — скрипты проекта и Wrangler для локального запуска/публикации.
- .gitignore — исключает локальные файлы и секреты из Git.

## Настройка Cloudflare

### 1. Worker и GitHub

Подключи репозиторий boberbuset132013-web/GAMEbro к Worker mybot, ветка — main.

Для Workers Builds:
- Root directory: пусто (корень репозитория).
- Build command: пусто.
- Deploy command: npx wrangler deploy (стандартное значение).

В репозитории пока намеренно нет готового Wrangler-конфига с выдуманным database_id: Cloudflare должен создать/подтянуть конфигурацию для уже существующего Worker и его реального D1 binding. Если Cloudflare откроет автоматический Pull Request с конфигурацией, проверь, что там указаны name = "mybot", main = "src/index.js" и D1 binding с именем shop_db, затем слей этот PR в main.

### 2. Runtime secret и D1

В настройках Worker должны быть:
- Secret BOT_TOKEN — токен Telegram-бота.
- D1 binding с именем строго shop_db, указывающий на базу shop-db.

Не добавляй токен в GitHub, исходный код или сообщения.

### 3. Создание таблицы

Открой Cloudflare Dashboard → D1 → shop-db → Console и выполни содержимое файла schema.sql. Запрос можно выполнять повторно: используется CREATE TABLE IF NOT EXISTS.

### 4. Webhook Telegram

После успешной публикации установи webhook на адрес:

https://mybot.boberbuset132013.workers.dev/telegram

Используй метод setWebhook Telegram Bot API. Не публикуй и не отправляй кому-либо URL запроса, если в нём присутствует настоящий токен. Если в Worker создан Secret TELEGRAM_WEBHOOK_SECRET, при установке webhook передай то же значение в параметре secret_token. Если Secret не создан, дополнительная проверка webhook-секрета отключена.

## Проверка

Открой адрес Worker и путь /health:

https://mybot.boberbuset132013.workers.dev/health

Успешный ответ должен содержать "ok": true и "database": "connected". Если возвращается database: "not_ready", сначала проверь выполнение schema.sql и binding shop_db.

После этого отправь боту команду работать, затем профиль. Команда работы повторно сработает только после окончания 30-минутной задержки.

## Локальная проверка

Установи Node.js LTS, затем из корня проекта выполни:

    npm install
    npm run check

Для локального запуска Worker нужна конфигурация Cloudflare с реальным D1 binding и локальные secrets в файле .dev.vars. Файл .dev.vars игнорируется Git и не должен загружаться в репозиторий.
