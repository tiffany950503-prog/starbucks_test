import type { ExamType } from '../data/types';

export const STAMP: Record<ExamType, string> = {
  midterm: '期中加油',
  final: '期末加油',
  national: '國考加油',
  cert: '證照加油',
  grad: '上榜加油',
  deadline: '準時交件',
};

/** 剪報拼字：每個字輪流換底色、字體、角度、大小 */
export const RANSOM = [
  { bg: '#fbf7f0', fg: '#1f1a17', font: "'Noto Serif TC', serif", rot: -6, scale: 1.08 },
  { bg: '#1e3932', fg: '#f2ead9', font: "'LXGW WenKai TC', serif", rot: 4, scale: 0.94 },
  { bg: '#f4c542', fg: '#1f1a17', font: 'system-ui, sans-serif', rot: -3, scale: 1.14 },
  { bg: '#2b2420', fg: '#fbf7f0', font: "'Noto Serif TC', serif", rot: 7, scale: 0.98 },
  { bg: '#e8a0a0', fg: '#1f1a17', font: "'LXGW WenKai TC', serif", rot: -5, scale: 1.04 },
  { bg: '#c49a6c', fg: '#1f1a17', font: 'system-ui, sans-serif', rot: 3, scale: 1.1 },
  { bg: '#fbf7f0', fg: '#b5452f', font: "'Noto Serif TC', serif", rot: -4, scale: 0.96 },
];

/** 產生撕邊紙的 clip-path（固定的亂數，每次畫出來一樣） */
export function torn(seed: number, amp = 5, n = 22) {
  const r = (i: number) => (Math.sin(seed * 97.13 + i * 12.9898) * 43758.5453) % 1;
  const jit = (i: number) => Math.abs(r(i)) * amp;
  const top = Array.from({ length: n + 1 }, (_, i) => `${(i / n) * 100}% ${jit(i).toFixed(1)}px`);
  const bottom = Array.from({ length: n + 1 }, (_, i) => `${100 - (i / n) * 100}% calc(100% - ${jit(i + 50).toFixed(1)}px)`);
  return `polygon(${[...top, ...bottom].join(', ')})`;
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
};

/** 小貼紙 */
export const Sticker = ({ kind, className }: { kind: 'bean' | 'star' | 'heart' | 'pencil'; className: string }) => (
  <svg viewBox="0 0 60 60" className={`sticker-deco ${className}`} aria-hidden="true">
    {kind === 'bean' && (
      <g transform="rotate(-25 30 30)">
        <ellipse cx="30" cy="30" rx="18" ry="24" fill="#5b3a24" stroke="#fff" strokeWidth="4" />
        <path d="M30,9 C40,22 20,38 30,51" stroke="#2b1a10" strokeWidth="3" fill="none" />
      </g>
    )}
    {kind === 'star' && (
      <path d="M30,4 L37,22 L56,23 L41,35 L46,54 L30,43 L14,54 L19,35 L4,23 L23,22 Z" fill="#f4c542" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
    )}
    {kind === 'heart' && (
      <path d="M30,52 L8,30 C-2,18 12,2 24,10 L30,15 L36,10 C48,2 62,18 52,30 Z" fill="#e8a0a0" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
    )}
    {kind === 'pencil' && (
      <g transform="rotate(35 30 30)">
        <rect x="24" y="4" width="12" height="40" fill="#f4c542" stroke="#fff" strokeWidth="3" />
        <path d="M24,44 L36,44 L30,56 Z" fill="#e9c9a0" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
        <rect x="24" y="4" width="12" height="7" fill="#e8a0a0" />
      </g>
    )}
  </svg>
);
