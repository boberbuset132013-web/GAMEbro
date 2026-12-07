const POINT_PRODUCTS = {
  gold_bit: { title: "0.1 голды", price: 1000, bits: 1 },
  gold: { title: "1.0 голды", price: 10000, bits: 10 },
  gold10: { title: "10.0 голды", price: 100000, bits: 100 },
};

const GOLD_PRODUCTS = {
  vip: { title: "VIP", price: 1200, permanent: true },
  blue_check: { title: "Синяя галочка", price: 5000 },
  diamond: { title: "Алмаз", price: 35, item: true },
  rubber_band: { title: "Резинка", price: 30, item: true, available: false },
  backpack: { title: "Рюкзак", price: 20, item: true },
  medallion: { title: "Медальон", price: 15, item: true, perk: true },
  lollipop: { title: "Леденец", price: 25, item: true, perk: true },
  soda_hat: { title: "Шапка", price: 38, item: true, perk: true },
  chef_hat: { title: "Повар", price: 32, item: true, perk: true },
};

const CATALOG = {
  diamond: { emoji: "💎", title: "Алмаз", description: "VIP на 1 день" },
  rubber_band: { emoji: "🩹", title: "Резинка", description: "3 дня защиты от негативных эффектов (эффекты старых режимов пока не подключены)" },
  backpack: { emoji: "🎒", title: "Рюкзак", description: "+7 слотов на 3 дня" },
  medallion: { emoji: "🏅", title: "Медальон", description: "+18% к награде за работу" },
  lollipop: { emoji: "🍭", title: "Леденец", description: "−8 минут к перезарядке работы" },
  soda_hat: { emoji: "🧢", title: "Шапка", description: "Работа доступна в 2 раза быстрее и +300 к награде" },
  chef_hat: { emoji: "👨‍🍳", title: "Повар", description: "Еда даёт +50🌀 и +15% к выплатам за работу на 10 минут" },
  small_gift_box: { emoji: "🎁", title: "Малый подарок" }, big_gift_box: { emoji: "🎁", title: "Большой подарок" },
  mystery_box: { emoji: "📦", title: "Таинственный бокс" }, iron_box: { emoji: "🧱", title: "Железный ящик" }, drinks_box: { emoji: "🥤", title: "Короб напитков" },
  // Обычные предметы из переданного items.py. Эффекты старого бота здесь не предполагаются.
  bear: { emoji: "🧸", title: "Плюшевый медведь" },
  coffee: { emoji: "☕", title: "Кофе" },
  tea: { emoji: "🍵", title: "Чай с щепоткой везения" },
  beer: { emoji: "🍺", title: "Пивасик" },
  pistol: { emoji: "🔫", title: "Пистолет" },
  chocolate: { emoji: "🍫", title: "Шоколад" },
  lemonade: { emoji: "🥤", title: "Лимонад" },
  coin: { emoji: "🪙", title: "Монета удачи" },
  flashka: { emoji: "💾", title: "Флешка" },
  energy: { emoji: "⚡", title: "Энергетик" },
  clover: { emoji: "🍀", title: "Клевер удачи" },
  laptop: { emoji: "🖥️", title: "Хакерский ноутбук" },
  milkshake: { emoji: "🥛", title: "Молочный коктейль" },
  wand: { emoji: "🪄", title: "Волшебная палочка" },
  heart: { emoji: "❤️", title: "Сердце" },
  dimentor_tea: { emoji: "🍵", title: "«Чай от Диментора?!»" },
  dimentor_food_set: { emoji: "🍽️", title: "Комплект еды Диментора" },
  dimentor_burger: { emoji: "🍔", title: "Бургер Диментора" },
  dimentor_sandwich: { emoji: "🥪", title: "Бутерброд Диментора" },
  dimentor_lunch: { emoji: "🍱", title: "Обед Диментора" },
  dimentor_coffee: { emoji: "☕", title: "Кофе Диментора" },
  dimentor_chocolate: { emoji: "🍫", title: "Шоколадный Диментор" },
  spaghetti: { emoji: "🍝", title: "Спагетти от Диментора" },
  package_items: { emoji: "📦", title: "Пакет предметов" },
  pills_jar: { emoji: "💊", title: "Банка таблеток" },
  mirror: { emoji: "🪞", title: "Зеркало" },
  suspicious_eye: { emoji: "👁️", title: "Подозрительно выглядящий глаз" },
  glasses: { emoji: "👓", title: "Очки" },
  dice_of_fate: { emoji: "🎲", title: "Кость судьбы" },
  crystal_ball: { emoji: "🔮", title: "Хрустальный шар" },
  chaos_potion: { emoji: "🧪", title: "Зелье хаоса" },
  kfc_wings_box: { emoji: "🍗", title: "Бокс крылышек из КФС" },
  first_aid_kit: { emoji: "🧰", title: "Аптечка" },
  yellow_light_jar: { emoji: "🫙", title: "Банка с жёлтым светом" },
  yellow_light_barrel: { emoji: "🛢️", title: "Бочка с жёлтым светом" },
  magnet: { emoji: "🧲", title: "Магнит" },
  pokofon: { emoji: "🎵", title: "Покофон" },
  golden_coin: { emoji: "🪙", title: "Золотая монетка" },
  t_488: { emoji: "", title: "t_488" },
  glitch: { emoji: "", title: "Г▲ИТ4" },
};
const PROMO_ELIGIBLE_ITEMS = new Set(["bear", "coffee", "tea", "chocolate", "lemonade"]);
const BOX_PRODUCTS = { small_gift:{itemId:"small_gift_box",title:"Малый подарок",price:590}, big_gift:{itemId:"big_gift_box",title:"Большой подарок",price:3000}, mystery_box:{itemId:"mystery_box",title:"Таинственный бокс",price:8000}, iron_box:{itemId:"iron_box",title:"Железный ящик",price:1500}, drinks_box:{itemId:"drinks_box",title:"Короб напитков",price:2500}, dimentor_food_set:{itemId:"dimentor_food_set",title:"Комплект еды Диментора",price:3500} };
const BOX_ITEM_TO_SKU = Object.fromEntries(Object.entries(BOX_PRODUCTS).map(([sku,p])=>[p.itemId,sku]));
const IRON_BOX_POOL = ["laptop","milkshake","wand","heart","dimentor_tea"];
const DRINKS_POOL = ["tea","beer","lemonade","coffee","milkshake"];
const MYSTERY_POOL = ["pills_jar","suspicious_eye","dice_of_fate","mirror","crystal_ball","chaos_potion"];
const DIMENTOR_FOOD_WEIGHTS = [["dimentor_burger",25],["dimentor_sandwich",25],["dimentor_lunch",18],["dimentor_coffee",15],["dimentor_chocolate",8],["dimentor_tea",6],["spaghetti",3]];
const EDIBLE_ITEMS = new Set(["beer","chocolate","lemonade","coffee","tea","milkshake","dimentor_tea","dimentor_burger","dimentor_sandwich","dimentor_lunch","dimentor_coffee","dimentor_chocolate","spaghetti"]);

const BASE_SLOTS = 20;
const VIP_EXTRA_SLOTS = 10;
const BACKPACK_EXTRA_SLOTS = 7;
const storeSchemaInitialization = new WeakMap();

export async function ensureStoreSchema(db) {
  let pending = storeSchemaInitialization.get(db);
  if (!pending) {
    pending = initializeStoreSchema(db);
    storeSchemaInitialization.set(db, pending);
  }
  try {
    await pending;
  } catch (error) {
    storeSchemaInitialization.delete(db);
    throw error;
  }
}

