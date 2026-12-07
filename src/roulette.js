export const ROULETTE_COST=50;
export const ROULETTE_WIN_CHANCE=0.36;
export const ROULETTE_WIN_MIN=400;
export const ROULETTE_WIN_MAX=650;
export const ROULETTE_WIN_COOLDOWN_SECONDS=120;
export const ROULETTE_LOSS_COOLDOWN_SECONDS=600;
export function isRouletteMessage(text){return ["рулетка","рулет","roulette","/roulette"].includes(String(text||"").trim().toLowerCase());}
export function resolveRouletteRoll(won,reward=0){
  if(typeof won!=="boolean")throw new TypeError("Roulette outcome must be boolean.");
  if(won&&(!Number.isInteger(reward)||reward<ROULETTE_WIN_MIN||reward>ROULETTE_WIN_MAX))throw new RangeError("Winning reward must be between 400 and 650.");
  return {won,reward:won?reward:0,cooldown:won?ROULETTE_WIN_COOLDOWN_SECONDS:ROULETTE_LOSS_COOLDOWN_SECONDS};
}
export async function handleRouletteMessage(message,env){
  if(!isRouletteMessage(message?.text))return false;
  const db=env.shop_db,userId=String(message.from.id),now=Math.floor(Date.now()/1000);
  await db.prepare("CREATE TABLE IF NOT EXISTS roulette_cooldowns (telegram_id TEXT PRIMARY KEY,next_play_at INTEGER NOT NULL)").run();
  const reserved=await db.prepare("INSERT INTO roulette_cooldowns (telegram_id,next_play_at) VALUES (?,?) ON CONFLICT(telegram_id) DO UPDATE SET next_play_at=excluded.next_play_at WHERE roulette_cooldowns.next_play_at<=?").bind(userId,now+1,now).run();
  if(!Number(reserved.meta?.changes||0)){
    const row=await db.prepare("SELECT next_play_at FROM roulette_cooldowns WHERE telegram_id=?").bind(userId).first();
    await sendMessage(env.BOT_TOKEN,message.chat.id,"⏳ Рулетка снова будет доступна через "+Math.max(1,Number(row?.next_play_at||now)-now)+" сек.");return true;
  }
  const charged=await db.prepare("UPDATE users SET balance=balance-? WHERE telegram_id=? AND balance>=?").bind(ROULETTE_COST,userId,ROULETTE_COST).run();
  if(!Number(charged.meta?.changes||0)){
    await db.prepare("UPDATE roulette_cooldowns SET next_play_at=? WHERE telegram_id=?").bind(now,userId).run();
    await sendMessage(env.BOT_TOKEN,message.chat.id,"❌ Для рулетки нужно 50🌀.");return true;
  }
  const won=Math.random()<ROULETTE_WIN_CHANCE,reward=won?randomInt(ROULETTE_WIN_MIN,ROULETTE_WIN_MAX):0;
  const outcome=resolveRouletteRoll(won,reward);
  if(won)await db.prepare("UPDATE users SET balance=balance+? WHERE telegram_id=?").bind(reward,userId).run();
  await db.prepare("UPDATE roulette_cooldowns SET next_play_at=? WHERE telegram_id=?").bind(now+outcome.cooldown,userId).run();
  const user=await db.prepare("SELECT balance FROM users WHERE telegram_id=?").bind(userId).first();
  const result=won?"🎉 <b>Ты выиграл +"+formatNumber(reward)+"🌀!</b>":"💀 <b>Не повезло. Ставка −50🌀.</b> Повторная игра через 10 минут.";
  await sendMessage(env.BOT_TOKEN,message.chat.id,"🎰 <b>РУЛЕТКА GAMEbro</b>\n━━━━━━━━━━━━━━━━\n"+result+"\n💰 Баланс: <b>"+formatNumber(user?.balance||0)+"🌀</b>");
  return true;
}
function randomInt(min,max){return Math.floor(Math.random()*(max-min+1))+min;}
function formatNumber(value){return Number(value||0).toLocaleString("ru-RU");}
async function sendMessage(token,chatId,text){
  const response=await fetch("https://api.telegram.org/bot"+token+"/sendMessage",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chat_id:chatId,text,parse_mode:"HTML",disable_web_page_preview:true})});
  const result=await response.json();if(!response.ok||result?.ok!==true)throw new Error("Telegram sendMessage failed: "+(result?.description||response.status));return result.result;
}
