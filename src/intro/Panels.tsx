/**
 * 四格分鏡的插圖（純 SVG，沒有動畫邏輯）。
 * 動畫在 introTimeline.ts 用 class 名稱抓元素來做。
 * 每格 viewBox 都是 300 × 360。
 */

const Bean = ({ className = '' }: { className?: string }) => (
  <g className={className}>
    <ellipse rx="7" ry="10" fill="#5b3a24" />
    <path d="M0,-8 C3.5,-3 -3.5,3 0,8" stroke="#2b1a10" strokeWidth="1.6" fill="none" />
  </g>
);

/** SC.01 小店：咖啡豆從勺子倒進紙袋 */
export function PanelBeans() {
  return (
    <svg viewBox="0 0 300 360" className="panel-art">
      <rect width="300" height="360" fill="#ead9bf" />
      {/* 遮雨棚 */}
      <g>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={i * 37.5} y="0" width="37.5" height="46" fill={i % 2 ? '#f2ead9' : '#1e3932'} />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cx={i * 37.5 + 18.75} cy="46" r="18.75" fill={i % 2 ? '#f2ead9' : '#1e3932'} />
        ))}
      </g>
      {/* 勺子 */}
      <g className="p1-scoop" transform="translate(205 108) rotate(-25)">
        <path d="M-38,-14 L22,-14 Q30,-14 30,-4 L30,6 Q30,20 14,20 L-30,20 Q-38,20 -38,10 Z" fill="#b8b0a2" />
        <ellipse cx="-4" cy="-14" rx="34" ry="6" fill="#8e877a" />
        <rect x="30" y="-6" width="58" height="10" rx="5" fill="#8e877a" />
      </g>
      {/* 掉落的豆子 */}
      <g className="p1-beans">
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} className="p1-bean" transform="translate(176 120)">
            <Bean />
          </g>
        ))}
      </g>
      {/* 牛皮紙袋 */}
      <g transform="translate(100 210)">
        <path d="M0,0 L100,0 L110,130 L-10,130 Z" fill="#c49a6c" />
        <path d="M0,0 L100,0 L96,14 L4,14 Z" fill="#a97f52" />
        <circle cx="50" cy="72" r="26" fill="none" stroke="#6f4e37" strokeWidth="2.5" strokeDasharray="4 3" />
        <text x="50" y="78" textAnchor="middle" fontFamily="Courier Prime, monospace" fontSize="17" fontWeight="700" fill="#6f4e37">
          1971
        </text>
      </g>
      {/* 袋口堆起來的豆子 */}
      <g transform="translate(150 206)">
        <g transform="translate(-22 0) rotate(30)"><Bean /></g>
        <g transform="translate(-4 -4) rotate(-20)"><Bean /></g>
        <g transform="translate(16 1) rotate(70)"><Bean /></g>
      </g>
    </svg>
  );
}

/** SC.02 米蘭：濃縮咖啡滴進小杯，兩杯相碰 */
export function PanelEspresso() {
  return (
    <svg viewBox="0 0 300 360" className="panel-art">
      <rect width="300" height="360" fill="#e3d3bb" />
      {/* 咖啡機 */}
      <rect x="40" y="40" width="220" height="90" rx="10" fill="#7d8a86" />
      <rect x="40" y="40" width="220" height="20" rx="10" fill="#97a39f" />
      <circle cx="80" cy="95" r="14" fill="#e3d3bb" stroke="#4f5956" strokeWidth="4" />
      <path d="M80,95 L88,88" stroke="#4f5956" strokeWidth="3" />
      <rect x="128" y="130" width="44" height="18" rx="4" fill="#4f5956" />
      <rect x="172" y="134" width="60" height="10" rx="5" fill="#2e2e2e" />
      {/* 咖啡流 */}
      <rect className="p2-stream" x="142" y="148" width="4" height="98" fill="#4a2c1d" />
      <rect className="p2-stream" x="154" y="148" width="4" height="98" fill="#4a2c1d" />
      {/* 小杯 */}
      <defs>
        <clipPath id="p2-cup-clip">
          <path d="M122,240 L178,240 L172,292 Q170,300 160,300 L140,300 Q130,300 128,292 Z" />
        </clipPath>
      </defs>
      <path d="M122,240 L178,240 L172,292 Q170,300 160,300 L140,300 Q130,300 128,292 Z" fill="#fbf7f0" />
      <rect className="p2-fill" x="120" y="246" width="60" height="56" fill="#5a3522" clipPath="url(#p2-cup-clip)" />
      <path d="M178,252 Q196,254 192,270 Q188,282 174,280" fill="none" stroke="#fbf7f0" strokeWidth="6" />
      <ellipse cx="150" cy="306" rx="46" ry="7" fill="#fbf7f0" />
      {/* 蒸氣 */}
      {[136, 152, 166].map((x, i) => (
        <path
          key={i}
          className="p2-steam"
          d={`M${x},232 q-8,-12 0,-24 q8,-12 0,-24`}
          stroke="#fff"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity="0"
        />
      ))}
      <text x="150" y="342" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="24" fill="#6f4e37">
        ciao!
      </text>
    </svg>
  );
}

