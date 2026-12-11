import { useLayoutEffect, useRef } from 'react';
import { finale, scenes } from '../data/intro';
import { CoffeeFilm } from './CoffeeFilm';
import { panelArts } from './Panels';
import { buildIntro } from './introTimeline';
import './intro.css';

interface Props {
  onEnter: () => void;
}

/**
 * 開場：四格分鏡由左到右出現 → 停 3 秒 → 前三格滑進第四格，
 * 第四格像電影一樣放大成長鏡頭 → 咖啡倒滿玻璃字母 → 品牌句子與按鈕。
 */
export default function Intro({ onEnter }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const ctl = useRef<ReturnType<typeof buildIntro> | null>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const intro = buildIntro(el);
    ctl.current = intro;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) intro.skip();
    return () => intro.kill();
  }, []);

  return (
    <div className="intro" ref={root}>
      <p className="intro-title">A STORY IN FOUR SCENES</p>

      <div className="storyboard">
        {scenes.map((s, i) => {
          const Art = panelArts[i] ?? (() => <div className="panel-art panel-live" />);
          return (
            <figure className="panel" key={s.slate}>
              <div className="panel-frame">
                <span className="panel-slate">
                  {s.slate} <i>●</i> TAKE 1
                </span>
                <Art />
              </div>
              <figcaption>
                <span className="panel-meta">
                  {s.year} · {s.place}
                </span>
                <strong>{s.title}</strong>
                <span className="panel-line">{s.line}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <div className="film">
        <CoffeeFilm />
        <div className="film-finale">
          {finale.lines.map((line, i) => (
            <p key={i} className={`film-finale-line ${i === finale.lines.length - 1 ? 'is-last' : ''}`}>
              {line}
            </p>
          ))}
          <button type="button" className="film-cta" onClick={onEnter}>
            {finale.cta}
          </button>
        </div>
      </div>

      <div className="letterbox top" />
      <div className="letterbox bottom" />
      <div className="light-leak" />
      <div className="shutter" />
      <div className="grain" />
      <div className="vignette" />

      <button type="button" className="intro-skip" onClick={() => ctl.current?.skip()}>
        略過 ›
      </button>
    </div>
  );
}
