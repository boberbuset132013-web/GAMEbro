import test from "node:test";
import assert from "node:assert/strict";
import { getGamebroKnowledge, GAMEBRO_AI_GUIDE_LINES } from "../src/ai-guide.js";
import { chatAICallbackData, parseChatAICallback } from "../src/ui.js";
import {
  AUTO_CHAT_AI_MODEL,
  CHAT_AI_MODELS,
  CHAT_AI_PERSONAS,
  DEFAULT_CHAT_AI_MODEL,
  normalizeChatAIPersona,
  buildGamebroSystemPrompt,
  buildPlayerStateFallback,
  asksAboutOwnPlayerState,
  selectChatAIModels,
  sanitizeAIResponse,
  isReplyToBotMessage,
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


test("AI receives the creator username as ordinary user context without exposing creator status", () => {
  const prompt = buildGamebroSystemPrompt(CHAT_AI_MODELS[0], { username: "@Spamton_BigShot_hahaha", telegramId: "123" });
  assert.match(prompt, /username — @Spamton_BigShot_hahaha/);
  assert.match(prompt, /Не называй собеседника создателем, владельцем или администратором/);
  assert.doesNotMatch(prompt, /Создатель GAMEbro: @Spamton_BigShot_hahaha/);
  assert.doesNotMatch(prompt, /Текущий собеседник — создатель GAMEbro/);
});

test("AI does not label unrelated users as the creator", () => {
  const prompt = buildGamebroSystemPrompt(CHAT_AI_MODELS[0], { username: "another_user", telegramId: "456" });
  assert.match(prompt, /username — @another_user/);
  assert.match(prompt, /Не называй собеседника создателем, владельцем или администратором/);
  assert.doesNotMatch(prompt, /Создатель GAMEbro:/);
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


test("player state fallback answers balance, inventory, effects and normal balance questions", () => {
  const state = [
    "Баланс: 1 250🌀.",
    "Голда: 2.0 (20 кусочков).",
    "Инвентарь (2 предметов):",
    "1. ☕ Кофе",
    "2. 🧸 Плюшевый медведь",
    "Купленные перки: 🏅 Медальон.",
    "Активные эффекты и статусы:",
    "Экипированный перк: 🏅 Медальон — +18% к награде за работу",
  ].join("\n");
  assert.match(buildPlayerStateFallback("какой у меня баланс?", state), /1 250/);
  assert.match(buildPlayerStateFallback("покажи инвентарь", state), /Кофе/);
  assert.match(buildPlayerStateFallback("какие эффекты активны?", state), /Медальон/);
  assert.match(buildPlayerStateFallback("какая нормальная норма баланса?", state), /Фиксированной нормы баланса нет/);
});


test("AI persona catalog has safe selectable styles and a neutral fallback", () => {
  assert.equal(CHAT_AI_PERSONAS.length, 8);
  assert.equal(normalizeChatAIPersona("troll"), "troll");
  assert.equal(normalizeChatAIPersona("unknown"), "default");
  assert.ok(CHAT_AI_PERSONAS.some((persona) => persona.id === "enthusiastic"));
  assert.ok(!CHAT_AI_PERSONAS.some((persona) => /влюблен/i.test(persona.label)));
});

test("AI system prompt applies selected persona without requiring bot-name repetition", () => {
  const prompt = buildGamebroSystemPrompt(CHAT_AI_MODELS[0], { persona: "nerd" });
  assert.match(prompt, /Зануда/);
  assert.match(prompt, /педантичным/);
  assert.match(prompt, /Не начинай каждый ответ с упоминания GAMEbro/);
});

test("runtime FAQ contains 500 to 1000 lines and retrieves VIP and feature guidance", () => {
  assert.ok(GAMEBRO_AI_GUIDE_LINES >= 500 && GAMEBRO_AI_GUIDE_LINES <= 1000);
  assert.match(getGamebroKnowledge("как быстрее получить VIP"), /120,0 голды/);
  assert.match(getGamebroKnowledge("что такое голда"), /отдельная премиальная валюта/);
  assert.match(getGamebroKnowledge("чем голда отличается от очков"), /отдельная валюта/);
  assert.match(getGamebroKnowledge("сколько стоит одна голда"), /10000/);
  assert.match(getGamebroKnowledge("что есть в боте"), /профиль и баланс/);
  assert.match(getGamebroKnowledge("расскажи про шахты"), /тремя локациями/);
  assert.match(getGamebroKnowledge("что происходит в шахтах?"), /тремя локациями/);
  assert.match(getGamebroKnowledge("как играть в шахту"), /ищи 💎 среди пяти клеток/);
});

test("AI persona and proactive settings callbacks are validated", () => {
  const persona = chatAICallbackData("12345", "persona:enthusiastic");
  assert.deepEqual(parseChatAICallback(persona), { ownerId: "12345", action: "persona:enthusiastic" });
  const proactive = chatAICallbackData("12345", "proactive_on");
  assert.deepEqual(parseChatAICallback(proactive), { ownerId: "12345", action: "proactive_on" });
  assert.throws(() => chatAICallbackData("12345", "persona:unknown!"));
});

test("own player data is fetched for personal questions but not other players or general item catalog questions", () => {
  assert.equal(asksAboutOwnPlayerState("какой у меня баланс?"), true);
  assert.equal(asksAboutOwnPlayerState("что у меня за эффекты?"), true);
  assert.equal(asksAboutOwnPlayerState("какие предметы у меня есть?"), true);
  assert.equal(asksAboutOwnPlayerState("покажи инвентарь"), true);
  assert.equal(asksAboutOwnPlayerState("какой баланс у @another_user?"), false);
  assert.equal(asksAboutOwnPlayerState("какие эффекты у него?"), false);
  assert.equal(asksAboutOwnPlayerState("какие предметы есть в магазине?"), false);
});

test("fallback never substitutes the current user's private data for another player", () => {
  const state = "Баланс: 1 250🌀.\\nИнвентарь (1 предмет):\\n1. Кофе";
  assert.equal(buildPlayerStateFallback("какой баланс у @another_user?", state), null);
  assert.equal(buildPlayerStateFallback("что у него в инвентаре?", state), null);
});


test("AI response filter blocks unsolicited adult-content promotions with external links", () => {
  const spam = "👉 Undress girlfriend https://example.invalid/telegram?start=ref_123 🔥 Best AI Porn Gen https://example.invalid/?ref";
  assert.match(sanitizeAIResponse(spam), /Не буду отправлять рекламные ссылки/);
  assert.equal(sanitizeAIResponse("Вот полезная статья: https://example.com/guide"), "Вот полезная статья: https://example.com/guide");
  assert.equal(sanitizeAIResponse("Обсуждение безопасности и приватности в интернете."), "Обсуждение безопасности и приватности в интернете.");
});

test("group AI is triggered only by replies to this GAMEbro bot", () => {
  const message = {
    reply_to_message: { from: { id: 777, is_bot: true, username: "GAMEbroBot" } },
  };
  assert.equal(isReplyToBotMessage(message, { id: 777, username: "GAMEbroBot" }), true);
  assert.equal(isReplyToBotMessage(message, { id: 777, username: "DifferentBot" }), false);
  assert.equal(isReplyToBotMessage(message, { id: 888, username: "OtherBot" }), false);
  assert.equal(isReplyToBotMessage(message, { id: 777, username: "@gamebrobot" }), true);
  assert.equal(isReplyToBotMessage({
    reply_to_message: { from: { id: 777, is_bot: true } },
  }, { id: 777, username: "GAMEbroBot" }), false);
  assert.equal(isReplyToBotMessage({
    reply_to_message: { from: { id: 123, is_bot: false } },
  }, { id: 123 }), false);
  assert.equal(isReplyToBotMessage({ reply_to_message: { from: { id: 777, is_bot: true } } }, null), false);
  assert.equal(isReplyToBotMessage({ text: "ordinary message" }, { id: 777 }), false);
});
