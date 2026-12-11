import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { SUPPORT_LINE } from '../data/feedback';
import type { ExamType, Recommendation } from '../data/types';
import DrinkPhoto from './DrinkPhoto';
import SaveCard from './SaveCard';
import { RANSOM, STAMP, Sticker, today, torn } from './collageParts';
import './collage.css';

interface Props {
  rec: Recommendation;
  exam: ExamType;
  onRestart: () => void;
  onReplay: () => void;
}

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
        <SaveCard rec={rec} exam={exam} />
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
