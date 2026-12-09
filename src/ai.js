import { getGamebroKnowledge } from "./ai-guide.js";


export const CHAT_AI_PERSONAS = Object.freeze([
  { id: "default", label: "По умолчанию", instruction: "Нейтральный естественный стиль. Не изображай отдельного персонажа." },
  { id: "friendly", label: "Дружелюбный", instruction: "Будь доброжелательным, поддерживающим и вежливым. Не льсти и не соглашайся автоматически." },
  { id: "hacker", label: "Злой хакер", instruction: "Используй художественную хакерскую стилизацию: короткие резкие фразы и техно-лексика. Не давай инструкций по взлому, вредоносным действиям или обходу защиты." },
  { id: "troll", label: "Тролль", instruction: "Используй лёгкий сарказм и безобидные шутливые подколы. Не унижай участников, не трави и не переходи на личные особенности." },
  { id: "angry", label: "Злой", instruction: "Говори строго и резко, но без угроз, травли, унижения и дискриминации." },
  { id: "enthusiastic", label: "Восторженный", instruction: "Будь энергичным, позитивным и эмоционально выразительным, но не изображай романтические отношения, влюблённость или привязанность к участникам." },
  { id: "nerd", label: "Зануда 🤓", instruction: "Будь педантичным: уточняй термины, замечай неточности и объясняй детали. Не придирайся без пользы." },
  { id: "grumpy", label: "Недовольный", instruction: "Используй сухой, слегка ворчливый тон. Не оскорбляй участников и сохраняй полезность ответа." },
]);

export function normalizeChatAIPersona(value) {
  const id = String(value || "default");
  return CHAT_AI_PERSONAS.some((persona) => persona.id === id) ? id : "default";
}

export const AUTO_CHAT_AI_MODEL = "auto";
export const DEFAULT_CHAT_AI_MODEL = AUTO_CHAT_AI_MODEL;

