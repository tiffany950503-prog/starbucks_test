import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { SUPPORT_LINE } from '../data/feedback';
import type { ExamType, Recommendation } from '../data/types';
import DrinkPhoto from './DrinkPhoto';
import './collage.css';

interface Props {
  rec: Recommendation;
  exam: ExamType;
  onRestart: () => void;
  onReplay: () => void;
}

const STAMP: Record<ExamType, string> = {
  midterm: '期中加油',
  final: '期末加油',
  national: '國考加油',
  cert: '證照加油',
  grad: '上榜加油',
  deadline: '準時交件',
};

/** 剪報拼字：每個字輪流換底色、字體、角度、大小 */
const RANSOM = [
  { bg: '#fbf7f0', fg: '#1f1a17', font: "'Noto Serif TC', serif", rot: -6, scale: 1.08 },
  { bg: '#1e3932', fg: '#f2ead9', font: "'LXGW WenKai TC', serif", rot: 4, scale: 0.94 },
  { bg: '#f4c542', fg: '#1f1a17', font: 'system-ui, sans-serif', rot: -3, scale: 1.14 },
  { bg: '#2b2420', fg: '#fbf7f0', font: "'Noto Serif TC', serif", rot: 7, scale: 0.98 },
  { bg: '#e8a0a0', fg: '#1f1a17', font: "'LXGW WenKai TC', serif", rot: -5, scale: 1.04 },
  { bg: '#c49a6c', fg: '#1f1a17', font: 'system-ui, sans-serif', rot: 3, scale: 1.1 },
  { bg: '#fbf7f0', fg: '#b5452f', font: "'Noto Serif TC', serif", rot: -4, scale: 0.96 },
];

/** 產生撕邊紙的 clip-path（固定的亂數，每次畫出來一樣） */
function torn(seed: number, amp = 5, n = 22) {
  const r = (i: number) => (Math.sin(seed * 97.13 + i * 12.9898) * 43758.5453) % 1;
  const jit = (i: number) => Math.abs(r(i)) * amp;
  const top = Array.from({ length: n + 1 }, (_, i) => `${(i / n) * 100}% ${jit(i).toFixed(1)}px`);
  const bottom = Array.from({ length: n + 1 }, (_, i) => `${100 - (i / n) * 100}% calc(100% - ${jit(i + 50).toFixed(1)}px)`);
  return `polygon(${[...top, ...bottom].join(', ')})`;
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
};

/** 小貼紙 */
const Sticker = ({ kind, className }: { kind: 'bean' | 'star' | 'heart' | 'pencil'; className: string }) => (
  <svg viewBox="0 0 60 60" className={`sticker-deco ${className}`} aria-hidden="true">
    {kind === 'bean' && (
      <g transform="rotate(-25 30 30)">
        <ellipse cx="30" cy="30" rx="18" ry="24" fill="#5b3a24" stroke="#fff" strokeWidth="4" />
        <path d="M30,9 C40,22 20,38 30,51" stroke="#2b1a10" strokeWidth="3" fill="none" />
      </g>
    )}
    {kind === 'star' && (
      <path d="M30,4 L37,22 L56,23 L41,35 L46,54 L30,43 L14,54 L19,35 L4,23 L23,22 Z" fill="#f4c542" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
    )}
    {kind === 'heart' && (
      <path d="M30,52 L8,30 C-2,18 12,2 24,10 L30,15 L36,10 C48,2 62,18 52,30 Z" fill="#e8a0a0" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
    )}
    {kind === 'pencil' && (
      <g transform="rotate(35 30 30)">
        <rect x="24" y="4" width="12" height="40" fill="#f4c542" stroke="#fff" strokeWidth="3" />
        <path d="M24,44 L36,44 L30,56 Z" fill="#e9c9a0" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
        <rect x="24" y="4" width="12" height="7" fill="#e8a0a0" />
      </g>
    )}
  </svg>
);

