import test from "node:test";
import assert from "node:assert/strict";
import { clearChatAIMemory, getChatAIMemory } from "../src/ai-memory.js";

function fakeDb(result) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      return {
        bind(...args) {
          calls.push({ sql, args });
          return {
            all: async () => result,
            run: async () => result,
          };
        },
      };
    },
  };
}

test("AI memory retrieval is scoped to the current chat and user", async () => {
  const db = fakeDb({ results: [
    { role: "assistant", content: "Ответ" },
    { role: "user", content: "Вопрос" },
  ] });
  const history = await getChatAIMemory(db, "-100123", "42");
  assert.deepEqual(db.calls[0].args, ["-100123", "42"]);
  assert.match(db.calls[0].sql, /chat_id = \? AND user_id = \?/);
  assert.deepEqual(history, [
    { role: "user", content: "Вопрос" },
    { role: "assistant", content: "Ответ" },
  ]);
});

test("clearing AI memory deletes only rows owned by the requested user", async () => {
  const db = fakeDb({ meta: { changes: 7 } });
  const deleted = await clearChatAIMemory(db, 42);
  assert.equal(deleted, 7);
  assert.match(db.calls[0].sql, /DELETE FROM chat_ai_messages WHERE user_id = \?/);
  assert.deepEqual(db.calls[0].args, ["42"]);
});
