import { describe, expect, it } from 'vitest';
import { drinkById, drinks } from '../data/drinks';
import { ingredientName, mixColors, planBrew, SYRUP_PER_PUMP } from './plan';

describe('planBrew', () => {
  it('每杯飲品在任何甜度下，液面都不會超出杯口', () => {
    for (const d of drinks)
      for (const pumps of [0, 1, 2, 3]) expect(planBrew(d, pumps).level, `${d.id} ×${pumps}`).toBeLessThanOrEqual(1);
  });

  it('各層由下往上接續，沒有空隙也沒有重疊', () => {
    for (const d of drinks) {
      const { layers } = planBrew(d, 2);
      layers.forEach((l, i) => {
        expect(l.to).toBeGreaterThan(l.from);
        if (i > 0) expect(l.from).toBeCloseTo(layers[i - 1].to);
      });
    }
  });

  it('紅茶拿鐵：冰塊、壓糖漿、紅茶、鮮奶、杯蓋', () => {
    const plan = planBrew(drinkById('black-tea-latte')!, 3);
    expect(plan.items.map((x) => x.kind)).toEqual(['ice', 'pump', 'pour', 'pour', 'lid']);
    expect(plan.ice).toBe(6);
    const pump = plan.items[1];
    expect(pump.kind === 'pump' && pump.presses).toBe(3);
    expect(plan.layers[0].to).toBeCloseTo(3 * SYRUP_PER_PUMP);
  });

  it('無糖時壓 0 下，也不會多出糖漿層', () => {
    const plan = planBrew(drinkById('black-tea-latte')!, 0);
    const pump = plan.items.find((x) => x.kind === 'pump');
    expect(pump && pump.kind === 'pump' && pump.presses).toBe(0);
    expect(plan.layers.some((l) => l.kind === 'syrup')).toBe(false);
  });

  it('鮮奶油不算進液面高度，可可碎片撒在鮮奶油的高度', () => {
    const plan = planBrew(drinkById('java-chip-frappuccino')!, 1);
    const whip = plan.items.find((x) => x.kind === 'whip');
    const chips = plan.items.find((x) => x.kind === 'topping');
    expect(whip).toBeTruthy();
    expect(chips && chips.kind === 'topping' && chips.at).toBeCloseTo(plan.level);
  });
});

describe('ingredientName', () => {
  it('從步驟文字取出材料名稱', () => {
    expect(ingredientName('倒入現泡紅茶')).toBe('紅茶');
    expect(ingredientName('注入鮮奶')).toBe('鮮奶');
    expect(ingredientName('緩緩注入濃縮咖啡')).toBe('濃縮咖啡');
    expect(ingredientName('倒入熱伯爵茶')).toBe('伯爵茶');
    expect(ingredientName('倒入熱水')).toBe('熱水');
  });
});

describe('mixColors', () => {
  const lum = (c: string) => [1, 3, 5].reduce((sum, i) => sum + parseInt(c.slice(i, i + 2), 16), 0) / 3;

  it('同色混合不變', () => {
    expect(
      mixColors([
        { kind: 'liquid', color: '#4a2c1d', from: 0, to: 0.3 },
        { kind: 'liquid', color: '#4a2c1d', from: 0.3, to: 0.6 },
      ]),
    ).toBe('#4a2c1d');
  });

  it('濃縮咖啡加兩倍的熱水，混起來還是偏深', () => {
    const mix = mixColors([
      { kind: 'liquid', color: '#E8DCC8', from: 0, to: 0.6 },
      { kind: 'liquid', color: '#4A2C1D', from: 0.6, to: 0.9 },
    ]);
    expect(lum(mix)).toBeLessThan(lum('#E8DCC8'));
    expect(lum(mix)).toBeLessThan(150);
  });

  it('奶泡不算進混色', () => {
    expect(
      mixColors([
        { kind: 'liquid', color: '#4a2c1d', from: 0, to: 0.5 },
        { kind: 'foam', color: '#ffffff', from: 0.5, to: 0.6 },
      ]),
    ).toBe('#4a2c1d');
  });
});
