export const MAIN_MENU_ACTIONS = Object.freeze([
  Object.freeze(["👤 Профиль", "profile"]),
  Object.freeze(["🛒 Магазин", "shop"]),
  Object.freeze(["🎒 Инвентарь", "inventory"]),
  Object.freeze(["🏆 Достижения", "achievements"]),
  Object.freeze(["🎄 Батл пасс", "pass"]),
  Object.freeze(["📊 Топ игроков", "top"]),
  Object.freeze(["❔ Команды", "help"]),
]);

export function chatAICallbackData(userId, action) {
  const ownerId = String(userId);
  const normalizedAction = String(action || "");
  if (!/^\d{1,20}$/.test(ownerId)) {
    throw new TypeError("A valid Telegram user ID is required for AI settings buttons.");
  }
  if (!/^(toggle_on|toggle_off|models|mode|auto|back|proactive_on|proactive_off|persona|persona:[a-z_]+|model:\d{1,2})$/.test(normalizedAction)) {
    throw new TypeError("Unknown AI settings action.");
  }
  return "gai:" + ownerId + ":" + normalizedAction;
}

export function parseChatAICallback(data) {
  const match = String(data || "").match(/^gai:(\d{1,20}):(toggle_on|toggle_off|models|mode|auto|back|proactive_on|proactive_off|persona|persona:[a-z_]+|model:\d{1,2})$/);
  return match ? { ownerId: match[1], action: match[2] } : null;
}

export function groupStartCommandsText() {
  return "Другие команды здесь: <code>меню</code>, <code>работать</code>, <code>профиль</code>.";
}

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

// Convert callback_data from the archived v7.5 menus to the current
// gm:/gb: formats. Ownership is still verified by the destination handler.
export function normalizeLegacyCallbackData(data) {
  const value = String(data || "");
  let match = value.match(/^menu_(back|shop|limits|perks|ach|updates|ann)_(\d{1,20})$/);
  if (match) {
    const [, section, owner] = match;
    const actions = {
      back: "gm:" + owner + ":home",
      shop: "gb:page:" + owner + ":shop",
      limits: "gb:page:" + owner + ":shop",
      perks: "gb:page:" + owner + ":perks",
      ach: "gm:" + owner + ":achievements",
      updates: "gm:" + owner + ":help",
      ann: "gm:" + owner + ":home",
    };
    return actions[section];
  }

  match = value.match(/^(shop_next|shop_prev|perks_show)_(\d{1,20})$/);
  if (match) {
    const [, action, owner] = match;
    if (action === "shop_next") return "gb:page:" + owner + ":shop";
    if (action === "shop_prev") return "gb:page:" + owner + ":shop";
    return "gb:page:" + owner + ":perks_owned";
  }

  match = value.match(/^buy_(bit|gold|gold10|vip|blue_check)_(\d{1,20})$/);
  if (match) {
    const [, sku, owner] = match;
    return "gb:buy:" + owner + ":" + (sku === "bit" ? "gold_bit" : sku);
  }

  match = value.match(/^buy_limit_(diamond|rubber|backpack)_(\d{1,20})$/);
  if (match) {
    const [, sku, owner] = match;
    return "gb:buy:" + owner + ":" + (sku === "rubber" ? "rubber_band" : sku);
  }

  match = value.match(/^buy_perk_(medallion|lollipop|soda_hat|chef_hat)_(\d{1,20})$/);
  if (match) {
    const [, sku, owner] = match;
    return "gb:buy:" + owner + ":" + sku;
  }

  match = value.match(/^buy_(small_gift|big_gift|iron|foodset|drinkbox|mystery)_(\d{1,20})$/);
  if (match) return "gb:page:" + match[2] + ":shop";

  match = value.match(/^promo_enter_(\d{1,20})$/);
  if (match) return "gm:" + match[1] + ":promo";

  return value;
}