async function initializeStoreSchema(db) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS inventory (" +
      "telegram_id TEXT NOT NULL, slot INTEGER NOT NULL, item_id TEXT NOT NULL, " +
      "uses_left INTEGER, expires_at INTEGER, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, " +
      "PRIMARY KEY (telegram_id, slot))",
  ).run();

  await db.prepare(
    "CREATE TABLE IF NOT EXISTS user_perks (" +
      "telegram_id TEXT NOT NULL, perk_id TEXT NOT NULL, " +
      "created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, " +
      "PRIMARY KEY (telegram_id, perk_id))",
  ).run();

  const info = await db.prepare("PRAGMA table_info(users)").all();
  const existing = new Set((info.results || []).map((column) => column.name));
  const additions = [
    ["vip_permanent", "INTEGER NOT NULL DEFAULT 0"],
    ["vip_until", "INTEGER NOT NULL DEFAULT 0"],
    ["blue_check", "INTEGER NOT NULL DEFAULT 0"],
    ["backpack_until", "INTEGER NOT NULL DEFAULT 0"],
    ["rubber_band_until", "INTEGER NOT NULL DEFAULT 0"],
  ];
  for (const [name, definition] of additions) {
    if (!existing.has(name)) {
      await db.prepare("ALTER TABLE users ADD COLUMN " + name + " " + definition).run();
    }
  }

  await db.prepare("CREATE INDEX IF NOT EXISTS idx_inventory_user ON inventory(telegram_id, slot)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_user_perks_user ON user_perks(telegram_id)").run();
  const userInfo = await db.prepare("PRAGMA table_info(users)").all();
  const userColumns = new Set((userInfo.results || []).map((column) => column.name));
  const effectColumns = [
    ["chef_buff_until", "INTEGER NOT NULL DEFAULT 0"],
    ["work_bonus_until", "INTEGER NOT NULL DEFAULT 0"], ["work_bonus_amount", "INTEGER NOT NULL DEFAULT 0"],
    ["work_flat_until", "INTEGER NOT NULL DEFAULT 0"], ["work_flat_amount", "INTEGER NOT NULL DEFAULT 0"],
    ["shop_discount_until", "INTEGER NOT NULL DEFAULT 0"], ["shop_discount_pct", "INTEGER NOT NULL DEFAULT 0"],
  ];
  for (const [name, definition] of effectColumns) {
    if (!userColumns.has(name)) await db.prepare("ALTER TABLE users ADD COLUMN " + name + " " + definition).run();
  }

  // Preserve legacy balances where only the decimal gold column was populated.
  await db.prepare("UPDATE users SET gold_bits = CAST(ROUND(gold * 10) AS INTEGER) WHERE gold_bits = 0 AND gold > 0").run();
}

export function isStoreMessage(text) {
  const value = String(text || "").trim().toLowerCase();
  return value === "магазин" || value === "/shop" || value === "инвентарь" ||
    value === "снять перк" || value === "снять" || value === "отмена" ||
    /^использовать предмет(?:\s+\d+)?$/.test(value) || /^\d+\s+\d+$/.test(value);
}

export async function handleStoreMessage(message, env) {
  const text = String(message?.text || "").trim();
  const normalized = text.toLowerCase();
  if (!isStoreMessage(text)) return false;

  await ensureStoreSchema(env.shop_db);
  const userId = String(message.from.id);
  await ensureStoreUser(env.shop_db, message.from);

  if (normalized === "отмена") {
    const key = "mirror_pending_" + userId;
    const pending = await env.shop_db.prepare("SELECT 1 AS yes FROM app_state WHERE key = ?").bind(key).first();
    if (pending) {
      await env.shop_db.prepare("DELETE FROM app_state WHERE key = ?").bind(key).run();
      await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:message.chat.id,text:"Зеркальная сущность исчезла."});
      return true;
    }
    return false;
  }

  const mirrorSlots = normalized.match(/^(\d+)\s+(\d+)$/);
  if (mirrorSlots) {
    const key = "mirror_pending_" + userId;
    const pending = await env.shop_db.prepare("SELECT value FROM app_state WHERE key = ?").bind(key).first();
    if (!pending) return false;
    let state = null;
    try { state = JSON.parse(pending.value); } catch {}
    if (!state || Number(state.expiresAt || 0) <= Math.floor(Date.now()/1000)) {
      await env.shop_db.prepare("DELETE FROM app_state WHERE key = ?").bind(key).run();
      await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:message.chat.id,text:"⏰ Зеркальная сущность исчезла. Используй зеркало заново."});
      return true;
    }
    const first = Number(mirrorSlots[1]), second = Number(mirrorSlots[2]);
    if (first === second) {
      await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:message.chat.id,text:"Укажи два разных слота."});
      return true;
    }
    const capacity = await getCapacity(env.shop_db,userId);
    if (first < 1 || second < 1 || first > capacity || second > capacity) {
      await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:message.chat.id,text:"Слоты должны быть от 1 до "+capacity+"."});
      return true;
    }
    const rows = await env.shop_db.prepare("SELECT slot,item_id,uses_left FROM inventory WHERE telegram_id=? AND slot IN (?,?)").bind(userId,first,second).all();
    const selected = new Map((rows.results||[]).map(row=>[Number(row.slot),row]));
    const one=selected.get(first), two=selected.get(second);
    if(!one||!two||one.item_id===two.item_id) {
      await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:message.chat.id,text:"Оба слота должны содержать разные предметы."});
      return true;
    }
    const user = await getStoreUser(env.shop_db,userId);
    if(String(user.equipped_item||"")===one.item_id||String(user.equipped_item||"")===two.item_id) {
      await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:message.chat.id,text:"Нельзя копировать экипированный перк."});
      return true;
    }
    const free = await listFreeSlots(env.shop_db,userId,0);
    if(free.length<2) {
      await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:message.chat.id,text:"Нужно минимум 2 свободных слота."});
      return true;
    }
    try {
      await env.shop_db.batch([
        env.shop_db.prepare("INSERT INTO inventory (telegram_id,slot,item_id,uses_left) VALUES (?,?,?,?)").bind(userId,free[0],one.item_id,one.item_id==="pills_jar"?5:null),
        env.shop_db.prepare("INSERT INTO inventory (telegram_id,slot,item_id,uses_left) VALUES (?,?,?,?)").bind(userId,free[1],two.item_id,two.item_id==="pills_jar"?5:null),
        env.shop_db.prepare("DELETE FROM app_state WHERE key = ?").bind(key),
      ]);
    } catch {
      await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:message.chat.id,text:"Не удалось скопировать предметы. Зеркальная сессия сохранена."});
      return true;
    }
    await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:message.chat.id,text:"🪞 Зеркало скопировало предметы:\n"+itemLabel(one.item_id)+" → слот "+free[0]+"\n"+itemLabel(two.item_id)+" → слот "+free[1]});
    return true;
  }

  if (normalized === "магазин" || normalized === "/shop") {
    await showPage(env, message.chat.id, userId, "shop", message.editMessageId);
    return true;
  }
  if (normalized === "инвентарь") {
    await showPage(env, message.chat.id, userId, "inventory", message.editMessageId);
    return true;
  }
  if (normalized === "снять перк" || normalized === "снять") {
    await unequipPerk(env, message.chat.id, userId);
    return true;
  }

  const match = normalized.match(/^использовать предмет\s+(\d+)$/);
  if (!match) {
    await sendTelegram(env.BOT_TOKEN, "sendMessage", {
      chat_id: message.chat.id,
      text: "Использование: использовать предмет N",
    });
    return true;
  }

  await useInventoryItem(env, message.chat.id, userId, Number(match[1]));
  return true;
}

export async function handleStoreCallback(query, env) {
  const data = String(query?.data || "");
  if (!data.startsWith("gb:")) return false;

  const userId = String(query.from?.id || "");
  const parts = data.split(":");
  const ownerId = parts[2];
  if (!ownerId || ownerId !== userId) {
    query._gamebroCallbackAnswered = true;
    await answerCallback(env.BOT_TOKEN, query.id, "Это меню другого игрока.", true);
    return true;
  }
  const chat = query.message?.chat;
  if (!chat?.id) {
    query._gamebroCallbackAnswered = true;
    await answerCallback(env.BOT_TOKEN, query.id, "Не удалось определить чат меню.", true);
    return true;
  }

  // Acknowledge the callback before D1 reads, purchases, or inventory updates.
  query._gamebroCallbackAnswered = true;
  await answerCallback(env.BOT_TOKEN, query.id);
  await ensureStoreSchema(env.shop_db);

  const action = parts[1];
  if (action === "page") {
    await showPage(env, chat.id, userId, parts[3] || "shop", query.message.message_id);
    return true;
  }
  if (action === "buy") {
    const result = await buyProduct(env.shop_db, userId, parts[3]);
    await showPage(env, chat.id, userId, result.page || "shop", query.message.message_id, result.message);
    return true;
  }
  if (action === "use") {
    const result = await useInventoryItem(env, chat.id, userId, Number(parts[3]), true);
    await showPage(env, chat.id, userId, "inventory", query.message.message_id, result || "Готово.");
    return true;
  }
  if (action === "unequip") {
    const result = await unequipPerk(env, chat.id, userId, true);
    await showPage(env, chat.id, userId, "perks", query.message.message_id, result || "Готово.");
    return true;
  }

  await showPage(env, chat.id, userId, "shop", query.message.message_id, "Неизвестное действие.");
  return true;
}

