import type { Drink, Step } from '../data/types';

/**
 * 把飲品的製作步驟換算成動畫要用的「製作計畫」：
 * 每一層液體從杯底算起的高度（0 = 杯底，1 = 杯口）、顏色，
 * 以及每一步發生時液面在哪裡。動畫引擎只讀這份計畫。
 */

/** 每壓一下糖漿，杯底多出的高度 */
export const SYRUP_PER_PUMP = 0.022;

export interface Layer {
  kind: 'syrup' | 'liquid' | 'foam';
  color: string;
  from: number;
  to: number;
}

export type Planned =
  | { kind: 'ice'; step: Step; count: number }
  | { kind: 'pump'; step: Step; presses: number; color: string; layer: number | null }
  | { kind: 'pour'; step: Step; layer: number; color: string; name: string }
  | { kind: 'foam'; step: Step; layer: number }
  /** 鮮奶油：堆在液面上的一坨，不算進液面高度 */
  | { kind: 'whip'; step: Step; at: number; color: string }
  | { kind: 'topping'; step: Step; at: number; color: string; style: 'drizzle' | 'chips' | 'powder' }
  | { kind: 'stir'; step: Step; mixColor: string }
  | { kind: 'lid'; step: Step };

export interface BrewPlan {
  items: Planned[];
  layers: Layer[];
  /** 最後的液面高度 */
  level: number;
  /** 冰塊數量（沒有冰塊為 0） */
  ice: number;
}

/** 從步驟文字取出材料名稱，貼在倒料的壺上，例如「倒入現泡紅茶」→「紅茶」 */
export function ingredientName(label: string): string {
  const stripped = label.replace(/^(緩緩)?(倒入|注入|萃取|放入|壓入|加入|加)/, '');
  const noAdj = stripped.replace(/^(現泡|熱|蒸氣)/, '');
  return noAdj.length >= 2 ? noAdj : stripped;
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (rgb: number[]) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

/**
 * 攪拌後的顏色：依各層厚度加權平均，但深色的權重比較重
 * （像濃縮咖啡加熱水，混起來還是深褐色，不會變成淺卡其色）。
 */
export function mixColors(layers: Layer[]): string {
  const liquid = layers.filter((l) => l.kind !== 'foam' && l.to > l.from);
  if (liquid.length === 0) return '#000000';
  const sum = [0, 0, 0];
  let total = 0;
  for (const l of liquid) {
    const rgb = hex(l.color);
    const darkness = 1 - (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    const w = (l.to - l.from) * (1 + darkness * 6);
    rgb.forEach((v, i) => (sum[i] += v * w));
    total += w;
  }
  return toHex(sum.map((v) => v / total));
}

export function planBrew(drink: Drink, pumps: number): BrewPlan {
  const items: Planned[] = [];
  const layers: Layer[] = [];
  let level = 0;
  let ice = 0;

  const addLayer = (kind: Layer['kind'], color: string, amount: number) => {
    layers.push({ kind, color, from: level, to: level + amount });
    level += amount;
    return layers.length - 1;
  };

  for (const step of drink.steps) {
    switch (step.type) {
      case 'ice':
        ice = step.count;
        items.push({ kind: 'ice', step, count: step.count });
        break;
      case 'pump': {
        const presses = step.amount === 'sweetness' ? pumps : step.amount;
        const layer = presses > 0 ? addLayer('syrup', step.color, presses * SYRUP_PER_PUMP) : null;
        items.push({ kind: 'pump', step, presses, color: step.color, layer });
        break;
      }
      case 'pour':
        items.push({ kind: 'pour', step, layer: addLayer('liquid', step.color, step.amount), color: step.color, name: ingredientName(step.label) });
        break;
      case 'foam':
        if (step.label.includes('鮮奶油')) items.push({ kind: 'whip', step, at: level, color: step.color });
        else items.push({ kind: 'foam', step, layer: addLayer('foam', step.color, step.amount) });
        break;
      case 'topping':
        items.push({ kind: 'topping', step, at: level, color: step.color, style: step.style });
        break;
      case 'stir':
        items.push({ kind: 'stir', step, mixColor: mixColors(layers) });
        break;
      case 'lid':
        items.push({ kind: 'lid', step });
        break;
    }
  }
  return { items, layers, level: Math.min(level, 1), ice };
}
