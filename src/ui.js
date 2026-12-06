export const MAIN_MENU_ACTIONS = Object.freeze([
  Object.freeze(["👤 Профиль", "profile"]),
  Object.freeze(["🛒 Магазин", "shop"]),
  Object.freeze(["🎒 Инвентарь", "inventory"]),
  Object.freeze(["🏆 Достижения", "achievements"]),
  Object.freeze(["📊 Топ игроков", "top"]),
  Object.freeze(["❔ Помощь", "help"]),
]);

export function mainMenuKeyboard(userId) {
  const ownerId = String(userId);
  if (!/^\d{1,20}$/.test(ownerId)) {
    throw new TypeError("A valid Telegram user ID is required for menu buttons.");
  }
  const rows = [];
  for (let index = 0; index < MAIN_MENU_ACTIONS.length; index += 2) {
    rows.push(MAIN_MENU_ACTIONS.slice(index, index + 2).map(([text, action]) => ({
      text,
      callback_data: "gm:" + ownerId + ":" + action,
    })));
  }
  return { reply_markup: { inline_keyboard: rows } };
}
