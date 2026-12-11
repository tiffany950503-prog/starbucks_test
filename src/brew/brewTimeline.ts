import gsap from 'gsap';
import { CUP, ICE_SIZE, iceRest, innerX, levelY, NOZZLE, SPOUT } from './BrewScene';
import { SYRUP_PER_PUMP, type BrewPlan } from './plan';

/** 每個動作的節奏（秒），想調快慢改這裡 */
export const BREW_TIMING = {
  start: 0.5,
  iceEach: 0.12,
  iceFall: 0.6,
  /** 壓一下糖漿的時間 */
  press: 0.5,
  /** 倒料：基本時間 + 依份量增加 */
  pourBase: 0.5,
  pourPerAmount: 1.3,
  /** 步驟之間的小停頓 */
  gap: 0.15,
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function buildBrew(root: HTMLElement, plan: BrewPlan, onStep: (i: number) => void) {
  const svg = root.querySelector<SVGSVGElement>('.brew-svg')!;
  const $ = <T extends Element = SVGElement>(sel: string) => svg.querySelector<T>(sel)!;
  const $$ = <T extends Element = SVGElement>(sel: string) => Array.from(svg.querySelectorAll<T>(sel));

  const layerEls = $$<SVGRectElement>('.brew-layer');
  const bubbleEls = new Map($$<SVGRectElement>('.brew-foam-bubbles').map((el) => [Number(el.dataset.i), el]));
  const surface = $('.brew-surface');
  const shade = $('.brew-liquid-shade');
  const iceEls = $$('.brew-ice');
  const stream = $<SVGRectElement>('.brew-stream');
  const jug = svg.querySelector('.brew-jug');
  const bottle = $('.brew-bottle');
  const pumpHead = $('.brew-pump-head');
  const pumpCount = $('.brew-pump-count');
  const drops = $$('.brew-drop');

  // 動畫的狀態：render() 依照這些數字畫出整個場景
  const st = {
    /** 每一層目前的高度（用物件包起來，GSAP 才能逐一補間） */
    lv: plan.layers.map(() => ({ h: 0 })),
    ice: iceEls.map(() => ({ d: 0 })),
    jug: { x: -280, r: 0, o: 0 },
    stream: { len: 0, cut: 0 },
    bottle: { x: 180, o: 0, press: 0 },
    waveX: 0,
  };
  const level = () => st.lv.reduce((a, b) => a + b.h, 0);
  const surfaceY = () => levelY(level());

  const render = () => {
    let base = 0;
    let topFill: string | null = null;
    st.lv.forEach(({ h }, i) => {
      const el = layerEls[i];
      const y = levelY(base + h);
      // 最底層往下多畫一點，杯底才不會被模糊吃掉
      const extra = base === 0 && h > 0 ? 30 : 0;
      el.setAttribute('y', String(y));
      el.setAttribute('height', String(Math.max(0, h * CUP.height + extra)));
      const bubbles = bubbleEls.get(i);
      if (bubbles) {
        bubbles.setAttribute('y', String(y));
        bubbles.setAttribute('height', String(Math.max(0, h * CUP.height)));
      }
      if (h > 0.001) topFill = el.getAttribute('fill');
      base += h;
    });
    const sy = levelY(base);

    // 液體左右兩側的陰影：讓顏色很淺的牛奶也看得出體積
    shade.setAttribute('y', String(sy));
    shade.setAttribute('height', String(Math.max(0, CUP.bottom - sy)));

    // 液面的小波浪
    if (topFill && base > 0.01) {
      surface.setAttribute('opacity', '1');
      surface.setAttribute('fill', topFill);
      surface.setAttribute('transform', `translate(${-100 + st.waveX} ${sy - 7})`);
    } else surface.setAttribute('opacity', '0');

    // 冰塊：先掉到杯底，液面淹過之後浮起來
    iceEls.forEach((el, k) => {
      const rest = iceRest(k);
      const floatY = sy - ICE_SIZE * 0.55 + rest.row * ICE_SIZE * 0.7;
      const finalY = base > 0.01 ? Math.min(rest.y, floatY) : rest.y;
      const d = st.ice[k].d;
      const y = -90 + (finalY + 90) * d;
      el.setAttribute('opacity', d > 0 ? '1' : '0');
      el.setAttribute('transform', `translate(${rest.x + ICE_SIZE / 2} ${y + ICE_SIZE / 2}) rotate(${rest.rot + (1 - d) * 140})`);
    });

    // 壺繞著壺嘴轉；液體從壺嘴落到液面
    if (jug) {
      jug.setAttribute('transform', `translate(${SPOUT.x + st.jug.x} ${SPOUT.y}) rotate(${st.jug.r})`);
      jug.setAttribute('opacity', String(st.jug.o));
    }
    const full = Math.max(0, sy - SPOUT.y + 6);
    stream.setAttribute('y', String(SPOUT.y + full * st.stream.cut));
    stream.setAttribute('height', String(Math.max(0, full * (st.stream.len - st.stream.cut))));

    bottle.setAttribute('transform', `translate(${NOZZLE.x + st.bottle.x} ${NOZZLE.y})`);
    bottle.setAttribute('opacity', String(st.bottle.o));
    pumpHead.setAttribute('transform', `translate(0 ${st.bottle.press * 16})`);
  };

  const wave = gsap.to(st, { waveX: 40, duration: 1.4, ease: 'none', repeat: -1, onUpdate: render });
  // immediateRender: false：fromTo 不要在建立時就套用起始狀態（否則杯蓋、吸管一開始就會出現）
  const tl = gsap.timeline({ paused: true, onUpdate: render, defaults: { immediateRender: false } });
  let t = BREW_TIMING.start;

  plan.items.forEach((item, i) => {
    tl.call(() => onStep(i), [], t);

    switch (item.kind) {
      case 'ice': {
        st.ice.forEach((c, k) => tl.to(c, { d: 1, duration: BREW_TIMING.iceFall, ease: 'bounce.out' }, t + k * BREW_TIMING.iceEach));
        t += st.ice.length * BREW_TIMING.iceEach + BREW_TIMING.iceFall;
        break;
      }

      case 'pump': {
        const syrupFill = bottle.querySelector('.brew-bottle-syrup')!;
        tl.set(syrupFill, { attr: { fill: item.color } }, t)
          .set(drops, { attr: { fill: item.color } }, t)
          .set(pumpCount, { opacity: 0 }, t)
          .call(() => void (pumpCount.textContent = '×0'), [], t)
          .to(st.bottle, { x: 0, o: 1, duration: 0.5, ease: 'power3.out' }, t);
        t += 0.55;
        if (item.presses === 0) {
          tl.fromTo('.brew-nosugar', { opacity: 0, scale: 2.2, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power3.in' }, t);
          t += 0.9;
          tl.to('.brew-nosugar', { opacity: 0, duration: 0.2 }, t - 0.2);
        }
        for (let p = 1; p <= item.presses; p++) {
          const drop = drops[(p - 1) % drops.length];
          tl.to(st.bottle, { press: 1, duration: 0.14, ease: 'power2.in' }, t)
            .call(() => void (pumpCount.textContent = `×${p}`), [], t + 0.14)
            .fromTo(pumpCount, { opacity: 1, scale: 1.6, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25, ease: 'back.out(3)' }, t + 0.14)
            .fromTo(
              drop,
              { attr: { cy: NOZZLE.y + 18 }, opacity: 1 },
              { attr: { cy: () => surfaceY() }, duration: 0.32, ease: 'power2.in' },
              t + 0.14,
            )
            .set(drop, { opacity: 0 }, t + 0.46)
            .to(st.lv[item.layer!], { h: p * SYRUP_PER_PUMP, duration: 0.25 }, t + 0.42)
            .to(st.bottle, { press: 0, duration: 0.2, ease: 'power2.out' }, t + 0.2);
          t += BREW_TIMING.press;
        }
        tl.to(st.bottle, { x: 180, o: 0, duration: 0.45, ease: 'power2.in' }, t + 0.15).to(pumpCount, { opacity: 0, duration: 0.2 }, t + 0.15);
        t += 0.45;
        break;
      }

      case 'pour': {
        const amount = plan.layers[item.layer].to - plan.layers[item.layer].from;
        const dur = BREW_TIMING.pourBase + amount * BREW_TIMING.pourPerAmount;
        tl.set(jug!.querySelector('.brew-jug-liquid'), { attr: { fill: item.color } }, t)
          .call(() => void (jug!.querySelector('.brew-jug-tag')!.textContent = item.name), [], t)
          .set(stream, { attr: { fill: item.color } }, t)
          .set(st.stream, { len: 0, cut: 0 }, t)
          .fromTo(st.jug, { x: -280, r: 0, o: 0 }, { x: 0, r: 62, o: 1, duration: 0.7, ease: 'power2.out' }, t);
        t += 0.6;
        tl.to(st.stream, { len: 1, duration: 0.18, ease: 'power1.in' }, t).to(st.lv[item.layer], { h: amount, duration: dur, ease: 'power1.inOut' }, t + 0.12);
        t += 0.12 + dur;
        tl.to(st.stream, { cut: 1, duration: 0.2, ease: 'power1.in' }, t - 0.1).to(st.jug, { x: -280, r: 0, o: 0, duration: 0.55, ease: 'power2.in' }, t);
        t += 0.4;
        break;
      }

      case 'foam': {
        const amount = plan.layers[item.layer].to - plan.layers[item.layer].from;
        tl.to(st.lv[item.layer], { h: amount, duration: 0.9, ease: 'power2.out' }, t);
        t += 0.9;
        break;
      }

      case 'whip':
        tl.fromTo('.brew-whip', { opacity: 0, scale: 0, transformOrigin: '50% 100%' }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(2)' }, t);
        t += 0.7;
        break;

      case 'topping': {
        if (item.style === 'drizzle') {
          tl.fromTo('.brew-drizzle', { opacity: 1, strokeDasharray: 700, strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 1, ease: 'none' }, t);
          t += 1;
        } else {
          // 碎片沿著鮮奶油的圓頂落下（圓頂最高點比液面高 74，往兩側降低）
          const base = levelY(item.at);
          const { l, r } = innerX(base);
          const half = (r - l) / 2;
          svg.querySelectorAll('.brew-chip').forEach((chip, k) => {
            const x = rand(l + 26, r - 26);
            const u = (x - (l + half)) / half;
            const y = base - 68 * (1 - u * u) + rand(0, 8);
            tl.fromTo(chip, { x, y: 40, rotation: 0, opacity: 1 }, { y, rotation: rand(90, 300), duration: 0.5, ease: 'bounce.out' }, t + k * 0.04);
          });
          t += 0.95;
        }
        break;
      }

      case 'stir': {
        const liquids = layerEls.filter((_, k) => plan.layers[k].kind !== 'foam');
        tl.fromTo('.brew-spoon', { opacity: 0, y: -60, x: 0 }, { opacity: 1, y: 0, duration: 0.3 }, t)
          .to('.brew-spoon', { x: 46, rotation: 4, duration: 0.18, yoyo: true, repeat: 7, ease: 'sine.inOut' }, t + 0.3)
          .to(liquids, { attr: { fill: item.mixColor }, duration: 1.3 }, t + 0.3)
          .to('.brew-spoon', { opacity: 0, y: -60, duration: 0.3 }, t + 1.75);
        t += 2.05;
        break;
      }

      case 'lid':
        tl.fromTo('.brew-lid', { opacity: 1, y: -260 }, { y: 0, duration: 0.5, ease: 'power3.in' }, t)
          .fromTo('.brew-svg', { y: 0 }, { y: 5, duration: 0.07, yoyo: true, repeat: 1 }, t + 0.5);
        t += 0.6;
        if (svg.querySelector('.brew-straw')) {
          tl.fromTo('.brew-straw', { opacity: 1, y: -320 }, { y: 0, duration: 0.45, ease: 'power2.in' }, t);
          t += 0.5;
        }
        break;
    }
    t += BREW_TIMING.gap;
  });

  // 完成：杯子開心地晃一下、星星閃、熱飲冒煙
  tl.call(() => onStep(plan.items.length), [], t)
    .to('.brew-svg', { rotation: 3, duration: 0.08, yoyo: true, repeat: 3, ease: 'sine.inOut', transformOrigin: '50% 90%' }, t)
    .fromTo('.brew-sparkle', { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.35, stagger: 0.08, ease: 'back.out(3)' }, t)
    .to('.brew-sparkle', { opacity: 0, duration: 0.4, stagger: 0.08 }, t + 0.9);
  if (svg.querySelector('.brew-steam'))
    tl.fromTo(
      '.brew-steam',
      { opacity: 0, y: 20, strokeDasharray: 120, strokeDashoffset: 120 },
      { opacity: 0.7, y: 0, strokeDashoffset: 0, duration: 1.2, stagger: 0.15, ease: 'sine.out' },
      t,
    );

  render();
  return { tl, wave, render };
}
