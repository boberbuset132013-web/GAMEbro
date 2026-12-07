import test from "node:test";
import assert from "node:assert/strict";
import {
  AUTO_CHAT_AI_MODEL,
  CHAT_AI_MODELS,
  DEFAULT_CHAT_AI_MODEL,
  buildGamebroSystemPrompt,\n  buildPlayerStateFallback,
  selectChatAIModels,
} from "../src/ai.js";

test("the model catalog contains 16 unique text-generation models", () => {
  assert.equal(CHAT_AI_MODELS.length, 16);
  assert.equal(new Set(CHAT_AI_MODELS.map((model) => model.id)).size, 16);
  assert.equal(DEFAULT_CHAT_AI_MODEL, AUTO_CHAT_AI_MODEL);
});

test("auto mode routes programming requests to technical models", () => {
  const models = selectChatAIModels(AUTO_CHAT_AI_MODEL, "Помоги исправить ошибку в JavaScript коде");
  assert.equal(models.length, 3);
  assert.equal(models[0].id, "@cf/qwen/qwen3.8-27b");
  assert.equal(models[1].id, "@cf/moonshotai/kimi-k2.7-code");
});

test("auto mode routes ordinary questions to a fast model first", () => {
  const models = selectChatAIModels(AUTO_CHAT_AI_MODEL, "Привет, как дела?");
  assert.equal(models[0].id, "@cf/zai-org/glm-5.3-flash");
});

test("manual mode keeps the exact selected model", () => {
  const models = selectChatAIModels("@cf/google/gemma-4-26b-a4b-it", "объясни профиль");
  assert.equal(models.length, 1);
  assert.equal(models[0].label, "Gemma 4 26B");
});

test("unknown manual model is rejected", () => {
  assert.deepEqual(selectChatAIModels("unknown-model", "test"), []);
});

test("model prompt identifies the assistant and rejects blind agreement", () => {
  const prompt = buildGamebroSystemPrompt(CHAT_AI_MODELS[0]);
  assert.match(prompt, /ИИ-помощник GAMEbro/);
  assert.match(prompt, /Не соглашайся автоматически/);
  assert.match(prompt, /базе D1/);
  assert.match(prompt, /дуэль/);
});


test("AI knows the creator identity and recognizes the creator when addressed by username", () => {
  const prompt = buildGamebroSystemPrompt(CHAT_AI_MODELS[0], { username: "@Spamton_BigShot_hahaha", telegramId: "123" });
  assert.match(prompt, /Создатель GAMEbro: @Spamton_BigShot_hahaha/);
  assert.match(prompt, /Текущий собеседник — создатель GAMEbro/);
});

test("AI does not label unrelated users as the creator", () => {
  const prompt = buildGamebroSystemPrompt(CHAT_AI_MODELS[0], { username: "another_user", telegramId: "456" });
  assert.match(prompt, /Не называй текущего собеседника создателем/);
});


test("AI can use live player balance, inventory, and effects without repeating bot references", () => {
  const prompt = buildGamebroSystemPrompt(CHAT_AI_MODELS[0], {
    playerState: "Баланс: 250🌀. Инвентарь: 2 предмета. Активные эффекты: медальон.",
  });
  assert.match(prompt, /Баланс: 250🌀/);
  assert.match(prompt, /Инвентарь: 2 предмета/);
  assert.match(prompt, /Активные эффекты: медальон/);
  assert.match(prompt, /Не начинай каждый ответ с упоминания GAMEbro/);
});

test("AI receives the current Telegram user's display name and username", () => {
  const prompt = buildGamebroSystemPrompt(CHAT_AI_MODELS[0], {
    displayName: "Example User",
    username: "example_username",
  });
  assert.match(prompt, /Example User/);
  assert.match(prompt, /@example_username/);
});

\ntest("player state fallback answers balance, inventory, effects and normal balance questions", () => {
  const state = [
    "Баланс: 1 250🌀.",
    "Голда: 2.0 (20 кусочков).",
    "Инвентарь (2 предметов):",
    "1. ☕ Кофе",
    "2. 🧸 Плюшевый медведь",
    "Купленные перки: 🏅 Медальон.",
    "Активные эффекты и статусы:",
    "Экипированный перк: 🏅 Медальон — +18% к награде за работу",
  ].join("\\n");
  assert.match(buildPlayerStateFallback("какой у меня баланс?", state), /1 250/);
  assert.match(buildPlayerStateFallback("покажи инвентарь", state), /Кофе/);
  assert.match(buildPlayerStateFallback("какие эффекты активны?", state), /Медальон/);
  assert.match(buildPlayerStateFallback("какая нормальная норма баланса?", state), /Фиксированной нормы баланса нет/);
});
