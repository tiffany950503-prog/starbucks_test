import { finale } from '../data/intro';

/**
 * 長鏡頭的場景（純 SVG）：咖啡壺在爐火上熬煮咖啡豆 → 鏡頭拉遠 →
 * 壺沿著透明玻璃字母倒咖啡，字母一個個被填滿 → 蒸氣升起。
 * 動畫在 introTimeline.ts。
 */

export const FILM = {
  w: 1600,
  h: 800,
  /** 每個字母佔的寬度 */
  slot: 150,
  baseline: 620,
  fontSize: 200,
  /** 咖啡填滿後的液面高度 */
  fillTop: 492,
  fillHeight: 140,
  /** 倒咖啡時壺的高度 */
  pourY: 262,
  /** 壺傾斜角度與傾斜後壺嘴相對壺中心的位移 */
  tilt: 40,
  spout: { x: 68, y: -64 },
  /** 熬煮時壺的位置（同時是鏡頭推近的焦點） */
  stove: { x: 300, y: 250 },
};

const letters = finale.word.split('');
const startX = (FILM.w - letters.length * FILM.slot) / 2;
export const letterCenter = (i: number) => startX + FILM.slot * i + FILM.slot / 2;

/** 壺傾斜後，壺嘴相對壺中心的位置 */
export function spoutOffset() {
  const t = (FILM.tilt * Math.PI) / 180;
  const { x, y } = FILM.spout;
  return { x: x * Math.cos(t) - y * Math.sin(t), y: x * Math.sin(t) + y * Math.cos(t) };
}

const letterProps = {
  fontFamily: "'Bowlby One', 'Arial Black', sans-serif",
  fontSize: FILM.fontSize,
  textAnchor: 'middle' as const,
};

function Pot() {
  return (
    <g className="film-pot">
      {/* 長柄 */}
      <path d="M-50,-34 L-200,-78 L-196,-64 L-50,-18 Z" fill="#2b1d14" />
      {/* 壺身（銅色土耳其咖啡壺） */}
      <path
        d="M-58,-62 L58,-62 L72,-68 L60,-56 L44,-36 Q70,0 64,40 Q60,70 40,72 L-40,72 Q-60,70 -64,40 Q-70,0 -44,-36 L-58,-62 Z"
        fill="url(#copper)"
      />
      <ellipse cx="0" cy="-60" rx="56" ry="9" fill="#2a160c" />
      <ellipse className="film-pot-coffee" cx="0" cy="-58" rx="48" ry="6" fill="#6b3f22" />
      <path d="M-30,-20 Q-44,20 -32,56" stroke="#ffd9a8" strokeWidth="6" fill="none" opacity="0.45" strokeLinecap="round" />
      {/* 冒泡 */}
      {[-26, -8, 12, 28].map((x, i) => (
        <circle key={i} className="film-bubble" cx={x} cy="-60" r="5" fill="#c58a4b" opacity="0" />
      ))}
    </g>
  );
}

