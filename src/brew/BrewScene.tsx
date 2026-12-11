import type { Drink } from '../data/types';
import type { BrewPlan } from './plan';

/** 場景座標（viewBox 0 0 420 600） */
export const CUP = {
  /** 杯子內側：杯口與杯底的 y、左右邊界 */
  top: 205,
  bottom: 535,
  topL: 110,
  topR: 310,
  botL: 135,
  botR: 285,
  /** 液體最多到的高度（像素） */
  get height() {
    return this.bottom - this.top;
  },
};
/** 壺嘴（傾斜時固定在這個點，咖啡流從這裡落下） */
export const SPOUT = { x: 212, y: 128 };
/** 糖漿壓瓶的出口 */
export const NOZZLE = { x: 236, y: 150 };
export const ICE_SIZE = 40;

/** 杯子內側在某個高度的左右邊界 */
export const innerX = (y: number) => {
  const t = (y - CUP.top) / CUP.height;
  return { l: CUP.topL + (CUP.botL - CUP.topL) * t, r: CUP.topR + (CUP.botR - CUP.topR) * t };
};
/** 高度比例（0–1）→ y 座標 */
export const levelY = (level: number) => CUP.bottom - level * CUP.height;

/** 冰塊在杯底的位置 */
export function iceRest(k: number) {
  const row = Math.floor(k / 3);
  const col = k % 3;
  return {
    x: 146 + col * 46 + (row % 2) * 14,
    y: CUP.bottom - ICE_SIZE * (row + 1) + row * 6,
    row,
    rot: ((k * 37) % 50) - 25,
  };
}

const innerPath = `M${CUP.topL},${CUP.top - 20} L${CUP.topR},${CUP.top - 20} L${CUP.botR},${CUP.bottom} L${CUP.botL},${CUP.bottom} Z`;

interface Props {
  drink: Drink;
  plan: BrewPlan;
}

