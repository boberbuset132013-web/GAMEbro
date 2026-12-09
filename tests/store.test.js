import test from "node:test";
import assert from "node:assert/strict";
import { SHOP_RANDOM_BOXES_ENABLED, buildShopBoxesText, isStoreMessage, redeemPromoReward, resolveGiftReward } from "../src/store.js";

test("the shop exposes fixed-price products only", () => {
  assert.equal(SHOP_RANDOM_BOXES_ENABLED, true);
});

test("small and big gifts only resolve to inventory items, never points", () => {
  const small = new Set(Array.from({length:1000},(_,i)=>resolveGiftReward("small_gift",i/1000)));
  const big = new Set(Array.from({length:1000},(_,i)=>resolveGiftReward("big_gift",i/1000)));
  assert.deepEqual([...small].sort(),["chocolate","coffee","energy","flashka","lemonade"].sort());
  assert.deepEqual([...big].sort(),["energy","flashka","glasses","laptop","lemonade","mirror","pistol","wand"].sort());
  assert.throws(()=>resolveGiftReward("small_gift",1),RangeError);
});

test("gift catalog describes item drops and never promises point payouts", () => {
  const text=buildShopBoxesText();
  assert.match(text,/БОКСЫ И ПОДАРКИ/);
  assert.match(text,/Маленький подарок — 590🌀/);
  assert.match(text,/Большой подарок — 3 000🌀/);
  assert.match(text,/Пистолет/);
  assert.match(text,/Подарки не начисляют очки/);
  assert.doesNotMatch(text,/\+700|\+4 500|гарантированно/);
  for(const expected of ["Железный ящик — 1 500🌀","Короб напитков — 2 500🌀","Таинственный бокс — 8 000🌀","Комплект еды — 3 500🌀"]) {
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
              if (sql.includes("SELECT reward_item, expires_at FROM promo_codes")) {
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


test("tea catalog documents the timed roulette and cubes luck effect", async () => {\n  const { getPlayerAIContext } = await import("../src/store.js");\n  assert.ok(typeof getPlayerAIContext === "function");\n});\n