async function ensureStoreUser(db, user) {
  const displayName = [user.first_name, user.last_name].filter(Boolean).join(" ").slice(0, 100) || "Игрок";
  await db.prepare(
    "INSERT OR IGNORE INTO users (telegram_id, username, display_name) VALUES (?, ?, ?)",
  ).bind(String(user.id), user.username || null, displayName).run();
}

async function showPage(env, chatId, userId, page, messageId = null, notice = "") {
  // Old callbacks may still point to the removed "limits" page.
  if (page === "limits") page = "shop";
  const db = env.shop_db;
  const user = await getStoreUser(db, userId);
  const balance = formatNumber(user.balance);
  const goldBits = Number(user.gold_bits || 0);
  const gold = (goldBits / 10).toFixed(1).replace(".", ",");
  const capacity = await getCapacity(db, userId, user);
  let text = "";
  let keyboard = [];

  if (page === "archive") {
    text = "📦 <b>НАБОРЫ И ЯЩИКИ</b>\n\n" +
      "🎁 <b>Малый подарок — 590🌀</b>\n32%: 500–900🌀; 14% медведь; 14% кофе; 11% шоколад; 9% лимонад; 6% монета; 5% флешка; 5% энергетик; 4% клевер.\n\n" +
      "🎁 <b>Большой подарок — 3 000🌀</b>\n28%: 3 800–5 900🌀; 12% чай; 11% пиво; 10% пистолет; 12% лимонад; 7% монета; 6% флешка; 8% энергетик; 6% клевер.\n\n" +
      "🧱 <b>Железный ящик — 1 500🌀</b>\n3 выбора из: ноутбук, молочный коктейль, палочка, сердце, чай Диментора.\n\n" +
      "🥤 <b>Короб напитков — 2 500🌀</b>\n3 выбора из: чай, пиво, лимонад, кофе, молочный коктейль.\n\n" +
      "📦 <b>Таинственный бокс — 8 000🌀</b>\n3 независимых выбора из: банка таблеток (5 использований), глаз, кость судьбы, зеркало, хрустальный шар, зелье хаоса. Повторы возможны.\n\n" +
      "🍽️ <b>Комплект еды Диментора — 3 500🌀</b>\n3 блюда; шансы каждого выбора: бургер 25%, бутерброд 25%, обед 18%, кофе 15%, шоколад 8%, чай Диментора 6%, спагетти 3%.\n\n" +
      "Купи набор, затем открой его из инвентаря. Еду можно применить с перком «Повар»: +50🌀 и +15% к выплатам за работу на 10 минут.";
    keyboard = [
      [btn("⬅️ Магазин", pageData(userId, "shop")), btn("🎒 Инвентарь", pageData(userId, "inventory"))],
      [btn("📋 Главное меню", "gm:" + userId + ":home")],
    ];
  } else if (page === "perks") {
    text = "🏅 <b>ПЕРКИ</b>\n\n" +
      "🏅 Медальон — 1,5 голды\n+18% к награде за работу\n\n" +
      "🍭 Леденец — 2,5 голды\n−8 минут к перезарядке работы\n\n" +
      "🧢 Шапка — 3,8 голды\nРабота в 2 раза быстрее и +300 к награде\n\n" +
      "👨‍🍳 Повар — 3,2 голды\nСъедобный предмет даёт +50🌀 и +15% к выплатам за работу на 10 минут.\n\n" +
      "Можно экипировать только один перк.";
    keyboard = [
      [btn("🏅 Медальон", buyData(userId, "medallion")), btn("🍭 Леденец", buyData(userId, "lollipop"))],
      [btn("🧢 Шапка", buyData(userId, "soda_hat")), btn("👨‍🍳 Повар", buyData(userId, "chef_hat"))],
      [btn("🎽 Мои перки", pageData(userId, "perks_owned"))],
      [btn("⬅️ Магазин", pageData(userId, "shop")), btn("🎒 Инвентарь", pageData(userId, "inventory"))],
      [btn("📋 Главное меню", "gm:" + userId + ":home")],
    ];
  } else if (page === "perks_owned") {
    const owned = await db.prepare("SELECT perk_id FROM user_perks WHERE telegram_id = ? ORDER BY created_at")
      .bind(userId).all();
    const active = user.equipped_item || "";
    const ownedIds = (owned.results || []).map((row) => row.perk_id);
    text = "🎽 <b>МОИ ПЕРКИ</b>\n\n" +
      (ownedIds.length ? ownedIds.map((id) =>
        (id === active ? "✅ " : "▪️ ") + itemLabel(id) + (id === active ? " — экипирован" : "")
      ).join("\n") : "Пока нет купленных перков.") +
      "\n\nНадеть: <code>использовать предмет N</code>\nСнять: <code>снять перк</code>";
    keyboard = [
      [btn("⬅️ Перки", pageData(userId, "perks")), btn("🎒 Инвентарь", pageData(userId, "inventory"))],
      [btn("Снять экипировку", "gb:unequip:" + userId)],
      [btn("📋 Главное меню", "gm:" + userId + ":home")],
    ];
  } else if (page === "inventory") {
    const rows = await db.prepare(
      "SELECT slot, item_id, uses_left, expires_at FROM inventory WHERE telegram_id = ? ORDER BY slot",
    ).bind(userId).all();
    const occupied = new Map((rows.results || []).map((row) => [Number(row.slot), row]));
    const displayCapacity = Math.max(capacity, ...Array.from(occupied.keys(), Number), 0);
    const lines = ["🎒 <b>ТВОЙ ИНВЕНТАРЬ</b> (" + occupied.size + "/" + capacity + ")"];
    if (displayCapacity > capacity) lines.push("⚠ Срок дополнительных слотов истёк. Предметы выше текущего лимита сохранены; используй или освободи эти слоты.");
    for (let slot = 1; slot <= displayCapacity; slot += 1) {
      const row = occupied.get(slot);
      if (!row) {
        lines.push(slot + ". (пусто)");
      } else {
        let suffix = "";
        if (row.uses_left !== null && row.uses_left !== undefined) suffix = " (" + row.uses_left + " использ.)";
        lines.push(slot + ". " + escapeHtml(itemLabel(row.item_id)) + suffix);
        keyboard.push([btn("Использовать слот " + slot, "gb:use:" + userId + ":" + slot)]);
      }
    }
    if (!occupied.size) lines.push("\nПока пусто. Открой магазин, чтобы получить предметы.");
    text = lines.join("\n");
    keyboard.push([btn("🛒 Магазин", pageData(userId, "shop")), btn("🏅 Перки", pageData(userId, "perks"))]);
    keyboard.push([btn("📋 Главное меню", "gm:" + userId + ":home")]);
  } else {
    const permanentVip = Number(user.vip_permanent || 0) === 1;
    const tempVip = Number(user.vip_until || 0) > Math.floor(Date.now() / 1000);
    const check = Number(user.blue_check || 0) === 1;
    text = "🛒 <b>МАГАЗИН GAMEbro 1.0.0</b>\n\n" +
      "💰 Баланс: <b>" + balance + "🌀</b>\n" +
      "💠 Голда: <b>" + gold + "</b> (" + goldBits + " кусочков)\n" +
      "👑 VIP: " + (permanentVip ? "навсегда" : tempVip ? "активен до " + new Date(Number(user.vip_until) * 1000).toLocaleDateString("ru-RU") : "нет") + "\n" +
      "☑️ Синяя галочка: " + (check ? "есть" : "нет") + "\n\n" +
      "💰 <b>Обмен очков на голду</b>\n" +
      "0,1 голды — 1 000🌀\n1 голда — 10 000🌀\n10 голды — 100 000🌀\n\n" +
      "👑 VIP — 120 голды\n☑️ Синяя галочка — 500 голды\n\n" +
      "📦 Покупай подарки, ящики и комплекты ниже. Состав и шансы смотри в «Наборы и ящики».";
    keyboard = [
      [btn("💰 +0,1 голды (1 000)", buyData(userId, "gold_bit"))],
      [btn("💰 +1 голда (10 000)", buyData(userId, "gold"))],
      [btn("💰 +10 голды (100 000)", buyData(userId, "gold10"))],
      [btn("👑 VIP (120 голды)", buyData(userId, "vip"))],
      [btn("☑️ Синяя галочка (500 голды)", buyData(userId, "blue_check"))],
      [btn("💎 Алмаз (3,5)", buyData(userId, "diamond")), btn("🎒 Рюкзак (2,0)", buyData(userId, "backpack"))],
      [btn("🎁 Малый подарок (590🌀)", buyData(userId, "small_gift")), btn("🎁 Большой подарок (3 000🌀)", buyData(userId, "big_gift"))],
      [btn("📦 Таинственный бокс (8 000🌀)", buyData(userId, "mystery_box"))],
      [btn("🧱 Железный ящик (1 500🌀)", buyData(userId, "iron_box")), btn("🥤 Короб напитков (2 500🌀)", buyData(userId, "drinks_box"))],
      [btn("🍽️ Комплект еды (3 500🌀)", buyData(userId, "dimentor_food_set"))],
      [btn("🏅 Перки", pageData(userId, "perks"))],
      [btn("🎒 Инвентарь", pageData(userId, "inventory"))],
      [btn("📋 Наборы и ящики", pageData(userId, "archive"))],
      [btn("📋 Главное меню", "gm:" + userId + ":home")],
    ];
  }

  if (notice) text = escapeHtml(notice) + "\n\n" + text;

  const payload = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    reply_markup: { inline_keyboard: keyboard },
  };
  if (messageId) {
    payload.message_id = messageId;
    try {
      await sendTelegram(env.BOT_TOKEN, "editMessageText", payload);
      return;
    } catch (error) {
      if (!String(error?.message || "").includes("message is not modified")) throw error;
    }
  } else {
    await sendTelegram(env.BOT_TOKEN, "sendMessage", payload);
  }
}

