const FISHING_VERSION = "1.0";
const MAX_LAKE_FISH = 100;
const LAKE_REFILL_SECONDS = 5 * 60 * 60;
const BITE_MIN_SECONDS = 10;
const BITE_MAX_SECONDS = 40;
const BITE_WINDOW_SECONDS = 120;
const CAST_COOLDOWN_SECONDS = 15;
const PULL_FIRST_DELAY_MS = 3500;
const PULL_TICK_MS = 2000;
const BASE_SLOTS = 20;
const VIP_EXTRA_SLOTS = 10;
const BACKPACK_EXTRA_SLOTS = 7;

export const FISH_LOCATIONS = Object.freeze({
  1: { name: "🏞️ Деревенский пруд", unlock: 0, vipOnly: false },
  2: { name: "🏔️ Горное озеро", unlock: 15000, vipOnly: false },
  3: { name: "🌊 Морской залив", unlock: 60000, vipOnly: false },
  4: { name: "🌑 Тёмный омут", unlock: 250000, vipOnly: false },
  5: { name: "❄️ Ледяная бездна", unlock: 600000, vipOnly: false },
  6: { name: "🌠 Затонувший город", unlock: 0, vipOnly: true },
});

export const FISH_DB = Object.freeze({
  1: [
    ["🥾","Старый ботинок",20,"common"],["🐟","Окунь",80,"common"],["🐡","Карась",100,"common"],
    ["🐠","Плотва",120,"common"],["🦐","Креветка",147,"common"],["🐸","Лягушка",233,"uncommon"],
    ["🦞","Рак",333,"uncommon"],["🐢","Черепаха",800,"rare"],["🐍","Уж",1200,"rare"],
    ["🦦","Выдра",2333,"epic"],["🦢","Лебедь",3667,"epic"],["👑","Царь-рыба",12000,"legendary"],
    ["🌊","Дух пруда",18000,"mythic"],["💫","Дух-хранитель",40000,"divine"],
  ],
  2: [
    ["🐟","Форель",133,"common"],["🐠","Хариус",173,"common"],["🐡","Гольян",120,"common"],
    ["🦐","Речная креветка",227,"common"],["🦀","Речной краб",467,"uncommon"],
    ["🐢","Болотная черепаха",1067,"rare"],["🐊","Молодой крокодил",2800,"epic"],
    ["🗡️","Рыба-меч",8000,"epic"],["🐋","Малый кит",18667,"legendary"],
    ["🌌","Лунная рыба",28000,"mythic"],["💫","Дитя Луны",75000,"divine"],
  ],
  3: [
    ["🐟","Сельдь",167,"common"],["🐠","Скумбрия",213,"common"],["🦑","Кальмар",400,"common"],
    ["🦐","Тигровая креветка",533,"uncommon"],["🦀","Камчатский краб",1467,"uncommon"],
    ["🐙","Осьминог",3000,"rare"],["🐡","Рыба-ёж",4333,"rare"],["🦈","Акула",10000,"epic"],
    ["🗡️","Марлин",16667,"legendary"],["🐋","Синий кит",46667,"legendary"],
    ["🌊","Левиафан",75000,"mythic"],["💫","Владыка Бездны",180000,"divine"],
  ],
  4: [
    ["🐟","Слепой угорь",333,"common"],["🦐","Пещерная креветка",600,"common"],
    ["🐙","Мрак-осьминог",2333,"uncommon"],["🦑","Глубинный кальмар",4667,"rare"],
    ["🐊","Тёмный крокодил",10000,"rare"],["🦈","Бездна-акула",25333,"epic"],
    ["🗡️","Клинок тьмы",60000,"legendary"],["👁️","Око пучины",146667,"legendary"],
    ["🌑","Пожиратель",220000,"mythic"],["💫","Тень Пустоты",450000,"divine"],
  ],
  5: [
    ["🐟","Ледяная треска",533,"common"],["🐠","Полярная плотва",733,"common"],
    ["🦐","Криль",1000,"uncommon"],["🦀","Ледяной краб",3000,"rare"],
    ["🐙","Крио-осьминог",8000,"rare"],["🦈","Ледяная акула",30000,"epic"],
    ["🐋","Вечный кит",100000,"legendary"],["❄️","Дух зимы",266667,"legendary"],
    ["🌌","Космический кит",500000,"mythic"],["💫","Творец Вселенной",950000,"divine"],
  ],
  6: [
    ["🏮","Затонувший фонарь",1200,"common"],["🐠","Неоновая рыбка",2200,"common"],
    ["🦐","Светящаяся креветка",4000,"uncommon"],["🐡","Рыба-призрак",8000,"uncommon"],
    ["🦑","Глубинный кальмар",18000,"rare"],["🦀","Краб-руина",35000,"rare"],
    ["🐙","Тентакль бездны",90000,"epic"],["🦈","Акула-страж",220000,"epic"],
    ["🐉","Морской дракон",450000,"legendary"],["👑","Хранитель глубин",800000,"legendary"],
    ["🌌","Затонувшее божество",1500000,"mythic"],["💫","Дух затонувших",4000000,"divine"],
    ["💫","Вечный страж",8000000,"divine"],
  ],
});

export const RARITY_EMOJI = Object.freeze({
  common: "⚪", uncommon: "🟢", rare: "🔵", epic: "🟣",
  legendary: "🟡", mythic: "🔴", divine: "💫",
});
export const GOOD_RARITY_WEIGHTS = Object.freeze({
  rare: 55, epic: 30, legendary: 12, mythic: 2.99, divine: 0.01,
});
export const BAD_RARITY_WEIGHTS = Object.freeze({ common: 78, uncommon: 22 });
export const TARGET_FORCE = Object.freeze({
  common: [3,5], uncommon: [5,8], rare: [10,15], epic: [18,25],
  legendary: [28,40], mythic: [45,60], divine: [70,90],
});
export const PULL_DRAIN_BY_RARITY = Object.freeze({
  common: 1, uncommon: 1, rare: 2, epic: 2, legendary: 3, mythic: 4, divine: 5,
});

export const RODS = Object.freeze({
  1: { name: "🪵 Палка-копалка", price: 0, power: 1, dist: 2, rareBonus: 0 },
  2: { name: "🎣 Деревянная удочка", price: 3000, power: 2, dist: 3, rareBonus: 0.02 },
  3: { name: "🎣 Рыбацкая удочка", price: 8000, power: 2, dist: 4, rareBonus: 0.04 },
  4: { name: "🎣 Карбоновая удочка", price: 18000, power: 3, dist: 5, rareBonus: 0.06 },
  5: { name: "🎣 Спиннинг", price: 35000, power: 3, dist: 6, rareBonus: 0.09 },
  6: { name: "🎣 Титановая удочка", price: 70000, power: 4, dist: 7, rareBonus: 0.12 },
  7: { name: "⚡ Электроудочка", price: 140000, power: 4, dist: 9, rareBonus: 0.16 },
  8: { name: "🔮 Магическая удочка", price: 280000, power: 5, dist: 10, rareBonus: 0.20 },
  9: { name: "🌌 Космическая удочка", price: 600000, power: 6, dist: 12, rareBonus: 0.25 },
  10: { name: "💫 Легендарная удочка", price: 1500000, power: 7, dist: 14, rareBonus: 0.30 },
});
export const BOXES = Object.freeze({
  box_wooden: { emoji:"📦", name:"Деревянный ящик", rarity:"обычный", points:[300,1200], itemChance:0.45, dropChance:0.04, target:[8,12], drain:1 },
  box_iron: { emoji:"🧱", name:"Железный ящик", rarity:"редкий", points:[1500,4500], itemChance:0.55, dropChance:0.015, target:[12,16], drain:2 },
  box_golden: { emoji:"🥇", name:"Золотой ящик", rarity:"мифический", points:[5000,15000], itemChance:0.65, dropChance:0.003, target:[16,22], drain:3 },
  box_titan: { emoji:"💠", name:"Титановый ящик", rarity:"легендарный", points:[15000,50000], itemChance:0.75, dropChance:0.0005, target:[22,30], drain:4 },
});
export const BOX_ITEMS = Object.freeze({
  fw_1:["🪱","Живая приманка","fish_luck",{pct:5,dur:1800}],
  fw_2:["🎣","Крепкая леска","pull_bonus",{amt:1,dur:1800}],
  fw_3:["🪝","Острый крючок","rare_bonus",{pct:8,dur:1800}],
  fw_4:["🫧","Пузырьковый поплавок","bite_speed",{pct:10,dur:1800}],
  fw_5:["🌿","Водоросль-обманка","box_chance",{pct:5,dur:1800}],
  fw_6:["🍯","Сладкая наживка","no_bait_use",{pct:20,dur:1800}],
  fw_7:["🪨","Мелкий груз","fish_luck",{pct:3,dur:2700}],
  fw_8:["🐛","Червь-мутант","pull_bonus",{amt:1,dur:900}],
  fw_9:["🧂","Ароматная соль","bite_speed",{pct:5,dur:1800}],
  fw_10:["🥫","Банка опарышей","bait_add",{amt:2}],
  fi_1:["🪱","Гигантский червь","fish_luck",{pct:10,dur:1800}],
  fi_2:["🎣","Усиленная леска","pull_bonus",{amt:2,dur:1800}],
  fi_3:["🪝","Тигриный крючок","rare_bonus",{pct:12,dur:1800}],
  fi_4:["🫧","Светящийся поплавок","bite_speed",{pct:15,dur:1800}],
  fi_5:["🌿","Светящаяся водоросль","box_chance",{pct:10,dur:1800}],
  fi_6:["🍯","Медовая наживка","no_bait_use",{pct:30,dur:1800}],
  fi_7:["🪨","Свинцовый груз","fish_luck",{pct:8,dur:2700}],
  fi_8:["🐛","Паразит-мутант","pull_bonus",{amt:2,dur:1200}],
  fi_9:["🧂","Рыбная соль","bite_speed",{pct:10,dur:2400}],
  fi_10:["🥫","Банка жуков","bait_add",{amt:5}],
  fg_1:["🪱","Королевский червь","fish_luck",{pct:20,dur:1800}],
  fg_2:["🎣","Мифриловая леска","pull_bonus",{amt:3,dur:1800}],
  fg_3:["🪝","Алмазный крючок","rare_bonus",{pct:20,dur:1800}],
  fg_4:["🫧","Магический поплавок","bite_speed",{pct:25,dur:1800}],
  fg_5:["🌿","Подводный цветок","box_chance",{pct:15,dur:1800}],
  fg_6:["🍯","Гномий мёд","no_bait_use",{pct:50,dur:1800}],
  fg_7:["🪨","Золотой груз","fish_luck",{pct:15,dur:2700}],
  fg_8:["🐛","Древний червь","pull_bonus",{amt:3,dur:1800}],
  fg_9:["🧂","Эльфийская соль","bite_speed",{pct:20,dur:2700}],
  fg_10:["🥫","Банка светлячков","bait_add",{amt:10}],
  ft_1:["🪱","Космический червь","fish_luck",{pct:35,dur:1800}],
  ft_2:["🎣","Звёздная леска","pull_bonus",{amt:5,dur:1800}],
  ft_3:["🪝","Божественный крючок","rare_bonus",{pct:35,dur:1800}],
  ft_4:["🫧","Плазменный поплавок","bite_speed",{pct:40,dur:1800}],
  ft_5:["🌿","Кристалл глубин","box_chance",{pct:25,dur:1800}],
  ft_6:["🍯","Мёд богов","no_bait_use",{pct:75,dur:1800}],
  ft_7:["🪨","Титановый груз","fish_luck",{pct:25,dur:2700}],
  ft_8:["🐛","Мифический червь","pull_bonus",{amt:5,dur:1800}],
  ft_9:["🧂","Соль вечности","bite_speed",{pct:35,dur:3600}],
  ft_10:["🥫","Банка душ","bait_add",{amt:20}],
});
const BOX_ITEM_GROUP = Object.freeze({
  box_wooden: "fw_", box_iron: "fi_", box_golden: "fg_", box_titan: "ft_",
});
const RARITY_ORDER = ["common","uncommon","rare","epic","legendary","mythic","divine"];

