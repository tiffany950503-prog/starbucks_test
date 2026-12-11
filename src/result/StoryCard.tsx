import { forwardRef } from 'react';
import type { ExamType, Recommendation } from '../data/types';
import DrinkPhoto from './DrinkPhoto';
import { RANSOM, STAMP, Sticker, today } from './collageParts';
import './storycard.css';

interface Props {
  rec: Recommendation;
  exam: ExamType;
}

/**
 * 存成圖片用的 9:16 限動卡（360×640，輸出時放大 3 倍 = 1080×1920）。
 * 沒有動畫，所有角度都直接寫死，排版用固定像素，不跟著螢幕寬度變。
 */
const StoryCard = forwardRef<HTMLDivElement, Props>(function StoryCard({ rec, exam }, ref) {
  const { drink, feedback } = rec;
  const n = [...drink.name].length;
  // 名字越長字越小，最多擠在一行
  const titleSize = Math.min(40, Math.floor(292 / (n * 1.32)));

  return (
    <div className="story-card" ref={ref}>
      <div className="sc-date">TODAY'S BREW · {today()}</div>

      <p className="sc-kicker">今天的你，適合一杯——</p>
      <h1 className="sc-ransom" style={{ fontSize: titleSize }}>
        {[...drink.name].map((ch, i) => {
          const s = RANSOM[i % RANSOM.length];
          return (
            <span
              key={i}
              style={{
                background: s.bg,
                color: s.fg,
                fontFamily: s.font,
                fontSize: `${s.scale}em`,
                transform: `rotate(${s.rot}deg)`,
              }}
            >
              {ch}
            </span>
          );
        })}
      </h1>
      <p className="sc-en">
        {drink.nameEn} · {drink.temp === 'iced' ? 'ICED' : 'HOT'} · 糖漿 ×{rec.pumps}
      </p>

      <div className="sc-stamp">
        <span>{STAMP[exam]}</span>
        <small>辛苦了</small>
      </div>

      <figure className="sc-polaroid">
        <span className="washi washi-a" />
        <span className="washi washi-b" />
        <div className="sc-photo" style={{ background: `radial-gradient(circle at 50% 35%, #fbf7f0, color-mix(in srgb, ${drink.accent} 38%, #efe4d2))` }}>
          <DrinkPhoto rec={rec} still />
        </div>
        <figcaption>{drink.tagline}</figcaption>
      </figure>

      <div className="sc-sticky">
        <span className="washi washi-c" />
        <p>{rec.encouragement}</p>
      </div>

      <div className="sc-bottom">
      <section className="sc-note">
        <span className="washi washi-e" />
        <p className="sc-note-tag">店員想對你說</p>
        <p>{feedback.empathy}</p>
      </section>

      <section className="sc-ticket">
        <div className="sc-stub">TASK</div>
        <p>
          <strong>今日小任務</strong>
          {feedback.task}
        </p>
      </section>
      </div>

      <Sticker kind="star" className="sc-deco-1" />
      <Sticker kind="bean" className="sc-deco-2" />
      <Sticker kind="heart" className="sc-deco-3" />

      <footer className="sc-footer">期末救星特調 · 非官方粉絲創作</footer>
    </div>
  );
});

export default StoryCard;