export function CoffeeFilm() {
  const { x: sx, y: sy } = spoutOffset();
  return (
    <svg viewBox={`0 0 ${FILM.w} ${FILM.h}`} preserveAspectRatio="xMidYMid meet" className="film-svg">
      <defs>
        <radialGradient id="film-bg" cx="50%" cy="40%" r="75%">
          <stop offset="0" stopColor="#e2d0b9" />
          <stop offset="1" stopColor="#b8987a" />
        </radialGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9c4aa" />
          <stop offset="1" stopColor="#a8896c" />
        </linearGradient>
        <linearGradient id="copper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e0a06a" />
          <stop offset="0.5" stopColor="#b5652f" />
          <stop offset="1" stopColor="#6e3517" />
        </linearGradient>
        <linearGradient id="coffee" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3420" />
          <stop offset="1" stopColor="#241109" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="reflect-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="film-view">
          <rect width={FILM.w} height={FILM.h} />
        </clipPath>
        <filter id="steam-blur" x="-50%" y="-20%" width="200%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <mask id="reflect-mask">
          <rect x="0" y={FILM.baseline} width={FILM.w} height="200" fill="url(#reflect-fade)" />
        </mask>
        {letters.map((ch, i) => (
          <clipPath key={i} id={`letter-clip-${i}`}>
            <text x={letterCenter(i)} y={FILM.baseline} {...letterProps}>
              {ch}
            </text>
          </clipPath>
        ))}
      </defs>

      <rect width={FILM.w} height={FILM.h} fill="url(#film-bg)" />
      <rect y={FILM.baseline - 6} width={FILM.w} height={FILM.h - FILM.baseline + 6} fill="url(#floor)" />

      {/* 鏡頭：一開始推近在爐子上，之後拉遠 */}
      <g clipPath="url(#film-view)">
      <g className="film-camera">
        {/* 玻璃字母 */}
        <g id="film-letters">
          {letters.map((ch, i) => (
            <g key={i} className="film-letter">
              <text x={letterCenter(i)} y={FILM.baseline} {...letterProps} fill="none" stroke="#7a5a40" strokeOpacity="0.35" strokeWidth="8">
                {ch}
              </text>
              <g clipPath={`url(#letter-clip-${i})`}>
                <g className="film-fill">
                  <rect x={letterCenter(i) - FILM.slot / 2} y={FILM.fillTop} width={FILM.slot} height={FILM.fillHeight} fill="url(#coffee)" />
                  <rect x={letterCenter(i) - FILM.slot / 2} y={FILM.fillTop} width={FILM.slot} height="9" fill="#c58a4b" />
                </g>
              </g>
              <text x={letterCenter(i)} y={FILM.baseline} {...letterProps} fill="url(#glass)" stroke="#fff" strokeOpacity="0.9" strokeWidth="3">
                {ch}
              </text>
            </g>
          ))}
        </g>
        {/* 倒影 */}
        <use href="#film-letters" transform={`translate(0 ${FILM.baseline * 2}) scale(1 -1)`} mask="url(#reflect-mask)" />

        {/* 字母上的蒸氣 */}
        {letters.map((_, i) =>
          i % 2 === 0 ? (
            <path
              key={i}
              className="film-steam"
              d={`M${letterCenter(i)},455 q-18,-30 0,-60 q18,-30 0,-60`}
              stroke="#fff"
              strokeWidth="14"
              filter="url(#steam-blur)"
              strokeLinecap="round"
              fill="none"
              opacity="0"
            />
          ) : null,
        )}

        {/* 爐火 */}
        <g className="film-flame" transform={`translate(${FILM.stove.x} ${FILM.stove.y + 96})`}>
          <rect x="-70" y="12" width="140" height="14" rx="4" fill="#3a2f27" />
          {[-36, -12, 12, 36].map((x, i) => (
            <path key={i} className="film-flame-tongue" d={`M${x - 9},12 Q${x},-24 ${x + 9},12 Z`} fill="#f4a33a" />
          ))}
        </g>

        {/* 掉進壺裡的咖啡豆 */}
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} className="film-bean" transform={`translate(${FILM.stove.x} -60)`}>
            <ellipse rx="9" ry="13" fill="#4e301d" />
            <path d="M0,-10 C4,-4 -4,4 0,10" stroke="#24140b" strokeWidth="2" fill="none" />
          </g>
        ))}

        {/* 咖啡流（位置跟著壺嘴） */}
        <rect
          className="film-stream"
          x={-6}
          y={0}
          width="12"
          height={FILM.fillTop - (FILM.pourY + sy) + 4}
          rx="6"
          fill="#3e2214"
          transform={`translate(${FILM.stove.x + sx} ${FILM.pourY + sy})`}
          opacity="0"
        />
        {/* 濺起的水花 */}
        {letters.map((_, li) => (
          <g key={li} className="film-splash" transform={`translate(${letterCenter(li)} 0)`} opacity="0">
            {[-1, -0.5, 0.5, 1].map((d, i) => (
              <circle key={i} className="film-drop" data-d={d} cx="0" cy={FILM.fillTop} r="4" fill="#3e2214" />
            ))}
          </g>
        ))}

        <g transform={`translate(${FILM.stove.x} ${FILM.stove.y})`}>
          <g className="film-pot-wrap">
            <Pot />
          </g>
        </g>
      </g>
      </g>
    </svg>
  );
}
