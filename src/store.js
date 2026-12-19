import { BOXES, useFishingInventoryItem, fishingItemLabel } from "./fishing.js";
import { ensureBattlePassSchema, recordBattlePassActivity } from "./battlepass.js";
const POINT_PRODUCTS = {
  gold_bit: { title: "0.1 голды", price: 1000, bits: 1 },
  gold: { title: "1.0 голды", price: 10000, bits: 10 },
  gold10: { title: "10.0 голды", price: 100000, bits: 100 },
};

const GOLD_PRODUCTS = {
  vip: { title: "VIP", price: 1200, permanent: true },
  blue_check: { title: "Синяя галочка", price: 5000 },
  rubber_band: { title: "Резинка", price: 30, item: true, available: false },
  medallion: { title: "Медальон", price: 15, item: true, perk: true },
  lollipop: { title: "Леденец", price: 25, item: true, perk: true },
  soda_hat: { title: "Шапка", price: 38, item: true, perk: true },
  chef_hat: { title: "Повар", price: 32, item: true, perk: true },
};

const CATALOG = {
  diamond: { emoji: "💎", title: "Алмаз", description: "VIP на 1 день" },
  rubber_band: { emoji: "🩹", title: "Резинка", description: "3 дня защиты от плохих эффектов; проигрыш в рулетке блокирует игру только на 2 минуты." },
  backpack: { emoji: "🎒", title: "Рюкзак", description: "+7 слотов на 3 дня" },
  battlepass_bag: { emoji: "🎁", title: "Мешок с подарками", description: "+10 слотов в инвентаре на 15 дней. После окончания срока оставшиеся предметы заворачиваются в подарок." },
  battlepass_icicle: { emoji: "🧊", title: "Сосулька", description: "10 использований: +200 к следующей работе, затем ×2 ко всей награде." },
  battlepass_dimentor_cookies: { emoji: "🍪", title: "Имбирные печеньки Диментора", description: "Снимают кулдаун работы; +50% удачи на 24 часа и +500 к каждой работе на 24 часа." },
  medallion: { emoji: "🏅", title: "Медальон", description: "+18% к выплате за работу" },
  lollipop: { emoji: "🍭", title: "Леденец", description: "−8 минут к работе, +15 процентных пунктов к шансу промокода и +100🌀 к выигрышам в играх." },
  soda_hat: { emoji: "🧢", title: "Шапка", description: "Работа доступна в 2 раза быстрее и +300 к награде" },
  chef_hat: { emoji: "👨‍🍳", title: "Повар", description: "После съедобного предмета: +50🌀 и +15% к выплатам за работу на 10 минут" },
  moon_medallion: { emoji: "🌕", title: "Медальон тыквенной луны", description: "+500🌀 к работе, −5 минут к перезарядке и +20% удачи." },
  golden_coin: { emoji: "🪙", title: "Золотая монетка", description: "Экипируемый предмет: −12% к покупкам в магазине и +250🌀 к работе." },
  // Обычные предметы и их восстановленные эффекты из старого кода.
  bear: { emoji: "🧸", title: "Плюшевый медведь", description: "Возвращает в игру после поражения в рулетке и снимает блокировку." },
  coffee: { emoji: "☕", title: "Кофе", description: "−5 минут к таймеру работы и блокировке рулетки после поражения." },
  tea: { emoji: "🍵", title: "Чай с щепоткой везения", description: "+10 процентных пунктов к шансу победы в рулетке на 15 минут." },
  chocolate: { emoji: "🍫", title: "Шоколад" },
  lemonade: { emoji: "🥤", title: "Лимонад" },
  coin: { emoji: "🪙", title: "Монета удачи", description: "80%: +18% удачи; 20%: −3% удачи на 30 минут." },
  flashka: { emoji: "💾", title: "Флешка" },
  energy: { emoji: "⚡", title: "Энергетик", description: "Уменьшает оставшееся время работы и блокировки рулетки вдвое." },
  clover: { emoji: "🍀", title: "Клевер удачи", description: "+20% удачи на 20 минут." },
  laptop: { emoji: "🖥️", title: "Хакерский ноутбук", description: "+500🌀 и +5% удачи на 30 минут." },
  milkshake: { emoji: "🥛", title: "Молочный коктейль" },
  wand: { emoji: "🪄", title: "Волшебная палочка" },
  heart: { emoji: "❤️", title: "Сердце", description: "Возвращает в игру после поражения в рулетке и даёт +6% удачи на 15 минут." },
  dimentor_tea: { emoji: "🍵", title: "«Чай от Диментора?!»", description: "−8 минут к работе и +5% удачи на 30 минут." },
  dimentor_burger: { emoji: "🍔", title: "Бургер Диментора" },
  dimentor_sandwich: { emoji: "🥪", title: "Бутерброд Диментора", description: "+30 процентных пунктов к шансу промокода на 30 минут." },
  dimentor_lunch: { emoji: "🍱", title: "Обед Диментора", description: "−10 минут к работе и +10% удачи на 20 минут." },
  dimentor_coffee: { emoji: "☕", title: "Кофе Диментора", description: "−25 минут к работе, −5 минут блокировки рулетки и снимает плохие эффекты." },
  dimentor_chocolate: { emoji: "🍫", title: "Шоколадный Диментор", description: "+1 000🌀 к следующей работе и +15% удачи на 15 минут." },
  spaghetti: { emoji: "🍝", title: "Спагетти от Диментора" },
  package_items: { emoji: "📦", title: "Пакет предметов" },
  mirror: { emoji: "🪞", title: "Зеркало" },
  suspicious_eye: { emoji: "👁️", title: "Подозрительно выглядящий глаз" },
  glasses: { emoji: "👓", title: "Очки" },
  pistol: { emoji: "🔫", title: "Пистолет", description: "50% шанс получить +1 000🌀; иначе таймер работы увеличивается на 5 минут." },
  beer: { emoji: "🍺", title: "Пивасик", description: "+150🌀 к каждой работе на 15 минут." },
  pills_jar: { emoji: "💊", title: "Банка таблеток", description: "5 использований: −10 минут к работе и −5 минут блокировки рулетки за каждое." },
  dice_of_fate: { emoji: "🎲", title: "Кость судьбы", description: "Бросок 1–6: при 4–6 +1 500🌀, при 1–3 −300🌀." },
  crystal_ball: { emoji: "🔮", title: "Хрустальный шар", description: "Случайное предсказание; 20% шанс получить +500🌀." },
  chaos_potion: { emoji: "🧪", title: "Зелье хаоса", description: "Случайный эффект удачи, плохой удачи, промокода, работы или ничего." },
  dimentor_food_set: { emoji: "🍽️", title: "Комплект еды Диментора", description: "При использовании выдаёт три случайных блюда по весам из старого items.py." },
  kfc_wings_box: { emoji: "🍗", title: "Бокс крылышек из КФС", description: "+300🌀 к каждой работе и +50 процентных пунктов к шансу промокода на 30 минут." },
  first_aid_kit: { emoji: "🧰", title: "Аптечка", description: "3 использования. Каждое выдаёт банку таблеток на 5 использований." },
  yellow_light_jar: { emoji: "🫙", title: "Банка с жёлтым светом", description: "4 использования. Каждое сокращает оставшийся таймер работы на 75%." },
  yellow_light_barrel: { emoji: "🛢️", title: "Бочка с жёлтым светом", description: "6 использований. Каждое сокращает оставшийся таймер работы на 75%." },
  magnet: { emoji: "🧲", title: "Магнит", description: "Удваивает награду за работу на 30 минут; эффект кровавых кристаллов не переносится." },
  pokofon: { emoji: "🎵", title: "Покофон", description: "+16% удачи и защита от плохих эффектов на 20 минут." },
  t_488: { emoji: "", title: "t_488" },
  glitch: { emoji: "", title: "Г▲ИТ4", description: "Раз в 5 минут выдаёт случайный эффект." },
};
const PERK_ITEM_IDS = new Set(["medallion", "lollipop", "soda_hat", "chef_hat", "moon_medallion", "golden_coin"]);
export const PROMO_REWARD_ITEMS = Object.freeze(Object.keys(CATALOG).filter((itemId) => !PERK_ITEM_IDS.has(itemId)));

export function calculateWorkPromoChance(player = {}, equippedPerk = "", nowSeconds = Math.floor(Date.now()/1000)) {
  return Math.min(1,
    0.10 +
    (Number(player.promo_boost_until || 0) > nowSeconds ? 0.10 : 0) +
    (Number(player.sandwich_promo_until || 0) > nowSeconds ? 0.30 : 0) +
    (Number(player.kfc_promo_until || 0) > nowSeconds ? 0.50 : 0) +
    (equippedPerk === "medallion" ? 0.18 : 0) +
    (equippedPerk === "lollipop" ? 0.15 : 0) +
    (Number(player.chef_buff_until || 0) > nowSeconds ? 0.15 : 0)
  );
}
export function selectDailyPromoRewards(random = Math.random, count = 5) {
  if (typeof random !== "function" || !Number.isInteger(count) || count < 0 || count > PROMO_REWARD_ITEMS.length) throw new RangeError("Invalid daily promo reward selection.");
  const pool = [...PROMO_REWARD_ITEMS];
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError("random must return values in [0,1).");
    const target = Math.floor(value * (index + 1));
    [pool[index], pool[target]] = [pool[target], pool[index]];
  }
  return pool.slice(0, count);
}
const EDIBLE_ITEMS = new Set(["chocolate","lemonade","coffee","tea","milkshake","dimentor_tea","dimentor_burger","dimentor_sandwich","dimentor_lunch","dimentor_coffee","dimentor_chocolate","spaghetti"]);

export const SHOP_RANDOM_BOXES_ENABLED = true;

const GIFT_REWARD_POOLS = Object.freeze({
  small_gift: Object.freeze([
    { type: "points", weight: 32, min: 500, max: 900 },
    { type: "item", item: "bear", weight: 14 },
    { type: "item", item: "coffee", weight: 14 },
    { type: "item", item: "chocolate", weight: 11 },
    { type: "item", item: "lemonade", weight: 9 },
    { type: "item", item: "coin", weight: 6 },
    { type: "item", item: "flashka", weight: 5 },
    { type: "item", item: "energy", weight: 5 },
    { type: "item", item: "clover", weight: 4 },
  ]),
  big_gift: Object.freeze([
    { type: "points", weight: 28, min: 3800, max: 5900 },
    { type: "item", item: "tea", weight: 12 },
    { type: "item", item: "beer", weight: 11 },
    { type: "item", item: "pistol", weight: 10 },
    { type: "item", item: "lemonade", weight: 12 },
    { type: "item", item: "coin", weight: 7 },
    { type: "item", item: "flashka", weight: 6 },
    { type: "item", item: "energy", weight: 8 },
    { type: "item", item: "clover", weight: 6 },
  ]),
});

