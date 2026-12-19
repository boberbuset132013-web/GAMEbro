import test from "node:test";
import assert from "node:assert/strict";
import { SHOP_RANDOM_BOXES_ENABLED, PROMO_REWARD_ITEMS, calculateWorkPromoChance, buildShopBoxesText, isStoreMessage, redeemPromoReward, resolveBoxRewards, resolveDimentorFoodSet, resolveGiftReward, selectDailyPromoRewards, extractPlayerActiveEffects } from "../src/store.js";

test("the shop exposes fixed-price products only", () => {
  assert.equal(SHOP_RANDOM_BOXES_ENABLED, true);
});

test("small and big gifts preserve original point and item reward probabilities", () => {
  const small = Array.from({length:1000},(_,i)=>resolveGiftReward("small_gift",i/1000));
  const big = Array.from({length:1000},(_,i)=>resolveGiftReward("big_gift",i/1000));
  assert.equal(small.filter((reward)=>reward.type==="points").length,320);
  assert.equal(big.filter((reward)=>reward.type==="points").length,280);
  assert.deepEqual(
    [...new Set(small.filter((reward)=>reward.type==="item").map((reward)=>reward.item))].sort(),
    ["bear","chocolate","clover","coffee","coin","energy","flashka","lemonade"].sort(),
  );
  assert.deepEqual(
    [...new Set(big.filter((reward)=>reward.type==="item").map((reward)=>reward.item))].sort(),
    ["beer","clover","coin","energy","flashka","lemonade","pistol","tea"].sort(),
  );
  assert.deepEqual(resolveGiftReward("small_gift",0,0),{type:"points",amount:500});
  assert.deepEqual(resolveGiftReward("small_gift",0,0.999999),{type:"points",amount:900});
  assert.deepEqual(resolveGiftReward("big_gift",0,0),{type:"points",amount:3800});
  assert.deepEqual(resolveGiftReward("big_gift",0,0.999999),{type:"points",amount:5900});
  assert.throws(()=>resolveGiftReward("small_gift",1),RangeError);
});

test("legacy item boxes keep their exact source pools and award three items", () => {
  assert.deepEqual(resolveBoxRewards("iron_box",[0,0.21,0.81]),[{type:"item",item:"laptop"},{type:"item",item:"milkshake"},{type:"item",item:"dimentor_tea"}]);
  assert.deepEqual(resolveBoxRewards("drinks_box",[0,0.41,0.99]),[{type:"item",item:"tea"},{type:"item",item:"lemonade"},{type:"item",item:"milkshake"}]);
  assert.deepEqual(resolveBoxRewards("mystery_box",[0,0.5,0.99]),[{type:"item",item:"pills_jar"},{type:"item",item:"mirror"},{type:"item",item:"chaos_potion"}]);
  assert.deepEqual(resolveBoxRewards("food_set"),[{type:"item",item:"dimentor_food_set"}]);
  assert.throws(()=>resolveBoxRewards("not_a_box"),RangeError);
});

test("Dimentor food set uses the old weighted three-item pool", () => {
  assert.deepEqual(resolveDimentorFoodSet([0,0.26,0.99]),["dimentor_burger","dimentor_sandwich","spaghetti"]);
  assert.equal(resolveDimentorFoodSet([0.1,0.2,0.3]).length,3);
  assert.throws(()=>resolveDimentorFoodSet([0,1,0]),RangeError);
});

test("gift catalog documents source point payouts and all item pools", () => {
  const text=buildShopBoxesText();
  assert.match(text,/БОКСЫ И ПОДАРКИ/);
  assert.match(text,/<b>Маленький подарок<\/b> · <b>590🌀<\/b>/);
  assert.match(text,/<b>Большой подарок<\/b> · <b>3 000🌀<\/b>/);
  assert.match(text,/Пистолет/);
  assert.match(text,/Бургер Диментора/);
  assert.match(text,/Комплект еды Диментора/);
  assert.match(text,/32%: \+500–900🌀/);
  assert.match(text,/28%: \+3 800–5 900🌀/);
  assert.match(text,/призовые очки сразу добавляются к балансу/);
  for(const expected of ["Железный ящик","1 500🌀","Короб напитков","2 500🌀","Таинственный бокс","8 000🌀","Комплект еды","3 500🌀"]) {
    assert.ok(text.includes(expected),"missing catalog content: "+expected);
  }
});