export function defaultFishingState(now = Math.floor(Date.now()/1000)) {
  return {
    loc:1, rod:1, baitLevel:1, baitCount:10, baitCapacity:1, baitRefillAt:now,
    slots:3, unlocked:[1], lakes:{}, boosts:{}, cast:null, pull:null,
    cooldownUntil:0, pendingItems:[], fishCaught:0, fishBoxes:0,
    rarityCounts:{},
  };
}
export function normalizeFishingState(raw, now = Math.floor(Date.now()/1000)) {
  let state;
  try { state = typeof raw === "string" ? JSON.parse(raw) : raw; } catch { state = null; }
  if (!state || typeof state !== "object" || Array.isArray(state)) state = defaultFishingState(now);
  const base = defaultFishingState(now);
  const out = { ...base, ...state };
  out.loc = FISH_LOCATIONS[out.loc] ? Number(out.loc) : 1;
  out.rod = RODS[out.rod] ? Number(out.rod) : 1;
  out.baitLevel = clampInt(out.baitLevel,1,7,1);
  out.baitCapacity = clampInt(out.baitCapacity,1,7,1);
  out.baitCount = clampInt(out.baitCount,0,10+(out.baitCapacity-1)*10,10);
  out.slots = clampInt(out.slots,3,20,3);
  out.unlocked = Array.isArray(out.unlocked) ? [...new Set([1,...out.unlocked.map(Number).filter((id)=>id>=1&&id<=5)])] : [1];
  out.lakes = out.lakes && typeof out.lakes === "object" ? out.lakes : {};
  out.boosts = out.boosts && typeof out.boosts === "object" ? out.boosts : {};
  out.pendingItems = Array.isArray(out.pendingItems) ? out.pendingItems.filter((id)=>BOXES[id]||BOX_ITEMS[id]).slice(0,100) : [];
  out.rarityCounts = out.rarityCounts && typeof out.rarityCounts === "object" ? out.rarityCounts : {};
  out.fishCaught = Math.max(0,Number(out.fishCaught)||0);
  out.fishBoxes = Math.max(0,Number(out.fishBoxes)||0);
  out.cooldownUntil = Math.max(0,Number(out.cooldownUntil)||0);
  return out;
}

export function baitLevelPrice(level) { return 2000 + (level-1)*3000; }
export function baitCapacityPrice(level) { return 2000 + (level-1)*3000; }
export function baitMaxCount(level) { return 10 + (level-1)*10; }
export function slotUpgradePrice(slots) { return 5000 + (slots-3)*3000; }
export function weightedChoice(weights, random = Math.random) {
  const entries = Object.entries(weights).filter(([,weight])=>Number(weight)>0);
  const total = entries.reduce((sum,[,weight])=>sum+Number(weight),0);
  if (!entries.length || total<=0) return null;
  let point = random()*total;
  for (const [key,weight] of entries) { point -= Number(weight); if (point < 0) return key; }
  return entries[entries.length-1][0];
}
export function rollRarity(good, random = Math.random) {
  return weightedChoice(good ? GOOD_RARITY_WEIGHTS : BAD_RARITY_WEIGHTS,random);
}
export function pickFish(locationId, rarity, random = Math.random) {
  const fishes = FISH_DB[locationId] || [];
  const pool = fishes.filter((fish)=>fish[3]===rarity);
  const selected = pool.length ? pool : fishes;
  if (!selected.length) return null;
  return selected[Math.min(selected.length-1,Math.floor(random()*selected.length))];
}
export function calculateGoodChance({spotIsGood,rodId,distance,rareBonus=0,fishLuck=0,blueCheck=false}) {
  const rod = RODS[rodId] || RODS[1];
  let chance = 0.35 + (spotIsGood ? 0.10 : 0) + rod.rareBonus +
    Math.max(0,Number(distance)-1)*0.02 + Number(rareBonus)/100 +
    Number(fishLuck)/100 + (blueCheck ? 0.05 : 0);
  return Math.min(0.95,Math.max(0,chance));
}
export function calculateBiteWait({baitLevel,baitCount,biteSpeed=0,random=Math.random}) {
  let wait = BITE_MIN_SECONDS + random()*(BITE_MAX_SECONDS-BITE_MIN_SECONDS);
  if (baitCount<=0) wait *= 3;
  wait -= (baitLevel-1)*0.5;
  wait *= Math.max(0.1,1-Number(biteSpeed)/100);
  return Math.max(1,Math.round(wait*10)/10);
}
export function getPullDrain(pull, nowMs = Date.now()) {
  const startedAtMs = Number(pull.startedAtMs || (Number(pull.startedAt || 0) * 1000));
  const nextDrainAtMs = Number(pull.nextDrainAtMs || (startedAtMs + PULL_FIRST_DELAY_MS));
  const stamina = Math.max(0, Number.isFinite(Number(pull.stamina)) ? Number(pull.stamina) : 12 + (Number(pull.power) || 1) * 2);
  const drainedTicks = Number(pull.drainedTicks) || 0;
  if (nowMs < nextDrainAtMs) return { stamina, drainedTicks, nextDrainAtMs };
  const ticksDue = Math.floor((nowMs - nextDrainAtMs) / PULL_TICK_MS) + 1;
  const drain = Math.max(1, Number(pull.drain) || 1);
  return {
    stamina: Math.max(0, stamina - ticksDue * drain),
    drainedTicks: drainedTicks + ticksDue,
    nextDrainAtMs: nextDrainAtMs + ticksDue * PULL_TICK_MS,
  };
}

export function getBiteWindowStatus(cast,now) {
  if(!cast||cast.phase!=="waiting") return "inactive";
  if(Number(now)<Number(cast.biteAt||0)) return "waiting";
  if(Number(now)>Number(cast.biteUntil||0)) return "expired";
  return "ready";
}
export function isBiteReadyForNotification(cast,now) {
  return Boolean(cast && cast.phase==="waiting" && !cast.biteNotified &&
    Number(cast.biteAt||0)<=Number(now) && cast.chatId && Number(cast.messageId)>0);
}

export function resolvePullTargetClick(pull,position,nextCorrectPos) {
  const hitTarget=Number(position)===Number(pull.correctPos);
  return {
    hitTarget,
    force:(Number(pull.force)||0)+(hitTarget?(Number(pull.power)||0):0),
    correctPos:hitTarget?Number(nextCorrectPos):Number(pull.correctPos),
  };
}