async function buyLegacyBox(db, userId, sku) {
  const product = BOX_PRODUCTS[sku];
  const user = await getStoreUser(db,userId);
  const now = Math.floor(Date.now()/1000);
  const discounted = Number(user.shop_discount_until||0)>now && Number(user.shop_discount_pct||0)>0;
  const price = discounted ? Math.max(1,Math.floor(product.price*(100-Number(user.shop_discount_pct))/100)) : product.price;
  const slot = await firstFreeSlot(db, userId);
  if (!slot) return { ok:false, message:"Инвентарь полон. Освободи слот перед покупкой.", page:"inventory" };
  try {
    const results = await db.batch([
      db.prepare("INSERT INTO inventory (telegram_id,slot,item_id) SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM users WHERE telegram_id=? AND balance>=?)")
        .bind(userId,slot,product.itemId,userId,price),
      db.prepare("UPDATE users SET balance = balance - ? WHERE telegram_id = ? AND balance >= ? AND changes() > 0")
        .bind(price,userId,price),
    ]);
    if (!Number(results[0]?.meta?.changes||0) || !Number(results[1]?.meta?.changes||0))
      return {ok:false,message:"Не хватает очков. Баланс не списан.",page:"shop"};
  } catch (error) {
    console.error("Box purchase failed:",error?.message||"Unknown error");
    return {ok:false,message:"Покупка не прошла. Баланс не списан.",page:"shop"};
  }
  return {ok:true,message:"Куплено: "+product.title+" за "+formatNumber(price)+"🌀"+(discounted?" (скидка "+Number(user.shop_discount_pct)+"%)":"")+" → слот "+slot+". Открой его кнопкой «Использовать».",page:"inventory"};
}

function randomInt(min,max,random=Math.random) { return Math.floor(random()*(max-min+1))+min; }
function pickWeighted(entries,random=Math.random) {
  let roll=random()*entries.reduce((sum,entry)=>sum+entry[1],0);
  for(const [value,weight] of entries){roll-=weight;if(roll<0)return value;}
  return entries[entries.length-1][0];
}
export function rollLegacyBox(sku, random = Math.random) {
  if (sku === "small_gift" || sku === "big_gift") {
    const small = sku === "small_gift";
    const reward = pickWeighted(
      small
        ? [["points",32],["bear",14],["coffee",14],["chocolate",11],["lemonade",9],["coin",6],["flashka",5],["energy",5],["clover",4]]
        : [["points",28],["tea",12],["beer",11],["pistol",10],["lemonade",12],["coin",7],["flashka",6],["energy",8],["clover",6]],
      random,
    );
    return reward === "points"
      ? { points: randomInt(small ? 500 : 3800, small ? 900 : 5900, random), items: [] }
      : { points: 0, items: [reward] };
  }
  const pool = sku === "mystery_box" ? MYSTERY_POOL
    : sku === "iron_box" ? IRON_BOX_POOL
      : sku === "drinks_box" ? DRINKS_POOL : null;
  if (pool) return { points: 0, items: Array.from({ length: 3 }, () => pool[randomInt(0, pool.length - 1, random)]) };
  if (sku === "dimentor_food_set") {
    return { points: 0, items: Array.from({ length: 3 }, () => pickWeighted(DIMENTOR_FOOD_WEIGHTS, random)) };
  }
  return null;
}

