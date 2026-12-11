import { describe, expect, it } from 'vitest';
import { drinks } from '../data/drinks';
import { feedbackPool } from '../data/feedback';
import { questions } from '../data/questions';
import type { Answers, CaffeineTolerance, DaysLeft, Mood, Sleep, Sweetness, TimeSlot } from '../data/types';
import { caffeineCap, rankDrinks, recommend } from './recommend';

const base: Answers = {
  exam: 'final',
  daysLeft: '1-3',
  timeSlot: 'afternoon',
  energy: 50,
  mood: 'tired',
  sleep: '6-8',
  sweetness: 2,
  caffeine: 'full',
};

const optionsOf = <K extends keyof Answers>(key: K) => {
  const q = questions.find((q) => q.key === key);
  if (!q || q.kind !== 'choice') throw new Error(key);
  return q.options.map((o) => o.value) as Answers[K][];
};

/** 列舉所有回答組合（電量取幾個代表值） */
function* allAnswers(): Generator<Answers> {
  for (const daysLeft of optionsOf('daysLeft') as DaysLeft[])
    for (const timeSlot of optionsOf('timeSlot') as TimeSlot[])
      for (const energy of [5, 30, 60, 90])
        for (const mood of optionsOf('mood') as Mood[])
          for (const sleep of optionsOf('sleep') as Sleep[])
            for (const sweetness of optionsOf('sweetness') as Sweetness[])
              for (const caffeine of optionsOf('caffeine') as CaffeineTolerance[])
                yield { ...base, daysLeft, timeSlot, energy, mood, sleep, sweetness, caffeine };
}

describe('recommend', () => {
  it('相同輸入一定得到相同飲品', () => {
    const a = recommend(base, () => 0.1).drink.id;
    const b = recommend(base, () => 0.9).drink.id;
    expect(a).toBe(b);
  });

  it('選「不要咖啡因」時絕不推薦含咖啡因飲品', () => {
    for (const a of allAnswers()) {
      if (a.caffeine !== 'none') continue;
      expect(recommend(a).drink.caffeine).toBe(0);
    }
  });

  it('深夜時咖啡因上限不超過 1，離考試還久時為 0', () => {
    expect(caffeineCap({ ...base, timeSlot: 'lateNight', daysLeft: '1-3' }).cap).toBe(1);
    expect(caffeineCap({ ...base, timeSlot: 'lateNight', daysLeft: 'month' }).cap).toBe(0);
    for (const a of allAnswers()) {
      if (a.timeSlot === 'lateNight') expect(recommend(a).drink.caffeine).toBeLessThanOrEqual(1);
    }
  });

  it('睡不到 4 小時且離考試還久，不推咖啡因並附上提醒', () => {
    const r = recommend({ ...base, sleep: 'lt4', daysLeft: 'month' });
    expect(r.drink.caffeine).toBe(0);
    expect(r.safetyNote).toBeTruthy();
  });

  it('沒觸發安全規則時不顯示提醒', () => {
    expect(recommend(base).safetyNote).toBeUndefined();
  });

  it('所有組合都有推薦，且大部分飲品都有機會被推到', () => {
    const seen = new Set<string>();
    for (const a of allAnswers()) seen.add(recommend(a).drink.id);
    expect(seen.size).toBeGreaterThanOrEqual(drinks.length - 2);
  });

  it('壓糖漿次數等於甜度', () => {
    expect(recommend({ ...base, sweetness: 0 }).pumps).toBe(0);
    expect(recommend({ ...base, sweetness: 3 }).pumps).toBe(3);
  });

  it('推薦理由包含飲品名稱與電量', () => {
    const r = recommend({ ...base, energy: 23 });
    expect(r.reason).toContain(r.drink.name);
    expect(r.reason).toContain('23%');
  });

  it('rankDrinks 排除超過咖啡因上限的飲品', () => {
    const ranked = rankDrinks({ ...base, caffeine: 'low' });
    expect(ranked.every((d) => d.caffeine <= 1)).toBe(true);
  });
});

describe('data', () => {
  it('飲品 id 不重複，且每杯最後一步都是蓋杯蓋', () => {
    expect(new Set(drinks.map((d) => d.id)).size).toBe(drinks.length);
    for (const d of drinks) expect(d.steps.at(-1)?.type).toBe('lid');
  });

  it('每杯飲品倒入的液體不超過杯子容量', () => {
    for (const d of drinks) {
      const total = d.steps.reduce(
        (sum, s) => sum + (s.type === 'pour' || s.type === 'foam' ? s.amount : 0),
        0,
      );
      expect(total, d.id).toBeLessThanOrEqual(1);
    }
  });

  it('每種心情 × 緊迫度都至少有 2 則回饋', () => {
    for (const byUrgency of Object.values(feedbackPool))
      for (const list of Object.values(byUrgency)) expect(list.length).toBeGreaterThanOrEqual(2);
  });
});
