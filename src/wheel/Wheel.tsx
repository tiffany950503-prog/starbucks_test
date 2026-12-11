import gsap from 'gsap';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { drinks } from '../data/drinks';
import type { Recommendation } from '../data/types';
import './wheel.css';

const R = 180; // 轉盤半徑
const SEG = 360 / drinks.length;
const FILLS = ['#1e3932', '#f2ead9', '#6f4e37'];
const INKS = ['#f2ead9', '#1e3932', '#f2ead9'];

/** 從 12 點鐘方向順時針算的角度 → SVG 座標 */
const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: r * Math.cos(a), y: r * Math.sin(a) };
};

function segmentPath(i: number) {
  const a = polar(i * SEG, R);
  const b = polar((i + 1) * SEG, R);
  return `M0,0 L${a.x},${a.y} A${R},${R} 0 0 1 ${b.x},${b.y} Z`;
}

interface Props {
  rec: Recommendation;
  onDone: () => void;
}

/**
 * 第三步：復古燈泡轉盤。轉 3 秒左右，停在推薦的飲品上
 * （停下的位置和推薦結果一致，不是隨機的）。
 */
export default function Wheel({ rec, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [landed, setLanded] = useState(false);
  const target = drinks.findIndex((d) => d.id === rec.drink.id);
  // 停下時的總旋轉角度：讓目標格的中心停在 12 點鐘方向，格子內加一點點偏移比較自然
  const final = useMemo(() => 360 * 6 - (target + 0.5) * SEG + (Math.random() - 0.5) * SEG * 0.5, [target]);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = root.current!;
    const wheel = el.querySelector('.wheel-spin')!;
    const pointer = el.querySelector('.wheel-pointer')!;

    let lastSeg = 0;
    const state = { r: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: () => setLanded(true) });
      if (!reduce) {
        tl.from('.wheel-title', { y: -20, opacity: 0, duration: 0.4 })
          .from('.wheel-board', { scale: 0.6, rotation: -20, opacity: 0, duration: 0.6, ease: 'back.out(1.6)' }, '<0.1')
          .from('.wheel-tape', { scaleX: 0, opacity: 0, duration: 0.3, stagger: 0.1 }, '-=0.2');
      }
      tl.to(state, {
        r: final,
        duration: reduce ? 0 : 3,
        ease: 'power4.out',
        onUpdate: () => {
          wheel.setAttribute('transform', `rotate(${state.r})`);
          // 每經過一個格子，指針就被撥一下
          const seg = Math.floor((state.r + SEG / 2) / SEG);
          if (seg !== lastSeg && !reduce) {
            lastSeg = seg;
            gsap.fromTo(pointer, { rotation: -22 }, { rotation: 0, svgOrigin: '0 -200', duration: 0.18, ease: 'power2.out', overwrite: true });
          }
        },
      });
      tl.add(() => {
        const winner = el.querySelector(`.wheel-seg[data-i="${target}"]`);
        if (winner && !reduce) gsap.fromTo(winner, { opacity: 1 }, { opacity: 0.55, duration: 0.18, yoyo: true, repeat: 5 });
      });
    }, el);
    return () => ctx.revert();
  }, [target, final]);

  // 停下後，結果卡片進場
  useLayoutEffect(() => {
    if (!landed) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.from('.wheel-result > *', { y: 24, opacity: 0, rotation: (i) => (i % 2 ? 4 : -4), stagger: 0.12, duration: 0.5, ease: 'back.out(2)' });
    }, root);
    return () => ctx.revert();
  }, [landed]);

  return (
    <div className="wheel-page paper" ref={root}>
      <p className="wheel-title">{landed ? '今天的你，適合這一杯' : '正在為你調配今天的那一杯…'}</p>

      <div className="wheel-board">
        <span className="wheel-tape" />
        <span className="wheel-tape r" />
        <svg viewBox="-215 -215 430 430" className="wheel-svg" role="img" aria-label={`轉盤停在${rec.drink.name}`}>
          {/* 外框與燈泡 */}
          <circle r="208" fill="#3b2418" />
          <circle r="196" fill="#5a3a26" />
          {Array.from({ length: 22 }, (_, i) => {
            const p = polar(i * (360 / 22), 202);
            return <circle key={i} className={`bulb ${i % 2 ? 'odd' : ''}`} cx={p.x} cy={p.y} r="5" />;
          })}

          <g className="wheel-spin">
            {drinks.map((d, i) => {
              const mid = (i + 0.5) * SEG;
              // 依「停下來之後」的位置判斷：字預設從外圈往中心讀，
              // 停在右半圈的格子改成從中心往外讀，這樣停下時每個字都是正的
              const screen = (((mid + final) % 360) + 360) % 360;
              const flip = screen > 0 && screen < 180;
              return (
                <g key={d.id} className="wheel-seg" data-i={i}>
                  <path d={segmentPath(i)} fill={FILLS[i % 3]} stroke="#3b2418" strokeWidth="2" />
                  <text
                    transform={`rotate(${mid}) translate(0 ${-R + 22}) rotate(${flip ? -90 : 90})`}
                    textAnchor={flip ? 'end' : 'start'}
                    fill={INKS[i % 3]}
                    fontFamily="'Noto Serif TC', serif"
                    fontWeight="700"
                    fontSize="15"
                    dominantBaseline="middle"
                  >
                    {d.name}
                  </text>
                </g>
              );
            })}
            {/* 中心：一個小紙杯 */}
            <circle r="34" fill="#fbf7f0" stroke="#3b2418" strokeWidth="4" />
            <path d="M-12,-14 L12,-14 L9,16 L-9,16 Z" fill="#fff" stroke="#3b2418" strokeWidth="2" />
            <rect x="-14" y="-19" width="28" height="6" rx="2" fill="#1e3932" />
            <rect x="-11" y="-2" width="22" height="9" fill="#c49a6c" />
          </g>

          {/* 指針（12 點鐘方向） */}
          <g className="wheel-pointer">
            <path d="M-16,-214 L16,-214 L0,-176 Z" fill="#b5452f" stroke="#fbf7f0" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="0" cy="-206" r="5" fill="#fbf7f0" />
          </g>
        </svg>
      </div>

      {landed && (
        <div className="wheel-result">
          <h2 className="wheel-drink" style={{ '--accent': rec.drink.accent } as React.CSSProperties}>
            {rec.drink.name}
          </h2>
          <p className="wheel-tagline">{rec.drink.tagline}</p>
          <button type="button" className="next-btn" onClick={onDone}>
            看它怎麼做 →
          </button>
        </div>
      )}
    </div>
  );
}