export async function ensureFishingSchema(db) {
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS fishing_players ("+
    "telegram_id TEXT PRIMARY KEY, state_json TEXT NOT NULL, pond_json TEXT NOT NULL DEFAULT '{}', "+
    "revision INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)"
  ).run();
}
async function ensurePlayer(db,userId) {
  await ensureFishingSchema(db);
  const now = Math.floor(Date.now()/1000);
  await db.prepare(
    "INSERT OR IGNORE INTO fishing_players (telegram_id,state_json,pond_json,revision,created_at,updated_at) VALUES (?,?, '{}',0,?,?)"
  ).bind(String(userId),JSON.stringify(defaultFishingState(now)),now,now).run();
  const row = await db.prepare(
    "SELECT state_json,pond_json,revision FROM fishing_players WHERE telegram_id=?"
  ).bind(String(userId)).first();
  if (!row) throw new Error("Could not initialize fishing profile.");
  let pond={};
  try { pond=JSON.parse(row.pond_json||"{}"); } catch {}
  if (!pond||typeof pond!=="object"||Array.isArray(pond)) pond={};
  return {
    state:normalizeFishingState(row.state_json,now),
    pond,
    revision:Number(row.revision)||0,
  };
}
async function savePlayer(db,userId,player) {
  const now=Math.floor(Date.now()/1000);
  const result=await db.prepare(
    "UPDATE fishing_players SET state_json=?,pond_json=?,revision=revision+1,updated_at=? WHERE telegram_id=? AND revision=?"
  ).bind(JSON.stringify(player.state),JSON.stringify(player.pond),now,String(userId),player.revision).run();
  return Number(result.meta?.changes||0)>0;
}
async function loadUser(db,userId) {
  return await db.prepare(
    "SELECT balance,vip_permanent,vip_until,blue_check,backpack_until,pass_bag_until,pass_luck_until,pass_luck_percent FROM users WHERE telegram_id=?"
  ).bind(String(userId)).first();
}
async function inventoryCapacity(db,userId) {
  const user=await loadUser(db,userId)||{};
  const now=Math.floor(Date.now()/1000);
  const vip=Number(user.vip_permanent||0)===1||Number(user.vip_until||0)>now;
  const backpack=Number(user.backpack_until||0)>now;
  const passBag=Number(user.pass_bag_until||0)>now;
  return BASE_SLOTS+(vip?VIP_EXTRA_SLOTS:0)+(backpack?BACKPACK_EXTRA_SLOTS:0)+(passBag?10:0);
}
async function freeInventorySlots(db,userId) {
  const capacity=await inventoryCapacity(db,userId);
  const rows=await db.prepare("SELECT slot FROM inventory WHERE telegram_id=? ORDER BY slot").bind(String(userId)).all();
  const used=new Set((rows.results||[]).map(row=>Number(row.slot)));
  const free=[];
  for(let slot=1;slot<=capacity;slot+=1) if(!used.has(slot)) free.push(slot);
  return free;
}
function escapeHtml(value) {
  return String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function formatNumber(value) { return Math.trunc(Number(value)||0).toLocaleString("ru-RU"); }
function formatWait(seconds) {
  const sec=Math.max(0,Math.ceil(Number(seconds)||0));
  const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;
  if(h) return h+" ч "+m+" мин";
  if(m) return m+" мин "+s+" сек";
  return s+" сек";
}
function clampInt(value,min,max,fallback) {
  const parsed=Number(value);
  return Number.isFinite(parsed)?Math.min(max,Math.max(min,Math.trunc(parsed))):fallback;
}
function randomInt(min,max,random=Math.random) { return Math.floor(random()*(max-min+1))+min; }
function randomId() { return Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4); }
function boostValue(state,effect,now=Math.floor(Date.now()/1000)) {
  const entry=state.boosts?.[effect];
  if(!entry||Number(entry.until||0)<=now) return 0;
  return Number(entry.value)||0;
}
function applyBoost(state,itemId,now) {
  const [,name,effect,params]=BOX_ITEMS[itemId];
  if(effect==="bait_add") {
    const max=baitMaxCount(state.baitCapacity);
    const before=state.baitCount;
    state.baitCount=Math.min(max,state.baitCount+Number(params.amt||0));
    return "🪱 Приманка: "+state.baitCount+"/"+max+" (+"+(state.baitCount-before)+")";
  }
  const value=Number(params.pct??params.amt??0);
  const duration=Number(params.dur)||1800;
  const current=state.boosts[effect];
  const stillActive=current&&Number(current.until||0)>now;
  state.boosts[effect]={
    value:(stillActive?Number(current.value)||0:0)+value,
    until:Math.max(stillActive?Number(current.until):0,now+duration),
  };
  const suffix=effect==="pull_bonus"?" к силе тяги":effect==="rare_bonus"?"% к редкости":
    effect==="fish_luck"?"% к удаче":effect==="bite_speed"?"% быстрее клёв":
    effect==="box_chance"?"% к шансу ящика":"% шанс сохранить приманку";
  return "✨ "+name+": +"+value+suffix+" на "+Math.round(duration/60)+" мин.";
}
function isFishingItem(id) { return Boolean(BOXES[id]||BOX_ITEMS[id]); }
function boxPool(boxId) {
  const prefix=BOX_ITEM_GROUP[boxId];
  return Object.keys(BOX_ITEMS).filter((id)=>id.startsWith(prefix));
}

async function telegram(token,method,payload) {
  const response=await fetch("https://api.telegram.org/bot"+token+"/"+method,{
    method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload),
  });
  let data;
  try { data=await response.json(); } catch { throw new Error("Telegram returned invalid JSON."); }
  if(!response.ok||data?.ok!==true) throw new Error(data?.description||("Telegram "+method+" failed"));
  return data.result;
}
async function sendText(env,chatId,text,keyboard=null,messageId=null) {
  const payload={chat_id:chatId,text,parse_mode:"HTML",disable_web_page_preview:true};
  if(messageId) {
    payload.reply_markup={inline_keyboard:keyboard||[]};
    try { return await telegram(env.BOT_TOKEN,"editMessageText",{...payload,message_id:messageId}); }

    catch(error) {
      if(!String(error?.message||"").includes("message is not modified")) throw error;
      return null;
    }
  }
  if(keyboard) payload.reply_markup={inline_keyboard:keyboard};
  return await telegram(env.BOT_TOKEN,"sendMessage",payload);
}
async function answerCallback(env,query,text="",alert=false) {
  if(query._gamebroCallbackAnswered) return;
  query._gamebroCallbackAnswered=true;
  try {
    await telegram(env.BOT_TOKEN,"answerCallbackQuery",{
      callback_query_id:query.id,text:String(text).slice(0,180),show_alert:Boolean(alert),
    });
  } catch(error) { console.error("Fishing callback answer failed:",error?.message||"Unknown error"); }
}
function fishButton(label,owner,action,...parts) {
  return {text:label,callback_data:["fish",action,String(owner),...parts.map(String)].join(":")};
}
function backButton(owner) { return fishButton("⬅️ Рыбалка",owner,"menu"); }
function userTag(message) {
  const from=message?.from||{};
  return from.username?"@"+from.username:escapeHtml([from.first_name,from.last_name].filter(Boolean).join(" ")||"Игрок");
}
async function replyToMessage(message,env,text,keyboard=null) {
  const prefix=["group","supergroup"].includes(message.chat.type)?"👤 "+userTag(message)+"\n":"";
  return await sendText(env,message.chat.id,prefix+text,keyboard,message.editMessageId||null);
}
function menuKeyboard(owner,state) {
  const rows=[
    [fishButton("🎣 Забросить удочку",owner,"cast")],
    [fishButton("📦 Улов",owner,"pond"),fishButton("⬆️ Улучшения",owner,"upgrades")],
    [fishButton("🗺️ Локации",owner,"locations"),fishButton("🪱 Приманка",owner,"bait")],
  ];
  if(state.pendingItems.length) rows.push([fishButton("📥 Забрать предметы ("+state.pendingItems.length+")",owner,"claim")]);
  rows.push([fishButton("⬅️ Главное меню",owner,"games")]);
  return rows;
}
async function applyLakeRefill(state,locId,now) {
  const key=String(locId),lake=state.lakes[key];
  if(!lake) {
    state.lakes[key]={count:MAX_LAKE_FISH,lastRefillAt:now};
    return state.lakes[key];
  }
  if(Number(lake.count)<MAX_LAKE_FISH && now-Number(lake.lastRefillAt||now)>=LAKE_REFILL_SECONDS) {
    lake.count=MAX_LAKE_FISH;
    lake.lastRefillAt=now;
  }
  return lake;
}
function maxBait(state) { return baitMaxCount(state.baitCapacity); }
function applyBaitAutorefill(state,now) {
  const max=maxBait(state),last=Number(state.baitRefillAt||0);
  if(!last) state.baitRefillAt=now;
  else if(now-last>=2*60*60&&state.baitCount<max) {
    state.baitCount=max;
    state.baitRefillAt=now;
  }
}
async function fishingMenu(env,chatId,userId,messageId=null) {
  const player=await ensurePlayer(env.shop_db,userId);
  const now=Math.floor(Date.now()/1000);
  applyBaitAutorefill(player.state,now);
  const state=player.state,loc=FISH_LOCATIONS[state.loc],rod=RODS[state.rod];
  const lake=await applyLakeRefill(state,state.loc,now);
  const fishCount=Object.values(player.pond).reduce((sum,value)=>sum+Number(value||0),0);
  const fishValue=Object.entries(player.pond).reduce((sum,[name,count])=>{
    const fish=findFishByName(name);return sum+(fish?fish[2]*Number(count):0);
  },0);
  const pending=state.pendingItems.length?"\n📥 Предметов ждёт выдачи: <b>"+state.pendingItems.length+"</b>":"";
  const text=
    "🎣 <b>РЫБАЛКА</b> <i>v"+FISHING_VERSION+"</i>\n\n"+
    "📍 Локация: <b>"+escapeHtml(loc.name)+"</b>\n"+
    "🐟 Рыбы в водоёме: <b>"+lake.count+"/"+MAX_LAKE_FISH+"</b>\n"+
    "🎒 Улов: <b>"+fishCount+" рыб</b> · видов: <b>"+Object.keys(player.pond).length+"/"+state.slots+"</b>\n"+
    "🎣 Удочка: <b>"+escapeHtml(rod.name)+"</b> · сила "+rod.power+" · дальность "+rod.dist+"\n"+
    "🪱 Приманка: <b>"+state.baitCount+"/"+maxBait(state)+"</b> · уровень "+state.baitLevel+"/7\n"+
    "💰 Цена улова: <b>"+formatNumber(fishValue)+"🌀</b>"+pending;
  if(!await savePlayer(env.shop_db,userId,player)) return await sendText(env,chatId,"Данные обновились одновременно. Открой рыбалку ещё раз.",null,messageId);
  return await sendText(env,chatId,text,menuKeyboard(userId,state),messageId);
}
function findFishByName(name) {
  const key=String(name);
  const match=key.match(/^(\d+)::(.+)$/);
  if(match) {
    const location=FISH_DB[Number(match[1])];
    return location?.find((fish)=>fish[1]===match[2])||null;
  }
  for(const list of Object.values(FISH_DB)) for(const fish of list) if(fish[1]===key) return fish;
  return null;
}
export function fishingItemLabel(itemId) {
  const key=String(itemId||"");
  if(BOXES[key]) return BOXES[key].emoji+" "+BOXES[key].name;
  if(BOX_ITEMS[key]) return BOX_ITEMS[key][0]+" "+BOX_ITEMS[key][1];
  return null;
}

