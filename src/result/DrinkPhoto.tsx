import gsap from 'gsap';
import { useLayoutEffect, useMemo, useRef } from 'react';
import BrewScene from '../brew/BrewScene';
import { buildBrew } from '../brew/brewTimeline';
import { planBrew } from '../brew/plan';
import type { Recommendation } from '../data/types';

/** 拍立得裡的照片：直接用製作動畫的最後一格（做好的那杯飲品） */
/** still：完全靜止（存圖用），連液面的小波浪都停下來 */
export default function DrinkPhoto({ rec, still = false }: { rec: Recommendation; still?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const plan = useMemo(() => planBrew(rec.drink, rec.pumps), [rec.drink, rec.pumps]);

  useLayoutEffect(() => {
    let wave: gsap.core.Tween | undefined;
    const ctx = gsap.context(() => {
      const brew = buildBrew(root.current!, plan, () => {});
      brew.tl.progress(1);
      wave = brew.wave;
      if (still) wave?.pause();
      // 完成時的小星星不需要出現在照片裡
      gsap.set('.brew-sparkle', { opacity: 0 });
    }, root);
    return () => {
      wave?.kill();
      ctx.revert();
    };
  }, [plan, still]);

  return (
    <div className="photo" ref={root}>
      <BrewScene drink={rec.drink} plan={plan} />
    </div>
  );
}
