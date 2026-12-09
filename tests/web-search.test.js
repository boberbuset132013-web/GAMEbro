import test from "node:test";
import assert from "node:assert/strict";
import { parseBingRssResults } from "../src/index.js";

test("Bing RSS parser extracts title, URL and description", () => {
  const xml = `<?xml version="1.0"?>
    <rss><channel><item>
      <title><![CDATA[Сырные макароны]]></title>
      <link>https://example.com/mac-cheese</link>
      <description>Рецепт &amp; советы по приготовлению</description>
    </item></channel></rss>`;
  assert.deepEqual(parseBingRssResults(xml), [{
    title: "Сырные макароны",
    url: "https://example.com/mac-cheese",
    description: "Рецепт & советы по приготовлению",
  }]);
});

test("Bing RSS parser ignores malformed items and non-http links", () => {
  const xml = `<rss><channel>
    <item><title>Без ссылки</title><description>Текст</description></item>
    <item><title>Небезопасный URL</title><link>javascript:alert(1)</link></item>
    <item><title>Нормальный результат</title><link>https://example.org/page</link></item>
  </channel></rss>`;
  assert.deepEqual(parseBingRssResults(xml), [{
    title: "Нормальный результат",
    url: "https://example.org/page",
    description: "",
  }]);
});

test("Bing RSS parser caps results at five", () => {
  const items = Array.from({ length: 8 }, (_, i) =>
    `<item><title>Result ${i}</title><link>https://example.com/${i}</link></item>`,
  ).join("");
  assert.equal(parseBingRssResults(`<rss><channel>${items}</channel></rss>`).length, 5);
});