async function showPond(env,chatId,userId,messageId=null) {
  const player=await ensurePlayer(env.shop_db,userId);
  const entries=Object.entries(player.pond).filter(([,count])=>Number(count)>0);
  if(!entries.length) return await sendText(env,chatId,"📦 <b>УЛОВ ПУСТ</b>\n\nНапиши <code>рыбачить</code>, чтобы начать.",[
    [fishButton("🎣 К рыбалке",userId,"menu")],
  ],messageId);
  let total=0;
  const lines=["📦 <b>ТВОЙ УЛОВ</b>\n"];
  for(const [name,count] of entries.sort((a,b)=>a[0].localeCompare(b[0],"ru"))) {
    const fish=findFishByName(name);
    if(!fish) continue;
    const value=fish[2]*Number(count);
    total+=value;
    lines.push(RARITY_EMOJI[fish[3]]+" "+fish[0]+" "+escapeHtml(fish[1])+" × "+count+" = "+formatNumber(value)+"🌀");
  }
  lines.push("\n🎒 Слотов занято: <b>"+entries.length+"/"+player.state.slots+"</b>");
  lines.push("💰 Стоимость всего улова: <b>"+formatNumber(total)+"🌀</b>");
  lines.push("\nПродать можно только весь улов командой <code>продать улов</code>.");
  return await sendText(env,chatId,lines.join("\n"),[
    [fishButton("💰 Продать весь улов",userId,"sell")],
    [backButton(userId)],
  ],messageId);
}
async function sellPond(env,chatId,userId,messageId=null) {
  const player=await ensurePlayer(env.shop_db,userId);
  const entries=Object.entries(player.pond).filter(([,count])=>Number(count)>0);
  if(!entries.length) return await sendText(env,chatId,"Улов пуст. Нечего продавать.",[
    [backButton(userId)],
  ],messageId);
  let total=0;
  const lines=["🐟 <b>ПРОДАНО</b>\n"];
  for(const [name,count] of entries) {
    const fish=findFishByName(name);
    if(!fish) continue;
    const value=fish[2]*Number(count);
    total+=value;
    lines.push(fish[0]+" "+escapeHtml(fish[1])+" × "+count+" = +"+formatNumber(value)+"🌀");
  }
  const next={...player,pond:{}};
  const now=Math.floor(Date.now()/1000);
  const statements=[
    env.shop_db.prepare("UPDATE fishing_players SET pond_json='{}',revision=revision+1,updated_at=? WHERE telegram_id=? AND revision=?")
      .bind(now,String(userId),player.revision),
    env.shop_db.prepare("UPDATE users SET balance=balance+? WHERE telegram_id=? AND changes()>0").bind(total,String(userId)),
  ];
  const results=await env.shop_db.batch(statements);
  if(Number(results[0]?.meta?.changes||0)===0) return await sendText(env,chatId,"Улов одновременно изменился. Открой его заново.",null,messageId);
  lines.push("\n💰 Выручка: <b>+"+formatNumber(total)+"🌀</b>");
  const user=await loadUser(env.shop_db,userId);
  lines.push("Баланс: <b>"+formatNumber(user?.balance||0)+"🌀</b>");
  return await sendText(env,chatId,lines.join("\n"),[
    [fishButton("🎣 Продолжить рыбалку",userId,"menu")],
  ],messageId);
}
function upgradesKeyboard(owner,state) {
  const rows=[];
  if(state.rod<10) rows.push([fishButton("🎣 "+RODS[state.rod+1].name+" ("+formatNumber(RODS[state.rod+1].price)+"🌀)",owner,"rodup")]);
  if(state.baitLevel<7) rows.push([fishButton("🪱 Уровень приманки "+(state.baitLevel+1)+" ("+formatNumber(baitLevelPrice(state.baitLevel))+"🌀)",owner,"baitlevel")]);
  if(state.baitCapacity<7) rows.push([fishButton("📦 Вместимость "+(state.baitCapacity+1)+" ("+formatNumber(baitCapacityPrice(state.baitCapacity))+"🌀)",owner,"baitcap")]);
  if(state.slots<20) rows.push([fishButton("🎒 +1 слот улова ("+formatNumber(slotUpgradePrice(state.slots))+"🌀)",owner,"slotup")]);
  rows.push([backButton(owner)]);
  return rows;
}
async function showUpgrades(env,chatId,userId,messageId=null) {
  const player=await ensurePlayer(env.shop_db,userId),state=player.state;
  const user=await loadUser(env.shop_db,userId);
  const rod=RODS[state.rod];
  const text=
    "⬆️ <b>УЛУЧШЕНИЯ РЫБАЛКИ</b>\n\n"+
    "🎣 Удочка: <b>"+escapeHtml(rod.name)+"</b>\n"+
    "Сила: "+rod.power+" · дальность: "+rod.dist+" · бонус редкости: +"+Math.round(rod.rareBonus*100)+"%\n"+
    (state.rod<10?"Следующая: "+escapeHtml(RODS[state.rod+1].name)+" — "+formatNumber(RODS[state.rod+1].price)+"🌀":"Удочка улучшена до максимума.")+"\n\n"+
    "🪱 Скорость клёва: <b>"+state.baitLevel+"/7</b> (−"+((state.baitLevel-1)*0.5).toFixed(1)+" сек)\n"+
    "📦 Вместимость приманок: <b>"+state.baitCapacity+"/7</b> ("+maxBait(state)+" шт.)\n"+
    "🎒 Слоты улова: <b>"+state.slots+"/20</b>\n"+
    "💰 Баланс: <b>"+formatNumber(user?.balance||0)+"🌀</b>";
  return await sendText(env,chatId,text,upgradesKeyboard(userId,state),messageId);
}
async function showLocations(env,chatId,userId,messageId=null) {
  const player=await ensurePlayer(env.shop_db,userId),user=await loadUser(env.shop_db,userId);
  const isVip=Number(user?.vip_permanent||0)===1||Number(user?.vip_until||0)>Math.floor(Date.now()/1000);
  const rows=[],lines=["🗺️ <b>ЛОКАЦИИ</b>\n"];
  for(const [id,location] of Object.entries(FISH_LOCATIONS)) {
    const locId=Number(id),unlocked=location.vipOnly?isVip:player.state.unlocked.includes(locId);
    const selected=player.state.loc===locId;
    if(location.vipOnly&&!isVip) {
      lines.push("🔒 "+escapeHtml(location.name)+" — только для VIP");
      continue;
    }
    lines.push((selected?"✅ ":unlocked?"🔓 ":"🔒 ")+escapeHtml(location.name)+" — "+FISH_DB[locId].length+" видов"+(!unlocked?" · "+formatNumber(location.unlock)+"🌀":""));
    rows.push([fishButton((selected?"✅ ":unlocked?"📍 ":"🔒 ")+location.name,userId,unlocked?"goto":"unlock",locId)]);
  }
  lines.push("\n💰 Баланс: <b>"+formatNumber(user?.balance||0)+"🌀</b>");
  rows.push([backButton(userId)]);
  return await sendText(env,chatId,lines.join("\n"),rows,messageId);
}
async function showBait(env,chatId,userId,messageId=null) {
  const player=await ensurePlayer(env.shop_db,userId),state=player.state,now=Math.floor(Date.now()/1000);
  applyBaitAutorefill(state,now);
  const max=maxBait(state),remaining=Math.max(0,2*60*60-(now-Number(state.baitRefillAt||now)));
  if(!await savePlayer(env.shop_db,userId,player)) return await sendText(env,chatId,"Данные обновились. Открой меню ещё раз.",null,messageId);
  const rows=[];
  if(state.baitCount<max) rows.push([fishButton("🔄 Восстановить за 500🌀",userId,"refill")]);
  if(state.baitLevel<7) rows.push([fishButton("⬆️ Уровень "+(state.baitLevel+1)+" ("+baitLevelPrice(state.baitLevel)+"🌀)",userId,"baitlevel")]);
  if(state.baitCapacity<7) rows.push([fishButton("📦 Вместимость "+(state.baitCapacity+1)+" ("+baitCapacityPrice(state.baitCapacity)+"🌀)",userId,"baitcap")]);
  rows.push([backButton(userId)]);
  const text=
    "🪱 <b>ПРИМАНКА</b>\n\n"+
    "Запас: <b>"+state.baitCount+"/"+max+"</b>\n"+
    "Уровень клёва: <b>"+state.baitLevel+"/7</b> (−"+((state.baitLevel-1)*0.5).toFixed(1)+" сек)\n"+
    "Вместимость: <b>"+state.baitCapacity+"/7</b>\n\n"+
    "Автовосстановление: "+(state.baitCount>=max?"запас полный":formatWait(remaining))+"\n"+
    "Восстановить сразу: <b>500🌀</b>\n"+
    "Без приманки клёв длится втрое дольше.";
  return await sendText(env,chatId,text,rows,messageId);
}
async function debitAndSave(env,userId,player,cost) {
  const now=Math.floor(Date.now()/1000);
  const statements=[
    env.shop_db.prepare("UPDATE users SET balance=balance-? WHERE telegram_id=? AND balance>=? AND EXISTS(SELECT 1 FROM fishing_players WHERE telegram_id=? AND revision=?)")
      .bind(cost,String(userId),cost,String(userId),player.revision),
    env.shop_db.prepare("UPDATE fishing_players SET state_json=?,revision=revision+1,updated_at=? WHERE telegram_id=? AND revision=? AND changes()>0")
      .bind(JSON.stringify(player.state),now,String(userId),player.revision),
  ];
  const results=await env.shop_db.batch(statements);
  if(Number(results[0]?.meta?.changes||0)===0) return "Недостаточно очков или данные обновились. Попробуй ещё раз.";
  if(Number(results[1]?.meta?.changes||0)===0) return "Покупка не прошла. Попробуй ещё раз.";
  return null;
}
async function buyRod(env,chatId,userId,messageId) {
  const player=await ensurePlayer(env.shop_db,userId),next=player.state.rod+1;
  if(next>10) return await sendText(env,chatId,"Удочка уже максимального уровня.",null,messageId);
  player.state.rod=next;
  const error=await debitAndSave(env,userId,player,RODS[next].price);
  if(error) return await sendText(env,chatId,"❌ "+escapeHtml(error),null,messageId);
  return await showUpgrades(env,chatId,userId,messageId);
}
async function buyBaitLevel(env,chatId,userId,messageId) {
  const player=await ensurePlayer(env.shop_db,userId);
  if(player.state.baitLevel>=7) return await sendText(env,chatId,"Уровень приманки максимальный.",null,messageId);
  const price=baitLevelPrice(player.state.baitLevel);
  player.state.baitLevel+=1;
  const error=await debitAndSave(env,userId,player,price);
  if(error) return await sendText(env,chatId,"❌ "+escapeHtml(error),null,messageId);
  return await showBait(env,chatId,userId,messageId);
}
async function buyBaitCapacity(env,chatId,userId,messageId) {
  const player=await ensurePlayer(env.shop_db,userId);
  if(player.state.baitCapacity>=7) return await sendText(env,chatId,"Вместимость приманок максимальная.",null,messageId);
  const price=baitCapacityPrice(player.state.baitCapacity);
  player.state.baitCapacity+=1;
  const error=await debitAndSave(env,userId,player,price);
  if(error) return await sendText(env,chatId,"❌ "+escapeHtml(error),null,messageId);
  return await showBait(env,chatId,userId,messageId);
}
async function refillBait(env,chatId,userId,messageId) {
  const player=await ensurePlayer(env.shop_db,userId),max=maxBait(player.state);
  if(player.state.baitCount>=max) return await sendText(env,chatId,"Приманка уже полная.",null,messageId);
  player.state.baitCount=max;
  player.state.baitRefillAt=Math.floor(Date.now()/1000);
  const error=await debitAndSave(env,userId,player,500);
  if(error) return await sendText(env,chatId,"❌ "+escapeHtml(error),null,messageId);
  return await showBait(env,chatId,userId,messageId);
}
async function buySlot(env,chatId,userId,messageId) {
  const player=await ensurePlayer(env.shop_db,userId);
  if(player.state.slots>=20) return await sendText(env,chatId,"Слоты улова уже максимальные.",null,messageId);
  const price=slotUpgradePrice(player.state.slots);
  player.state.slots+=1;
  const error=await debitAndSave(env,userId,player,price);
  if(error) return await sendText(env,chatId,"❌ "+escapeHtml(error),null,messageId);
  return await showUpgrades(env,chatId,userId,messageId);
}
async function unlockLocation(env,chatId,userId,locationId,messageId) {
  const loc=FISH_LOCATIONS[locationId];
  if(!loc) return await sendText(env,chatId,"Локация не найдена.",null,messageId);
  const player=await ensurePlayer(env.shop_db,userId);
  const user=await loadUser(env.shop_db,userId);
  if(loc.vipOnly) return await sendText(env,chatId,"Эта локация доступна только игрокам с VIP.",null,messageId);
  if(player.state.unlocked.includes(locationId)) return await sendText(env,chatId,"Локация уже открыта.",null,messageId);
  player.state.unlocked.push(locationId);
  const error=await debitAndSave(env,userId,player,loc.unlock);
  if(error) return await sendText(env,chatId,"❌ "+escapeHtml(error),null,messageId);
  return await showLocations(env,chatId,userId,messageId);
}
async function selectLocation(env,chatId,userId,locationId,messageId) {
  const loc=FISH_LOCATIONS[locationId];
  if(!loc) return await sendText(env,chatId,"Локация не найдена.",null,messageId);
  const player=await ensurePlayer(env.shop_db,userId);
  const user=await loadUser(env.shop_db,userId);
  const vip=Number(user?.vip_permanent||0)===1||Number(user?.vip_until||0)>Math.floor(Date.now()/1000);
  if(loc.vipOnly&&!vip) return await sendText(env,chatId,"Эта локация доступна только игрокам с VIP.",null,messageId);
  if(!loc.vipOnly&&!player.state.unlocked.includes(locationId)) return await sendText(env,chatId,"Сначала открой эту локацию.",null,messageId);
  player.state.loc=locationId;
  if(!await savePlayer(env.shop_db,userId,player)) return await sendText(env,chatId,"Данные обновились. Повтори выбор.",null,messageId);
  return await fishingMenu(env,chatId,userId,messageId);
}

