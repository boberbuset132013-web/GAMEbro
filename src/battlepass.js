export const BATTLE_PASS_OPENS_AT = Date.parse("2026-12-14T14:30:00.000Z");

export function getBattlePassCountdown(now = Date.now()) {
  const remainingMs = Math.max(0, BATTLE_PASS_OPENS_AT - Number(now));
  const totalSeconds = Math.floor(remainingMs / 1000);
  return {
    remainingMs,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    opened: remainingMs === 0,
  };
}

export function buildBattlePassMessage(now = Date.now()) {
  const countdown = getBattlePassCountdown(now);
  const dateLine = "🗓 Открытие: <b>14 декабря 2026 года, 17:30 (МСК)</b>";
  const slotsLine = "🎁 В боевом пропуске запланировано <b>30 ячеек</b>.";
  if (countdown.opened) {
    return "🎄 <b>БОЕВОЙ ПРОПУСК GAMEbro</b>\\n\\n⏱ Таймер завершён. Раздел и награды будут включены отдельным обновлением.\\n" + dateLine + "\\n" + slotsLine;
  }
  return "🎄 <b>БОЕВОЙ ПРОПУСК GAMEbro</b>\\n\\n⏳ До открытия осталось: <b>" +
    countdown.days + " д. " + countdown.hours + " ч. " + countdown.minutes + " мин. " + countdown.seconds + " сек.</b>\\n" +
    dateLine + "\\n" + slotsLine + "\\n\\nПока доступен только таймер. Награды и прогресс появятся позже.";
}