async function listFreeSlots(db,userId,exceptSlot) {
  const capacity=await getCapacity(db,userId);
  const rows=await db.prepare("SELECT slot FROM inventory WHERE telegram_id = ? ORDER BY slot").bind(userId).all();
  const occupied=new Set((rows.results||[]).map(row=>Number(row.slot)));
  occupied.delete(Number(exceptSlot));
  const free=[];for(let slot=1;slot<=capacity;slot++)if(!occupied.has(slot))free.push(slot);
  return free;
}
async function openLegacyBox(env,userId,slot,itemId) {
  const db=env.shop_db,sku=BOX_ITEM_TO_SKU[itemId],roll=rollLegacyBox(sku);
  if(!roll)return {ok:false,message:"Неизвестный набор."};
  try {
    if (roll.points > 0) {
      const results=await db.batch([
        db.prepare("UPDATE users SET balance=balance+? WHERE telegram_id=? AND EXISTS (SELECT 1 FROM inventory WHERE telegram_id=? AND slot=? AND item_id=?)").bind(roll.points,userId,userId,slot,itemId),
        db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=?").bind(userId,slot,itemId),
      ]);
      if(!Number(results[1]?.meta?.changes||0))return {ok:false,message:"Набор уже открыт или не найден."};
      return {ok:true,message:"🎉 В наборе было "+formatNumber(roll.points)+"🌀. Награда зачислена."};
    }
    const needed=roll.items.length;
    if (needed === 1) {
      const rewardItem=roll.items[0],uses=rewardItem==="pills_jar"?5:null;
      const result=await db.prepare("UPDATE inventory SET item_id=?,uses_left=?,expires_at=NULL WHERE telegram_id=? AND slot=? AND item_id=?").bind(rewardItem,uses,userId,slot,itemId).run();
      if(!Number(result.meta?.changes||0))return {ok:false,message:"Набор уже открыт или не найден."};
      return {ok:true,message:"🎉 Набор открыт!\\n"+itemLabel(rewardItem)};
    }
    const free=await listFreeSlots(db,userId,0);
    if(free.length<needed)return {ok:false,message:"Для открытия нужно "+needed+" свободных слота. Освободи место и попробуй снова."};
    const statements=[];
    for(let i=0;i<roll.items.length;i++){
      const rewardItem=roll.items[i],uses=rewardItem==="pills_jar"?5:null;
      statements.push(db.prepare(
        "INSERT INTO inventory (telegram_id,slot,item_id,uses_left) SELECT ?,?,?,? WHERE EXISTS (SELECT 1 FROM inventory WHERE telegram_id=? AND slot=? AND item_id=?)",
      ).bind(userId,free[i],rewardItem,uses,userId,slot,itemId));
    }
    statements.push(db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=?").bind(userId,slot,itemId));
    const results=await db.batch(statements);
    if(!Number(results[results.length-1]?.meta?.changes||0))return {ok:false,message:"Набор уже открыт или не найден."};
    if(results.slice(0,-1).some(result=>!Number(result?.meta?.changes||0)))return {ok:false,message:"Не удалось разместить все предметы. Набор сохранён."};
  } catch(error) {
    console.error("Legacy box opening failed:",error?.message||"Unknown error");
    return {ok:false,message:"Не удалось открыть набор. Он сохранён, очки не списаны."};
  }
  return {ok:true,message:"🎉 Набор открыт!\n"+roll.items.map((id,i)=>(i+1)+". "+itemLabel(id)).join("\n")};
}

async function sendUseResult(env,chatId,fromButton,message) {
  if(!fromButton)await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:chatId,text:message});
  return message;
}
async function consumeInventoryItem(db,userId,slot,item) {
  const result=await db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=?").bind(userId,slot,item).run();
  return Number(result.meta?.changes||0)>0;
}
async function applyChefHatEffect(db,userId,now) {
  if(!await hasOwnedPerk(db,userId,"chef_hat"))return false;
  const user=await getStoreUser(db,userId);
  if(String(user.equipped_item||"")!=="chef_hat")return false;
  await db.prepare("UPDATE users SET balance=balance+50,chef_buff_until=MAX(chef_buff_until,?)+600 WHERE telegram_id=?").bind(now,userId).run();
  return true;
}
async function setFlatWorkBonus(db,userId,amount,durationSeconds) {
  const now=Math.floor(Date.now()/1000);
  await db.prepare("UPDATE users SET work_flat_amount=CASE WHEN work_flat_until>? THEN MAX(work_flat_amount,?) ELSE ? END,work_flat_until=MAX(work_flat_until,?) WHERE telegram_id=?")
    .bind(now,amount,amount,now+durationSeconds,userId).run();
}
async function setNextWorkBonus(db,userId,amount,durationSeconds) {
  const now=Math.floor(Date.now()/1000);
  await db.prepare("UPDATE users SET work_bonus_amount=CASE WHEN work_bonus_until>? THEN MAX(work_bonus_amount,?) ELSE ? END,work_bonus_until=MAX(work_bonus_until,?) WHERE telegram_id=?")
    .bind(now,amount,amount,now+durationSeconds,userId).run();
}
async function effectiveWorkCooldown(db,userId,nowMs=Date.now()) {
  const user=await getStoreUser(db,userId);
  const vip=Number(user.vip_permanent||0)===1||Number(user.vip_until||0)>Math.floor(nowMs/1000);
  let cooldown=vip?20*60*1000:30*60*1000;
  let perk=String(user.equipped_item||"");
  if(perk&&!await hasOwnedPerk(db,userId,perk))perk="";
  if(perk==="soda_hat")cooldown=Math.floor(cooldown/2);
  else if(perk==="lollipop")cooldown=Math.max(60*1000,cooldown-8*60*1000);
  return cooldown;
}
async function reduceWorkCooldown(db,userId,seconds) {
  const now=Date.now(),cooldown=await effectiveWorkCooldown(db,userId,now);
  const row=await db.prepare("SELECT last_work_at FROM users WHERE telegram_id=?").bind(userId).first();
  const last=Number(row?.last_work_at||0);
  if(!last||last+cooldown<=now)return false;
  const next=Math.max(last-seconds*1000,now-cooldown);
  await db.prepare("UPDATE users SET last_work_at=? WHERE telegram_id=? AND last_work_at=?").bind(next,userId,last).run();
  return true;
}
async function increaseWorkCooldown(db,userId,seconds) {
  const now=Date.now(),cooldown=await effectiveWorkCooldown(db,userId,now);
  const row=await db.prepare("SELECT last_work_at FROM users WHERE telegram_id=?").bind(userId).first();
  const last=Number(row?.last_work_at||0);
  await db.prepare("UPDATE users SET last_work_at=? WHERE telegram_id=?").bind(last?last+seconds*1000:now+seconds*1000-cooldown,userId).run();
}
async function halveWorkCooldown(db,userId) {
  const now=Date.now(),cooldown=await effectiveWorkCooldown(db,userId,now);
  const row=await db.prepare("SELECT last_work_at FROM users WHERE telegram_id=?").bind(userId).first();
  const last=Number(row?.last_work_at||0);
  if(!last||last+cooldown<=now)return false;
  const remaining=last+cooldown-now;
  const next=now-cooldown+Math.floor(remaining/2);
  await db.prepare("UPDATE users SET last_work_at=? WHERE telegram_id=? AND last_work_at=?").bind(next,userId,last).run();
  return true;
}

async function buyProduct(db, userId, sku) {
  const pointProduct = POINT_PRODUCTS[sku];
  if (pointProduct) {
    const result = await db.prepare(
      "UPDATE users SET balance = balance - ?, gold_bits = gold_bits + ?, " +
      "gold = (gold_bits + ?) / 10.0 WHERE telegram_id = ? AND balance >= ?",
    ).bind(pointProduct.price, pointProduct.bits, pointProduct.bits, userId, pointProduct.price).run();
    if (Number(result.meta?.changes || 0) === 0) {
      return { ok: false, message: "Не хватает очков: нужно " + formatNumber(pointProduct.price) + "🌀.", page: "shop" };
    }
    return { ok: true, message: "Куплено: +" + pointProduct.bits / 10 + " голды.", page: "shop" };
  }

  if (BOX_PRODUCTS[sku]) return await buyLegacyBox(db,userId,sku);
  const product = GOLD_PRODUCTS[sku];
  if (!product) return { ok: false, message: "Товар не найден.", page: "shop" };
  if (product.available === false) return { ok: false, message: "Этот предмет временно отключён.", page: "shop" };

  const user = await getStoreUser(db, userId);
  if (sku === "vip" && Number(user.vip_permanent || 0) === 1) {
    return { ok: false, message: "VIP уже куплен.", page: "shop" };
  }
  if (sku === "blue_check" && Number(user.blue_check || 0) === 1) {
    return { ok: false, message: "Синяя галочка уже есть.", page: "shop" };
  }
  if (product.item) {
    if (product.perk) {
      const owned = await db.prepare("SELECT 1 AS yes FROM user_perks WHERE telegram_id = ? AND perk_id = ?")
        .bind(userId, sku).first();
      if (owned) return { ok: false, message: "Этот перк уже куплен.", page: "perks" };
    }
    const slot = await firstFreeSlot(db, userId);
    if (!slot) return { ok: false, message: "Инвентарь полон. Освободи слот или активируй рюкзак.", page: "inventory" };

    const statements = [
      db.prepare(
        "UPDATE users SET gold_bits = gold_bits - ?, gold = MAX(0, (gold_bits - ?) / 10.0) " +
        "WHERE telegram_id = ? AND gold_bits >= ?",
      ).bind(product.price, product.price, userId, product.price),
      db.prepare(
        "INSERT INTO inventory (telegram_id, slot, item_id) " +
        "SELECT ?, ?, ? WHERE changes() > 0",
      ).bind(userId, slot, sku),
    ];
    if (product.perk) {
      statements.push(db.prepare(
        "INSERT INTO user_perks (telegram_id, perk_id) " +
        "SELECT ?, ? WHERE changes() > 0",
      ).bind(userId, sku));
    }
    try {
      const results = await db.batch(statements);
      if (Number(results[0]?.meta?.changes || 0) === 0 || Number(results[1]?.meta?.changes || 0) === 0) {
        return { ok: false, message: "Недостаточно голды или слот уже занят.", page: product.perk ? "perks" : "shop" };
      }
    } catch {
      return { ok: false, message: "Покупка не прошла. Баланс не списан.", page: product.perk ? "perks" : "shop" };
    }
    return { ok: true, message: "Куплено: " + itemLabel(sku) + " → слот " + slot + ".", page: product.perk ? "perks" : "shop" };
  }

  let sql = "UPDATE users SET gold_bits = gold_bits - ?, gold = MAX(0, (gold_bits - ?) / 10.0)";
  if (sku === "vip") sql += ", vip_permanent = 1";
  if (sku === "blue_check") sql += ", blue_check = 1";
  sql += " WHERE telegram_id = ? AND gold_bits >= ?";
  const result = await db.prepare(sql).bind(product.price, product.price, userId, product.price).run();
  if (Number(result.meta?.changes || 0) === 0) {
    return { ok: false, message: "Не хватает голды: нужно " + (product.price / 10).toFixed(1) + ".", page: "shop" };
  }
  return { ok: true, message: "Покупка завершена: " + product.title + ".", page: "shop" };
}

