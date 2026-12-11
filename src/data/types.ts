// ── 使用者的回答 ─────────────────────────────────────────────
export type ExamType = 'midterm' | 'final' | 'national' | 'cert' | 'grad' | 'deadline';
export type DaysLeft = 'today' | '1-3' | 'week' | 'month';
export type TimeSlot = 'dawn' | 'morning' | 'afternoon' | 'evening' | 'lateNight';
export type Mood = 'anxious' | 'tired' | 'irritated' | 'numb' | 'motivated' | 'giveUp';
export type Sleep = 'lt4' | '4-6' | '6-8' | '8plus';
/** 0 = 無糖, 1 = 微糖, 2 = 半糖, 3 = 正常甜 —— 也等於壓瓶要壓幾下 */
export type Sweetness = 0 | 1 | 2 | 3;
export type CaffeineTolerance = 'none' | 'low' | 'full';

export interface Answers {
  exam: ExamType;
  daysLeft: DaysLeft;
  timeSlot: TimeSlot;
  /** 電量 0–100 */
  energy: number;
  mood: Mood;
  sleep: Sleep;
  sweetness: Sweetness;
  caffeine: CaffeineTolerance;
}

// ── 飲品 ────────────────────────────────────────────────────
/** 0–3 的分級 */
export type Level = 0 | 1 | 2 | 3;

/**
 * 製作步驟：動畫引擎會讀這個陣列依序播放。
 * 新增飲品只需要寫 steps，不需要改動畫程式。
 */
export type Step =
  | { type: 'ice'; count: number; label: string }
  /** amount: 'sweetness' 代表依使用者甜度決定壓幾下 */
  | { type: 'pump'; amount: number | 'sweetness'; color: string; label: string }
  /** amount: 佔杯子容量的比例 0–1 */
  | { type: 'pour'; color: string; amount: number; label: string }
  | { type: 'foam'; color: string; amount: number; label: string }
  | { type: 'topping'; color: string; style: 'drizzle' | 'chips' | 'powder'; label: string }
  | { type: 'stir'; label: string }
  | { type: 'lid'; label: string };

export interface Drink {
  id: string;
  name: string;
  nameEn: string;
  temp: 'hot' | 'iced';
  /** 咖啡因含量（0 = 無或極低） */
  caffeine: Level;
  /** 飲品本身的甜感 */
  sweetness: Level;
  /** 安撫度：讓人放鬆、被照顧的感覺 */
  comfort: Level;
  /** 提振度 */
  energy: Level;
  /** 結果頁一句話介紹 */
  tagline: string;
  /** 拼貼主色 */
  accent: string;
  steps: Step[];
}

// ── 回饋 ────────────────────────────────────────────────────
export interface Feedback {
  /** 一句同理 */
  empathy: string;
  /** 心理學小知識（口語化） */
  insight: string;
  /** 5 分鐘內能完成的小任務 */
  task: string;
}

export interface Recommendation {
  drink: Drink;
  /** 實際壓糖漿的次數 */
  pumps: number;
  /** 為什麼推薦給你 */
  reason: string;
  feedback: Feedback;
  encouragement: string;
  /** 觸發睡眠或咖啡因安全規則時的溫柔提醒 */
  safetyNote?: string;
}
