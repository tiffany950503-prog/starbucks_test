import gsap from 'gsap';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { guessTimeSlot, questions, type Question } from '../data/questions';
import type { Answers } from '../data/types';
import './quiz.css';

/** 貼紙的歪斜角度（固定的，不要每次重繪都亂跳） */
const TILTS = [-2, 1.6, -1.2, 2.2, -1.8, 1.1, -2.4, 1.9];
/** 卡片本身的歪斜角度，每題不一樣 */
const CARD_TILTS = [-1.2, 0.8, -0.6, 1.1, -0.9, 0.7, -1.3, 0.9];

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function answerLabel(q: Question, a: Partial<Answers>): { icon?: string; label: string } | null {
  const v = a[q.key];
  if (v === undefined) return null;
  if (q.kind === 'slider') {
    const face = q.faces.find((f) => (v as number) <= f.upTo)?.face;
    return { icon: face, label: `電量 ${v}%` };
  }
  const opt = (q.options as { value: unknown; label: string; icon?: string }[]).find((o) => o.value === v);
  return opt ? { icon: opt.icon, label: opt.label } : null;
}

function Barista() {
  return (
    <svg viewBox="0 0 64 64" className="barista-avatar" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#f2ead9" stroke="#1e3932" strokeWidth="2" />
      <path d="M12,64 Q12,44 32,42 Q52,44 52,64 Z" fill="#fbf7f0" />
      <path d="M20,64 L22,46 Q32,50 42,46 L44,64 Z" fill="#1e3932" />
      <circle cx="32" cy="28" r="12" fill="#f3d7b6" />
      <path d="M19,26 Q20,13 32,14 Q44,13 45,26 Q40,19 32,20 Q24,19 19,26 Z" fill="#3b2418" />
      <circle cx="27.5" cy="29" r="1.5" fill="#3b2418" />
      <circle cx="36.5" cy="29" r="1.5" fill="#3b2418" />
      <path d="M28,34 Q32,37 36,34" stroke="#3b2418" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="24.5" cy="33" r="2" fill="#e8a0a0" opacity="0.7" />
      <circle cx="39.5" cy="33" r="2" fill="#e8a0a0" opacity="0.7" />
    </svg>
  );
}

function Battery({ level }: { level: number }) {
  const color = level <= 15 ? '#d9614c' : level <= 40 ? '#e9a23b' : level <= 70 ? '#c9b84a' : '#5c9a5a';
  return (
    <div className="battery" aria-hidden="true">
      <div className="battery-fill" style={{ width: `${level}%`, background: color }} />
      <span className="battery-label">{level}%</span>
    </div>
  );
}

interface Props {
  onDone: (answers: Answers) => void;
}