async function useInventoryItem(env, chatId, userId, slot, fromButton = false) {
  if (!Number.isInteger(slot) || slot < 1) {
    if (!fromButton) await sendTelegram(env.BOT_TOKEN, "sendMessage", { chat_id: chatId, text: "Укажи номер слота: использовать предмет N" });
    return "Неверный номер слота.";
  }
  const db = env.shop_db;
  const row = await db.prepare("SELECT item_id, uses_left FROM inventory WHERE telegram_id = ? AND slot = ?")
    .bind(userId, slot).first();
  if (!row) {
    if (!fromButton) await sendTelegram(env.BOT_TOKEN, "sendMessage", { chat_id: chatId, text: "В этом слоте нет предмета." });
    return "В этом слоте нет предмета.";
  }

  const item = row.item_id;
  const user = await getStoreUser(db, userId);
  const now = Math.floor(Date.now() / 1000);

  if (BOX_ITEM_TO_SKU[item]) {
    const result = await openLegacyBox(env,userId,slot,item);
    if (!result.ok) return await replyUseError(env,chatId,fromButton,result.message);
    if (!fromButton) await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:chatId,text:result.message});
    return result.message;
  }
  if (item === "pills_jar") {
    const changed = await db.prepare("UPDATE inventory SET uses_left = COALESCE(uses_left,5)-1 WHERE telegram_id = ? AND slot = ? AND item_id = ? AND COALESCE(uses_left,5)>0").bind(userId,slot,item).run();
    if (!Number(changed.meta?.changes||0)) return await replyUseError(env,chatId,fromButton,"Банка таблеток пуста.");
    await db.prepare("DELETE FROM inventory WHERE telegram_id = ? AND slot = ? AND item_id = ? AND uses_left <= 0").bind(userId,slot,item).run();
    const reduced = await reduceWorkCooldown(db,userId,10*60);
    return await sendUseResult(env,chatId,fromButton,(reduced?"💊 Таймер работы сокращён на 10 минут.":"💊 Активного таймера работы не было.")+" Осталось использований: "+Math.max(0,Number(row.uses_left ?? 5)-1)+"/5.");
  }
  if (item === "suspicious_eye") {
    const changed = await db.prepare("UPDATE inventory SET item_id = 'glasses', uses_left = NULL WHERE telegram_id = ? AND slot = ? AND item_id = ?").bind(userId,slot,item).run();
    if (!Number(changed.meta?.changes||0)) return await replyUseError(env,chatId,fromButton,"Предмет уже изменился.");
    return await sendUseResult(env,chatId,fromButton,"👁️ Глаз превратился в 👓 очки. Используй их отдельно.");
  }
  if (item === "glasses") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    await setFlatWorkBonus(db,userId,200,20*60);
    return await sendUseResult(env,chatId,fromButton,"👓 +200🌀 к каждой работе на 20 минут.");
  }
  if (item === "dice_of_fate") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    const roll = randomInt(1,6), delta = roll >= 4 ? 1500 : -300;
    await db.prepare("UPDATE users SET balance = MAX(0,balance+?) WHERE telegram_id = ?").bind(delta,userId).run();
    return await sendUseResult(env,chatId,fromButton,roll>=4 ? "🎲 Выпало "+roll+"! +1 500🌀." : "🎲 Выпало "+roll+". −300🌀 (баланс не уходит ниже нуля).");
  }
  if (item === "crystal_ball") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    const predictions=["Ты найдёшь что-то потерянное...","Впереди неожиданная встреча.","Скоро придёт удача, но не туда, где ждёшь.","Кто-то наблюдает за тобой.","Завтра будет лучше, чем вчера.","Не доверяй первому улову."];
    const win=Math.random()<0.20;
    if(win)await db.prepare("UPDATE users SET balance = balance + 500 WHERE telegram_id = ?").bind(userId).run();
    return await sendUseResult(env,chatId,fromButton,"🔮 "+predictions[randomInt(0,predictions.length-1)]+(win?"\n\n✨ +500🌀":"\n\n💨 Шар помутнел."));
  }
  if (item === "chaos_potion") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    const outcomes=["luck","bad_luck","promo","work","nothing"], outcome=outcomes[randomInt(0,outcomes.length-1)];
    if(outcome==="work"){await reduceWorkCooldown(db,userId,15*60);return await sendUseResult(env,chatId,fromButton,"🧪 Хаос приблизил работу: −15 минут к таймеру.");}
    const note=outcome==="luck"?"🧪 Прилив удачи! Эффект удачи старых режимов в GAMEbro не используется.":outcome==="bad_luck"?"🧪 Что-то пошло не так... Негативные эффекты старых режимов в GAMEbro не используются.":outcome==="promo"?"🧪 Промо-эффект старого бота не подключён в GAMEbro.":"🧪 Зелье оказалось водой.";
    return await sendUseResult(env,chatId,fromButton,note);
  }
  if (item === "coffee") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    await reduceWorkCooldown(db,userId,5*60);
    return await sendUseResult(env,chatId,fromButton,"☕ Таймер работы сокращён на 5 минут.");
  }
  if (item === "beer" || item === "milkshake" || item === "chocolate" || item === "lemonade") {
    if (item === "beer") {
      const cooldown = await effectiveWorkCooldown(db,userId);
      const last = await db.prepare("SELECT last_work_at FROM users WHERE telegram_id=?").bind(userId).first();
      if (Number(last?.last_work_at||0)+cooldown>Date.now()) return await replyUseError(env,chatId,fromButton,"🍺 Сначала дождись, пока работа станет доступна. Пиво сохранено.");
    }
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    const config = item==="beer" ? [150,15*60,0] : item==="milkshake" ? [70,15*60,8*60] : item==="chocolate" ? [25,5*60,0] : [15,10*60,6*60];
    if(config[2])await reduceWorkCooldown(db,userId,config[2]);
    await setFlatWorkBonus(db,userId,config[0],config[1]);
    const labels={beer:"🍺 +150🌀 к работе на 15 минут.",milkshake:"🥛 −8 минут к работе и +70🌀 к работе на 15 минут.",chocolate:"🍫 +25🌀 к работе на 5 минут.",lemonade:"🥤 −6 минут к работе и +15🌀 к работе на 10 минут."};
    return await sendUseResult(env,chatId,fromButton,labels[item]);
  }
  if (item === "dimentor_burger" || item === "dimentor_sandwich" || item === "dimentor_lunch" || item === "dimentor_coffee" || item === "dimentor_chocolate" || item === "dimentor_tea") {
    if(item==="dimentor_sandwich" && (!await hasOwnedPerk(db,userId,"chef_hat") || String(user.equipped_item||"")!=="chef_hat"))
      return await replyUseError(env,chatId,fromButton,"Эффект сэндвича требует экипированного перка «Повар». Без него предмет сохранён.");
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    let message="";
    if(item==="dimentor_burger"){await db.prepare("UPDATE users SET balance=balance+500 WHERE telegram_id=?").bind(userId).run();await setNextWorkBonus(db,userId,300,20*60);message="🍔 +500🌀 и +300🌀 к следующей работе на 20 минут.";}
    if(item==="dimentor_sandwich")message="🥪 Бонус промо-шанса из старой версии пока не поддерживается.";
    if(item==="dimentor_lunch"){await reduceWorkCooldown(db,userId,10*60);message="🍱 Таймер работы сокращён на 10 минут.";}
    if(item==="dimentor_coffee"){await reduceWorkCooldown(db,userId,25*60);message="☕ Таймер работы сокращён на 25 минут.";}
    if(item==="dimentor_chocolate"){await setNextWorkBonus(db,userId,1000,15*60);message="🍫 +1 000🌀 к следующей работе на 15 минут.";}
    if(item==="dimentor_tea"){await reduceWorkCooldown(db,userId,8*60);message="🍵 Таймер работы сокращён на 8 минут.";}
    const chef = item === "dimentor_tea" ? false : await applyChefHatEffect(db,userId,now);
    return await sendUseResult(env,chatId,fromButton,message+(chef?"\n👨‍🍳 Повар: +50🌀 и +15% к выплатам на 10 минут.":""));
  }
  if (item === "spaghetti") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    await db.prepare("UPDATE users SET shop_discount_until = MAX(shop_discount_until, ?) + 86400, shop_discount_pct = 15 WHERE telegram_id = ?").bind(now,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🍝 Скидка 15% на покупки наборов и ящиков в магазине на 24 часа.");
  }
  if (item === "laptop") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    await db.prepare("UPDATE users SET balance=balance+500 WHERE telegram_id=?").bind(userId).run();
    return await sendUseResult(env,chatId,fromButton,"🖥️ +500🌀. Эффект удачи старых режимов не используется.");
  }
  if (item === "pistol") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    if(Math.random()<0.5){await db.prepare("UPDATE users SET balance=balance+1000 WHERE telegram_id=?").bind(userId).run();return await sendUseResult(env,chatId,fromButton,"🔫 Удача! +1 000🌀.");}
    await increaseWorkCooldown(db,userId,5*60);
    return await sendUseResult(env,chatId,fromButton,"🔫 Не повезло. Таймер работы увеличен на 5 минут.");
  }
  if (item === "energy") {
    const reduced=await halveWorkCooldown(db,userId);
    if(!reduced)return await replyUseError(env,chatId,fromButton,"⚡ Нет активного таймера работы. Энергетик сохранён.");
    if(!await consumeInventoryItem(db,userId,slot,item))return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    return await sendUseResult(env,chatId,fromButton,"⚡ Оставшееся время до работы уменьшено вдвое.");
  }
  if (item === "flashka") {
    const other=await db.prepare("SELECT item_id FROM inventory WHERE telegram_id=? AND slot<>? AND item_id NOT IN ('medallion','lollipop','soda_hat','chef_hat','diamond','backpack','rubber_band','bear','heart','tea','coin','clover','mirror','package_items','t_488','glitch') ORDER BY RANDOM() LIMIT 1").bind(userId,slot).first();
    if(!other)return await replyUseError(env,chatId,fromButton,"💾 Нет подходящего предмета для копирования. Флешка сохранена.");
    const changed=await db.prepare("UPDATE inventory SET item_id=?,uses_left=NULL,expires_at=NULL WHERE telegram_id=? AND slot=? AND item_id='flashka'").bind(other.item_id,userId,slot).run();
    if(!Number(changed.meta?.changes||0))return await replyUseError(env,chatId,fromButton,"Флешка уже использована.");
    return await sendUseResult(env,chatId,fromButton,"💾 Скопирован предмет: "+itemLabel(other.item_id)+".");
  }
  if (item === "wand") {
    const free=await listFreeSlots(db,userId,slot);
    if(free.length<1)return await replyUseError(env,chatId,fromButton,"🪄 Для волшебной палочки нужно освободить ещё один слот.");
    const pool=Object.keys(CATALOG).filter(id=>!["wand","medallion","lollipop","soda_hat","chef_hat","diamond","backpack","rubber_band","small_gift_box","big_gift_box","mystery_box","iron_box","drinks_box","dimentor_food_set","package_items","t_488","glitch","bear","heart","tea","coin","clover","mirror"].includes(id));
    const rewards=[pool[randomInt(0,pool.length-1)],pool[randomInt(0,pool.length-1)]];
    const results=await db.batch([
      db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id='wand'").bind(userId,slot),
      db.prepare("INSERT INTO inventory (telegram_id,slot,item_id,uses_left) SELECT ?,?,?,? WHERE changes()>0").bind(userId,slot,rewards[0],rewards[0]==="pills_jar"?5:null),
      db.prepare("INSERT INTO inventory (telegram_id,slot,item_id,uses_left) SELECT ?,?,?,? WHERE changes()>0").bind(userId,free[0],rewards[1],rewards[1]==="pills_jar"?5:null),
    ]);
    if(!Number(results[0]?.meta?.changes||0))return await replyUseError(env,chatId,fromButton,"Палочка уже использована.");
    return await sendUseResult(env,chatId,fromButton,"🪄 Волшебная палочка сработала:\n• "+itemLabel(rewards[0])+"\n• "+itemLabel(rewards[1]));
  }
  if (item === "mirror") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Зеркало уже использовано.");
    const key = "mirror_pending_" + userId;
    await db.prepare("INSERT OR REPLACE INTO app_state (key,value) VALUES (?,?)").bind(key,JSON.stringify({expiresAt:now+300})).run();
    return await sendUseResult(env,chatId,fromButton,"🪞 Зеркальная сущность появилась. Напиши два разных номера слотов через пробел (например: 3 7). У тебя 5 минут. Для отмены напиши «отмена».");
  }
  if (item === "bear" || item === "heart" || item === "tea" || item === "coin" || item === "clover") {
    return await replyUseError(env,chatId,fromButton,"Эффект этого предмета был связан с удалёнными режимами старого бота. Предмет сохранён.");
  }
  if (EDIBLE_ITEMS.has(item)) {
    if (!await hasOwnedPerk(db,userId,"chef_hat") || String(user.equipped_item||"")!=="chef_hat")
      return await replyUseError(env,chatId,fromButton,"Эффект этого продукта не подключён к текущим режимам. Предмет сохранён.");
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    await applyChefHatEffect(db,userId,now);
    return await sendUseResult(env,chatId,fromButton,"👨‍🍳 Повар: +50🌀 и +15% к выплатам за работу на 10 минут.");
  }

  if (CATALOG[item]?.description && CATALOG[item].description.startsWith("+7 слотов")) {
    if (Number(user.backpack_until || 0) > now) {
      return await replyUseError(env, chatId, fromButton, "Рюкзак уже активен.");
    }
    const changed = await db.batch([
      db.prepare("UPDATE users SET backpack_until = MAX(backpack_until, ?) + 259200 WHERE telegram_id = ?")
        .bind(now, userId),
      db.prepare("DELETE FROM inventory WHERE telegram_id = ? AND slot = ?").bind(userId, slot),
    ]);
    if (!Number(changed[0]?.meta?.changes || 0)) return "Не удалось активировать рюкзак.";
    if (!fromButton) await sendTelegram(env.BOT_TOKEN, "sendMessage", { chat_id: chatId, text: "🎒 Рюкзак активирован: +7 слотов на 3 дня." });
    return "Рюкзак активирован: +7 слотов на 3 дня.";
  }

  if (item === "diamond") {
    if (Number(user.vip_permanent || 0) === 1) return await replyUseError(env, chatId, fromButton, "У тебя уже постоянный VIP.");
    await db.batch([
      db.prepare("UPDATE users SET vip_until = MAX(vip_until, ?) + 86400 WHERE telegram_id = ?").bind(now, userId),
      db.prepare("DELETE FROM inventory WHERE telegram_id = ? AND slot = ?").bind(userId, slot),
    ]);
    if (!fromButton) await sendTelegram(env.BOT_TOKEN, "sendMessage", { chat_id: chatId, text: "💎 VIP активирован на 1 день." });
    return "VIP активирован на 1 день.";
  }

  if (CATALOG[item]?.description && CATALOG[item].description.startsWith("+18%")) {
    return await equipPerk(env, chatId, userId, slot, item, fromButton);
  }
  if (item === "lollipop" || item === "soda_hat" || item === "chef_hat") {
    return await equipPerk(env, chatId, userId, slot, item, fromButton);
  }

  return await replyUseError(
    env, chatId, fromButton,
    "Эффект этого старого предмета пока не подключён. Предмет оставлен в инвентаре и не потрачен.",
  );
}

