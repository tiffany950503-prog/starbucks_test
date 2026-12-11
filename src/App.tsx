import { useMemo, useState } from 'react';
import { questions, guessTimeSlot } from './data/questions';
import { SUPPORT_LINE } from './data/feedback';
import type { Answers } from './data/types';
import { recommend } from './lib/recommend';
import Intro from './intro/Intro';

/**
 * 第一階段：用來驗證資料與推薦邏輯的測試頁。
 * 之後的階段會換成開場動畫、題目卡片、製作動畫與拼貼結果頁。
 */
export default function App() {
  const [stage, setStage] = useState<'intro' | 'quiz'>('intro');
  return stage === 'intro' ? <Intro onEnter={() => setStage('quiz')} /> : <LogicTestPage />;
}

function LogicTestPage() {
  const [answers, setAnswers] = useState<Answers>({
    exam: 'final',
    daysLeft: '1-3',
    timeSlot: guessTimeSlot(),
    energy: 40,
    mood: 'tired',
    sleep: '4-6',
    sweetness: 2,
    caffeine: 'low',
  });
  const r = useMemo(() => recommend(answers), [answers]);
  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setAnswers((a) => ({ ...a, [k]: v }));

  return (
    <main className="dev">
      <h1>期末救星特調 · 邏輯測試頁</h1>
      <section className="dev-form">
        {questions.map((q) => (
          <fieldset key={q.key}>
            <legend>{q.title}</legend>
            {q.kind === 'slider' ? (
              <label>
                <input type="range" min={q.min} max={q.max} value={answers.energy}
                  onChange={(e) => set('energy', Number(e.target.value))} />
                {answers.energy}% {q.faces.find((f) => answers.energy <= f.upTo)?.face}
              </label>
            ) : (
              q.options.map((o) => (
                <button key={String(o.value)} type="button"
                  className={answers[q.key] === o.value ? 'on' : ''}
                  onClick={() => set(q.key, o.value as never)}>
                  {o.icon} {o.label}
                </button>
              ))
            )}
          </fieldset>
        ))}
      </section>
      <section className="dev-result" style={{ borderColor: r.drink.accent }}>
        <h2>{r.drink.name} <small>{r.drink.nameEn} · {r.drink.temp === 'iced' ? '冰' : '熱'} · 糖漿 ×{r.pumps}</small></h2>
        <p><em>{r.drink.tagline}</em></p>
        <p>{r.reason}</p>
        {r.safetyNote && <p className="note">🌙 {r.safetyNote}</p>}
        <p>💬 {r.feedback.empathy}</p>
        <p>📖 {r.feedback.insight}</p>
        <p>✅ 今日小任務：{r.feedback.task}</p>
        <p>✍️ {r.encouragement}</p>
        <ol>{r.drink.steps.map((s, i) => <li key={i}>{s.label}{s.type === 'pump' ? ` ×${s.amount === 'sweetness' ? r.pumps : s.amount}` : ''}</li>)}</ol>
      </section>
      <footer>{SUPPORT_LINE}<br />非官方粉絲創作，與 Starbucks 無關。</footer>
    </main>
  );
}
