import type { Answers, TimeSlot } from './types';

export interface ChoiceOption<V> {
  value: V;
  label: string;
  /** 貼紙上的小圖示（emoji 先頂著，之後可換成 SVG 貼紙） */
  icon?: string;
}

interface BaseQuestion<K extends keyof Answers> {
  key: K;
  title: string;
  hint?: string;
}

export type ChoiceQuestion<K extends keyof Answers = keyof Answers> = BaseQuestion<K> & {
  kind: 'choice';
  options: ChoiceOption<Answers[K]>[];
};

export type SliderQuestion = BaseQuestion<'energy'> & {
  kind: 'slider';
  min: number;
  max: number;
  /** 依電量顯示的小人表情 */
  faces: { upTo: number; face: string; caption: string }[];
};

export type Question =
  | ChoiceQuestion<'exam'>
  | ChoiceQuestion<'daysLeft'>
  | ChoiceQuestion<'timeSlot'>
  | SliderQuestion
  | ChoiceQuestion<'mood'>
  | ChoiceQuestion<'sleep'>
  | ChoiceQuestion<'sweetness'>
  | ChoiceQuestion<'caffeine'>;

export const questions: Question[] = [
  {
    key: 'exam',
    kind: 'choice',
    title: '最近在拚什麼？',
    options: [
      { value: 'midterm', label: '期中考', icon: '📝' },
      { value: 'final', label: '期末考', icon: '📚' },
      { value: 'national', label: '國考', icon: '⚖️' },
      { value: 'cert', label: '檢定・證照', icon: '🎖️' },
      { value: 'grad', label: '研究所考試', icon: '🎓' },
      { value: 'deadline', label: '報告死線', icon: '⏰' },
    ],
  },
  {
    key: 'daysLeft',
    kind: 'choice',
    title: '離考試還有幾天？',
    options: [
      { value: 'today', label: '今天就考', icon: '🔥' },
      { value: '1-3', label: '1–3 天', icon: '⏳' },
      { value: 'week', label: '一週內', icon: '🗓️' },
      { value: 'month', label: '還有一個月以上', icon: '🌱' },
    ],
  },
  {
    key: 'timeSlot',
    kind: 'choice',
    title: '現在是什麼時段？',
    hint: '已經幫你抓了現在的時間，不對可以改',
    options: [
      { value: 'dawn', label: '清晨', icon: '🌅' },
      { value: 'morning', label: '上午', icon: '☀️' },
      { value: 'afternoon', label: '午後', icon: '🌤️' },
      { value: 'evening', label: '傍晚', icon: '🌇' },
      { value: 'lateNight', label: '深夜', icon: '🌙' },
    ],
  },
  {
    key: 'energy',
    kind: 'slider',
    title: '你現在的電量剩多少？',
    min: 0,
    max: 100,
    faces: [
      { upTo: 15, face: '🫠', caption: '快要融化了' },
      { upTo: 40, face: '😮‍💨', caption: '有點撐不住' },
      { upTo: 70, face: '🙂', caption: '還可以' },
      { upTo: 100, face: '😤', caption: '火力全開' },
    ],
  },
  {
    key: 'mood',
    kind: 'choice',
    title: '心情比較接近哪一個？',
    options: [
      { value: 'anxious', label: '焦慮', icon: '🌀' },
      { value: 'tired', label: '疲倦', icon: '🥱' },
      { value: 'irritated', label: '煩躁', icon: '😤' },
      { value: 'numb', label: '麻木', icon: '😶' },
      { value: 'motivated', label: '還算有鬥志', icon: '💪' },
      { value: 'giveUp', label: '想放棄', icon: '🏳️' },
    ],
  },
  {
    key: 'sleep',
    kind: 'choice',
    title: '昨晚睡了幾小時？',
    options: [
      { value: 'lt4', label: '不到 4 小時', icon: '🦉' },
      { value: '4-6', label: '4–6 小時', icon: '😪' },
      { value: '6-8', label: '6–8 小時', icon: '🛏️' },
      { value: '8plus', label: '8 小時以上', icon: '😴' },
    ],
  },
  {
    key: 'sweetness',
    kind: 'choice',
    title: '想要多甜？',
    hint: '等等會看到糖漿壓幾下',
    options: [
      { value: 0, label: '無糖', icon: '○' },
      { value: 1, label: '微糖', icon: '◔' },
      { value: 2, label: '半糖', icon: '◑' },
      { value: 3, label: '正常甜', icon: '●' },
    ],
  },
  {
    key: 'caffeine',
    kind: 'choice',
    title: '咖啡因可以接受多少？',
    options: [
      { value: 'none', label: '不要咖啡因', icon: '🚫' },
      { value: 'low', label: '一點點就好', icon: '☕' },
      { value: 'full', label: '全力催下去', icon: '⚡' },
    ],
  },
];

/** 依裝置時間推測時段 */
export function guessTimeSlot(date: Date = new Date()): TimeSlot {
  const h = date.getHours();
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 22) return 'evening';
  return 'lateNight';
}