async function equipPerk(env, chatId, userId, slot, item, fromButton) {
  const db = env.shop_db;
  const owned = await db.prepare("SELECT 1 AS yes FROM user_perks WHERE telegram_id = ? AND perk_id = ?")
    .bind(userId, item).first();
  if (!owned) return await replyUseError(env, chatId, fromButton, "Этот перк не числится купленным.");
  const user = await getStoreUser(db, userId);
  const old = String(user.equipped_item || "");
  if (old === item) return await replyUseError(env, chatId, fromButton, "Этот перк уже экипирован.");

  const statements = [
    db.prepare("UPDATE users SET equipped_item = ? WHERE telegram_id = ?").bind(item, userId),
  ];
  if (old && await hasOwnedPerk(db, userId, old)) {
    statements.push(db.prepare("UPDATE inventory SET item_id = ?, uses_left = NULL, expires_at = NULL WHERE telegram_id = ? AND slot = ?")
      .bind(old, userId, slot));
  } else {
    statements.push(db.prepare("DELETE FROM inventory WHERE telegram_id = ? AND slot = ?").bind(userId, slot));
  }
  await db.batch(statements);
  const message = "Экипировано: " + itemLabel(item) + (old ? "\nСнят: " + itemLabel(old) : "");
  if (!fromButton) await sendTelegram(env.BOT_TOKEN, "sendMessage", { chat_id: chatId, text: message });
  return message;
}

