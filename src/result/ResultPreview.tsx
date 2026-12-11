import { SUPPORT_LINE } from '../data/feedback';
import type { Recommendation } from '../data/types';
import './result.css';

interface Props {
  rec: Recommendation;
  onRestart: () => void;
}

/**
 * 暫時的結果頁。
 * 第四階段會在這之前加上飲品製作動畫，第五階段會換成拼貼風的結果頁。
 */
export default function ResultPreview({ rec, onRestart }: Props) {
  const { drink } = rec;
  return (
    <div className="result paper">
      <article className="result-card" style={{ borderColor: drink.accent }}>
        <p className="result-kicker">今天為你調的是</p>
        <h1>
          {drink.name}
          <small>
            {drink.nameEn} · {drink.temp === 'iced' ? '冰' : '熱'} · 糖漿 ×{rec.pumps}
          </small>
        </h1>
        <p className="result-tagline">{drink.tagline}</p>
        <p>{rec.reason}</p>
        {rec.safetyNote && <p className="result-note">🌙 {rec.safetyNote}</p>}
        <section className="result-feedback">
          <p>💬 {rec.feedback.empathy}</p>
          <p>📖 {rec.feedback.insight}</p>
          <p>✅ 今日小任務：{rec.feedback.task}</p>
        </section>
        <p className="result-encourage">✍️ {rec.encouragement}</p>
        <button type="button" className="next-btn" onClick={onRestart}>
          再調一杯
        </button>
      </article>
      <footer className="result-footer">
        {SUPPORT_LINE}
        <br />
        非官方粉絲創作，與 Starbucks 無關。
      </footer>
    </div>
  );
}