async function startCast(env,chatId,userId,messageId) {
  const player=await ensurePlayer(env.shop_db,userId),state=player.state,now=Math.floor(Date.now()/1000);
  if(state.pull) {
    const drained=getPullDrain(state.pull,Date.now());
    state.pull.stamina=drained.stamina;
    state.pull.drainedTicks=drained.drainedTicks;
    state.pull.nextDrainAtMs=drained.nextDrainAtMs;
    if(state.pull.stamina<=0) {
      state.pull=null;
      state.cooldownUntil=now+CAST_COOLDOWN_SECONDS;
      if(!await savePlayer(env.shop_db,userId,player)) return await sendText(env,chatId,"Состояние рыбалки обновилось. Открой меню ещё раз.",null,messageId);
      return await sendText(env,chatId,"💨 <b>Уплыло!</b>\n\nСила тяги иссякла. Кулдаун — 15 секунд.",[[backButton(userId)]],messageId);
    }
    if(!await savePlayer(env.shop_db,userId,player)) return await sendText(env,chatId,"Мини-игра обновилась. Нажми кнопку ещё раз.",null,messageId);
    return await showPull(env,chatId,userId,state.pull,messageId);
  }
  if(state.cast) {
    const cast=state.cast;
    const oldUnscheduledCast=cast.phase==="waiting"&&!cast.chatId&&now>Number(cast.biteUntil||0);
    const expired=(cast.phase==="waiting"&&((cast.biteNotified&&now>Number(cast.biteUntil||0))||oldUnscheduledCast))||
      (cast.phase==="choose_spot"&&now-Number(cast.createdAt||now)>5*60);
    if(expired) {
      state.cast=null;
      state.cooldownUntil=now+CAST_COOLDOWN_SECONDS;
      if(!await savePlayer(env.shop_db,userId,player)) return await sendText(env,chatId,"Состояние рыбалки обновилось. Открой меню ещё раз.",null,messageId);
      return await sendText(env,chatId,"💨 <b>Заброс завершён.</b>\n\nОкно подсечки или время выбора направления истекло. Кулдаун — 15 секунд.",[[backButton(userId)]],messageId);
    }
    if(cast.phase==="waiting"&&cast.biteNotified) {
      return await sendText(env,chatId,"❗ <b>ПОКЛЁВКА!</b> Рыба уже клюёт — подсекай!",[[fishButton("❗ ПОДСЕЧЬ",userId,"hook",cast.id)]],messageId);
    }
    const action=cast.phase==="choose_spot"?"Выбери место заброса.":"Ждём клёва. Бот сам пришлёт кнопку «ПОДСЕЧЬ» — проверять ничего не нужно.";
    return await sendText(env,chatId,"У тебя уже есть активная удочка. "+action,cast.phase==="choose_spot"?spotKeyboard(userId,cast.id):null,messageId);
  }
  if(now<state.cooldownUntil) return await sendText(env,chatId,"⏳ Подожди "+formatWait(state.cooldownUntil-now)+".",null,messageId);
  applyBaitAutorefill(state,now);
  const lake=await applyLakeRefill(state,state.loc,now);
  if(lake.count<=0) {
    const left=Math.max(0,LAKE_REFILL_SECONDS-(now-Number(lake.lastRefillAt||now)));
    if(!await savePlayer(env.shop_db,userId,player)) return await sendText(env,chatId,"Данные обновились. Повтори попытку.",null,messageId);
    return await sendText(env,chatId,"🎣 В этом водоёме пока нет рыбы.\n\n⏳ Восстановление через: <b>"+formatWait(left)+"</b>",[[backButton(userId)]],messageId);
  }
  let baitKept=false;
  const noBaitUse=boostValue(state,"no_bait_use",now);
  if(state.baitCount>0) {
    baitKept=noBaitUse>0&&Math.random()*100<noBaitUse;
    if(!baitKept) state.baitCount-=1;
  }
  state.cast={id:randomId(),phase:"choose_spot",loc:state.loc,createdAt:now,baitKept};
  if(!await savePlayer(env.shop_db,userId,player)) return await sendText(env,chatId,"Рыбалка уже обновилась. Попробуй снова.",null,messageId);
  const baitText=state.baitCount>0?"🪱 Приманка: "+state.baitCount+"/"+maxBait(state)+(baitKept?" (сохранилась)":""):"⚠️ Без приманки клёв будет втрое дольше.";
  return await sendText(env,chatId,"🎣 <b>"+escapeHtml(FISH_LOCATIONS[state.loc].name)+"</b>\n\n"+baitText+"\n\nВыбери направление заброса:",spotKeyboard(userId,state.cast.id),messageId);
}
function spotKeyboard(owner,castId) {
  return [[
    fishButton("⬅️ Влево",owner,"spot",castId,"left"),
    fishButton("🎯 Центр",owner,"spot",castId,"center"),
    fishButton("➡️ Вправо",owner,"spot",castId,"right"),
  ]];
}
async function chooseSpot(env,query,userId,castId,spot) {
  const chatId=query.message.chat.id,messageId=query.message.message_id;
  await answerCallback(env,query,"Выбираю место заброса…");
  const player=await ensurePlayer(env.shop_db,userId),state=player.state,now=Math.floor(Date.now()/1000);
  const cast=state.cast;
  if(!cast||cast.id!==castId||cast.phase!=="choose_spot") return await sendText(env,chatId,"Этот заброс уже завершён.",null,messageId);
  if(!["left","center","right"].includes(spot)) return await sendText(env,chatId,"Неправильное направление.",null,messageId);
  const lake=await applyLakeRefill(state,cast.loc,now);
  if(lake.count<=0) {
    state.cast=null;
    if(!await savePlayer(env.shop_db,userId,player)) return await answerCallback(env,query,"Данные обновились. Повтори.",true);
    return await sendText(env,chatId,"Водоём опустел. Попробуй позже.",null,messageId);
  }
  lake.count-=1;
  const rod=RODS[state.rod],distance=Math.min(15,Math.max(1,rod.dist+[-1,0,0,1][randomInt(0,3)]));
  const user=await loadUser(env.shop_db,userId);
  const wait=calculateBiteWait({baitLevel:state.baitLevel,baitCount:state.baitCount,biteSpeed:boostValue(state,"bite_speed",now)});
  cast.phase="waiting";
  cast.chatId=String(chatId);
  cast.messageId=Number(messageId)||0;
  cast.biteNotified=false;
  cast.spot=spot;
  cast.goodSpot=["left","center","right"][randomInt(0,2)];
  cast.distance=distance;
  cast.biteAt=now+Math.ceil(wait);
  cast.biteUntil=cast.biteAt+BITE_WINDOW_SECONDS;
  cast.goodChanceBase=calculateGoodChance({
    spotIsGood:spot===cast.goodSpot,rodId:state.rod,distance,
    rareBonus:boostValue(state,"rare_bonus",now),
    fishLuck:boostValue(state,"fish_luck",now)+(Number(user?.pass_luck_until||0)>now?Number(user?.pass_luck_percent||0):0),
    blueCheck:Number(user?.blue_check||0)===1,
  });
  if(!await savePlayer(env.shop_db,userId,player)) return await answerCallback(env,query,"Заброс обновился. Попробуй ещё раз.",true);
  await answerCallback(env,query,"Заброс отправлен!");
  return await sendText(env,chatId,
    "🎣 Удочка заброшена "+(spot==="left"?"влево ⬅️":spot==="right"?"вправо ➡️":"по центру 🎯")+"!\n📏 Дистанция: <b>"+distance+"</b>\n\n⏳ Ожидай поклёвку. Ничего нажимать и проверять не нужно: когда рыба клюнет, бот сам пришлёт кнопку «❗ ПОДСЕЧЬ». После нажатия начнётся вываживание — нажимай 🎯, чтобы набирать силу тяги.",
    null,messageId);
}
function buildPull(state,kind,details,now) {
  const range=kind==="box"?BOXES[details.boxKey].target:TARGET_FORCE[details.rarity];
  const target=randomInt(range[0],range[1]);
  const power=RODS[state.rod].power+boostValue(state,"pull_bonus",now);
  return {
    id:randomId(),kind,force:0,target,power,
    stamina:12+power*2,
    drain:kind==="box"?BOXES[details.boxKey].drain:PULL_DRAIN_BY_RARITY[details.rarity],
    correctPos:randomInt(0,2),startedAt:now,startedAtMs:Date.now(),nextDrainAtMs:Date.now()+PULL_FIRST_DELAY_MS,drainedTicks:0,
    boxKey:details.boxKey||null,fish:details.fish||null,fishLoc:details.loc||state.loc,
  };
}
async function hookFish(env,query,userId,castId,awardAchievement) {
  const chatId=query.message.chat.id,messageId=query.message.message_id;
  const player=await ensurePlayer(env.shop_db,userId),state=player.state,now=Math.floor(Date.now()/1000);
  const cast=state.cast;
  if(!cast||cast.id!==castId||cast.phase!=="waiting") {
    await answerCallback(env,query,"Поклёвка не найдена или уже завершена.",true);
    return await sendText(env,chatId,"Поклёвка не найдена или уже завершена.",null,messageId);
  }
  if(!cast.biteNotified || now<Number(cast.biteAt||0)) return await answerCallback(env,query,"Поклёвка ещё не началась. Дождись автоматического сообщения.",true);
  if(now>cast.biteUntil) {
    state.cast=null;state.cooldownUntil=now+CAST_COOLDOWN_SECONDS;
    if(!await savePlayer(env.shop_db,userId,player)) return await answerCallback(env,query,"Попытка обновилась. Открой рыбалку заново.",true);
    await answerCallback(env,query,"Окно подсечки закрыто.");
    return await sendText(env,chatId,"💨 <b>Сорвалась!</b>\n\nОкно подсечки закрылось. Кулдаун — 15 секунд.",null,messageId);
  }
  state.cast=null;
  const goodChance=Math.min(0.95,Math.max(0,Number(cast.goodChanceBase)||0));
  const rarity=rollRarity(Math.random()<goodChance);
  const fish=pickFish(cast.loc,rarity);
  if(!fish) {
    state.cooldownUntil=now+CAST_COOLDOWN_SECONDS;
    if(!await savePlayer(env.shop_db,userId,player)) return await answerCallback(env,query,"Попытка обновилась.",true);
    await answerCallback(env,query,"В этот раз без улова.");
    return await sendText(env,chatId,"В этом месте ничего не клюнуло. Кулдаун — 15 секунд.",null,messageId);
  }
  state.pull=buildPull(state,"fish",{rarity,fish,loc:cast.loc},now);
  if(!await savePlayer(env.shop_db,userId,player)) return await answerCallback(env,query,"Заброс обновился. Повтори.",true);
  await answerCallback(env,query,"Рыба на крючке!");
  return await showPull(env,chatId,userId,state.pull,messageId,"🐟 Что-то клюнуло!");
}
function pullKeyboard(owner,pull) {
  return [[0,1,2].map((position)=>fishButton(position===pull.correctPos?"🎯 ПОПАСТЬ":"·",owner,"pull",pull.id,position))];
}
function pullText(pull,notice="") {
  const barLength=12,filled=Math.min(barLength,Math.floor(barLength*pull.force/Math.max(1,pull.target)));
  const bar="█".repeat(filled)+"░".repeat(barLength-filled);
  const title=pull.kind==="box"?"📦 Ящик":(pull.fish?pull.fish[0]+" Что-то на крючке":"🐟 Рыба");
  return "🎣 <b>ТЯНИ!</b>\n\n"+title+"\n\n📊 ["+bar+"] "+pull.force+"/"+pull.target+
    "\n💪 +"+pull.power+" за точное нажатие · 🪫 Запас сил: "+pull.stamina+" · 📉 −"+pull.drain+" за 2 сек.\n\n"+
    "Запас сил начинает уменьшаться через 3,5 секунды после начала вываживания. Слабая рыба отнимает 1 единицу за 2 секунды, сильная — больше."+(notice?"\n\n"+notice:"");
}
async function showPull(env,chatId,userId,pull,messageId,notice="") {
  return await sendText(env,chatId,pullText(pull,notice),pullKeyboard(userId,pull),messageId);
}
async function pullClick(env,query,userId,pullId,position,awardAchievement) {
  const chatId=query.message.chat.id,messageId=query.message.message_id;
  const player=await ensurePlayer(env.shop_db,userId),state=player.state,now=Math.floor(Date.now()/1000);
  const pull=state.pull;
  if(!pull||pull.id!==pullId) return await answerCallback(env,query,"Игра уже завершена.",true);
  const drained=getPullDrain(pull,Date.now());
  pull.stamina=drained.stamina;pull.drainedTicks=drained.drainedTicks;pull.nextDrainAtMs=drained.nextDrainAtMs;
  if(pull.stamina<=0) {
    state.pull=null;state.cooldownUntil=now+CAST_COOLDOWN_SECONDS;
    if(!await savePlayer(env.shop_db,userId,player)) return await answerCallback(env,query,"Состояние игры обновилось.",true);
    await answerCallback(env,query,"Сила тяги закончилась.",true);
    return await sendText(env,chatId,"💨 <b>Уплыло!</b>\n\nСила тяги иссякла. Кулдаун — 15 секунд.",null,messageId);
  }
  const choices=[0,1,2].filter((item)=>item!==pull.correctPos);
  const click=resolvePullTargetClick(pull,position,choices[randomInt(0,1)]);
  const hitTarget=click.hitTarget;
  pull.force=click.force;
  pull.correctPos=click.correctPos;
  if(pull.force>=pull.target) {
    state.pull=null;state.cooldownUntil=now+CAST_COOLDOWN_SECONDS;
    let resultText="";
    if(pull.kind==="box") {
      state.fishBoxes+=1;
      const box=BOXES[pull.boxKey];
      const free=await freeInventorySlots(env.shop_db,userId);
      if(free.length) {
        const slot=free[0];
        const statements=[
          env.shop_db.prepare("UPDATE fishing_players SET state_json=?,revision=revision+1,updated_at=? WHERE telegram_id=? AND revision=?")
            .bind(JSON.stringify(state),now,String(userId),player.revision),
          env.shop_db.prepare("INSERT INTO inventory (telegram_id,slot,item_id) SELECT ?,?,? WHERE changes()>0")
            .bind(String(userId),slot,pull.boxKey),
        ];
        const saved=await env.shop_db.batch(statements);
        if(Number(saved[0]?.meta?.changes||0)===0) return await answerCallback(env,query,"Игра обновилась. Повтори.",true);
        resultText="🎉 <b>ЯЩИК ПОЙМАН!</b>\n\n"+box.emoji+" "+escapeHtml(box.name)+"\n📦 Инвентарь: слот "+slot+"\nОткрыть: <code>использовать предмет "+slot+"</code>";
      } else {
        state.pendingItems.push(pull.boxKey);
        if(!await savePlayer(env.shop_db,userId,player)) return await answerCallback(env,query,"Данные обновились. Открой рыбалку.",true);
        resultText="🎉 <b>ЯЩИК ПОЙМАН!</b>\n\n"+box.emoji+" "+escapeHtml(box.name)+"\n\nИнвентарь заполнен. Ящик сохранён в ожидании выдачи.";
      }
    } else {
      const fish=pull.fish;
      const fishName=fish[1],fishPrice=fish[2],rarity=fish[3];
      const fishKey=String(pull.fishLoc||state.loc)+"::"+fishName;
      const currentCount=Object.keys(player.pond).filter((name)=>Number(player.pond[name])>0).length;
      const canStore=Object.prototype.hasOwnProperty.call(player.pond,fishKey)||currentCount<state.slots;
      if(canStore) player.pond[fishKey]=(Number(player.pond[fishKey])||0)+1;
      state.fishCaught+=1;
      state.rarityCounts[rarity]=(Number(state.rarityCounts[rarity])||0)+1;
      const crateMilestones={10:"box_wooden",25:"box_iron",50:"box_golden",100:"box_titan"};
      const earnedBox=crateMilestones[state.fishCaught]||null;
      if(earnedBox) state.pendingItems.push(earnedBox);
      if(!await savePlayer(env.shop_db,userId,player)) return await answerCallback(env,query,"Улов обновился. Открой его заново.",true);
      resultText="🎉 <b>ВЫТАЩИЛ!</b>\n\n"+RARITY_EMOJI[rarity]+" "+fish[0]+" <b>"+escapeHtml(fishName)+"</b>\n💰 Цена: "+formatNumber(fishPrice)+"🌀";
      resultText+=canStore?"\n📦 Добавлено в улов ("+Object.keys(player.pond).length+"/"+state.slots+")":"\n\n⚠️ Нет свободных слотов для нового вида. Рыба не попала в улов.";
      if(typeof awardAchievement==="function") {
        const milestones=[[1,"fish_1"],[10,"fish_10"],[50,"fish_50"],[100,"fish_100"],[500,"fish_500"]];
        for(const [count,id] of milestones) if(state.fishCaught>=count) await awardAchievement(env,userId,id,chatId);
        if(rarity==="legendary") await awardAchievement(env,userId,"fish_legendary",chatId);
        if(rarity==="mythic") await awardAchievement(env,userId,"fish_mythic",chatId);
        if(rarity==="divine") await awardAchievement(env,userId,"fish_divine",chatId);
      }
    }
    await answerCallback(env,query,"Получилось!");
    return await sendText(env,chatId,resultText,[[fishButton("🎣 Продолжить",userId,"menu")]],messageId);
  }
  if(!await savePlayer(env.shop_db,userId,player)) return await answerCallback(env,query,"Игра обновилась. Нажми ещё раз.",true);
  await answerCallback(env,query,hitTarget?"+"+pull.power:"Мимо");
  return await showPull(env,chatId,userId,pull,messageId);
}
async function claimPending(env,chatId,userId,messageId=null) {
  const player=await ensurePlayer(env.shop_db,userId),pending=[...player.state.pendingItems];
  if(!pending.length) return await sendText(env,chatId,"Нет предметов, ожидающих выдачи.",[[backButton(userId)]],messageId);
  const free=await freeInventorySlots(env.shop_db,userId);
  const count=Math.min(free.length,pending.length);
  if(!count) return await sendText(env,chatId,"Инвентарь заполнен. Освободи слот и забери предметы позже.",[[backButton(userId)]],messageId);
  const granted=pending.slice(0,count);
  player.state.pendingItems=pending.slice(count);
  const now=Math.floor(Date.now()/1000);
  const statements=[
    env.shop_db.prepare("UPDATE fishing_players SET state_json=?,revision=revision+1,updated_at=? WHERE telegram_id=? AND revision=?")
      .bind(JSON.stringify(player.state),now,String(userId),player.revision),
  ];
  for(let index=0;index<granted.length;index+=1) {
    statements.push(env.shop_db.prepare("INSERT INTO inventory (telegram_id,slot,item_id) SELECT ?,?,? WHERE changes()>0")
      .bind(String(userId),free[index],granted[index]));
  }
  const results=await env.shop_db.batch(statements);
  if(Number(results[0]?.meta?.changes||0)===0) return await sendText(env,chatId,"Данные обновились. Нажми забрать ещё раз.",null,messageId);
  const lines=["📥 <b>ПРЕДМЕТЫ ПОЛУЧЕНЫ</b>\n"];
  for(let index=0;index<granted.length;index+=1) {
    const id=granted[index],item=BOXES[id]||BOX_ITEMS[id];
    lines.push(item.emoji+" "+escapeHtml(item.name||item[1])+" → слот "+free[index]);
  }
  if(player.state.pendingItems.length) lines.push("\nОсталось в ожидании: "+player.state.pendingItems.length);
  return await sendText(env,chatId,lines.join("\n"),[[backButton(userId)]],messageId);
}
async function handleFishingInventoryItem(db,userId,slot,itemId) {
  if(!isFishingItem(itemId)) return null;
  await ensureFishingSchema(db);
  const player=await ensurePlayer(db,userId),now=Math.floor(Date.now()/1000);
  if(BOXES[itemId]) {
    const box=BOXES[itemId],itemsWon=Math.random()<box.itemChance;
    const state=player.state;
    let resultText="";
    const statements=[];
    statements.push(db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=? AND EXISTS(SELECT 1 FROM fishing_players WHERE telegram_id=? AND revision=?)")
      .bind(String(userId),slot,itemId,String(userId),player.revision));
    if(itemsWon) {
      const pool=boxPool(itemId),rewards=[0,1,2].map(()=>pool[randomInt(0,pool.length-1)]);
      const free=await freeInventorySlots(db,userId);
      const granted=rewards.slice(0,free.length),pending=rewards.slice(free.length);
      state.pendingItems.push(...pending);
      statements.push(db.prepare("UPDATE fishing_players SET state_json=?,revision=revision+1,updated_at=? WHERE telegram_id=? AND revision=? AND changes()>0")
        .bind(JSON.stringify(state),now,String(userId),player.revision));
      for(let index=0;index<granted.length;index+=1) {
        statements.push(db.prepare("INSERT INTO inventory (telegram_id,slot,item_id) SELECT ?,?,? WHERE changes()>0")
          .bind(String(userId),free[index],granted[index]));
      }
      resultText="🎁 <b>"+escapeHtml(box.name)+" открыт!</b>\n\nПолучены предметы:\n"+
        granted.map((id,index)=>BOX_ITEMS[id][0]+" "+escapeHtml(BOX_ITEMS[id][1])+" → слот "+free[index]).join("\n");
      if(pending.length) resultText+="\n\nПредметов в ожидании: "+pending.length+". Забери их в меню рыбалки.";
    } else {
      const points=randomInt(box.points[0],box.points[1]);
      statements.push(db.prepare("UPDATE users SET balance=balance+? WHERE telegram_id=? AND changes()>0")
        .bind(points,String(userId)));
      statements.push(db.prepare("UPDATE fishing_players SET revision=revision+1,updated_at=? WHERE telegram_id=? AND revision=? AND changes()>0")
        .bind(now,String(userId),player.revision));
      resultText="🎁 <b>"+escapeHtml(box.name)+" открыт!</b>\n\n💰 +"+formatNumber(points)+"🌀";
    }
    const results=await db.batch(statements);
    if(Number(results[0]?.meta?.changes||0)===0) return "Этот предмет уже использован или состояние инвентаря обновилось.";
    return resultText;
  }
  const item=BOX_ITEMS[itemId],state=player.state;
  const effectText=applyBoost(state,itemId,now);
  const statements=[
    db.prepare("DELETE FROM inventory WHERE telegram_id=? AND slot=? AND item_id=? AND EXISTS(SELECT 1 FROM fishing_players WHERE telegram_id=? AND revision=?)")
      .bind(String(userId),slot,itemId,String(userId),player.revision),
    db.prepare("UPDATE fishing_players SET state_json=?,revision=revision+1,updated_at=? WHERE telegram_id=? AND revision=? AND changes()>0")
      .bind(JSON.stringify(state),now,String(userId),player.revision),
  ];
  const results=await db.batch(statements);
  if(Number(results[0]?.meta?.changes||0)===0||Number(results[1]?.meta?.changes||0)===0) return "Предмет уже использован или состояние рыбалки обновилось.";
  return item[0]+" <b>"+escapeHtml(item[1])+"</b>\n\n"+effectText;
}

