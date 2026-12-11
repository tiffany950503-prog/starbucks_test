import { drinks as allDrinks } from '../data/drinks';
import {
  encouragements,
  examEncouragements,
  feedbackPool,
  safetyNotes,
  type Urgency,
} from '../data/feedback';
import type { Answers, Drink, Level, Recommendation } from '../data/types';

type Rng = () => number;

const clamp = (v: number, lo = 0, hi = 3) => Math.min(hi, Math.max(lo, v));
const pick = <T>(arr: readonly T[], rng: Rng): T => arr[Math.floor(rng() * arr.length) % arr.length];

export const urgencyOf = (a: Answers): Urgency =>
  a.daysLeft === 'today' || a.daysLeft === '1-3' ? 'near' : 'far';

/** 使用者需要多少提振（0–3） */
export function desiredEnergy(a: Answers): number {
  let e = a.energy <= 15 ? 3 : a.energy <= 40 ? 2.5 : a.energy <= 70 ? 1.5 : 1;
  if (a.daysLeft === 'today') e += 0.5;
  if (a.daysLeft === 'month') e -= 0.5;
  if (a.mood === 'tired' || a.mood === 'numb') e += 0.5;
  if (a.mood === 'anxious') e -= 0.5;
  if (a.sleep === 'lt4' || a.sleep === '4-6') e += 0.5;
  return clamp(e);
}

/** 使用者需要多少安撫（0–3） */
export function desiredComfort(a: Answers): number {
  const byMood = { anxious: 3, giveUp: 3, irritated: 2.5, tired: 2, numb: 1, motivated: 0.5 } as const;
  let c: number = byMood[a.mood];
  if (a.timeSlot === 'lateNight') c += 0.5;
  return clamp(c);
}

/**
 * 咖啡因上限與觸發的安全提醒。
 * 安全規則：
 * - 選「不要咖啡因」→ 上限 0，絕對不推含咖啡因的飲品
 * - 深夜 → 上限 1；若離考試還久，上限 0
 * - 睡不到 4 小時且離考試還久 → 上限 0
 */
export function caffeineCap(a: Answers): { cap: Level; note?: string } {
  const tolerance: Level = a.caffeine === 'none' ? 0 : a.caffeine === 'low' ? 1 : 3;
  const far = urgencyOf(a) === 'far';
  let cap = tolerance;
  let note: string | undefined;

  if (a.timeSlot === 'lateNight') {
    const nightCap: Level = far ? 0 : 1;
    if (nightCap < cap) {
      cap = nightCap;
      note = safetyNotes.lateNight;
    }
  }
  if (a.sleep === 'lt4' && far && cap > 0) {
    cap = 0;
    note = safetyNotes.sleepDebt;
  }
  return { cap, note };
}

export function scoreDrink(d: Drink, a: Answers): number {
  let s = 0;
  s -= Math.abs(d.energy - desiredEnergy(a));
  s -= Math.abs(d.comfort - desiredComfort(a));
  s -= 0.8 * Math.abs(d.sweetness - a.sweetness);
  // 焦慮時避開高咖啡因，咖啡因會放大心跳加速的感覺
  if (a.mood === 'anxious' && d.caffeine >= 3) s -= 1;
  // 想全力催的人，在允許範圍內稍微偏好咖啡因高的
  if (a.caffeine === 'full') s += 0.25 * d.caffeine;
  return s;
}

/** 依分數排序可選的飲品（同分時依清單順序，保證結果固定） */
export function rankDrinks(a: Answers, drinks: Drink[] = allDrinks): Drink[] {
  const { cap } = caffeineCap(a);
  return drinks
    .map((d, i) => ({ d, i, s: scoreDrink(d, a) }))
    .filter(({ d }) => d.caffeine <= cap)
    .sort((x, y) => y.s - x.s || x.i - y.i)
    .map(({ d }) => d);
}

const daysPhrase: Record<Answers['daysLeft'], string> = {
  today: '今天就要上場',
  '1-3': '離考試只剩 1–3 天',
  week: '考試就在這週',
  month: '離考試還有一段時間',
};

export function buildReason(d: Drink, a: Answers): string {
  let need: string;
  if (d.caffeine === 0 && a.timeSlot === 'lateNight') need = '今晚最需要的是讓身體休息';
  else if (d.comfort >= 3) need = '你現在最需要的是被好好照顧';
  else if (d.energy >= 2 && d.comfort < 2) need = '你需要的是俐落的清醒';
  else if (d.energy >= 2) need = '你需要一點提神，也需要一點溫柔';
  else need = '你需要的是穩定的陪伴，不是一口氣衝高';
  return `${daysPhrase[a.daysLeft]}、電量剩 ${Math.round(a.energy)}%，${need}，所以為你調了一杯${d.name}。`;
}

/**
 * 主要入口。相同的 answers 一定得到相同的飲品；
 * 回饋與鼓勵語可隨機（傳入 rng 可固定結果，方便測試）。
 */
export function recommend(a: Answers, rng: Rng = Math.random): Recommendation {
  const ranked = rankDrinks(a);
  // 保險：咖啡因上限 0 時，清單裡至少有無咖啡因飲品，ranked 不會是空的
  const drink = ranked[0];
  const { note } = caffeineCap(a);
  const encouragement = rng() < 0.3 ? examEncouragements[a.exam] : pick(encouragements, rng);

  return {
    drink,
    pumps: a.sweetness,
    reason: buildReason(drink, a),
    feedback: pick(feedbackPool[a.mood][urgencyOf(a)], rng),
    encouragement,
    safetyNote: note,
  };
}
