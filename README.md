# GAMEbro — первая версия

Минимальный Telegram-бот на Cloudflare Workers + D1.

## Команды
- `работать` / `фарма` — начисляет 120–300 🌀; задержка 30 минут.
- `профиль` / `мой профиль` — показывает имя, username, баланс, золото, число выполненных работ и описание.
- Игрок автоматически добавляется в базу при первом вызове одной из команд.

Другие системы пока не добавлены.

## Файлы
- `src/index.js` — Cloudflare Worker и обработчики Telegram.
- `schema.sql` — таблица игроков для D1.

## Настройка Cloudflare
1. В Worker `mybot` нужен Secret `BOT_TOKEN` с токеном Telegram.
2. D1 binding должен называться строго `shop_db` и ссылаться на базу `shop-db`.
3. Выполни `schema.sql` в Cloudflare Dashboard → D1 → `shop-db` → Console.
4. Укажи `src/index.js` как entry point или перенеси его содержимое в редактор Worker.
5. После публикации настрой webhook. Не публикуй URL, содержащий настоящий токен:

```text
https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://mybot.boberbuset132013.workers.dev/telegram
```

Для дополнительной защиты создай Secret `TELEGRAM_WEBHOOK_SECRET` и установи webhook с параметром `secret_token`. Если Secret задан, Worker проверяет заголовок Telegram. Если его нет, маршрут пока принимает POST без этой проверки.

## Параметры
В начале `src/index.js`:
- `WORK_COOLDOWN_MS` — задержка между работами.
- `WORK_REWARD_MIN` / `WORK_REWARD_MAX` — диапазон награды.

Значения 30 минут и 120–300 🌀 — стартовые настройки.