export async function processFishingBites(env,limit=100) {
  if(!env?.shop_db || !env?.BOT_TOKEN) return 0;
  await ensureFishingSchema(env.shop_db);
  const now=Math.floor(Date.now()/1000);
  const result=await env.shop_db.prepare(
    "SELECT telegram_id,state_json,pond_json,revision FROM fishing_players " +
    "WHERE json_valid(state_json) AND json_extract(state_json,'$.cast.phase')='waiting' " +
    "AND CAST(json_extract(state_json,'$.cast.biteAt') AS INTEGER)<=? " +
    "AND COALESCE(json_extract(state_json,'$.cast.biteNotified'),0)=0 LIMIT ?"
  ).bind(now,Math.max(1,Math.min(500,Number(limit)||100))).all();
  let notified=0;
  for(const row of result.results||[]) {
    const state=normalizeFishingState(row.state_json,now);
    const cast=state.cast;
    if(!isBiteReadyForNotification(cast,now)) continue;
    const player={state,pond:{},revision:Number(row.revision)||0};
    try { player.pond=JSON.parse(row.pond_json||"{}"); } catch {}
    if(!player.pond || typeof player.pond!=="object" || Array.isArray(player.pond)) player.pond={};
    cast.biteNotified=true;
    cast.biteUntil=now+BITE_WINDOW_SECONDS;
    if(!await savePlayer(env.shop_db,row.telegram_id,player)) continue;
    player.revision+=1;
    try {
      await sendText(env,cast.chatId,
        "❗ <b>ПОКЛЁВКА!</b> Рыба клюёт! У тебя есть время, чтобы подсечь.",
        [[fishButton("❗ ПОДСЕЧЬ",row.telegram_id,"hook",cast.id)]],
        Number(cast.messageId));
      notified+=1;
    } catch(error) {
      cast.biteNotified=false;
      try { await savePlayer(env.shop_db,row.telegram_id,player); }
      catch(resetError) { console.error("Fishing bite retry state failed:",resetError?.message||"Unknown error"); }
      console.error("Fishing bite notification failed:",error?.message||"Unknown error");
    }
  }
  return notified;
}