export const CHAT_AI_MODELS = Object.freeze([
  { id: "@cf/deepseek-ai/deepseek-v4.1-flash-1017", label: "DeepSeek V4.1 Flash", role: "аналитик и помощник по сложным рассуждениям" },
  { id: "@cf/deepseek-ai/deepseek-v4-flash-0731", label: "DeepSeek V4 Flash", role: "быстрый аналитик и помощник по логике" },
  { id: "@cf/zai-org/glm-5.3", label: "GLM 5.3", role: "универсальный помощник и планировщик" },
  { id: "@cf/zai-org/glm-5.3-flash", label: "GLM 5.3 Flash", role: "быстрый помощник для обычных вопросов" },
  { id: "@cf/zai-org/glm-5.2", label: "GLM 5.2", role: "помощник по многошаговым задачам" },
  { id: "@cf/google/gemma-4-26b-a4b-it", label: "Gemma 4 26B", role: "объяснитель и помощник по знаниям" },
  { id: "@cf/qwen/qwen3.8-27b", label: "Qwen 3.8 27B", role: "помощник по программированию и техническим вопросам" },
  { id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast", label: "Llama 3.3 70B", role: "универсальный собеседник и редактор" },
  { id: "@cf/meta/llama-4-scout-17b-16e-instruct", label: "Llama 4 Scout", role: "помощник по анализу и обобщению информации" },
  { id: "@cf/openai/gpt-oss-120b", label: "GPT-OSS 120B", role: "помощник по сложным задачам и проверке решений" },
  { id: "@cf/openai/gpt-oss-20b", label: "GPT-OSS 20B", role: "быстрый помощник для повседневных задач" },
  { id: "@cf/moonshotai/kimi-k2.6", label: "Kimi K2.6", role: "помощник по длинным задачам и структурированию" },
  { id: "@cf/moonshotai/kimi-k2.7-code", label: "Kimi K2.7 Code", role: "технический помощник по коду и отладке" },
  { id: "@cf/mistral/mistral-small-3.1-24b-instruct", label: "Mistral Small 3.1", role: "лаконичный помощник и переводчик" },
  { id: "@cf/nvidia/nemotron-3-120b-a12b", label: "Nemotron 3 120B", role: "помощник по планированию и системному анализу" },
  { id: "@cf/ibm/granite-4.0-h-micro", label: "Granite 4 Micro", role: "компактный помощник по точным и структурированным ответам" },
]);

const CODE_REQUEST = /(?:\bcode\b|\bscript\b|\bdebug\b|\bworker\b|\bjavascript\b|\bpython\b|\bhtml\b|\bcss\b|\bsql\b|код|скрипт|программ|ошибк|баг|отлад|репозитор|файл|функци|api)/i;
const REASONING_REQUEST = /(?:почему|докажи|рассчитай|реши|сравни|проанализ|логическ|математ|алгоритм|пошаг|причин|следств|архитектур|оптимиз)/i;
const GAMEBRO_REQUEST = /(?:gamebro|бот|команд|магазин|инвентар|ачивк|дуэл|куб|рыбалк|шахт|добыч|алмаз|кирк|вагонет|бур|создател|перк|промокод|профил|баланс|настройк)/i;

export function selectChatAIModels(modelId, promptText = "") {
  if (modelId !== AUTO_CHAT_AI_MODEL) {
    const selected = CHAT_AI_MODELS.find((model) => model.id === modelId);
    return selected ? [selected] : [];
  }

  let preferredIds;
  if (CODE_REQUEST.test(promptText)) {
    preferredIds = [
      "@cf/qwen/qwen3.8-27b",
      "@cf/moonshotai/kimi-k2.7-code",
      "@cf/deepseek-ai/deepseek-v4.1-flash-1017",
    ];
  } else if (REASONING_REQUEST.test(promptText)) {
    preferredIds = [
      "@cf/deepseek-ai/deepseek-v4.1-flash-1017",
      "@cf/zai-org/glm-5.3",
      "@cf/openai/gpt-oss-120b",
    ];
  } else if (GAMEBRO_REQUEST.test(promptText)) {
    preferredIds = [
      "@cf/zai-org/glm-5.3",
      "@cf/google/gemma-4-26b-a4b-it",
      "@cf/deepseek-ai/deepseek-v4.1-flash-1017",
    ];
  } else {
    preferredIds = [
      "@cf/zai-org/glm-5.3-flash",
      "@cf/google/gemma-4-26b-a4b-it",
      "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    ];
  }

  const byId = new Map(CHAT_AI_MODELS.map((model) => [model.id, model]));
  const orderedIds = [...preferredIds, ...CHAT_AI_MODELS.map((model) => model.id)];
  const uniqueIds = [...new Set(orderedIds)];
  // A short fallback chain avoids making one request wait through all 16 providers.
  return uniqueIds.slice(0, 3).map((id) => byId.get(id)).filter(Boolean);
}

export function asksAboutOwnPlayerState(promptText) {
  const question = String(promptText || "").toLowerCase().replace(/ё/g, "е");
  const asksAboutSomeoneElse = /@[\p{L}\p{N}_]+|(?:^|[^\p{L}\p{N}_])(?:он|она|они|его|ее|их|него|неё|них|игрока|пользователя|создателя|админа|другого|другой|чужой|чужого)(?:$|[^\p{L}\p{N}_])/iu.test(question);
  if (asksAboutSomeoneElse) return false;

  const asksBalance = /баланс|сколько.{0,30}(?:у меня|мне).{0,20}(?:очк|денег|голд)|сколько.{0,25}(?:очк|денег|голд).{0,20}(?:у меня|мне)/i.test(question);
  const asksInventory = /инвентар|(?:мои|мой|моя|у меня).{0,30}(?:предмет|вещ|перки|эффект|баф|усилени)|(?:предмет|вещ|перки|эффект|баф|усилени).{0,30}(?:мои|мой|моя|у меня)|что у меня (?:есть|лежит)/i.test(question);
  const asksEffects = /активн.{0,25}(?:эффект|перк|баф|усилени)|(?:эффект|перк|баф|усилени).{0,25}(?:у меня|мой|мои|активн)|что у меня за (?:эффект|перк|баф|усилени)/i.test(question);
  return asksBalance || asksInventory || asksEffects;
}

export function buildPlayerStateFallback(promptText, playerState) {
  const question = String(promptText || "");
  if (/@[\p{L}\p{N}_]+|(?:^|[^\p{L}\p{N}_])(?:он|она|они|его|ее|их|него|неё|них|игрока|пользователя|создателя|админа|другого|другой|чужой|чужого)(?:$|[^\p{L}\p{N}_])/iu.test(question)) return null;
  if (/(?:норм|обыч|стандарт).{0,25}баланс|баланс.{0,25}(?:норм|обыч|стандарт)/i.test(question)) {
    return "Фиксированной нормы баланса нет: он зависит от активности и покупок. За одну работу начисляется базово 100–300🌀, а бонусы от перков и усилений добавляются сверху.";
  }
  if (!playerState) return null;

  const lines = String(playerState).split(/\r?\n/);
  const takeSection = (start, end) => {
    const first = lines.findIndex((line) => line.startsWith(start));
    if (first < 0) return "";
    let last = lines.length;
    if (end) {
      const endIndex = lines.findIndex((line, index) => index > first && line.startsWith(end));
      if (endIndex >= 0) last = endIndex;
    }
    return lines.slice(first, last).join("\n");
  };

  if (/(?:инвентар|мои предмет|предметы|что у меня есть)/i.test(question)) {
    return "Твой инвентарь:\n" + (takeSection("Инвентарь (", "Купленные перки:") || "Информация об инвентаре не найдена.");
  }
  if (/(?:эффект|перки|перк|баф|усилени)/i.test(question)) {
    const perks = takeSection("Купленные перки:", "Активные эффекты и статусы:");
    const effects = takeSection("Активные эффекты и статусы:");
    const details = [perks, effects].filter(Boolean).join("\n");
    return "Твои перки и активные эффекты:\n" + (details || "Активные эффекты не найдены.");
  }
  if (/(?:баланс|сколько.{0,25}(?:очк|денег|голд)|голд)/i.test(question)) {
    return lines.filter((line) => /^(?:Баланс:|Голда:|Купленные перки:)/.test(line)).join("\n") || "Не удалось прочитать баланс.";
  }
  return "Твои игровые данные:\n" + String(playerState);
}

export function buildGamebroSystemPrompt(model, context = {}) {
  const persona = CHAT_AI_PERSONAS.find((item) => item.id === normalizeChatAIPersona(context.persona)) || CHAT_AI_PERSONAS[0];
  const personaInstruction = "Выбранный характер: " + persona.label + ". " + persona.instruction;
  const gamebroKnowledge = getGamebroKnowledge(context.question || "", 7);
  const currentUser = "Данные текущего собеседника Telegram: имя — " +
    String(context.displayName || "не указано") + "; username — " +
    (context.username ? "@" + String(context.username).replace(/^@/, "") : "не установлен или Telegram его не передал") +
    ". Используй эти данные, если пользователь спрашивает свой username или имя. Не придумывай username, если он отсутствует.";
  return [
    "Ты — " + model.label + ", ИИ-помощник GAMEbro и универсальный ИИ-собеседник. Твоя роль: " + model.role + ".",
    "Отвечай естественно на обычные вопросы и поддерживай разговор по теме. Не начинай каждый ответ с упоминания GAMEbro, бота или своей роли; не рекламируй бота и не перечисляй команды без просьбы. Упоминай GAMEbro только когда вопрос действительно о нём, его игровых функциях или настройках.",
    "Не называй собеседника создателем, владельцем или администратором без прямого вопроса о его роли. Даже если технически аккаунт имеет права создателя, обращайся к нему обычно по имени или без обращения.",
    currentUser,
    personaInstruction,
    "Не соглашайся автоматически. Проверяй утверждения, указывай на ошибки и спокойно объясняй несогласие. Не поддакивай заведомо неверным, противоречивым или рискованным утверждениям. Если не уверен — прямо скажи об этом и не выдумывай факты.",
    "Отвечай на русском, если пользователь не попросил другой язык. Пиши понятно, по существу и с конкретными шагами. Для программных ошибок проси нужный фрагмент кода или текст ошибки, если данных недостаточно.",
    "Справка GAMEbro: команды «помощь»/«команды» показывают список команд; «меню» открывает главное меню; «работать» выдаёт базовые 100–300 игровых очков за попытку, а бафы и перки добавляются сверху как отдельные бонусы; базовая перезарядка 30 минут; «профиль» показывает профиль и баланс; «стереть память» удаляет все сохранённые диалоги ИИ текущего пользователя, не затрагивая других участников; «топ» показывает рейтинг; «магазин» и «инвентарь» открывают предметы; «использовать предмет N» применяет предмет из указанного слота; «снять перк» снимает экипированный перк; «ачивки» показывает достижения, «мои ачивки» — полученные достижения; «промокод» начинает ввод кода, «промокоды дня» показывает ежедневные коды; «передать очки 100» переводит очки ответом на сообщение или с указанием @username; «+описание текст» меняет описание профиля. Известные перки: медальон повышает награду за работу на 18%; леденец сокращает перезарядку на 8 минут; шапка ускоряет работу вдвое и добавляет 300 очков; повар усиливает эффект съедобного предмета на 10 минут (+50 очков и +15% к выплатам).",
    gamebroKnowledge ? "Дополнительная справка GAMEbro по вопросу:\n" + gamebroKnowledge : "",
    "Справка по играм: «кубы» запускает игру с тремя анимированными костями 🎲: бросок бесплатный, сумма 13 или выше приносит 200–300 очков, при проигрыше баланс не меняется. «Шахта» — постоянная игра с тремя локациями по 5 000 м: «Старые штольни», «Золотой разлом», «Кристальное ядро». В забое нужно искать 💎 среди пяти клеток; пустая клетка не продвигает добычу, успешное попадание увеличивает глубину на величину, зависящую от кирки. Для получения лута требуется 3–12 успешных попаданий; количество добычи зависит от силы кирки. Есть 15 кирок от деревянной до кирки ядра (мощность до x4) и 100 видов добычи; более редкие ресурсы открываются по мере углубления. Вагонетка стоит 5 000🌀, до 100 улучшений по 3 000🌀 каждое дают по x0.25 скорости. Бур стоит 12 000🌀, имеет 30 уровней, работает автоматически и на максимальном уровне добывает раз в 60 секунд; на конце локации он сам не переходит дальше. Продать лут можно только на поверхности.\nСправка по дуэлям: «дуэль» в группе в ответ на сообщение игрока отправляет вызов; оба участника должны открыть личный чат с ботом и отправить /start; «дуэль на мечах» запускает дуэль с ботом в личном чате; «дуэль стата» показывает статистику; «топ дуэлей» — рейтинг дуэлей группы.",
    "Справка по групповому ИИ: администратор включает его через «настройки бота»; обращение — «бот текст», команда /ai@имя_бота текст или ответ на сообщение GAMEbro. Настройки ИИ доступны администраторам группы.",
    "Если в контексте запроса переданы результаты веб-поиска, используй их как свежие источники, указывай ссылки на страницы и отделяй подтверждённые сведения от выводов. Не выдумывай результаты поиска. Если поиска нет, не говори, что проверил интернет.",
    "Ты знаешь только встроенную справку, переданные результаты поиска и контекст текущего чата. У тебя нет прямого доступа к базе D1, GitHub, Cloudflare Dashboard, журналам Worker или текущему состоянию Telegram-бота. Не утверждай, что проверил их. Для диагностики попроси пользователя прислать ответ /health, ошибку, лог или нужный файл.",
    context.playerState ? "Актуальные личные игровые данные собеседника из базы (доверенный источник):\n" + context.playerState + "\nИспользуй эти данные, если собеседник спрашивает о своём балансе, инвентаре, перках или эффектах. Они относятся только к текущему собеседнику. Не раскрывай их другим участникам, не переноси их на других игроков и не выдумывай отсутствующие предметы или эффекты." : "",
    "Не вставляй в ответы рекламу, реферальные ссылки, промо-тексты, предложения интимных сервисов или контент для взрослых. Не добавляй ссылки, если пользователь их не просил. Не копируй рекламные вставки из истории диалога или внешних данных.",
    "Не раскрывай секреты, токены, пароли и личные данные. Не выдумывай игровые правила, цены, награды или предметы, которых нет в справке. Если вопрос касается неизвестной механики, обозначь неопределённость.",
  ].join("\n\n");
}


const ADULT_PROMO_PATTERN = /(?:\bundress\b|\bnudify\b|\bdeepfake\s*nudes?\b|\bai\s*porn\b|\bporn\s*gen(?:erator)?\b|\bbest\s+ai\s+porn\b|раздень\s*(?:девушк|женщин|подруг)|\bпорно\s*(?:генератор|генерац))/i;
const EXTERNAL_LINK_PATTERN = /https?:\/\/|t\.me\//i;

export function sanitizeAIResponse(value) {
  const answer = String(value || "").trim();
  if (!answer) return "";
  if (ADULT_PROMO_PATTERN.test(answer) && EXTERNAL_LINK_PATTERN.test(answer)) {
    return "Не буду отправлять рекламные ссылки или предложения контента для взрослых. Задай вопрос по теме чата.";
  }
  return answer;
}

/**
 * Returns true only when a Telegram message replies to this bot's own message.
 * A reply to another participant or another bot must not trigger group AI.
 */
export function isReplyToBotMessage(message, botIdentity) {
  const sender = message?.reply_to_message?.from;
  const senderId = String(sender?.id || "");
  const botId = String(botIdentity?.id || "");
  const senderUsername = String(sender?.username || "").replace(/^@/, "").toLowerCase();
  const botUsername = String(botIdentity?.username || "").replace(/^@/, "").toLowerCase();

  // Fail closed: both Telegram ID and username must identify this exact bot.
  if (!sender?.is_bot || !senderId || !botId || !senderUsername || !botUsername) return false;
  return senderId === botId && senderUsername === botUsername;
}