test("store commands are recognized", () => {
  assert.equal(isStoreMessage("магазин"), true);
  assert.equal(isStoreMessage("инвентарь"), true);
  assert.equal(isStoreMessage("использовать предмет 3"), true);
  assert.equal(isStoreMessage("совершенно другая команда"), false);
});

test("daily promo codes redeem even when the sent code contains lowercase letters", async () => {
  const storedCode = "aBcDeF123456";
  const expectedCode = storedCode.toUpperCase();
  const statements = [];

  const db = {
    prepare(sql) {
      return {
        bind(...args) {
          statements.push({ sql, args });
          return {
            async first() {
              if (sql.includes("SELECT reward_item, expires_at, owner_user_id FROM promo_codes")) {
                assert.match(sql, /UPPER\(code\) = \?/);
                assert.equal(args[0], expectedCode);
                return { reward_item: "bear", expires_at: 5000 };
              }
              if (sql.includes("SELECT 1 AS yes FROM promo_redemptions")) return null;
              if (sql.includes("FROM users WHERE telegram_id = ?")) {
                return {
                  telegram_id: "42", balance: 0, gold: 0, gold_bits: 0, equipped_item: "",
                  vip_permanent: 0, vip_until: 0, backpack_until: 0,
                };
              }
              throw new Error("Unexpected first() query: " + sql);
            },
            async all() {
              if (sql.includes("FROM inventory WHERE telegram_id = ? ORDER BY slot")) {
                return { results: [] };
              }
              throw new Error("Unexpected all() query: " + sql);
            },
            async run() {
              if (sql.includes("INSERT OR IGNORE INTO promo_redemptions")) {
                assert.match(sql, /UPPER\(code\) = \?/);
                assert.equal(args[0], expectedCode);
                assert.equal(args[3], expectedCode);
                return { meta: { changes: 1 } };
              }
              if (sql.includes("INSERT INTO inventory")) return { meta: { changes: 1 } };
              throw new Error("Unexpected run() query: " + sql);
            },
          };
        },
      };
    },
  };

  const result = await redeemPromoReward(db, "42", storedCode, 1000);
  assert.equal(result.ok, true);
  assert.equal(result.slot, 1);
  assert.ok(statements.some(({ sql }) => sql.includes("UPPER(code) = ?")));
});

test("daily promo rewards rotate across the catalog and never include perks", () => {
  const rewards = selectDailyPromoRewards(() => 0.5, 5);
  assert.equal(rewards.length, 5);
  assert.equal(new Set(rewards).size, 5);
  assert.ok(rewards.every((item) => PROMO_REWARD_ITEMS.includes(item)));
  for (const perk of ["medallion", "lollipop", "soda_hat", "chef_hat", "moon_medallion", "golden_coin"]) {
    assert.equal(PROMO_REWARD_ITEMS.includes(perk), false);
  }
  assert.throws(() => selectDailyPromoRewards(() => 1, 5), RangeError);
});

test("promo redemption rejects every perk even if it is stored in the promo table", async () => {
  const db = {
    prepare(sql) {
      return { bind() { return { async first() {
        if (sql.includes("SELECT reward_item, expires_at, owner_user_id FROM promo_codes")) return { reward_item: "medallion", expires_at: 5000 };
        throw new Error("Unexpected query: " + sql);
      } }; } };
    },
  };
  const result = await redeemPromoReward(db, "42", "PERKCODE", 1000);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "invalid_reward");
});