const DRINKS_POOL = Object.freeze(["tea", "beer", "lemonade", "coffee", "milkshake"]);
const IRON_BOX_POOL = Object.freeze(["laptop", "milkshake", "wand", "heart", "dimentor_tea"]);
const MYSTERY_BOX_POOL = Object.freeze(["pills_jar", "suspicious_eye", "dice_of_fate", "mirror", "crystal_ball", "chaos_potion"]);
const DIMENTOR_FOOD_WEIGHTS = Object.freeze([
  { item: "dimentor_burger", weight: 25 },
  { item: "dimentor_sandwich", weight: 25 },
  { item: "dimentor_lunch", weight: 18 },
  { item: "dimentor_coffee", weight: 15 },
  { item: "dimentor_chocolate", weight: 8 },
  { item: "dimentor_tea", weight: 6 },
  { item: "spaghetti", weight: 3 },
]);
const BOX_PRODUCTS = Object.freeze({
  small_gift: { title: "Маленький подарок", price: 590, type: "gift" },
  big_gift: { title: "Большой подарок", price: 3000, type: "gift" },
  iron_box: { title: "Железный ящик", price: 1500, type: "pool", pool: IRON_BOX_POOL, count: 3 },
  drinks_box: { title: "Короб напитков", price: 2500, type: "pool", pool: DRINKS_POOL, count: 3 },
  mystery_box: { title: "Таинственный бокс", price: 8000, type: "pool", pool: MYSTERY_BOX_POOL, count: 3 },
  food_set: { title: "Комплект еды Диментора", price: 3500, type: "bundle", items: ["dimentor_food_set"] },
});

export function resolveGiftReward(sku, randomValue, amountRandomValue = 0.5) {
  const pool = GIFT_REWARD_POOLS[sku];
  if (!pool) throw new RangeError("Unknown gift type.");
  for (const value of [randomValue, amountRandomValue]) {
    if (typeof value !== "number" || value < 0 || value >= 1) {
      throw new RangeError("randomValue must be in [0,1).");
    }
  }
  const totalWeight = pool.reduce((sum, entry) => sum + entry.weight, 0);
  let cursor = randomValue * totalWeight;
  for (const entry of pool) {
    cursor -= entry.weight;
    if (cursor < 0) {
      return entry.type === "points"
        ? { type: "points", amount: entry.min + Math.floor(amountRandomValue * (entry.max - entry.min + 1)) }
        : { type: "item", item: entry.item };
    }
  }
  const entry = pool[pool.length - 1];
  return { type: "item", item: entry.item };
}

function chooseFromPool(pool, randomValue) {
  if (!Array.isArray(pool) || pool.length === 0) throw new RangeError("Reward pool is empty.");
  if (typeof randomValue !== "number" || randomValue < 0 || randomValue >= 1) {
    throw new RangeError("randomValue must be in [0,1).");
  }
  return pool[Math.min(pool.length - 1, Math.floor(randomValue * pool.length))];
}

export function resolveBoxRewards(sku, randomValues = null) {
  const product = BOX_PRODUCTS[sku];
  if (!product) throw new RangeError("Unknown box type.");
  const values = Array.isArray(randomValues) ? randomValues : [];
  if (product.type === "gift") {
    return [resolveGiftReward(sku, values[0] ?? Math.random(), values[1] ?? Math.random())];
  }
  if (product.type === "bundle") return product.items.map((item) => ({ type: "item", item }));
  const result = [];
  for (let index = 0; index < product.count; index += 1) {
    result.push({ type: "item", item: chooseFromPool(product.pool, values[index] ?? Math.random()) });
  }
  return result;
}

export function resolveDimentorFoodSet(randomValues = null) {
  const values = Array.isArray(randomValues) ? randomValues : [];
  const total = DIMENTOR_FOOD_WEIGHTS.reduce((sum, entry) => sum + entry.weight, 0);
  return [0, 1, 2].map((index) => {
    const randomValue = values[index] ?? Math.random();
    if (typeof randomValue !== "number" || randomValue < 0 || randomValue >= 1) {
      throw new RangeError("randomValue must be in [0,1).");
    }
    let cursor = randomValue * total;
    for (const entry of DIMENTOR_FOOD_WEIGHTS) {
      cursor -= entry.weight;
      if (cursor < 0) return entry.item;
    }
    return DIMENTOR_FOOD_WEIGHTS[DIMENTOR_FOOD_WEIGHTS.length - 1].item;
  });
}

export function buildShopBoxesText() {
  const small = GIFT_REWARD_POOLS.small_gift.filter((entry)=>entry.type==="item").map(({item}) => itemLabel(item)).join(", ");
  const big = GIFT_REWARD_POOLS.big_gift.filter((entry)=>entry.type==="item").map(({item}) => itemLabel(item)).join(", ");
  const iron = IRON_BOX_POOL.map(itemLabel).join(" · ");
  const drinks = DRINKS_POOL.map(itemLabel).join(" · ");
  const mystery = MYSTERY_BOX_POOL.map(itemLabel).join(" · ");
  const foods = DIMENTOR_FOOD_WEIGHTS.map(({item,weight}) => itemLabel(item) + " (" + weight + "%)").join(" · ");
  return "📦 <b>БОКСЫ И ПОДАРКИ</b>\n" +
    "━━━━━━━━━━━━━━━━━━\n\n" +
    "🎁 <b>Маленький подарок</b> · <b>590🌀</b>\n" +
    "<i>32%: +500–900🌀; иначе один случайный предмет:</i> " + small + "\n\n" +
    "🎁 <b>Большой подарок</b> · <b>3 000🌀</b>\n" +
    "<i>28%: +3 800–5 900🌀; иначе один случайный предмет:</i> " + big + "\n\n" +
    "🧱 <b>Железный ящик</b> · <b>1 500🌀</b>\n" +
    "<i>Три случайных предмета из пула:</i> " + iron + "\n\n" +
    "🥤 <b>Короб напитков</b> · <b>2 500🌀</b>\n" +
    "<i>Три случайных напитка:</i> " + drinks + "\n\n" +
    "📦 <b>Таинственный бокс</b> · <b>8 000🌀</b>\n" +
    "<i>Три случайных предмета:</i> " + mystery + "\n\n" +
    "🍽️ <b>Комплект еды Диментора</b> · <b>3 500🌀</b>\n" +
    "Один комплект. При использовании выдаёт три случайных блюда:\n" + foods + "\n\n" +
    "━━━━━━━━━━━━━━━━━━\n" +
    "🎒 Предметы поступают в инвентарь; призовые очки сразу добавляются к балансу.";
}