export async function getFishingProfileStats(db,userId) {
  const player=await ensurePlayer(db,userId);
  const state=player.state;
  applyBaitAutorefill(state,Math.floor(Date.now()/1000));
  return {
    rod:state.rod,rodName:RODS[state.rod].name,baitLevel:state.baitLevel,locName:FISH_LOCATIONS[state.loc].name,
    baitCount:state.baitCount,baitCapacity:state.baitCapacity,baitMax:maxBait(state),
    slots:state.slots,loc:state.loc,fishCount:Object.values(player.pond).reduce((sum,value)=>sum+Number(value||0),0),
    fishKinds:Object.keys(player.pond).filter((name)=>Number(player.pond[name])>0).length,
  };
}
export function isFishingMessage(text) {
  const value=String(text||"").trim().toLowerCase().replace(/[.!?]+$/g,"");
  return ["рыбачить","рыбалка","порыбачить","улов","мой улов","рыба","продать улов","продать рыбу","сбыть улов","забрать предметы рыбалки"].includes(value);
}
export async function handleFishingMessage(message,env,awardAchievement) {
  const value=String(message?.text||"").trim().toLowerCase().replace(/[.!?]+$/g,"");
  if(!isFishingMessage(value)) return false;
  await ensureFishingSchema(env.shop_db);
  const userId=String(message.from.id),chatId=message.chat.id;
  if(["рыбачить","рыбалка","порыбачить"].includes(value)) await fishingMenu(env,chatId,userId);
  else if(["улов","мой улов","рыба"].includes(value)) await showPond(env,chatId,userId);
  else if(["продать улов","продать рыбу","сбыть улов"].includes(value)) await sellPond(env,chatId,userId);
  else if(value==="забрать предметы рыбалки") await claimPending(env,chatId,userId);

  return true;
}
export async function handleFishingCallback(query,env,awardAchievement) {
  const data=String(query?.data||"");
  if(!data.startsWith("fish:")) return false;
  const parts=data.split(":");
  const action=parts[1],ownerId=parts[2],userId=String(query.from?.id||"");
  if(!ownerId||ownerId!==userId) {
    await answerCallback(env,query,"Это меню другого игрока.",true);
    return true;
  }
  const message=query.message;
  if(!message?.chat?.id||!message?.message_id) {
    await answerCallback(env,query,"Не удалось открыть это меню.",true);
    return true;
  }
  const chatId=message.chat.id,messageId=message.message_id;
  if(!["spot","hook","pull"].includes(action)) await answerCallback(env,query);
  await ensureFishingSchema(env.shop_db);
  switch(action) {
    case "menu": await fishingMenu(env,chatId,userId,messageId);break;
    case "cast": await startCast(env,chatId,userId,messageId);break;
    case "spot": await chooseSpot(env,query,userId,parts[3],parts[4]);break;
        case "hook": await hookFish(env,query,userId,parts[3],awardAchievement);break;
    case "pull": await pullClick(env,query,userId,parts[3],Number(parts[4]),awardAchievement);break;
    case "pond": await showPond(env,chatId,userId,messageId);break;
    case "sell": await sellPond(env,chatId,userId,messageId);break;
    case "upgrades": await showUpgrades(env,chatId,userId,messageId);break;
    case "locations": await showLocations(env,chatId,userId,messageId);break;
    case "goto": await selectLocation(env,chatId,userId,Number(parts[3]),messageId);break;
    case "unlock": await unlockLocation(env,chatId,userId,Number(parts[3]),messageId);break;
    case "bait": await showBait(env,chatId,userId,messageId);break;
    case "refill": await refillBait(env,chatId,userId,messageId);break;
    case "baitlevel": await buyBaitLevel(env,chatId,userId,messageId);break;
    case "baitcap": await buyBaitCapacity(env,chatId,userId,messageId);break;
    case "rodup": await buyRod(env,chatId,userId,messageId);break;
    case "slotup": await buySlot(env,chatId,userId,messageId);break;
    case "claim": await claimPending(env,chatId,userId,messageId);break;
    case "games":
      await sendText(env,chatId,"🎮 Открой раздел «Игры» через главное меню.",[[{text:"⬅️ Главное меню",callback_data:"gm:"+userId+":home"}]],messageId);
      break;
    default: await sendText(env,chatId,"Эта кнопка устарела. Открой рыбалку заново.",null,messageId);
  }
  return true;
}
export async function useFishingInventoryItem(db,userId,slot,itemId) {
  return await handleFishingInventoryItem(db,String(userId),Number(slot),String(itemId));
}
