export async function getChatAIMemory(db, chatId, userId) {
  const result = await db.prepare(
    "SELECT role, content FROM chat_ai_messages WHERE chat_id = ? AND user_id = ? ORDER BY id DESC LIMIT 10",
  ).bind(String(chatId), String(userId)).all();
  return (result.results || []).reverse().map((row) => ({
    role: row.role,
    content: row.content,
  }));
}

export async function clearChatAIMemory(db, userId) {
  const result = await db.prepare(
    "DELETE FROM chat_ai_messages WHERE user_id = ?",
  ).bind(String(userId)).run();
  return Number(result.meta?.changes || 0);
}
