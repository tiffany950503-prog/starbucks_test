import gsap from 'gsap';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Recommendation } from '../data/types';
import BrewScene from './BrewScene';
import { buildBrew } from './brewTimeline';
import { planBrew } from './plan';
import './brew.css';

interface Props {
  rec: Recommendation;
  onDone: () => void;
}

/** 第三步：飲品製作動畫。依飲品的步驟資料播放，右邊（手機在下面）的清單跟著打勾。 */
export default function Brew({ rec, onDone }: Props) {
  const { drink } = rec;
  const plan = useMemo(() => planBrew(drink, rec.pumps), [drink, rec.pumps]);
  const root = useRef<HTMLDivElement>(null);
  const ctl = useRef<ReturnType<typeof buildBrew> | null>(null);
  const [current, setCurrent] = useState(-1);
  const done = current >= plan.items.length;

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const brew = buildBrew(root.current!, plan, setCurrent);
      ctl.current = brew;
      if (!reduce) gsap.from('.brew-head > *, .brew-steps li', { y: 16, opacity: 0, stagger: 0.05, duration: 0.4, ease: 'power2.out' });
      if (reduce) brew.tl.progress(1);
      else brew.tl.play();
    }, root);
    return () => {
      ctl.current?.wave.kill();
      ctx.revert();
    };
  }, [plan]);

  const replay = () => {
    setCurrent(-1);
    ctl.current?.tl.restart();
  };

  const stepLabel = (i: number) => {
    const item = plan.items[i];
    if (item.kind === 'pump') return `${item.step.label} ×${item.presses}${item.presses === 0 ? '（無糖）' : ''}`;
    return item.step.label;
  };

  return (
    <div className="brew paper" ref={root}>
      <header className="brew-head">
        <p className="brew-kicker">{done ? '完成了！這是你今天的' : '正在為你製作'}</p>
        <h1>{drink.name}</h1>
        <p className="brew-meta">
          {drink.nameEn} · {drink.temp === 'iced' ? 'ICED' : 'HOT'}
        </p>
      </header>

      <div className="brew-main">
        <div className="brew-stage">
          <BrewScene drink={drink} plan={plan} />
        </div>

        <ol className="brew-steps" aria-live="polite">
          {plan.items.map((_, i) => (
            <li key={i} className={i < current ? 'done' : i === current ? 'now' : ''}>
              <span className="brew-step-no">{String(i + 1).padStart(2, '0')}</span>
              <span className="brew-step-label">{stepLabel(i)}</span>
              <span className="brew-step-check" aria-hidden="true">
                ✓
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="brew-actions">
        {done ? (
          <>
            <button type="button" className="back" onClick={replay}>
              ↻ 重播製作過程
            </button>
            <button type="button" className="next-btn" onClick={onDone}>
              看看今天的你 →
            </button>
          </>
        ) : (
          <button type="button" className="back" onClick={() => ctl.current?.tl.progress(1)}>
            略過 ›
          </button>
        )}
      </div>
    </div>
  );
}