/** SC.03 第三空間：亮著暖光的窗，裡面有兩個人在聊天 */
export function PanelThirdPlace() {
  return (
    <svg viewBox="0 0 300 360" className="panel-art">
      <rect width="300" height="360" fill="#2b2420" />
      {/* 窗 */}
      <rect x="30" y="50" width="240" height="230" rx="6" fill="#5a4636" />
      <rect className="p3-light" x="40" y="60" width="220" height="210" fill="#f4c97a" />
      <rect x="146" y="60" width="8" height="210" fill="#5a4636" />
      {/* 吊燈 */}
      <g className="p3-lamp" transform="translate(150 60)">
        <line x1="0" y1="0" x2="0" y2="46" stroke="#3a2f27" strokeWidth="2" />
        <path d="M-20,62 Q0,36 20,62 Z" fill="#1e3932" />
        <circle cx="0" cy="64" r="6" fill="#fff3d0" />
      </g>
      {/* 兩個人 */}
      <g fill="#3a2f27">
        <circle cx="95" cy="168" r="18" />
        <path d="M62,250 Q62,196 95,192 Q128,196 128,250 Z" />
        <circle cx="205" cy="172" r="17" />
        <path d="M174,250 Q174,200 205,196 Q236,200 236,250 Z" />
      </g>
      {/* 桌子和杯子 */}
      <rect x="60" y="232" width="180" height="10" rx="3" fill="#6f4e37" />
      <rect x="128" y="214" width="16" height="18" rx="2" fill="#fbf7f0" />
      <rect x="158" y="214" width="16" height="18" rx="2" fill="#fbf7f0" />
      {[136, 166].map((x, i) => (
        <path
          key={i}
          className="p3-steam"
          d={`M${x},210 q-6,-9 0,-18 q6,-9 0,-18`}
          stroke="#fff"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          opacity="0"
        />
      ))}
      <path className="p3-heart" d="M150,140 c-6,-10 -20,-4 -14,6 l14,14 l14,-14 c6,-10 -8,-16 -14,-6 z" fill="#e8a0a0" opacity="0" />
      {/* 窗台 */}
      <rect x="20" y="280" width="260" height="12" rx="3" fill="#6f4e37" />
      <text x="150" y="330" textAnchor="middle" fontFamily="Courier Prime, monospace" fontSize="13" letterSpacing="3" fill="#f4c97a">
        OPEN
      </text>
    </svg>
  );
}

/** SC.04 今天：杯子上寫下名字，社區的窗一扇扇亮起 */
export function PanelNames() {
  return (
    <svg viewBox="0 0 300 360" className="panel-art">
      <rect width="300" height="360" fill="#efe4d2" />
      {/* 杯子 */}
      <g transform="translate(150 150)">
        <rect x="-50" y="-92" width="100" height="14" rx="5" fill="#fbf7f0" stroke="#d8cbb6" />
        <path d="M-46,-78 L46,-78 L36,80 L-36,80 Z" fill="#fbf7f0" stroke="#d8cbb6" />
        <path d="M-42,-14 L42,-14 L38,36 L-38,36 Z" fill="#c49a6c" />
        <text
          className="p4-name"
          x="0"
          y="-36"
          textAnchor="middle"
          fontFamily="Caveat, cursive"
          fontSize="34"
          fill="transparent"
          stroke="#1e3932"
          strokeWidth="1.4"
        >
          for you
        </text>
        <path className="p4-heart" d="M0,6 c-5,-8 -16,-3 -11,5 l11,11 l11,-11 c5,-8 -6,-13 -11,-5 z" fill="#fbf7f0" opacity="0" />
      </g>
      {/* 馬克筆 */}
      <g className="p4-marker" transform="translate(212 96) rotate(35)">
        <rect x="-6" y="-48" width="12" height="52" rx="3" fill="#1e3932" />
        <path d="M-6,4 L6,4 L2,14 L-2,14 Z" fill="#333" />
      </g>
      {/* 社區小房子 */}
      {Array.from({ length: 5 }, (_, i) => {
        const x = 18 + i * 56;
        const h = [56, 70, 50, 64, 54][i];
        return (
          <g key={i} transform={`translate(${x} ${340 - h})`}>
            <rect width="44" height={h} fill="#6f4e37" />
            <path d={`M-4,0 L22,-18 L48,0 Z`} fill="#4a3426" />
            <rect className="p4-window" x="8" y="14" width="10" height="12" fill="#3b2b20" />
            <rect className="p4-window" x="26" y="14" width="10" height="12" fill="#3b2b20" />
          </g>
        );
      })}
    </svg>
  );
}

export const panelArts = [PanelBeans, PanelEspresso, PanelThirdPlace, PanelNames];