export default function BrewScene({ drink, plan }: Props) {
  const hot = drink.temp === 'hot';
  const pours = plan.items.flatMap((x) => (x.kind === 'pour' ? [x] : []));

  return (
    <svg viewBox="0 0 420 600" className="brew-svg" role="img" aria-label={`${drink.name}的製作過程`}>
      <defs>
        <clipPath id="cup-inside">
          <path d={innerPath} />
        </clipPath>
        <filter id="layer-blend" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="0 9" />
        </filter>
        <pattern id="bubbles" width="22" height="14" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="3" fill="#fff" opacity="0.7" />
          <circle cx="15" cy="10" r="2" fill="#fff" opacity="0.6" />
          <circle cx="18" cy="3" r="1.4" fill="#e8dccb" />
        </pattern>
        <linearGradient id="liquid-shade" x1="0" x2="1">
          <stop offset="0.1" stopColor="#3b2418" stopOpacity="0.28" />
          <stop offset="0.3" stopColor="#3b2418" stopOpacity="0" />
          <stop offset="0.72" stopColor="#3b2418" stopOpacity="0" />
          <stop offset="0.9" stopColor="#3b2418" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id="glass-shine" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.25" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {/* 桌面與杯子的影子 */}
      <ellipse cx="210" cy="548" rx="130" ry="12" fill="#3b2418" opacity="0.15" />

      {/* 熱飲：玻璃杯把手 */}
      {hot && (
        <path
          d="M118,262 C52,262 46,420 128,430"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.75"
          strokeWidth="14"
          strokeLinecap="round"
        />
      )}

      {/* 液體：各層疊起來，交界處用模糊讓顏色自然暈開 */}
      <g clipPath="url(#cup-inside)">
        <rect x="90" y={CUP.top - 30} width="240" height={CUP.height + 60} fill="#fff" opacity="0.28" />
        <g filter="url(#layer-blend)">
          {plan.layers.map((l, i) => (
            <rect key={i} className="brew-layer" data-i={i} x="80" y={CUP.bottom} width="260" height="0" fill={l.color} />
          ))}
        </g>
        {plan.layers.map((l, i) =>
          l.kind === 'foam' ? <rect key={i} className="brew-foam-bubbles" data-i={i} x="80" y={CUP.bottom} width="260" height="0" fill="url(#bubbles)" /> : null,
        )}
        <rect className="brew-liquid-shade" x="110" y={CUP.bottom} width="200" height="0" fill="url(#liquid-shade)" />
        <path className="brew-surface" d={wavePath()} fill="transparent" stroke="#3b2418" strokeOpacity="0.18" strokeWidth="1.5" opacity="0" />

        {/* 冰塊 */}
        {Array.from({ length: plan.ice }, (_, k) => (
          <g key={k} className="brew-ice" data-k={k} opacity="0">
            <rect x={-ICE_SIZE / 2} y={-ICE_SIZE / 2} width={ICE_SIZE} height={ICE_SIZE} rx="7" fill="#f4fbff" fillOpacity="0.55" stroke="#fff" strokeWidth="2" />
            <path d="M-12,-12 L4,-12" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
            <path d="M-12,-12 L-12,0" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          </g>
        ))}

        {/* 淋醬、粉 */}
        {plan.items.map((x, i) =>
          x.kind === 'topping' && x.style === 'drizzle' ? (
            <path
              key={i}
              className="brew-drizzle"
              d={drizzlePath(levelY(x.at))}
              fill="none"
              stroke={x.color}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0"
            />
          ) : null,
        )}
      </g>

      {/* 鮮奶油 */}
      {plan.items.map((x, i) =>
        x.kind === 'whip' ? (
          <g key={i} className="brew-whip" opacity="0">
            <path d={whipPath(levelY(x.at))} fill={x.color} stroke="#e8dccb" strokeWidth="2" />
            <path d={`M170,${levelY(x.at) - 28} q20,-10 40,0 q20,10 40,0`} fill="none" stroke="#e8dccb" strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : null,
      )}

      {/* 可可碎片 */}
      {plan.items.map((x, i) =>
        x.kind === 'topping' && x.style === 'chips'
          ? Array.from({ length: 12 }, (_, k) => (
              <rect
                key={`${i}-${k}`}
                className="brew-chip"
                data-at={x.at}
                data-k={k}
                x="-4"
                y="-4"
                width="8"
                height="8"
                rx="1.5"
                fill={x.color}
                opacity="0"
              />
            ))
          : null,
      )}

      {/* 倒下的液體 */}
      <rect className="brew-stream" x={SPOUT.x - 4} y={SPOUT.y} width="9" height="0" rx="4.5" fill="#000" />
      {/* 糖漿滴 */}
      {[0, 1, 2].map((k) => (
        <ellipse key={k} className="brew-drop" cx={NOZZLE.x} cy={NOZZLE.y} rx="4" ry="6" fill="#f2d9a0" stroke="#c9a463" strokeWidth="1" opacity="0" />
      ))}

      {/* 杯子（玻璃） */}
      <path
        d={`M${CUP.topL - 8},${CUP.top - 24} L${CUP.topR + 8},${CUP.top - 24} L${CUP.botR + 6},${CUP.bottom + 8} L${CUP.botL - 6},${CUP.bottom + 8} Z`}
        fill="url(#glass-shine)"
        stroke="#fff"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d={`M${CUP.topL - 8},${CUP.top - 24} L${CUP.topR + 8},${CUP.top - 24} L${CUP.botR + 6},${CUP.bottom + 8} L${CUP.botL - 6},${CUP.bottom + 8} Z`}
        fill="none"
        stroke="#7a5a40"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <path d={`M${CUP.topL + 8},${CUP.top} L${CUP.botL + 8},${CUP.bottom - 20}`} stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.55" />
      <rect x={CUP.botL - 6} y={CUP.bottom - 2} width={CUP.botR - CUP.botL + 12} height="12" rx="4" fill="#fff" opacity="0.6" />

      {/* 攪拌匙 */}
      <g className="brew-spoon" opacity="0">
        <rect x="206" y="60" width="8" height="380" rx="4" fill="#b8b0a2" />
        <ellipse cx="210" cy="448" rx="12" ry="18" fill="#b8b0a2" />
      </g>

      {/* 吸管與杯蓋 */}
      {!hot && (
        <g className="brew-straw" opacity="0">
          <rect x="222" y="40" width="14" height="460" rx="5" fill="#1e3932" transform="rotate(8 229 270)" />
          <rect x="222" y="40" width="5" height="460" rx="2" fill="#fff" opacity="0.25" transform="rotate(8 229 270)" />
        </g>
      )}
      <g className="brew-lid" opacity="0">
        {hot ? (
          <>
            <rect x={CUP.topL - 14} y={CUP.top - 38} width={CUP.topR - CUP.topL + 28} height="22" rx="8" fill="#fbf7f0" stroke="#3b2418" strokeWidth="3" />
            <rect x="150" y={CUP.top - 52} width="120" height="18" rx="7" fill="#fbf7f0" stroke="#3b2418" strokeWidth="3" />
            <rect x="238" y={CUP.top - 47} width="18" height="6" rx="3" fill="#3b2418" />
          </>
        ) : (
          <>
            <path
              d={`M${CUP.topL - 14},${CUP.top - 22} Q210,${CUP.top - 112} ${CUP.topR + 14},${CUP.top - 22} Z`}
              fill="#fff"
              fillOpacity="0.45"
              stroke="#fff"
              strokeWidth="4"
            />
            <rect x={CUP.topL - 16} y={CUP.top - 30} width={CUP.topR - CUP.topL + 32} height="12" rx="6" fill="#fff" fillOpacity="0.85" />
          </>
        )}
      </g>

      {/* 倒料的壺：壺嘴在原點，倒的時候繞著壺嘴轉 */}
      {pours.length > 0 && (
        <g className="brew-jug" opacity="0">
          <path d="M-8,-4 L6,-14 L4,2 Z" fill="#fbf7f0" stroke="#3b2418" strokeWidth="3" strokeLinejoin="round" />
          <path d="M-100,0 L-6,0 L-10,118 Q-10,128 -20,128 L-88,128 Q-98,128 -98,118 Z" fill="#fbf7f0" stroke="#3b2418" strokeWidth="3.5" />
          <rect className="brew-jug-liquid" x="-96" y="40" width="84" height="84" fill="#000" opacity="0.85" />
          <path d="M-100,22 C-140,22 -140,98 -96,98" fill="none" stroke="#3b2418" strokeWidth="9" strokeLinecap="round" />
          <g transform="translate(-54 62) rotate(-6)">
            <rect x="-30" y="-14" width="60" height="28" fill="#fbf7f0" stroke="#3b2418" strokeWidth="1.5" />
            <text className="brew-jug-tag" textAnchor="middle" y="6" fontFamily="'LXGW WenKai TC', 'Noto Serif TC', serif" fontSize="16" fill="#3b2418">
              …
            </text>
          </g>
        </g>
      )}

      {/* 糖漿壓瓶：出口在 (0,0) */}
      <g className="brew-bottle" opacity="0">
        <rect x="70" y="58" width="92" height="190" rx="16" fill="#fbf7f0" stroke="#3b2418" strokeWidth="3.5" />
        <rect x="76" y="140" width="80" height="102" rx="10" className="brew-bottle-syrup" fill="#f2d9a0" />
        <rect x="88" y="86" width="56" height="40" fill="#1e3932" />
        <text x="116" y="112" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="13" fill="#f2ead9">
          SYRUP
        </text>
        <rect x="100" y="36" width="32" height="24" rx="4" fill="#3b2418" />
        <g className="brew-pump-head">
          <rect x="110" y="4" width="12" height="34" fill="#b8b0a2" />
          <rect x="88" y="-8" width="56" height="16" rx="6" fill="#3b2418" />
          <rect x="0" y="-4" width="94" height="9" rx="4.5" fill="#3b2418" />
        </g>
        <text className="brew-pump-count" x="116" y="-30" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="26" fill="#b5452f" opacity="0">
          ×0
        </text>
        <text className="brew-nosugar" x="116" y="190" textAnchor="middle" fontFamily="'Noto Serif TC', serif" fontWeight="700" fontSize="22" fill="#b5452f" opacity="0" transform="rotate(-12 116 190)">
          無糖
        </text>
      </g>

      {/* 熱飲的蒸氣 */}
      {hot &&
        [180, 210, 240].map((x, i) => (
          <path
            key={i}
            className="brew-steam"
            d={`M${x},${CUP.top - 60} q-12,-20 0,-40 q12,-20 0,-40`}
            stroke="#fff"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
            opacity="0"
          />
        ))}

      {/* 完成時的小星星 */}
      {[
        [90, 170],
        [338, 230],
        [70, 380],
        [350, 420],
      ].map(([x, y], i) => (
        <path
          key={i}
          className="brew-sparkle"
          d={`M${x},${y - 12} L${x + 3},${y - 3} L${x + 12},${y} L${x + 3},${y + 3} L${x},${y + 12} L${x - 3},${y + 3} L${x - 12},${y} L${x - 3},${y - 3} Z`}
          fill="#f4c542"
          opacity="0"
        />
      ))}
    </svg>
  );
}

/** 液面的小波浪（寬 520，左右來回飄） */
function wavePath() {
  let d = 'M0,6';
  for (let x = 0; x < 520; x += 40) d += ` q10,-6 20,0 q10,6 20,0`;
  return d + ' L520,14 L0,14 Z';
}

function drizzlePath(y: number) {
  const { l, r } = innerX(y);
  let d = `M${l + 10},${y + 4}`;
  const n = 7;
  for (let i = 1; i <= n; i++) {
    const x = l + 10 + ((r - l - 20) * i) / n;
    d += ` L${x},${y + (i % 2 ? 14 : 2)}`;
  }
  return d;
}

function whipPath(y: number) {
  const { l, r } = innerX(y);
  return `M${l - 4},${y + 6} C${l - 10},${y - 40} ${170},${y - 70} 210,${y - 74} C${250},${y - 70} ${r + 10},${y - 40} ${r + 4},${y + 6} Z`;
}