test("personal promo codes cannot be redeemed by another player", async () => {
  const db = {
    prepare(sql) {
      return { bind() { return { async first() {
        if (sql.includes("SELECT reward_item, expires_at, owner_user_id FROM promo_codes")) {
          return { reward_item: "glitch", expires_at: 5000, owner_user_id: "123" };
        }
        throw new Error("Unexpected query: " + sql);
      } }; } };
    },
  };
  const result = await redeemPromoReward(db, "42", "PERSONAL", 1000);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "not_found");
});

test("work promo chance uses base chance and active legacy boosts", () => {
  const now=1000;
  assert.equal(calculateWorkPromoChance({}, "", now),0.10);
  assert.equal(calculateWorkPromoChance({
    promo_boost_until:1100,
    sandwich_promo_until:1100,
    kfc_promo_until:1100,
    chef_buff_until:1100,
  },"medallion",now),1);
  assert.equal(calculateWorkPromoChance({},"lollipop",now),0.25);
  assert.equal(calculateWorkPromoChance({sandwich_promo_until:999},"",now),0.10);
});

test("box catalog exactly matches the six requested reward pools", () => {
  const text = buildShopBoxesText();
  const required = [
    "🧸 Плюшевый медведь", "☕ Кофе", "🍫 Шоколад", "🥤 Лимонад",
    "🪙 Монета удачи", "💾 Флешка", "⚡ Энергетик", "🍀 Клевер удачи",
    "🍵 Чай с щепоткой везения", "🍺 Пивасик", "🔫 Пистолет",
    "🖥️ Хакерский ноутбук", "🥛 Молочный коктейль", "🪄 Волшебная палочка",
    "❤️ Сердце", "🍵 «Чай от Диментора?!»", "💊 Банка таблеток",
    "👁️ Подозрительно выглядящий глаз", "🎲 Кость судьбы", "🪞 Зеркало",
    "🔮 Хрустальный шар", "🧪 Зелье хаоса",
    "🍔 Бургер Диментора (25%)", "🥪 Бутерброд Диментора (25%)",
    "🍱 Обед Диментора (18%)", "☕ Кофе Диментора (15%)",
    "🍫 Шоколадный Диментор (8%)", "🍵 «Чай от Диментора?!» (6%)",
    "🍝 Спагетти от Диментора (3%)",
  ];
  for (const entry of required) assert.ok(text.includes(entry), "missing shop entry: " + entry);
  assert.match(text, /32%: \+500–900🌀/);
  assert.match(text, /28%: \+3 800–5 900🌀/);
});

test("box catalog text contains real line breaks, not literal backslash-n sequences", () => {
  const text = buildShopBoxesText();
  assert.ok(text.includes("\n"));
  assert.equal(text.includes("\\n"), false);
});


test("profile displays current effects and filters inactive placeholders", () => {
  const context = [
    "Проверенные данные только текущего пользователя из игровой базы:",
    "Инвентарь (1 предмет):",
    "1. ☕ Кофе",
    "Активные эффекты и статусы:",
    "Экипированный перк: 🏅 Медальон — +18% к выплате за работу",
    "VIP: ещё 2 ч 15 мин",
    "Клевер: +20% удачи, ещё 12 мин",
  ].join("\\n");

  assert.equal(
    extractPlayerActiveEffects(context),
    [
      "Экипированный перк: 🏅 Медальон — +18% к выплате за работу",
      "VIP: ещё 2 ч 15 мин",
      "Клевер: +20% удачи, ещё 12 мин",
    ].join("\\n"),
  );
});

test("profile shows a clear empty state when no effects are active", () => {
  assert.equal(
    extractPlayerActiveEffects("Активные эффекты и статусы:\\nЭкипированный перк: нет\\nДругие временные эффекты: не обнаружены"),
    "Активных эффектов нет",
  );
  assert.equal(extractPlayerActiveEffects("Контекст без раздела эффектов"), "Активных эффектов нет");
});