/** 第四步：拼貼結果頁。每塊紙片從不同方向進場，最後貼上紙膠帶、蓋章。 */
export default function Collage({ rec, exam, onRestart, onReplay }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const { drink, feedback } = rec;

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      // 先把每塊紙片轉到最後的角度，進場動畫再從這個角度「倒著」算回去
      gsap.utils.toArray<HTMLElement>('[data-rot]').forEach((el) => gsap.set(el, { rotation: Number(el.dataset.rot) }));
      if (reduce) return;

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.board', { opacity: 0, scale: 0.96, duration: 0.4 })
        .from('.date-tag', { x: -220, opacity: 0, duration: 0.5 }, 0.15)
        .from('.ransom-char', { y: -90, rotation: () => gsap.utils.random(-120, 120), opacity: 0, duration: 0.5, stagger: 0.07, ease: 'back.out(2)' }, 0.3)
        .from('.name-en', { opacity: 0, x: 30, duration: 0.4 }, '-=0.2')
        // 拍立得從左邊滾進來
        .from('.polaroid', { xPercent: -170, rotation: '-=200', duration: 0.9 }, 0.6)
        .from('.reason', { x: 260, opacity: 0, duration: 0.6 }, 0.95)
        .from('.notebook', { y: 220, opacity: 0, duration: 0.6 }, 1.15)
        .from('.ticket', { y: -200, rotation: '+=40', opacity: 0, duration: 0.6, ease: 'back.out(1.6)' }, 1.4)
        .from('.night-note', { x: -200, opacity: 0, duration: 0.5 }, 1.55)
        .from('.sticky', { scale: 0, rotation: '-=30', duration: 0.55, ease: 'back.out(2.5)' }, 1.7)
        .from('.sticker-deco', { scale: 0, rotation: -90, duration: 0.4, stagger: 0.08, ease: 'back.out(3)' }, 1.9)
        // 紙膠帶最後「啪」地貼上
        .from('.washi', { scaleX: 0, opacity: 0, duration: 0.16, stagger: 0.09, ease: 'power4.out', transformOrigin: '0% 50%' }, 2.15)
        .from('.ink-stamp', { scale: 2.8, opacity: 0, duration: 0.28, ease: 'power4.in' }, 2.65)
        .to('.board', { x: 3, duration: 0.05, yoyo: true, repeat: 3 }, 2.93)
        .from('.collage-actions > *, .collage-footer', { opacity: 0, y: 12, duration: 0.4, stagger: 0.08 }, 3.0);
    }, root);
    return () => ctx.revert();
  }, [rec]);

  return (
    <div className="collage paper" ref={root}>
      <article className="board" aria-label="今天的推薦">
        <div className="date-tag" data-rot="-3">
          TODAY'S BREW · {today()}
        </div>

        <header className="title-block">
          <p className="title-kicker">今天的你，適合一杯——</p>
          <h1 className="ransom" aria-label={drink.name}>
            {[...drink.name].map((ch, i) => {
              const s = RANSOM[i % RANSOM.length];
              return (
                <span
                  key={i}
                  className="ransom-char"
                  aria-hidden="true"
                  data-rot={s.rot}
                  style={{ background: s.bg, color: s.fg, fontFamily: s.font, fontSize: `${s.scale}em` }}
                >
                  {ch}
                </span>
              );
            })}
          </h1>
          <div className="ink-stamp" data-rot="-14" aria-hidden="true">
            <span>{STAMP[exam]}</span>
            <small>辛苦了</small>
          </div>
          <p className="name-en">
            {drink.nameEn} · {drink.temp === 'iced' ? 'ICED' : 'HOT'} · 糖漿 ×{rec.pumps}
          </p>
        </header>

        <div className="photo-col">
          <figure className="polaroid" data-rot="-4">
            <span className="washi washi-a" />
            <span className="washi washi-b" />
            <div className="polaroid-photo" style={{ '--accent': drink.accent } as React.CSSProperties}>
              <DrinkPhoto rec={rec} />
            </div>
            <figcaption>{drink.tagline}</figcaption>
          </figure>

          <div className="sticky" data-rot="6">
            <span className="washi washi-c" />
            <p>{rec.encouragement}</p>
          </div>
        </div>

        <div className="text-col">
          <section className="reason" data-rot="2" style={{ clipPath: torn(1) }}>
            <h2>為什麼是這杯</h2>
            <p>{rec.reason}</p>
          </section>

          {rec.safetyNote && (
            <aside className="night-note" data-rot="-2">
              <span className="washi washi-d" />
              <strong>🌙 小提醒</strong>
              <p>{rec.safetyNote}</p>
            </aside>
          )}

          <section className="notebook" data-rot="-1.5">
            <span className="washi washi-e" />
            <p className="notebook-tag">店員想對你說</p>
            <p className="empathy">{feedback.empathy}</p>
            <p className="insight">
              <span className="insight-label">心理學小知識</span>
              {feedback.insight}
            </p>
          </section>

          <section className="ticket" data-rot="3">
            <div className="ticket-stub">
              <span>TASK</span>
              <span>5 MIN</span>
            </div>
            <label className="ticket-body">
              <input type="checkbox" />
              <span>
                <strong>今日小任務</strong>
                {feedback.task}
              </span>
            </label>
          </section>
        </div>


        <Sticker kind="bean" className="deco-1" />
        <Sticker kind="star" className="deco-2" />
        <Sticker kind="heart" className="deco-3" />
        <Sticker kind="pencil" className="deco-4" />
      </article>

      <div className="collage-actions">
        <button type="button" className="back" onClick={onReplay}>
          ↻ 重看製作過程
        </button>
        <button type="button" className="next-btn" onClick={onRestart}>
          再調一杯
        </button>
      </div>

      <footer className="collage-footer">
        {SUPPORT_LINE}
        <br />
        非官方粉絲創作，與 Starbucks 無關。
      </footer>
    </div>
  );
}