async function buyBoxProduct(db,userId,sku) {
  const product=BOX_PRODUCTS[sku];
  if(!product)return null;
  const user=await getStoreUser(db,userId);
  const discount=String(user.equipped_item||"")==="golden_coin"?12:0;
  const price=discount?Math.max(1,Math.floor(product.price*(100-discount)/100)):product.price;
  const rewards=resolveBoxRewards(sku);
  const itemRewards=rewards.filter((reward)=>reward.type==="item");
  const pointReward=rewards.filter((reward)=>reward.type==="points").reduce((sum,reward)=>sum+reward.amount,0);
  const slots=await listFreeSlots(db,userId,0);
  if(slots.length<itemRewards.length)return {ok:false,message:"Нужно свободных слотов: "+itemRewards.length+".",page:"inventory"};
  const statements=[];
  for(let i=0;i<itemRewards.length;i++) {
    statements.push(db.prepare(
      "INSERT INTO inventory (telegram_id,slot,item_id) " +
      "SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM users WHERE telegram_id=? AND balance>=?)",
    ).bind(userId,slots[i],itemRewards[i].item,userId,price));
  }
  statements.push(
    db.prepare("UPDATE users SET balance=balance-?+? WHERE telegram_id=? AND balance>=?")
      .bind(price,pointReward,userId,price),
  );
  try {
    const result=await db.batch(statements);
    const debitResult=result[itemRewards.length];
    if(!Number(debitResult?.meta?.changes||0))return {ok:false,message:"Не хватает очков: нужно "+formatNumber(price)+"🌀.",page:"boxes"};
    if(itemRewards.some((_,i)=>!Number(result[i]?.meta?.changes||0))) {
      return {ok:false,message:"Не удалось сохранить все предметы. Открой инвентарь перед повторной попыткой.",page:"boxes"};
    }
    let itemIndex=0;
    const rewardLines=rewards.map((reward,index)=>{
      if(reward.type==="points") return (index+1)+". 💰 +"+formatNumber(reward.amount)+"🌀";
      const line=(index+1)+". "+itemLabel(reward.item)+" → слот "+slots[itemIndex];
      itemIndex+=1;
      return line;
    }).join("\n");
    return {
      ok:true,
      message:"Покупка завершена.",
      rewardMessage:(product.type==="gift"?"🎁 <b>"+product.title+" открыт!</b>\n\nВыпало:\n":"📦 <b>"+product.title+"!</b>\n\nПолучено:\n")+rewardLines+"\n\n💸 Стоимость: −"+formatNumber(price)+"🌀"+(discount?"\n🪙 Скидка золотой монетки: 12%":""),
      rewardAlert:"🎉 Выпало:\n"+rewards.map((reward)=>reward.type==="points"?"💰 +"+formatNumber(reward.amount)+"🌀":itemLabel(reward.item)).join("\n"),
      page:"boxes",
    };
  } catch {
    return {ok:false,message:"Покупка не прошла. Проверь баланс и свободные слоты.",page:"boxes"};
  }
}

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
    ["lemonade_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
  ];
  for (const [name, definition] of additions) {
    if (!existing.has(name)) {
      await db.prepare("ALTER TABLE users ADD COLUMN " + name + " " + definition).run();
    }
  }

  await db.prepare("CREATE INDEX IF NOT EXISTS idx_inventory_user ON inventory(telegram_id, slot)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_user_perks_user ON user_perks(telegram_id)").run();
  await ensureBattlePassSchema(db);
  const userInfo = await db.prepare("PRAGMA table_info(users)").all();
  const userColumns = new Set((userInfo.results || []).map((column) => column.name));
  const effectColumns = [
    ["chef_buff_until", "INTEGER NOT NULL DEFAULT 0"],
    ["work_bonus_until", "INTEGER NOT NULL DEFAULT 0"], ["work_bonus_amount", "INTEGER NOT NULL DEFAULT 0"],
    ["work_flat_until", "INTEGER NOT NULL DEFAULT 0"], ["work_flat_amount", "INTEGER NOT NULL DEFAULT 0"],
    ["work_multiplier_until", "INTEGER NOT NULL DEFAULT 0"], ["work_multiplier", "REAL NOT NULL DEFAULT 1"],
    ["beer_bonus_until", "INTEGER NOT NULL DEFAULT 0"], ["kfc_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
    ["tea_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
    ["coin_bonus_until", "INTEGER NOT NULL DEFAULT 0"], ["coin_bonus_percent", "REAL NOT NULL DEFAULT 0"],
    ["clover_bonus_until", "INTEGER NOT NULL DEFAULT 0"], ["laptop_bonus_until", "INTEGER NOT NULL DEFAULT 0"],
    ["dimentor_tea_until", "INTEGER NOT NULL DEFAULT 0"], ["pokofon_until", "INTEGER NOT NULL DEFAULT 0"],
    ["bad_luck_until", "INTEGER NOT NULL DEFAULT 0"], ["bad_luck_percent", "REAL NOT NULL DEFAULT 0"],
    ["promo_boost_until", "INTEGER NOT NULL DEFAULT 0"], ["heart_luck_until", "INTEGER NOT NULL DEFAULT 0"],
    ["kfc_promo_until", "INTEGER NOT NULL DEFAULT 0"], ["sandwich_promo_until", "INTEGER NOT NULL DEFAULT 0"],
    ["rubber_band_until", "INTEGER NOT NULL DEFAULT 0"],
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
    if(!one||!two||one.item_id===two.item_id||["beer","pistol","pills_jar","dice_of_fate","crystal_ball","chaos_potion","small_gift_box","big_gift_box","mystery_box","iron_box","drinks_box","dimentor_food_set"].includes(one.item_id)||["beer","pistol","pills_jar","dice_of_fate","crystal_ball","chaos_potion","small_gift_box","big_gift_box","mystery_box","iron_box","drinks_box","dimentor_food_set"].includes(two.item_id)) {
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
        env.shop_db.prepare("INSERT INTO inventory (telegram_id,slot,item_id,uses_left) VALUES (?,?,?,?)").bind(userId,free[0],one.item_id,null),
        env.shop_db.prepare("INSERT INTO inventory (telegram_id,slot,item_id,uses_left) VALUES (?,?,?,?)").bind(userId,free[1],two.item_id,null),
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
    await recordBattlePassActivity(env.shop_db,userId,"shop");
    await showPage(env, message.chat.id, userId, "shop", message.editMessageId);
    return true;
  }
  if (normalized === "инвентарь") {
    await recordBattlePassActivity(env.shop_db,userId,"inventory");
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
    await answerCallback(env.BOT_TOKEN, query.id, "Это не твое", true);
    return true;
  }
  const chat = query.message?.chat;
  if (!chat?.id) {
    query._gamebroCallbackAnswered = true;
    await answerCallback(env.BOT_TOKEN, query.id, "Не удалось определить чат меню.", true);
    return true;
  }

  // Box rewards are displayed in Telegram's on-screen callback alert, not as chat messages.
  const action = parts[1];
  if (action !== "buy") {
    query._gamebroCallbackAnswered = true;
    await answerCallback(env.BOT_TOKEN, query.id);
  }
  await ensureStoreSchema(env.shop_db);
  if (action === "page") {
    await showPage(env, chat.id, userId, parts[3] || "shop", query.message.message_id);
    return true;
  }
  if (action === "buy") {
    const result = await buyProduct(env.shop_db, userId, parts[3]);
    query._gamebroCallbackAnswered = true;
    if (result.rewardAlert) {
      await answerCallback(env.BOT_TOKEN, query.id, result.rewardAlert, true);
    } else {
      await answerCallback(env.BOT_TOKEN, query.id, result.ok ? "" : result.message, !result.ok);
    }
    await showPage(env, chat.id, userId, result.page || "shop", query.message.message_id, result.rewardAlert ? "" : result.message);
    return true;
  }
  if (action === "bag_open") {
    const result = await openBattlePassBagGift(env.shop_db, userId, Number(parts[3]));
    await showPage(env, chat.id, userId, "inventory", query.message.message_id, result);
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
  if (page === "limits" || page === "archive") page = "shop";
  const db = env.shop_db;
  const user = await getStoreUser(db, userId);
  const balance = formatNumber(user.balance);
  const goldBits = Number(user.gold_bits || 0);
  const gold = (goldBits / 10).toFixed(1).replace(".", ",");
  const capacity = await getCapacity(db, userId, user);
  let text = "";
  let keyboard = [];

  if (page === "perks") {
    text = "🏅 <b>ПЕРКИ</b>\n\n" +
      "🏅 Медальон — 1,5 голды\n+18% к награде за работу\n\n" +
      "🍭 Леденец — 2,5 голды\n−8 минут к перезарядке работы; бонус промо-шанса и игр из старой версии пока не подключён\n\n" +
      "🧢 Шапка — 3,8 голды\nРабота в 2 раза быстрее и +300 к награде\n\n" +
      "👨‍🍳 Повар — 3,2 голды\nПосле использования съедобного предмета даёт +50🌀 и +15% к выплатам за работу на 10 минут.\n\n" +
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
  } else if (page === "boxes") {
    text = buildShopBoxesText();
    keyboard = [
      [btn("🎁 Маленький подарок (590🌀)", buyData(userId, "small_gift"))],
      [btn("🎁 Большой подарок (3 000🌀)", buyData(userId, "big_gift"))],
      [btn("🧱 Железный ящик (1 500🌀)", buyData(userId, "iron_box"))],
      [btn("🥤 Короб напитков (2 500🌀)", buyData(userId, "drinks_box"))],
      [btn("📦 Таинственный бокс (8 000🌀)", buyData(userId, "mystery_box"))],
      [btn("🍽️ Комплект еды (3 500🌀)", buyData(userId, "food_set"))],
      [btn("⬅️ Магазин", pageData(userId, "shop"))],
      [btn("📋 Главное меню", "gm:" + userId + ":home")],
    ];
  } else if (page === "inventory") {
    const rows = await db.prepare(
      "SELECT slot, item_id, uses_left, expires_at FROM inventory WHERE telegram_id = ? ORDER BY slot",
    ).bind(userId).all();
    const gifts = await db.prepare("SELECT gift_id, items_json FROM battle_pass_gifts WHERE telegram_id = ? ORDER BY gift_id").bind(userId).all();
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
    if ((gifts.results || []).length) {
      lines.push("\n🎁 <b>Завёрнутые подарки</b>");
      for (const gift of gifts.results) {
        let count = 0;
        try { count = JSON.parse(gift.items_json).length; } catch {}
        lines.push("Подарок #" + gift.gift_id + " · предметов внутри: " + count);
        keyboard.push([btn("🎁 Открыть подарок #" + gift.gift_id, "gb:bag_open:" + userId + ":" + gift.gift_id)]);
      }
    }
    text = lines.join("\n");
    keyboard.push([btn("🛒 Магазин", pageData(userId, "shop")), btn("🏅 Перки", pageData(userId, "perks"))]);
    keyboard.push([btn("📋 Главное меню", "gm:" + userId + ":home")]);
  } else {
    const permanentVip = Number(user.vip_permanent || 0) === 1;
    const tempVip = Number(user.vip_until || 0) > Math.floor(Date.now() / 1000);
    const check = Number(user.blue_check || 0) === 1;
    text = "🛒 <b>МАГАЗИН GAMEbro 1.0.1</b>\n\n" +
      "💰 Баланс: <b>" + balance + "🌀</b>\n" +
      "💠 Голда: <b>" + gold + "</b> (" + goldBits + " кусочков)\n" +
      "👑 VIP: " + (permanentVip ? "навсегда" : tempVip ? "активен до " + new Date(Number(user.vip_until) * 1000).toLocaleDateString("ru-RU") : "нет") + "\n" +
      "☑️ Синяя галочка: " + (check ? "есть" : "нет") + "\n\n" +
      "💰 <b>Обмен очков на голду</b>\n" +
      "0,1 голды — 1 000🌀\n1 голда — 10 000🌀\n10 голды — 100 000🌀\n\n" +
      "👑 VIP — 120 голды\n☑️ Синяя галочка — 500 голды\n\n" +
      "🎁 Подарки и боксы: случайные награды и предметы. Смотри состав в разделе ниже.";
    keyboard = [
      [btn("💰 +0,1 голды (1 000)", buyData(userId, "gold_bit"))],
      [btn("💰 +1 голда (10 000)", buyData(userId, "gold"))],
      [btn("💰 +10 голды (100 000)", buyData(userId, "gold10"))],
      [btn("👑 VIP (120 голды)", buyData(userId, "vip"))],
      [btn("☑️ Синяя галочка (500 голды)", buyData(userId, "blue_check"))],
      [btn("📦 Боксы и подарки", pageData(userId, "boxes"))],
      [btn("💎 Алмаз (3,5)", buyData(userId, "diamond")), btn("🎒 Рюкзак (2,0)", buyData(userId, "backpack"))],
      [btn("🏅 Перки", pageData(userId, "perks"))],
      [btn("🎒 Инвентарь", pageData(userId, "inventory"))],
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

async function listFreeSlots(db,userId,exceptSlot) {
  const capacity=await getCapacity(db,userId);
  const rows=await db.prepare("SELECT slot FROM inventory WHERE telegram_id = ? ORDER BY slot").bind(userId).all();
  const occupied=new Set((rows.results||[]).map(row=>Number(row.slot)));
  occupied.delete(Number(exceptSlot));
  const free=[];for(let slot=1;slot<=capacity;slot++)if(!occupied.has(slot))free.push(slot);
  return free;
}
async function sendUseResult(env,chatId,fromButton,message) {
  if(!fromButton)await sendTelegram(env.BOT_TOKEN,"sendMessage",{chat_id:chatId,text:message});
  return message;
}
async function consumeInventoryItem(db,userId,slot,item) {
  const result=await db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=?").bind(userId,slot,item).run();
  const consumed = Number(result.meta?.changes||0)>0;
  if (consumed) await recordBattlePassActivity(db,userId,"use_item");
  return consumed;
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
async function setWorkMultiplier(db,userId,multiplier,durationSeconds) {
  const now=Math.floor(Date.now()/1000);
  await db.prepare(
    "UPDATE users SET work_multiplier=CASE WHEN work_multiplier_until>? THEN MAX(work_multiplier,?) ELSE ? END, " +
    "work_multiplier_until=MAX(work_multiplier_until,?) WHERE telegram_id=?",
  ).bind(now,multiplier,multiplier,now+durationSeconds,userId).run();
}
async function cutWorkCooldownPercent(db,userId,pct) {
  const now=Date.now();
  const cooldown=await effectiveWorkCooldown(db,userId,now);
  const row=await db.prepare("SELECT last_work_at FROM users WHERE telegram_id=?").bind(userId).first();
  const last=Number(row?.last_work_at||0);
  if(!last || last+cooldown<=now)return {changed:false,seconds:0};
  const remaining=last+cooldown-now;
  const cut=Math.floor(remaining*pct);
  const next=Math.max(now-cooldown,last-cut);
  const saved=await db.prepare(
    "UPDATE users SET last_work_at=? WHERE telegram_id=? AND last_work_at=?",
  ).bind(next,userId,last).run();
  return {changed:Number(saved.meta?.changes||0)>0,seconds:Math.floor(cut/1000)};
}
async function useItemCharge(db,userId,slot,item,storedUses,defaultUses) {
  const current=storedUses===null||storedUses===undefined?defaultUses:Math.max(0,Number(storedUses)||0);
  if(current<=0) return {ok:false,remaining:0,removed:false};
  if(current<=1) {
    const result=storedUses===null||storedUses===undefined
      ? await db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=? AND uses_left IS NULL").bind(userId,slot,item).run()
      : await db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=? AND uses_left=?").bind(userId,slot,item,current).run();
    const ok=Number(result.meta?.changes||0)>0;
    if(ok) await recordBattlePassActivity(db,userId,"use_item");
    return {ok,remaining:0,removed:true};
  }
  const result=storedUses===null||storedUses===undefined
    ? await db.prepare("UPDATE inventory SET uses_left=? WHERE telegram_id=? AND slot=? AND item_id=? AND uses_left IS NULL").bind(current-1,userId,slot,item).run()
    : await db.prepare("UPDATE inventory SET uses_left=? WHERE telegram_id=? AND slot=? AND item_id=? AND uses_left=?").bind(current-1,userId,slot,item,current).run();
  const ok=Number(result.meta?.changes||0)>0;
  if(ok) await recordBattlePassActivity(db,userId,"use_item");
  return {ok,remaining:current-1,removed:false};
}
async function effectiveWorkCooldown(db,userId,nowMs=Date.now()) {
  const user=await getStoreUser(db,userId);
  const vip=Number(user.vip_permanent||0)===1||Number(user.vip_until||0)>Math.floor(nowMs/1000);
  let cooldown=vip?20*60*1000:30*60*1000;
  let perk=String(user.equipped_item||"");
  if(perk&&!await hasOwnedPerk(db,userId,perk))perk="";
  if(perk==="soda_hat")cooldown=Math.floor(cooldown/2);
  else if(perk==="lollipop")cooldown=Math.max(60*1000,cooldown-8*60*1000);
  else if(perk==="moon_medallion")cooldown=Math.max(60*1000,cooldown-5*60*1000);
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
async function reduceRouletteCooldown(db,userId,seconds) {
  await db.prepare("CREATE TABLE IF NOT EXISTS roulette_sessions (telegram_id TEXT PRIMARY KEY, blocked_until INTEGER NOT NULL DEFAULT 0, last_played_at INTEGER NOT NULL DEFAULT 0, last_result TEXT NOT NULL DEFAULT '')").run();
  const row=await db.prepare("SELECT blocked_until,last_result,last_played_at FROM roulette_sessions WHERE telegram_id=?").bind(userId).first();
  const now=Math.floor(Date.now()/1000),blocked=Number(row?.blocked_until||0);
  if(row?.last_result!=="loss"||blocked<=now||(blocked-now<=5&&blocked-Number(row?.last_played_at||0)<=5))return false;
  const result=await db.prepare("UPDATE roulette_sessions SET blocked_until=? WHERE telegram_id=? AND last_result=? AND blocked_until=?").bind(Math.max(now,blocked-seconds),userId,"loss",blocked).run();
  return Number(result.meta?.changes||0)>0;
}
async function halveRouletteCooldown(db,userId) {
  await db.prepare("CREATE TABLE IF NOT EXISTS roulette_sessions (telegram_id TEXT PRIMARY KEY, blocked_until INTEGER NOT NULL DEFAULT 0, last_played_at INTEGER NOT NULL DEFAULT 0, last_result TEXT NOT NULL DEFAULT '')").run();
  const row=await db.prepare("SELECT blocked_until,last_result FROM roulette_sessions WHERE telegram_id=?").bind(userId).first();
  const now=Math.floor(Date.now()/1000),blocked=Number(row?.blocked_until||0);
  if(row?.last_result!=="loss"||blocked<=now)return false;
  const result=await db.prepare("UPDATE roulette_sessions SET blocked_until=? WHERE telegram_id=? AND last_result=? AND blocked_until=?").bind(now+Math.floor((blocked-now)/2),userId,"loss",blocked).run();
  return Number(result.meta?.changes||0)>0;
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
  const boxResult = await buyBoxProduct(db, userId, sku);
  if (boxResult) return boxResult;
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
  const fishingResult = await useFishingInventoryItem(db, userId, slot, item);
  if (fishingResult !== null) return await sendUseResult(env, chatId, fromButton, fishingResult);
  const user = await getStoreUser(db, userId);
  const now = Math.floor(Date.now() / 1000);

  if (item === "dimentor_food_set") {
    const rewards=resolveDimentorFoodSet();
    const freeSlots=await listFreeSlots(db,userId,slot);
    if(freeSlots.length<3) return await replyUseError(env,chatId,fromButton,"Для открытия комплекта нужны 3 свободных слота. Предмет сохранён.");
    try {
      const statements=[];
      for(let i=0;i<rewards.length;i++) {
        statements.push(db.prepare(
          "INSERT INTO inventory (telegram_id,slot,item_id) " +
          "SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM inventory WHERE telegram_id=? AND slot=? AND item_id=?)",
        ).bind(userId,freeSlots[i],rewards[i],userId,slot,item));
      }
      statements.push(
        db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=?").bind(userId,slot,item),
      );
      const results=await db.batch(statements);
      if(!Number(results[rewards.length]?.meta?.changes||0)||rewards.some((_,i)=>!Number(results[i]?.meta?.changes||0))) {
        return await replyUseError(env,chatId,fromButton,"Не удалось безопасно открыть комплект. Проверь инвентарь перед повторной попыткой.");
      }
      const list=rewards.map((id,i)=>"• "+itemLabel(id)+" → слот "+freeSlots[i]).join("\n");
      return await sendUseResult(env,chatId,fromButton,"🍽️ Комплект еды Диментора открыт!\n\n"+list);
    } catch(error) {
      console.error("Dimentor food set open failed:",error?.message||"Unknown error");
      return await replyUseError(env,chatId,fromButton,"Не удалось открыть комплект. Проверь инвентарь перед повторной попыткой.");
    }
  }
  if (item === "battlepass_bag") {
    if (Number(user.pass_bag_until || 0) > now) return await replyUseError(env,chatId,fromButton,"🎁 Мешок уже активен. Дождись окончания его срока.");
    const capacity = await getCapacity(db,userId,user);
    const until = now + 15 * 86400;
    const activated = await db.prepare("UPDATE users SET pass_bag_until = ?, pass_bag_start_slot = ?, pass_bag_end_slot = ? WHERE telegram_id = ? AND pass_bag_until <= ?")
      .bind(until,capacity+1,capacity+10,userId,now).run();
    if (!Number(activated.meta?.changes || 0)) return await replyUseError(env,chatId,fromButton,"Мешок уже активен.");
    if (!await consumeInventoryItem(db,userId,slot,item)) {
      await db.prepare("UPDATE users SET pass_bag_until = 0, pass_bag_start_slot = 0, pass_bag_end_slot = 0 WHERE telegram_id = ?").bind(userId).run();
      return await replyUseError(env,chatId,fromButton,"Не удалось активировать мешок. Предмет не потрачен.");
    }
    return await sendUseResult(env,chatId,fromButton,"🎁 Мешок активирован: +10 ячеек инвентаря на 15 дней. После окончания срока оставшиеся предметы будут завёрнуты в подарок.");
  }
  if (item === "battlepass_icicle") {
    const charge=await useItemCharge(db,userId,slot,item,row.uses_left,10);
    if(!charge.ok) return await replyUseError(env,chatId,fromButton,"Сосулька уже использована. Открой инвентарь заново.");
    await db.prepare("UPDATE users SET pass_next_work_bonus = pass_next_work_bonus + 200, pass_next_work_multiplier = MAX(pass_next_work_multiplier, 2) WHERE telegram_id = ?").bind(userId).run();
    return await sendUseResult(env,chatId,fromButton,"🧊 Сосулька заряжена! На следующей работе сначала добавится +200🌀, затем вся сумма будет умножена на ×2. Осталось использований: "+charge.remaining+"/10.");
  }
  if (item === "battlepass_dimentor_cookies") {
    if(!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Печеньки уже съедены.");
    await db.prepare("UPDATE users SET last_work_at = 0, pass_luck_until = MAX(pass_luck_until, ?) + 86400, pass_luck_percent = 50 WHERE telegram_id = ?").bind(now,userId).run();
    await setFlatWorkBonus(db,userId,500,86400);
    return await sendUseResult(env,chatId,fromButton,"🍪 Похоже ты съел чужие печеньки. Но всё же ты получаешь:\n✅ Кулдаун работы убран.\n🍀 Удача +50% на 1 день.\n🌀 +500 очков к каждой работе на 1 день.");
  }
  if (item === "beer") {
    const cooldown=await effectiveWorkCooldown(db,userId,Date.now());
    const work=await db.prepare("SELECT last_work_at FROM users WHERE telegram_id=?").bind(userId).first();
    const last=Number(work?.last_work_at||0);
    if(last && last+cooldown>Date.now()) return await replyUseError(env,chatId,fromButton,"🍺 Пиво можно использовать, когда работа уже доступна. Предмет сохранён.");
    if(!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    await db.prepare("UPDATE users SET beer_bonus_until=MAX(beer_bonus_until,?) WHERE telegram_id=?").bind(Math.floor(Date.now()/1000)+15*60,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🍺 +150🌀 к каждой работе на 15 минут.");
  }
  if (item === "kfc_wings_box") {
    if(!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    const until=Math.floor(Date.now()/1000)+30*60;
    await db.prepare("UPDATE users SET kfc_bonus_until=MAX(kfc_bonus_until,?),kfc_promo_until=MAX(kfc_promo_until,?) WHERE telegram_id=?").bind(until,until,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🍗 +300🌀 к каждой работе и +50% к шансу промокода на 30 минут.");
  }
  if (item === "pills_jar") {
    const charge=await useItemCharge(db,userId,slot,item,row.uses_left,5);
    if(!charge.ok) return await replyUseError(env,chatId,fromButton,"Банка таблеток уже изменилась. Открой инвентарь заново.");
    const changed=await reduceWorkCooldown(db,userId,10*60);
    const rouletteChanged=await reduceRouletteCooldown(db,userId,5*60);
    const tail=charge.removed?"\n💊 Банка опустела.":"\n💊 Осталось: "+charge.remaining+"/5.";
    return await sendUseResult(env,chatId,fromButton,(changed||rouletteChanged?"💊 Таймер работы сокращён на 10 минут, рулетки — на 5 минут.":"💊 Активных таймеров не было.")+tail);
  }
  if (item === "first_aid_kit") {
    const uses=row.uses_left===null||row.uses_left===undefined?3:Math.max(0,Number(row.uses_left)||0);
    if(uses<=0) return await replyUseError(env,chatId,fromButton,"Аптечка уже опустела. Открой инвентарь заново.");
    const free=(await listFreeSlots(db,userId,0)).filter((freeSlot)=>freeSlot!==slot);
    if(uses<=1) {
      const result=await db.prepare(
        "UPDATE inventory SET item_id='pills_jar',uses_left=5,expires_at=NULL WHERE telegram_id=? AND slot=? AND item_id=? AND "+(row.uses_left===null?"uses_left IS NULL":"uses_left=?")
      ).bind(...(row.uses_left===null?[userId,slot,item]:[userId,slot,item,uses])).run();
      if(!Number(result.meta?.changes||0)) return await replyUseError(env,chatId,fromButton,"Аптечка уже изменилась.");
      return await sendUseResult(env,chatId,fromButton,"🧰 Последнее использование: аптечка превратилась в 💊 банку таблеток (5 использований).");
    }
    if(!free.length) return await replyUseError(env,chatId,fromButton,"Нет свободного слота для банки таблеток. Аптечка не потрачена.");
    const nextUses=uses-1;
    const statements=[
      db.prepare("UPDATE inventory SET uses_left=? WHERE telegram_id=? AND slot=? AND item_id=? AND "+(row.uses_left===null?"uses_left IS NULL":"uses_left=?"))
        .bind(...(row.uses_left===null?[nextUses,userId,slot,item]:[nextUses,userId,slot,item,uses])),
      db.prepare("INSERT INTO inventory (telegram_id,slot,item_id,uses_left) SELECT ?,?,'pills_jar',5 WHERE changes()>0")
        .bind(userId,free[0]),
    ];
    const result=await db.batch(statements);
    if(!Number(result[0]?.meta?.changes||0)||!Number(result[1]?.meta?.changes||0))
      return await replyUseError(env,chatId,fromButton,"Не удалось безопасно использовать аптечку. Проверь инвентарь; предмет не следует использовать повторно до проверки.");
    return await sendUseResult(env,chatId,fromButton,"🧰 Получена 💊 банка таблеток (5 использований). Осталось в аптечке: "+nextUses+"/3.");
  }
  if (item === "yellow_light_jar" || item === "yellow_light_barrel") {
    const maximum=item==="yellow_light_jar"?4:6;
    const charge=await useItemCharge(db,userId,slot,item,row.uses_left,maximum);
    if(!charge.ok) return await replyUseError(env,chatId,fromButton,"Предмет уже изменился. Открой инвентарь заново.");
    const cut=await cutWorkCooldownPercent(db,userId,0.75);
    const icon=item==="yellow_light_jar"?"🫙":"🛢️";
    const left=charge.removed?"\n"+icon+" Опустело.":"\n"+icon+" Осталось: "+charge.remaining+"/"+maximum+".";
    return await sendUseResult(env,chatId,fromButton,cut.seconds>0
      ? icon+" Жёлтый свет сократил оставшийся таймер работы на 75% ("+Math.floor(cut.seconds/60)+" мин "+(cut.seconds%60)+" сек)."+left
      : icon+" Активного таймера работы не было."+left);
  }
  if (item === "magnet") {
    if(!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    await setWorkMultiplier(db,userId,2,30*60);
    return await sendUseResult(env,chatId,fromButton,"🧲 ×2 к награде за работу на 30 минут. Эффект кровавых кристаллов из старого режима не переносится.");
  }
  if (item === "pokofon") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Покофон уже использован.");
    await db.prepare("UPDATE users SET pokofon_until=MAX(pokofon_until,?) WHERE telegram_id=?").bind(now+20*60,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🎵 +16% удачи и защита от плохих эффектов на 20 минут.");
  }
  if (item === "golden_coin" || item === "moon_medallion") {
    return await equipPerk(env,chatId,userId,slot,item,fromButton,true);
  }
  if (item === "crystal_ball") {
    const predictions=[
      "Ты найдёшь что-то потерянное...",
      "Впереди тебя ждёт неожиданная встреча.",
      "Скоро придёт удача, но не туда, где ждёшь.",
      "Кто-то наблюдает за тобой.",
      "Завтра будет лучше, чем вчера.",
      "Не доверяй первому улову.",
    ];
    if(!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Хрустальный шар уже использован.");
    const won=Math.random()<0.20;
    if(won) await db.prepare("UPDATE users SET balance=balance+500 WHERE telegram_id=?").bind(userId).run();
    return await sendUseResult(env,chatId,fromButton,"🔮 "+predictions[Math.floor(Math.random()*predictions.length)]+(won?"\n\n✨ +500🌀":"\n\n💨 Шар помутнел."));
  }
  if (item === "dice_of_fate") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Кость судьбы уже использована.");
    const roll = Math.floor(Math.random() * 6) + 1;
    const won = roll >= 4;
    const amount = won ? 1500 : -300;
    await db.prepare("UPDATE users SET balance = balance + ? WHERE telegram_id = ?").bind(amount,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🎲 Выпало "+roll+"! "+(won?"💰 +1 500🌀":"💸 −300🌀")+".");
  }
  if (item === "chaos_potion") {
    const outcomes = [
      { kind:"luck", text:"🍀 +20% удачи на 30 минут." },
      { kind:"bad_luck", text:"💀 −10% удачи на 30 минут." },
      { kind:"promo", text:"🎫 +10% к шансу получить промокод на 30 минут." },
      { kind:"work", text:"⏱ Таймер работы сокращён на 15 минут." },
      { kind:"nothing", text:"😐 Зелье оказалось водой." },
    ];
    const outcome=outcomes[Math.floor(Math.random()*outcomes.length)];
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Зелье хаоса уже использовано.");
    if(outcome.kind==="luck") await db.prepare("UPDATE users SET coin_bonus_until=?,coin_bonus_percent=20 WHERE telegram_id=?").bind(now+30*60,userId).run();
    if(outcome.kind==="promo") await db.prepare("UPDATE users SET promo_boost_until=MAX(promo_boost_until,?) WHERE telegram_id=?").bind(now+30*60,userId).run();
    if(outcome.kind==="bad_luck") {
      const protectedNow=Number(user.pokofon_until||0)>now;
      if(protectedNow) outcome.text="🎵 Покофон защитил от плохого эффекта.";
      else await db.prepare("UPDATE users SET bad_luck_until=?,bad_luck_percent=10 WHERE telegram_id=?").bind(now+30*60,userId).run();
    }
    if(outcome.kind==="work") await reduceWorkCooldown(db,userId,15*60);
    return await sendUseResult(env,chatId,fromButton,"🧪 "+outcome.text);
  }
  if (item === "rubber_band") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Резинка уже использована.");
    await db.prepare("UPDATE users SET rubber_band_until=?,bad_luck_until=?,bad_luck_percent=0 WHERE telegram_id=?").bind(now+259200,now,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🩹 Резинка активирована на 3 дня: защита от плохих эффектов. При проигрыше в рулетке блокировка будет только 2 минуты.");
  }
  if (item === "package_items") {
    const key="package_"+userId;
    const pending=await db.prepare("SELECT value FROM app_state WHERE key=?").bind(key).first();
    let content=[];
    try { content=JSON.parse(pending?.value||"[]"); } catch { content=[]; }
    if(!Array.isArray(content)||!content.length) {
      if(!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Пакет уже использован.");
      await db.prepare("DELETE FROM app_state WHERE key=?").bind(key).run();
      return await sendUseResult(env,chatId,fromButton,"📦 Пакет пуст.");
    }
    const free=await listFreeSlots(db,userId,0);
    const valid=content.filter(id=>typeof id==="string"&&CATALOG[id]);
    const invalid=content.filter(id=>typeof id!=="string"||!CATALOG[id]);
    const rewards=valid.slice(0,free.length);
    const leftovers=valid.slice(rewards.length).concat(invalid);
    if(!rewards.length&&leftovers.length) return await replyUseError(env,chatId,fromButton,"📦 Нет свободных слотов или в пакете есть неподдерживаемые предметы. Пакет сохранён.");
    if(rewards.length) {
      const statements=rewards.map((id,index)=>db.prepare("INSERT INTO inventory (telegram_id,slot,item_id) VALUES (?,?,?)").bind(userId,free[index],id));
      await db.batch(statements);
    }
    if(leftovers.length) await db.prepare("UPDATE app_state SET value=? WHERE key=?").bind(JSON.stringify(leftovers),key).run();
    else {
      if(!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Не удалось удалить открытый пакет. Проверь инвентарь.");
      await db.prepare("DELETE FROM app_state WHERE key=?").bind(key).run();
    }
    const list=rewards.map((id,index)=>"• "+itemLabel(id)+" → слот "+free[index]).join("\n");
    return await sendUseResult(env,chatId,fromButton,"📦 Пакет распакован!\n"+(list||"Новых предметов нет.")+(leftovers.length?"\n\n⚠ Осталось в пакете: "+leftovers.length:""));
  }

  if (item === "t_488") {
    let code="";
    for(let attempt=0;attempt<5&&!code;attempt+=1) {
      const bits=Array.from({length:24},()=>Math.random()<0.5?"0":"1").join("");
      const candidate="GL"+bits;
      const inserted=await db.prepare("INSERT OR IGNORE INTO promo_codes (code,reward_item,position,expires_at,created_at,owner_user_id) VALUES (?,'glitch',0,?,?,?)").bind(candidate,now+24*60*60,now,userId).run();
      if(Number(inserted.meta?.changes||0)>0) code=candidate;
    }
    if(!code) return await replyUseError(env,chatId,fromButton,"t_488 не смог создать промокод. Предмет сохранён.");
    if(!await consumeInventoryItem(db,userId,slot,item)) {
      await db.prepare("DELETE FROM promo_codes WHERE code=? AND owner_user_id=?").bind(code,userId).run();
      return await replyUseError(env,chatId,fromButton,"Предмет уже использован. Промокод отменён.");
    }
    return await sendUseResult(env,chatId,fromButton,"t_488\n\n"+code+"\nНаграда: Г▲ИТ4. Срок: 24 часа. Промокод личный.");
  }
  if (item === "glitch") {
    const key="glitch_last_"+userId;
    const previous=await db.prepare("SELECT value FROM app_state WHERE key=?").bind(key).first();
    const last=Number(previous?.value||0);
    if(now-last<5*60) {
      const chars="0123456789▓▒░█▄▀■□▪▫●○◘◙◖◗⌗#%&*+=<>|/\\\\@$~^";
      let noise=""; for(let i=0,n=8+Math.floor(Math.random()*9);i<n;i++) noise+=chars[Math.floor(Math.random()*chars.length)];
      const left=5*60-(now-last);
      return await sendUseResult(env,chatId,fromButton,noise+"\n\n"+Math.floor(left/60)+":"+String(left%60).padStart(2,"0"));
    }
    await db.prepare("INSERT INTO app_state (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(key,String(now)).run();
    const outcomes=[
      {kind:"money",amount:500,label:"+500🌀"},{kind:"money",amount:1500,label:"+1500🌀"},{kind:"money",amount:-300,label:"−300🌀"},
      {kind:"luck",amount:10,label:"+10% удачи 5 мин"},{kind:"bad",amount:10,label:"−10% удачи 5 мин"},
      {kind:"cut",amount:5*60,label:"−5 мин к работе"},{kind:"add",amount:10*60,label:"+10 мин к работе"},
      {kind:"promo",amount:15,label:"+15% промо 10 мин"},{kind:"nothing",amount:0,label:"ничего"},
    ];
    const outcome=outcomes[Math.floor(Math.random()*outcomes.length)];
    let applied=outcome.label;
    if(outcome.kind==="money") await db.prepare("UPDATE users SET balance=balance+? WHERE telegram_id=?").bind(outcome.amount,userId).run();
    if(outcome.kind==="luck") await db.prepare("UPDATE users SET coin_bonus_until=?,coin_bonus_percent=10 WHERE telegram_id=?").bind(now+5*60,userId).run();
    if(outcome.kind==="bad") {
      if(Number(user.pokofon_until||0)>now||Number(user.rubber_band_until||0)>now) applied="0 — защита сработала";
      else await db.prepare("UPDATE users SET bad_luck_until=?,bad_luck_percent=10 WHERE telegram_id=?").bind(now+5*60,userId).run();
    }
    if(outcome.kind==="cut") await reduceWorkCooldown(db,userId,5*60);
    if(outcome.kind==="add") await increaseWorkCooldown(db,userId,10*60);
    if(outcome.kind==="promo"){await db.prepare("UPDATE users SET promo_boost_until=MAX(promo_boost_until,?) WHERE telegram_id=?").bind(now+10*60,userId).run();applied="+10% к шансу промокода на 10 минут";}
    const chars="0123456789▓▒░█▄▀■□▪▫●○◘◙◖◗⌗#%&*+=<>|/\\\\@$~^";
    let noise=""; for(let i=0,n=10+Math.floor(Math.random()*13);i<n;i++) noise+=chars[Math.floor(Math.random()*chars.length)];
    return await sendUseResult(env,chatId,fromButton,"Г▲ИТ4\n\n"+noise+"\n\n"+applied);
  }
  if (item === "bear" || item === "heart") {
    await db.prepare("CREATE TABLE IF NOT EXISTS roulette_sessions (telegram_id TEXT PRIMARY KEY, blocked_until INTEGER NOT NULL DEFAULT 0, last_played_at INTEGER NOT NULL DEFAULT 0, last_result TEXT NOT NULL DEFAULT '')").run();
    const revived = await db.batch([
      db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=? AND EXISTS (SELECT 1 FROM roulette_sessions WHERE telegram_id=? AND last_result='loss' AND NOT (blocked_until>? AND blocked_until-last_played_at<=5))").bind(userId,slot,item,userId,now),
      db.prepare("UPDATE roulette_sessions SET blocked_until=?,last_result='revived' WHERE telegram_id=? AND last_result='loss' AND NOT (blocked_until>? AND blocked_until-last_played_at<=5) AND changes()>0").bind(now,userId,now),
    ]);
    if(!Number(revived[0]?.meta?.changes||0)||!Number(revived[1]?.meta?.changes||0))
      return await replyUseError(env,chatId,fromButton,"Ты не проигрывал последнюю рулетку. Предмет сохранён.");
    await recordBattlePassActivity(db,userId,"use_item");
    if(item==="heart") await db.prepare("UPDATE users SET heart_luck_until=MAX(heart_luck_until,?) WHERE telegram_id=?").bind(now+15*60,userId).run();
    return await sendUseResult(env,chatId,fromButton,item==="bear"?"🧸 Медведь вернул тебя в игру и снял блокировку рулетки.":"❤️ Сердце вернуло тебя в игру и дало +6% удачи на 15 минут.");
  }

  if (["beer","pills_jar","dice_of_fate","crystal_ball","chaos_potion","small_gift_box","big_gift_box","mystery_box","iron_box","drinks_box"].includes(item)) {
    return await replyUseError(env,chatId,fromButton,"Этот старый предмет больше не поддерживается и не будет израсходован.");
  }
  if (item === "pistol") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Пистолет уже использован.");
    const won=Math.random()<0.5;
    if (won) {
      await db.prepare("UPDATE users SET balance=balance+1000 WHERE telegram_id=?").bind(userId).run();
      return await sendUseResult(env,chatId,fromButton,"🔫 Удачный игровой бросок! Получено +1 000🌀.");
    }
    await increaseWorkCooldown(db,userId,5*60);
    return await sendUseResult(env,chatId,fromButton,"🔫 Не повезло в этот раз. Таймер работы увеличен на 5 минут.");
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
  if (item === "coin") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Монета уже использована.");
    const unlucky=Math.random()<0.20;
    await db.prepare("UPDATE users SET coin_bonus_until=?,coin_bonus_percent=? WHERE telegram_id=?").bind(now+30*60,unlucky?-3:18,userId).run();
    return await sendUseResult(env,chatId,fromButton,unlucky?"🪙 Не повезло: −3% удачи на 30 минут.":"🪙 Повезло: +18% удачи на 30 минут.");
  }
  if (item === "clover") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Клевер уже использован.");
    await db.prepare("UPDATE users SET clover_bonus_until=MAX(clover_bonus_until,?) WHERE telegram_id=?").bind(now+20*60,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🍀 +20% удачи на 20 минут.");
  }
  if (item === "tea") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Чай уже использован.");
    await db.prepare("UPDATE users SET tea_bonus_until = MAX(tea_bonus_until, ?) WHERE telegram_id = ?").bind(now + 15*60,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🍵 +10 процентных пунктов к шансу победы в рулетке на 15 минут.");
  }
  if (item === "coffee") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    const workChanged=await reduceWorkCooldown(db,userId,5*60);
    const rouletteChanged=await reduceRouletteCooldown(db,userId,5*60);
    return await sendUseResult(env,chatId,fromButton,workChanged||rouletteChanged?"☕ Таймер работы и/или блокировка рулетки сокращены на 5 минут.":"☕ Активных таймеров не было.");
  }
  if (item === "milkshake" || item === "chocolate" || item === "lemonade") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    const config = item === "milkshake" ? [70,15*60,8*60] : item === "chocolate" ? [25,5*60,0] : [15,10*60,6*60];
    if (config[2]) await reduceWorkCooldown(db,userId,config[2]);
    if (item === "lemonade") {
      await reduceRouletteCooldown(db,userId,6*60);
      await db.prepare("UPDATE users SET lemonade_bonus_until=MAX(lemonade_bonus_until,?) WHERE telegram_id=?").bind(now+10*60,userId).run();
    }
    await setFlatWorkBonus(db,userId,config[0],config[1]);
    const labels = {
      milkshake: "🥛 −8 минут к работе и +70🌀 к работе на 15 минут.",
      chocolate: "🍫 +25🌀 к работе на 5 минут.",
      lemonade: "🥤 −6 минут к работе и +15🌀 к работе на 10 минут.",
    };
    return await sendUseResult(env,chatId,fromButton,labels[item]);
  }
  if (item === "dimentor_tea") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Чай Диментора уже использован.");
    await reduceWorkCooldown(db,userId,8*60);
    await db.prepare("UPDATE users SET dimentor_tea_until=MAX(dimentor_tea_until,?) WHERE telegram_id=?").bind(now+30*60,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🍵 −8 минут к таймеру работы и +5% удачи на 30 минут.");
  }
  if (item === "dimentor_burger" || item === "dimentor_sandwich" || item === "dimentor_lunch" || item === "dimentor_coffee" || item === "dimentor_chocolate") {
    // The old sandwich promo-chance bonus is unavailable in this Worker; the item can still trigger the Chef perk below.
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    let message="";
    if(item==="dimentor_burger"){await db.prepare("UPDATE users SET balance=balance+500 WHERE telegram_id=?").bind(userId).run();await setNextWorkBonus(db,userId,300,20*60);message="🍔 +500🌀 и +300🌀 к следующей работе на 20 минут.";}
    if(item==="dimentor_sandwich"){await db.prepare("UPDATE users SET sandwich_promo_until=MAX(sandwich_promo_until,?) WHERE telegram_id=?").bind(now+30*60,userId).run();message="🥪 +30 процентных пунктов к шансу промокода на 30 минут."; }
    if(item==="dimentor_lunch"){await reduceWorkCooldown(db,userId,10*60);await db.prepare("UPDATE users SET coin_bonus_until=?,coin_bonus_percent=10 WHERE telegram_id=?").bind(now+20*60,userId).run();message="🍱 −10 минут к работе и +10% удачи на 20 минут.";}
    if(item==="dimentor_coffee"){await reduceWorkCooldown(db,userId,25*60);await reduceRouletteCooldown(db,userId,5*60);await db.prepare("UPDATE users SET bad_luck_until=?,bad_luck_percent=0,coin_bonus_until=CASE WHEN coin_bonus_percent<0 THEN ? ELSE coin_bonus_until END,coin_bonus_percent=CASE WHEN coin_bonus_percent<0 THEN 0 ELSE coin_bonus_percent END WHERE telegram_id=?").bind(now,now,userId).run();message="☕ −25 минут к работе, −5 минут блокировки рулетки и сняты негативные эффекты.";}
    if(item==="dimentor_chocolate"){await setNextWorkBonus(db,userId,1000,15*60);await db.prepare("UPDATE users SET coin_bonus_until=?,coin_bonus_percent=15 WHERE telegram_id=?").bind(now+15*60,userId).run();message="🍫 +1 000🌀 к следующей работе и +15% удачи на 15 минут.";}
    const chef = item === "dimentor_tea" ? false : await applyChefHatEffect(db,userId,now);
    return await sendUseResult(env,chatId,fromButton,message+(chef?"\n👨‍🍳 Повар: +50🌀 и +15% к выплатам на 10 минут.":""));
  }
  if (item === "spaghetti") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    await db.prepare("UPDATE users SET shop_discount_until = MAX(shop_discount_until, ?) + 86400, shop_discount_pct = 15 WHERE telegram_id = ?").bind(now,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🍝 Скидка 15% на покупки в магазине на 24 часа.");
  }
  if (item === "laptop") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    await db.prepare("UPDATE users SET balance=balance+500,laptop_bonus_until=MAX(laptop_bonus_until,?) WHERE telegram_id=?").bind(now+30*60,userId).run();
    return await sendUseResult(env,chatId,fromButton,"🖥️ +500🌀 и +5% удачи на 30 минут.");
  }
  if (item === "energy") {
    const workReduced=await halveWorkCooldown(db,userId);
    const rouletteReduced=await halveRouletteCooldown(db,userId);
    if(!workReduced&&!rouletteReduced)return await replyUseError(env,chatId,fromButton,"⚡ Нет активных таймеров. Энергетик сохранён.");
    if(!await consumeInventoryItem(db,userId,slot,item))return await replyUseError(env,chatId,fromButton,"Предмет уже использован.");
    return await sendUseResult(env,chatId,fromButton,"⚡ Оставшееся время работы и/или рулетки уменьшено вдвое.");
  }
  if (item === "flashka") {
    const rows=await db.prepare("SELECT item_id FROM inventory WHERE telegram_id=? AND slot<>? ORDER BY slot").bind(userId,slot).all();
    const otherItems=(rows.results||[]).filter(entry=>CATALOG[entry.item_id]);
    if(!otherItems.length)return await replyUseError(env,chatId,fromButton,"💾 Нет других предметов. Флешка сохранена.");
    const free=await listFreeSlots(db,userId,slot);
    if(!free.length)return await replyUseError(env,chatId,fromButton,"💾 Нужен ещё один свободный слот для копии. Флешка сохранена.");
    const chosen=otherItems[Math.floor(Math.random()*otherItems.length)].item_id;
    if(!await consumeInventoryItem(db,userId,slot,item))return await replyUseError(env,chatId,fromButton,"Флешка уже использована.");
    await db.prepare("INSERT INTO inventory (telegram_id,slot,item_id) VALUES (?,?,?)").bind(userId,free[0],chosen).run();
    return await sendUseResult(env,chatId,fromButton,"💾 Скопирован предмет: "+itemLabel(chosen)+" → слот "+free[0]+".");
  }
  if (item === "wand") {
    const pool=["bear","coffee","tea","beer","chocolate","pistol","lemonade","coin","flashka","energy","clover","laptop","milkshake","heart","dimentor_tea","dimentor_food_set","dimentor_burger","dimentor_sandwich","dimentor_lunch","dimentor_coffee","dimentor_chocolate","spaghetti","package_items","mirror","suspicious_eye","glasses","dice_of_fate","crystal_ball","chaos_potion","pills_jar","kfc_wings_box","first_aid_kit","yellow_light_jar","yellow_light_barrel","magnet","pokofon","golden_coin","t_488","glitch"];
    const free=await listFreeSlots(db,userId,slot);
    if(free.length<2)return await replyUseError(env,chatId,fromButton,"🪄 Для волшебной палочки нужны 2 свободных слота. Предмет сохранён.");
    const rewards=[pool[Math.floor(Math.random()*pool.length)],pool[Math.floor(Math.random()*pool.length)]];
    try {
      const statements=[db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id='wand'").bind(userId,slot)];
      for(let index=0;index<2;index++) statements.push(db.prepare("INSERT INTO inventory (telegram_id,slot,item_id) SELECT ?,?,? WHERE changes()>0").bind(userId,free[index],rewards[index]));
      const results=await db.batch(statements);
      if(!Number(results[0]?.meta?.changes||0)||results.slice(1).some(result=>!Number(result?.meta?.changes||0)))
        return await replyUseError(env,chatId,fromButton,"Не удалось безопасно использовать палочку. Проверь инвентарь перед повторной попыткой.");
      return await sendUseResult(env,chatId,fromButton,"🪄 Палочка создала два предмета:\n• "+itemLabel(rewards[0])+" → слот "+free[0]+"\n• "+itemLabel(rewards[1])+" → слот "+free[1]);
    } catch(error) {
      console.error("Wand item creation failed:",error?.message||"Unknown error");
      return await replyUseError(env,chatId,fromButton,"Не удалось создать предметы. Исходный предмет сохранён, если транзакция была отменена базой.");
    }
  }
  if (item === "mirror") {
    if (!await consumeInventoryItem(db,userId,slot,item)) return await replyUseError(env,chatId,fromButton,"Зеркало уже использовано.");
    const key = "mirror_pending_" + userId;
    await db.prepare("INSERT OR REPLACE INTO app_state (key,value) VALUES (?,?)").bind(key,JSON.stringify({expiresAt:now+300})).run();
    return await sendUseResult(env,chatId,fromButton,"🪞 Зеркальная сущность появилась. Напиши два разных номера слотов через пробел (например: 3 7). У тебя 5 минут. Для отмены напиши «отмена».");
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
  if (item === "golden_coin" || item === "moon_medallion") {
    return await equipPerk(env, chatId, userId, slot, item, fromButton, true);
  }

  return await replyUseError(
    env, chatId, fromButton,
    "Эффект этого старого предмета пока не подключён. Предмет оставлен в инвентаре и не потрачен.",
  );
}

async function equipPerk(env, chatId, userId, slot, item, fromButton, legacyItem = false) {
  const db = env.shop_db;
  if(legacyItem) await db.prepare("INSERT OR IGNORE INTO user_perks (telegram_id,perk_id) VALUES (?,?)").bind(userId,item).run();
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
    "work_flat_until, work_flat_amount, work_multiplier_until, work_multiplier, beer_bonus_until, kfc_bonus_until, shop_discount_until, shop_discount_pct, " +
    "pass_bag_until, pass_bag_start_slot, pass_bag_end_slot, pass_next_work_bonus, pass_next_work_multiplier, pass_luck_until, pass_luck_percent, coin_bonus_until, coin_bonus_percent, clover_bonus_until, laptop_bonus_until, dimentor_tea_until, pokofon_until, bad_luck_until, bad_luck_percent, promo_boost_until, heart_luck_until, kfc_promo_until, sandwich_promo_until, lemonade_bonus_until FROM users WHERE telegram_id = ?",
  ).bind(userId).first();
  if (!user) throw new Error("Player profile does not exist.");
  return user;
}

async function getCapacity(db, userId, userSnapshot = null) {
  await expireBattlePassBag(db, userId);
  const user = await getStoreUser(db, userId);
  const now = Math.floor(Date.now() / 1000);
  const vip = Number(user.vip_permanent || 0) === 1 || Number(user.vip_until || 0) > now;
  const backpack = Number(user.backpack_until || 0) > now;
  const passBag = Number(user.pass_bag_until || 0) > now;
  return BASE_SLOTS + (vip ? VIP_EXTRA_SLOTS : 0) + (backpack ? BACKPACK_EXTRA_SLOTS : 0) + (passBag ? 10 : 0);
}

async function expireBattlePassBag(db, userId) {
  const user = await db.prepare(
    "SELECT pass_bag_until, pass_bag_start_slot, pass_bag_end_slot, vip_permanent, vip_until, backpack_until FROM users WHERE telegram_id = ?",
  ).bind(userId).first();
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = Number(user?.pass_bag_until || 0);
  const start = Number(user?.pass_bag_start_slot || 0);
  const end = Number(user?.pass_bag_end_slot || 0);
  if (!expiresAt || expiresAt > now || !start || end < start) return;
  const inventory = await db.prepare("SELECT slot, item_id, uses_left, expires_at FROM inventory WHERE telegram_id = ? ORDER BY slot").bind(userId).all();
  const allRows = inventory.results || [];
  const bagRows = allRows.filter((row) => Number(row.slot) >= start && Number(row.slot) <= end);
  const bagSlots = new Set(bagRows.map((row) => Number(row.slot)));
  const vip = Number(user.vip_permanent || 0) === 1 || Number(user.vip_until || 0) > now;
  const backpack = Number(user.backpack_until || 0) > now;
  const capacity = BASE_SLOTS + (vip ? VIP_EXTRA_SLOTS : 0) + (backpack ? BACKPACK_EXTRA_SLOTS : 0);
  const otherRows = allRows.filter((row) => !bagSlots.has(Number(row.slot)));
  const occupied = new Set(otherRows.filter((row) => Number(row.slot) <= capacity).map((row) => Number(row.slot)));
  const freeSlots = [];
  for (let slot = 1; slot <= capacity; slot += 1) if (!occupied.has(slot)) freeSlots.push(slot);
  const overflow = otherRows.filter((row) => Number(row.slot) > capacity);
  const moved = overflow.slice(0, freeSlots.length);
  const giftRows = [...bagRows, ...overflow.slice(freeSlots.length)];
  const statements = [];
  for (const row of [...bagRows, ...overflow]) statements.push(db.prepare("DELETE FROM inventory WHERE telegram_id = ? AND slot = ?").bind(userId, Number(row.slot)));
  for (let index = 0; index < moved.length; index += 1) {
    const row = moved[index];
    statements.push(db.prepare("INSERT INTO inventory (telegram_id, slot, item_id, uses_left, expires_at) VALUES (?, ?, ?, ?, ?)")
      .bind(userId, freeSlots[index], row.item_id, row.uses_left ?? null, row.expires_at ?? null));
  }
  if (giftRows.length) {
    const items = giftRows.map((row) => ({ item_id: row.item_id, uses_left: row.uses_left ?? null, expires_at: row.expires_at ?? null }));
    statements.push(db.prepare("INSERT INTO battle_pass_gifts (telegram_id, items_json, created_at) VALUES (?, ?, ?)").bind(userId, JSON.stringify(items), now));
  }
  statements.push(db.prepare("UPDATE users SET pass_bag_until = 0, pass_bag_start_slot = 0, pass_bag_end_slot = 0 WHERE telegram_id = ? AND pass_bag_until = ?").bind(userId, expiresAt));
  if (statements.length) await db.batch(statements);
}

async function openBattlePassBagGift(db, userId, giftId) {
  if (!Number.isInteger(giftId) || giftId <= 0) return "Подарок не найден.";
  const gift = await db.prepare("SELECT items_json FROM battle_pass_gifts WHERE gift_id = ? AND telegram_id = ?").bind(giftId, userId).first();
  if (!gift) return "Этот подарок уже открыт или не принадлежит тебе.";
  let items;
  try { items = JSON.parse(gift.items_json); } catch { items = []; }
  if (!Array.isArray(items) || !items.length) return "Подарок пуст. Его можно удалить без потери предметов.";
  const free = await listFreeSlots(db, userId, 0);
  if (free.length < items.length) return "Нужно " + items.length + " свободных слотов, сейчас доступно " + free.length + ". Освободи место — подарок останется у тебя.";
  const statements = [db.prepare("DELETE FROM battle_pass_gifts WHERE gift_id = ? AND telegram_id = ?").bind(giftId, userId)];
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    statements.push(db.prepare("INSERT INTO inventory (telegram_id, slot, item_id, uses_left, expires_at) SELECT ?, ?, ?, ?, ? WHERE changes() > 0")
      .bind(userId, free[index], String(item.item_id), item.uses_left ?? null, item.expires_at ?? null));
  }
  const result = await db.batch(statements);
  if (!Number(result[0]?.meta?.changes || 0) || result.slice(1).some((row) => !Number(row.meta?.changes || 0))) return "Не удалось безопасно открыть подарок. Его содержимое сохранено.";
  return "🎁 Подарок открыт! Возвращено предметов: " + items.length + ". Слоты: " + free.slice(0, items.length).join(", ") + ".";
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
  const fishingLabel = fishingItemLabel(itemId);
  if (fishingLabel) return fishingLabel;
  return "📦 " + String(itemId).replace(/_/g, " ");
}

export function extractPlayerActiveEffects(playerContext) {
  const context = String(playerContext ?? "");
  const heading = "Активные эффекты и статусы:";
  const headingIndex = context.indexOf(heading);
  if (headingIndex < 0) return "Активных эффектов нет";

  const lines = context
    .slice(headingIndex + heading.length)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) =>
      line !== "Экипированный перк: нет" &&
      line !== "Другие временные эффекты: не обнаружены"
    );

  return lines.length ? lines.join("\n") : "Активных эффектов нет";
}

export async function getPlayerAIContext(db, userId) {
  await ensureStoreSchema(db);
  const user = await getStoreUser(db, String(userId));
  const now = Math.floor(Date.now() / 1000);
  const [inventoryResult, perksResult] = await Promise.all([
    db.prepare("SELECT slot,item_id,uses_left,expires_at FROM inventory WHERE telegram_id=? ORDER BY slot")
      .bind(String(userId)).all(),
    db.prepare("SELECT perk_id FROM user_perks WHERE telegram_id=? ORDER BY created_at")
      .bind(String(userId)).all(),
  ]);
  const inventory = inventoryResult.results || [];
  const perks = (perksResult.results || []).map((row) => row.perk_id);
  const remaining = (until) => {
    const seconds = Math.max(0, Number(until || 0) - now);
    if (!seconds) return "";
    const minutes = Math.ceil(seconds / 60);
    return minutes >= 60
      ? Math.floor(minutes / 60) + " ч " + (minutes % 60) + " мин"
      : minutes + " мин";
  };
  const effects = [];
  const equipped = String(user.equipped_item || "");
  if (equipped) {
    effects.push("Экипированный перк: " + itemLabel(equipped) + " — " +
      (CATALOG[equipped]?.description || "описание эффекта отсутствует"));
  } else {
    effects.push("Экипированный перк: нет");
  }
  if (Number(user.vip_permanent || 0) === 1) effects.push("VIP: постоянно");
  else if (Number(user.vip_until || 0) > now) effects.push("VIP: ещё " + remaining(user.vip_until));
  if (Number(user.backpack_until || 0) > now) effects.push("Дополнительные слоты рюкзака: ещё " + remaining(user.backpack_until));
  if (Number(user.pass_bag_until || 0) > now) effects.push("Мешок с подарками: +10 слотов ещё " + remaining(user.pass_bag_until));
  if (Number(user.pass_luck_until || 0) > now) effects.push("Удача: +" + Number(user.pass_luck_percent || 0) + "%, ещё " + remaining(user.pass_luck_until));
  if (Number(user.pass_next_work_bonus || 0) > 0) effects.push("Сосулька: +" + Number(user.pass_next_work_bonus) + "🌀 и ×" + Number(user.pass_next_work_multiplier || 2) + " к следующей работе");
  if (Number(user.rubber_band_until || 0) > now) effects.push("Резинка: активна ещё " + remaining(user.rubber_band_until));  if (Number(user.coin_bonus_until || 0) > now) effects.push("Монета удачи: " + Number(user.coin_bonus_percent || 0) + "%, ещё " + remaining(user.coin_bonus_until));
  if (Number(user.clover_bonus_until || 0) > now) effects.push("Клевер: +20% удачи, ещё " + remaining(user.clover_bonus_until));
  if (Number(user.laptop_bonus_until || 0) > now) effects.push("Ноутбук: +5% удачи, ещё " + remaining(user.laptop_bonus_until));
  if (Number(user.dimentor_tea_until || 0) > now) effects.push("Чай Диментора: +5% удачи, ещё " + remaining(user.dimentor_tea_until));
  if (Number(user.pokofon_until || 0) > now) effects.push("Покофон: +16% удачи и защита от плохих эффектов, ещё " + remaining(user.pokofon_until));
  if (Number(user.heart_luck_until || 0) > now) effects.push("Сердце: +6% удачи, ещё " + remaining(user.heart_luck_until));
  if (Number(user.bad_luck_until || 0) > now && Number(user.rubber_band_until || 0) <= now) effects.push("Плохая удача: −" + Number(user.bad_luck_percent || 0) + "%, ещё " + remaining(user.bad_luck_until));
  if (Number(user.chef_buff_until || 0) > now) effects.push("Усиление повара: +15% к выплате за работу, ещё " + remaining(user.chef_buff_until));
  if (Number(user.work_bonus_until || 0) > now) effects.push("Временный бонус к работе: +" + Number(user.work_bonus_amount || 0) + "🌀, ещё " + remaining(user.work_bonus_until));
  if (Number(user.work_flat_until || 0) > now) effects.push("Фиксированная прибавка к работе: +" + Number(user.work_flat_amount || 0) + "🌀, ещё " + remaining(user.work_flat_until));
  if (Number(user.work_multiplier_until || 0) > now) effects.push("Множитель работы: ×" + Number(user.work_multiplier || 1) + ", ещё " + remaining(user.work_multiplier_until));
  if (Number(user.beer_bonus_until || 0) > now) effects.push("Пиво: +150🌀 к работе, ещё " + remaining(user.beer_bonus_until));
  if (Number(user.kfc_bonus_until || 0) > now) effects.push("Бокс крылышек: +300🌀 к работе, ещё " + remaining(user.kfc_bonus_until));
  if (Number(user.shop_discount_until || 0) > now) effects.push("Скидка магазина: " + Number(user.shop_discount_pct || 0) + "%, ещё " + remaining(user.shop_discount_until));
  if (effects.length === 1) effects.push("Другие временные эффекты: не обнаружены");

  const inventoryLines = inventory.length
    ? inventory.map((row) => {
        const uses = row.uses_left === null || row.uses_left === undefined ? "" : " (" + Number(row.uses_left) + " использ.)";
        const expires = Number(row.expires_at || 0) > now ? ", истекает через " + remaining(row.expires_at) : "";
        return Number(row.slot) + ". " + itemLabel(row.item_id) + uses + expires;
      })
    : ["пусто"];
  const goldBits = Number(user.gold_bits || 0);
  return [
    "Проверенные данные только текущего пользователя из игровой базы:",
    "Баланс: " + formatNumber(user.balance) + "🌀.",
    "Голда: " + (goldBits / 10).toFixed(1) + " (" + goldBits + " кусочков).",
    "Инвентарь (" + inventory.length + " предметов):\n" + inventoryLines.join("\n"),
    "Купленные перки: " + (perks.length ? perks.map(itemLabel).join(", ") : "нет") + ".",
    "Активные эффекты и статусы:\n" + effects.join("\n"),
  ].join("\n");
}


export async function redeemPromoReward(db, userId, code, now = Math.floor(Date.now() / 1000)) {
  const normalized = String(code || "").trim().toUpperCase();
  const promo = await db.prepare(
    "SELECT reward_item, expires_at, owner_user_id FROM promo_codes WHERE UPPER(code) = ?",
  ).bind(normalized).first();

  if (!promo) return { ok: false, reason: "not_found", message: "Промокод не найден." };
  if (promo.owner_user_id && String(promo.owner_user_id) !== String(userId)) return { ok: false, reason: "not_found", message: "Промокод не найден." };
  if (Number(promo.expires_at || 0) <= now) {
    return { ok: false, reason: "expired", message: "Срок действия промокода истёк." };
  }

  const itemId = String(promo.reward_item || "");
  if (!PROMO_REWARD_ITEMS.includes(itemId) || !CATALOG[itemId] || PERK_ITEM_IDS.has(itemId)) {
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
    "SELECT ?, ?, ? WHERE EXISTS (SELECT 1 FROM promo_codes WHERE UPPER(code) = ? AND expires_at > ?)",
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