/** 第二步：一次一題，像在跟店員聊天。答完的內容會寫在上方的點單小票上。 */
export default function Quiz({ onDone }: Props) {
  const [answers, setAnswers] = useState<Partial<Answers>>({ timeSlot: guessTimeSlot(), energy: 50 });
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<unknown>(undefined);
  const dir = useRef<1 | -1>(1);
  const busy = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const reduce = useMemo(prefersReducedMotion, []);
  const q = questions[index];
  const last = questions.length - 1;
  const orderNo = useMemo(() => String(Math.floor(Math.random() * 9000) + 1000), []);

  // 整頁第一次進場：紙張從下往上滑入
  useLayoutEffect(() => {
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from('.receipt', { y: -60, opacity: 0, duration: 0.6, ease: 'power3.out' });
    }, root);
    return () => ctx.revert();
  }, [reduce]);

  // 每一題的卡片進場
  useLayoutEffect(() => {
    const el = card.current!;
    const d = dir.current;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { xPercent: 110 * d, rotation: 7 * d, opacity: 0 },
        { xPercent: 0, rotation: CARD_TILTS[index % CARD_TILTS.length], opacity: 1, duration: reduce ? 0 : 0.55, ease: 'power3.out' },
      );
      if (!reduce) {
        gsap.from('.bubble', { scale: 0.5, opacity: 0, transformOrigin: '0% 100%', duration: 0.45, delay: 0.15, ease: 'back.out(2.2)' });
        gsap.from('.sticker, .slider-wrap', { y: 26, opacity: 0, stagger: 0.05, duration: 0.4, delay: 0.25, ease: 'back.out(2)' });
        gsap.from('.stamp', { scale: 2.2, opacity: 0, rotation: -30, duration: 0.35, delay: 0.35, ease: 'power3.in' });
      }
    }, el);
    busy.current = false;
    setPicked(undefined);
    el.querySelector<HTMLElement>('.sticker, input')?.focus({ preventScroll: true });
    return () => ctx.revert();
  }, [index, reduce]);

  /** 目前的卡片往外飛出，再換下一張 */
  const leave = (d: 1 | -1, then: () => void) => {
    gsap.to(card.current, {
      xPercent: -110 * d,
      rotation: -8 * d,
      opacity: 0,
      duration: reduce ? 0 : 0.35,
      ease: 'power2.in',
      onComplete: then,
    });
  };

  const advance = (next: Partial<Answers>) => {
    if (index === last) {
      leave(1, () => onDone(next as Answers));
    } else {
      dir.current = 1;
      leave(1, () => setIndex(index + 1));
    }
  };

  const choose = (value: Answers[keyof Answers]) => {
    if (busy.current) return;
    busy.current = true;
    const next = { ...answers, [q.key]: value };
    setAnswers(next);
    setPicked(value);
    // 停一下讓貼紙「蓋章」的動畫被看到
    window.setTimeout(() => advance(next), reduce ? 0 : 380);
  };

  const confirmSlider = () => {
    if (busy.current) return;
    busy.current = true;
    advance(answers);
  };

  const back = () => {
    if (busy.current || index === 0) return;
    busy.current = true;
    dir.current = -1;
    leave(-1, () => setIndex(index - 1));
  };

  const answered = questions
    .map((qq, i) => ({ i, a: i < index ? answerLabel(qq, answers) : null }))
    .filter((x) => x.a);

  return (
    <div className="quiz paper" ref={root}>
      <header className="receipt" aria-label="你的點單">
        <div className="receipt-head">
          <span>ORDER #{orderNo}</span>
          <span>
            {String(index + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
          </span>
        </div>
        <div className="receipt-progress">
          {questions.map((_, i) => (
            <i key={i} className={i < index ? 'done' : i === index ? 'now' : ''} />
          ))}
        </div>
        <ul className="receipt-items">
          {answered.length === 0 && <li className="receipt-empty">今天想喝點什麼呢？</li>}
          {answered.map(({ i, a }) => (
            <li key={i}>
              {a!.icon} {a!.label}
            </li>
          ))}
        </ul>
      </header>

      <main className="quiz-stage">
        <div className="card" ref={card}>
          <span className="tape" />
          <span className="tape r" />
          <span className="stamp">Q.{String(index + 1).padStart(2, '0')}</span>

          <div className="barista">
            <Barista />
            <h2 className="bubble">{q.title}</h2>
          </div>
          {q.hint && <p className="hint">{q.hint}</p>}

          {q.kind === 'slider' ? (
            <div className="slider-wrap">
              <div className="slider-face">
                {(() => {
                  const f = q.faces.find((x) => (answers.energy ?? 50) <= x.upTo)!;
                  return (
                    <>
                      <span className="slider-emoji">{f.face}</span>
                      <span className="slider-caption">{f.caption}</span>
                    </>
                  );
                })()}
              </div>
              <Battery level={answers.energy ?? 50} />
              <input
                type="range"
                min={q.min}
                max={q.max}
                value={answers.energy ?? 50}
                aria-label={q.title}
                onChange={(e) => setAnswers((a) => ({ ...a, energy: Number(e.target.value) }))}
              />
              <button type="button" className="next-btn" onClick={confirmSlider}>
                就是這樣 →
              </button>
            </div>
          ) : (
            <div className={`stickers ${q.options.length === 4 || q.options.length === 3 ? 'two' : ''}`}>
              {(q.options as { value: Answers[keyof Answers]; label: string; icon?: string }[]).map((o, i) => {
                const isPicked = picked === o.value;
                const isCurrent = picked === undefined && answers[q.key] === o.value;
                return (
                  <button
                    key={String(o.value)}
                    type="button"
                    className={`sticker ${isPicked ? 'is-picked' : ''} ${isCurrent ? 'is-current' : ''}`}
                    style={{ '--tilt': `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}
                    onClick={() => choose(o.value)}
                  >
                    <span className="sticker-icon">{o.icon}</span>
                    <span>{o.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <nav className="quiz-nav">
          <button type="button" className="back" onClick={back} disabled={index === 0}>
            ← 上一題
          </button>
        </nav>
      </main>
    </div>
  );
}