async function unequipPerk(env, chatId, userId, fromButton = false) {
  const db = env.shop_db;
  const user = await getStoreUser(db, userId);
  const current = String(user.equipped_item || "");
  if (!current) {
    if (!fromButton) await sendTelegram(env.BOT_TOKEN, "sendMessage", { chat_id: chatId, text: "Сейчас перк не экипирован." });
    return "Сейчас перк не экипирован.";
  }
  const slot = await firstFreeSlot(db, userId);
  if (!slot) {
    if (!fromButton) await sendTelegram(env.BOT_TOKEN, "sendMessage", { chat_id: chatId, text: "Нет свободного слота для снятого перка." });
    return "Нет свободного слота для снятого перка.";
  }
  const results = await db.batch([
    db.prepare("UPDATE users SET equipped_item = '' WHERE telegram_id = ? AND equipped_item = ?").bind(userId, current),
    db.prepare("INSERT INTO inventory (telegram_id, slot, item_id) SELECT ?, ?, ? WHERE changes() > 0")
      .bind(userId, slot, current),
  ]);
  const message = Number(results[1]?.meta?.changes || 0) ? "Перк снят: " + itemLabel(current) + " → слот " + slot + "." : "Не удалось снять перк.";
  if (!fromButton) await sendTelegram(env.BOT_TOKEN, "sendMessage", { chat_id: chatId, text: message });
  return message;
}

async function replyUseError(env, chatId, fromButton, message) {
  if (!fromButton) await sendTelegram(env.BOT_TOKEN, "sendMessage", { chat_id: chatId, text: message });
  return message;
}

async function hasOwnedPerk(db, userId, perkId) {
  return Boolean(await db.prepare("SELECT 1 AS yes FROM user_perks WHERE telegram_id = ? AND perk_id = ?")
    .bind(userId, perkId).first());
}

async function getStoreUser(db, userId) {
  const user = await db.prepare(
    "SELECT telegram_id, balance, gold, gold_bits, equipped_item, vip_permanent, vip_until, " +
    "blue_check, backpack_until, rubber_band_until, chef_buff_until, work_bonus_until, work_bonus_amount, " +
    "work_flat_until, work_flat_amount, shop_discount_until, shop_discount_pct FROM users WHERE telegram_id = ?",
  ).bind(userId).first();
  if (!user) throw new Error("Player profile does not exist.");
  return user;
}

async function getCapacity(db, userId, userSnapshot = null) {
  const user = userSnapshot || await getStoreUser(db, userId);
  const now = Math.floor(Date.now() / 1000);
  const vip = Number(user.vip_permanent || 0) === 1 || Number(user.vip_until || 0) > now;
  const backpack = Number(user.backpack_until || 0) > now;
  return BASE_SLOTS + (vip ? VIP_EXTRA_SLOTS : 0) + (backpack ? BACKPACK_EXTRA_SLOTS : 0);
}

async function firstFreeSlot(db, userId) {
  const capacity = await getCapacity(db, userId);
  const result = await db.prepare("SELECT slot FROM inventory WHERE telegram_id = ? ORDER BY slot")
    .bind(userId).all();
  const used = new Set((result.results || []).map((row) => Number(row.slot)));
  for (let slot = 1; slot <= capacity; slot += 1) {
    if (!used.has(slot)) return slot;
  }
  return null;
}

function itemLabel(itemId) {
  const item = CATALOG[itemId];
  if (item) return item.emoji + " " + item.title;
  return "📦 " + String(itemId).replace(/_/g, " ");
}

export async function redeemPromoReward(db, userId, code, now = Math.floor(Date.now() / 1000)) {
  const normalized = String(code || "").trim().toUpperCase();
  const promo = await db.prepare(
    "SELECT reward_item, expires_at FROM promo_codes WHERE code = ?",
  ).bind(normalized).first();

  if (!promo) return { ok: false, reason: "not_found", message: "Промокод не найден." };
  if (Number(promo.expires_at || 0) <= now) {
    return { ok: false, reason: "expired", message: "Срок действия промокода истёк." };
  }

  const itemId = String(promo.reward_item || "");
  if (!PROMO_ELIGIBLE_ITEMS.has(itemId) || !CATALOG[itemId]) {
    return { ok: false, reason: "invalid_reward", message: "Награда этого промокода временно недоступна." };
  }

  const alreadyUsed = await db.prepare(
    "SELECT 1 AS yes FROM promo_redemptions WHERE code = ? AND telegram_id = ?",
  ).bind(normalized, userId).first();
  if (alreadyUsed) {
    return { ok: false, reason: "already_used", message: "Ты уже активировал этот промокод." };
  }

  const slot = await firstFreeSlot(db, userId);
  if (!slot) {
    return { ok: false, reason: "inventory_full", message: "Инвентарь заполнен. Освободи слот и попробуй ещё раз." };
  }

  const inserted = await db.prepare(
    "INSERT OR IGNORE INTO promo_redemptions (code, telegram_id, redeemed_at) " +
    "SELECT ?, ?, ? WHERE EXISTS (SELECT 1 FROM promo_codes WHERE code = ? AND expires_at > ?)",
  ).bind(normalized, userId, now, normalized, now).run();

  if (Number(inserted.meta?.changes || 0) === 0) {
    const used = await db.prepare(
      "SELECT 1 AS yes FROM promo_redemptions WHERE code = ? AND telegram_id = ?",
    ).bind(normalized, userId).first();
    return used
      ? { ok: false, reason: "already_used", message: "Ты уже активировал этот промокод." }
      : { ok: false, reason: "expired", message: "Срок действия промокода истёк." };
  }

  try {
    await db.prepare(
      "INSERT INTO inventory (telegram_id, slot, item_id) VALUES (?, ?, ?)",
    ).bind(userId, slot, itemId).run();
  } catch (error) {
    await db.prepare(
      "DELETE FROM promo_redemptions WHERE code = ? AND telegram_id = ?",
    ).bind(normalized, userId).run();
    throw error;
  }

  return { ok: true, item: itemLabel(itemId), slot };
}

function btn(text, callback_data) {
  return { text, callback_data };
}
function pageData(userId, page) {
  return "gb:page:" + userId + ":" + page;
}
function buyData(userId, sku) {
  return "gb:buy:" + userId + ":" + sku;
}

async function sendTelegram(token, method, payload) {
  const response = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Telegram returned an unreadable response.");
  }
  if (!response.ok || result?.ok !== true) {
    throw new Error("Telegram " + method + " failed: " + (result?.description || response.status));
  }
  return result.result;
}

async function answerCallback(token, callbackId, text = "", alert = false) {
  await sendTelegram(token, "answerCallbackQuery", {
    callback_query_id: callbackId,
    text: String(text).slice(0, 190),
    show_alert: Boolean(alert),
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}
function formatNumber(value) {
  return Number(value || 0).toLocaleString("ru-RU");
}
