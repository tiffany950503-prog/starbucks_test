import gsap from 'gsap';
import { FILM, letterCenter } from './CoffeeFilm';

/** 每段的節奏（秒），想調快慢改這裡 */
export const TIMING = {
  firstPanelAt: 0.5,
  /** 四格之間的間隔 */
  panelGap: 0.9,
  panelReveal: 0.75,
  /** 四格都出現後停留多久才轉場 */
  holdBeforeMerge: 3,
  /** 第四格放大成全螢幕（同時鏡頭拉遠）的時間 */
  expand: 1.8,
  /** 咖啡流從一個字母移到下一個的間隔：越小倒得越快 */
  perLetter: 0.17,
  /** 每個字母從空到滿的時間（會和下一個字母重疊） */
  perLetterFill: 0.45,
};

const q = (root: Element, sel: string) => Array.from(root.querySelectorAll<SVGElement | HTMLElement>(sel));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

// ── 前三格各自循環的小動畫 ────────────────────────────────────

function loopBeans(panel: Element) {
  const tl = gsap.timeline({ paused: true });
  q(panel, '.p1-bean').forEach((bean, i) => {
    tl.fromTo(
      bean,
      { x: 176, y: 120, rotation: 0, opacity: 1 },
      { x: rand(130, 170), y: 205, rotation: rand(120, 300), duration: 0.7, ease: 'power2.in', repeat: -1, repeatDelay: 1.3 },
      i * 0.22,
    );
  });
  tl.to(q(panel, '.p1-scoop'), { rotation: -38, duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0);
  return tl;
}

function loopEspresso(panel: Element) {
  const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.6 });
  const streams = q(panel, '.p2-stream');
  const fill = q(panel, '.p2-fill');
  const steam = q(panel, '.p2-steam');
  tl.set(fill, { y: 56 })
    .set(streams, { scaleY: 0, transformOrigin: '50% 0%' })
    .to(streams, { scaleY: 1, duration: 0.35, ease: 'power1.in' })
    .to(fill, { y: 8, duration: 1.6, ease: 'none' })
    .to(streams, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.3 })
    .fromTo(steam, { opacity: 0, y: 0 }, { opacity: 0.8, y: -14, duration: 0.6, stagger: 0.15 })
    .to(steam, { opacity: 0, y: -28, duration: 0.6, stagger: 0.15 });
  return tl;
}

function loopThirdPlace(panel: Element) {
  const tl = gsap.timeline({ paused: true });
  tl.fromTo(q(panel, '.p3-lamp'), { rotation: -6 }, { rotation: 6, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0)
    .to(q(panel, '.p3-light'), { opacity: 0.82, duration: 0.08, repeat: -1, yoyo: true, repeatDelay: 2.2 }, 0.4)
    .fromTo(
      q(panel, '.p3-steam'),
      { opacity: 0, y: 0 },
      { opacity: 0.9, y: -10, duration: 0.9, stagger: 0.4, repeat: -1, yoyo: true },
      0,
    )
    .fromTo(
      q(panel, '.p3-heart'),
      { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' },
      { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(3)', repeat: -1, yoyo: true, repeatDelay: 1.2 },
      0.6,
    );
  return tl;
}

const panelLoops = [loopBeans, loopEspresso, loopThirdPlace];

// ── 主時間軸：四格 → 第四格就是長鏡頭 → 一鏡到底放大 → 倒咖啡 ─────────

export function buildIntro(root: HTMLElement) {
  const panels = q(root, '.panel');
  const frames = q(root, '.panel-frame');
  const live = root.querySelector<HTMLElement>('.panel-live')!;
  const film = root.querySelector<HTMLElement>('.film')!;
  const loops = panels.slice(0, 3).map((p, i) => panelLoops[i](p));

  const camera = film.querySelector('.film-camera')!;
  const potWrap = film.querySelector('.film-pot-wrap')!;
  const stream = film.querySelector('.film-stream')!;
  const fills = q(film, '.film-fill');
  const splashes = q(film, '.film-splash');
  const { stove, spout, pourY, fillTop, fillHeight, tilt } = FILM;
  const n = fills.length;

  // 鏡頭一開始推近在爐子上；壺的位置（相對爐子）、角度、咖啡流的長度與截斷
  const cam = { s: 1.8, x: 800 - stove.x * 1.8, y: 400 - stove.y * 1.8 };
  const pot = { x: 0, y: 0, r: 0, len: 0, cut: 0 };

  const render = () => {
    camera.setAttribute('transform', `translate(${cam.x} ${cam.y}) scale(${cam.s})`);
    potWrap.setAttribute('transform', `translate(${pot.x} ${pot.y}) rotate(${pot.r})`);
    const t = (pot.r * Math.PI) / 180;
    const sx = stove.x + pot.x + spout.x * Math.cos(t) - spout.y * Math.sin(t);
    const sy = stove.y + pot.y + spout.x * Math.sin(t) + spout.y * Math.cos(t);
    const full = Math.max(0, fillTop - sy + 4);
    stream.setAttribute('transform', '');
    stream.setAttribute('x', String(sx - 6));
    stream.setAttribute('y', String(sy + full * pot.cut));
    stream.setAttribute('height', String(Math.max(0, full * (pot.len - pot.cut))));
  };

  const tiltRad = (tilt * Math.PI) / 180;
  const spoutDx = spout.x * Math.cos(tiltRad) - spout.y * Math.sin(tiltRad);
  /** 傾斜後壺嘴要對準第 i 個字母時，壺的 x */
  const potXFor = (i: number) => letterCenter(i) - stove.x - spoutDx;

  /**
   * 把全螢幕的長鏡頭縮小、置中放進第四格。
   * reveal = 0 時寬度是 0（用來做由左往右拉開的效果），1 時完整顯示。
   */
  const dockVars = (reveal = 1) => {
    const r = live.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s = Math.max(r.width / vw, r.height / vh);
    const ix = Math.max(0, (vw - r.width / s) / 2);
    const iy = Math.max(0, (vh - r.height / s) / 2);
    const right = ix + (vw - 2 * ix) * (1 - reveal);
    return {
      transformOrigin: '0 0',
      scale: s,
      x: r.left + r.width / 2 - (vw * s) / 2,
      y: r.top + r.height / 2 - (vh * s) / 2,
      clipPath: `inset(${iy}px ${right}px ${iy}px ${ix}px round ${2 / s}px)`,
    };
  };
  let docked = false;
  const onResize = () => {
    if (docked) gsap.set(film, dockVars(1));
  };
  window.addEventListener('resize', onResize);

  // 初始狀態
  gsap.set(panels, { opacity: 0 });
  gsap.set(frames, { clipPath: 'inset(0% 100% 0% 0%)' });
  gsap.set(q(root, '.panel figcaption > *'), { opacity: 0, y: 10 });
  gsap.set(film, { autoAlpha: 0 });
  gsap.set(fills, { y: fillHeight });
  gsap.set(q(film, '.film-finale-line'), { opacity: 0, y: 16, filter: 'blur(6px)' });
  gsap.set(q(film, '.film-cta'), { opacity: 0, y: 16 });
  render();

  // 火焰一直閃（獨立的無限循環，不放進主時間軸）
  const flicker = gsap.to(q(film, '.film-flame-tongue'), {
    scaleY: 1.35,
    transformOrigin: '50% 100%',
    duration: 0.18,
    yoyo: true,
    repeat: -1,
    stagger: { each: 0.06, from: 'random' },
    paused: true,
  });

  const tl = gsap.timeline({ onUpdate: render });
  tl.from(q(root, '.intro-title'), { opacity: 0, letterSpacing: '0.6em', duration: 1 }, 0);

  // 1. 四格從左到右一格一格出現（像拉開底片）
  panels.forEach((panel, i) => {
    const at = TIMING.firstPanelAt + i * TIMING.panelGap;
    tl.set(panel, { opacity: 1 }, at)
      .to(frames[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: TIMING.panelReveal, ease: 'power3.out' }, at)
      .fromTo(frames[i], { filter: 'brightness(2.2)' }, { filter: 'brightness(1)', duration: 0.5 }, at)
      .to(q(panel, 'figcaption > *'), { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, at + 0.3);
    if (i < 3) tl.add(() => loops[i].play(), at);
    // 拉開後清掉 clip-path / filter，否則第四格的場記標籤會被壓在長鏡頭下面
    else tl.set(frames[i], { clearProps: 'clipPath,filter' }, at + TIMING.panelReveal);
  });

  // 2. 第四格：長鏡頭本身縮在格子裡，跟著格子一起拉開
  const at4 = TIMING.firstPanelAt + 3 * TIMING.panelGap;
  const expandAt = at4 + TIMING.panelReveal + TIMING.holdBeforeMerge;
  const reveal = { p: 0 };
  tl.add(() => {
    docked = true;
    flicker.play();
  }, at4)
    .set(film, { autoAlpha: 1 }, at4)
    .fromTo(
      reveal,
      { p: 0 },
      {
        p: 1,
        duration: TIMING.panelReveal,
        ease: 'power3.out',
        onStart: () => {
          gsap.set(film, dockVars(0));
        },
        onUpdate: () => {
          gsap.set(film, dockVars(reveal.p));
        },
      },
      at4,
    );

  //    咖啡豆落進壺裡，接著在爐火上冒泡熬煮，一直到轉場
  q(film, '.film-bean').forEach((bean, i) => {
    tl.fromTo(
      bean,
      { x: stove.x + rand(-60, 60), y: -60, rotation: rand(0, 90), opacity: 1 },
      { x: stove.x + rand(-26, 26), y: stove.y - 62, rotation: rand(180, 400), duration: 0.6, ease: 'power2.in' },
      at4 + 0.2 + i * 0.09,
    ).set(bean, { opacity: 0 });
  });
  const boilAt = at4 + 1.2;
  const boilDur = expandAt + TIMING.expand * 0.3 - boilAt;
  tl.to(q(film, '.film-pot-coffee'), { attr: { fill: '#3a1f10' }, duration: 1.4 }, boilAt)
    .fromTo(
      q(film, '.film-bubble'),
      { opacity: 0, y: 0 },
      { opacity: 1, y: -16, duration: 0.35, stagger: { each: 0.12, repeat: Math.ceil(boilDur / 0.35), yoyo: true } },
      boilAt,
    )
    // 重複次數取奇數，結束時剛好回到 0 度，不會蓋掉之後的傾斜
    .to(pot, { r: 1.8, duration: 0.2, yoyo: true, repeat: Math.floor(boilDur / 0.4) * 2 - 1, ease: 'sine.inOut' }, boilAt);

  // 3. 一鏡到底：第四格放大成全螢幕，同時鏡頭拉遠，壺被提起
  tl.addLabel('expand', expandAt)
    .add(() => {
      docked = false;
    }, 'expand')
    .to(q(root, '.intro-title, .panel figcaption, .panel-slate'), { opacity: 0, duration: 0.4 }, 'expand')
    .to(
      panels.slice(0, 3),
      {
        x: (_i, el) => live.getBoundingClientRect().left - (el as Element).getBoundingClientRect().left,
        scale: 0.9,
        opacity: 0,
        duration: 0.9,
        ease: 'power2.in',
        stagger: { each: 0.08, from: 'end' },
      },
      'expand',
    )
    .to(film, { scale: 1, x: 0, y: 0, clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: TIMING.expand, ease: 'power2.inOut' }, 'expand')
    .to(cam, { s: 1, x: 0, y: 0, duration: TIMING.expand, ease: 'power2.inOut' }, 'expand')
    .to(q(root, '.letterbox'), { height: '7vh', duration: TIMING.expand, ease: 'power2.inOut' }, 'expand')
    .fromTo(q(root, '.light-leak'), { opacity: 0 }, { opacity: 0.4, duration: 0.7, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 'expand+=0.2')
    .to(q(film, '.film-flame'), { opacity: 0, duration: 0.6 }, `expand+=${TIMING.expand * 0.4}`)
    .to(
      pot,
      { x: potXFor(0), y: pourY - stove.y, r: tilt, duration: TIMING.expand * 0.7, ease: 'power2.inOut' },
      `expand+=${TIMING.expand * 0.3}`,
    )
    .add(() => {
      flicker.pause();
      loops.forEach((l) => l.pause());
    }, `expand+=${TIMING.expand}`);

  // 4. 連續倒咖啡：壺等速滑過所有字母，字母接連被填滿
  const pourAt = expandAt + TIMING.expand - 0.05;
  const glide = (n - 1) * TIMING.perLetter;
  tl.addLabel('pour', pourAt)
    .set(stream, { opacity: 1 }, 'pour')
    .to(pot, { len: 1, duration: 0.2, ease: 'power1.in' }, 'pour')
    .to(pot, { x: potXFor(n - 1), duration: glide, ease: 'none' }, 'pour+=0.15');
  fills.forEach((fill, i) => {
    const at = pourAt + 0.15 + i * TIMING.perLetter;
    tl.set(splashes[i], { opacity: 1 }, at)
      .fromTo(
        q(splashes[i], '.film-drop'),
        { x: 0, y: 0, opacity: 1 },
        { x: (_k, el) => Number((el as Element).getAttribute('data-d')) * 40, y: -22, opacity: 0, duration: 0.3, ease: 'power2.out' },
        at,
      )
      .to(fill, { y: 0, duration: TIMING.perLetterFill, ease: 'power1.out' }, at);
  });

  // 5. 收尾：咖啡流斷開、壺離場、蒸氣升起，句子逐句浮現，最後出現按鈕
  const endAt = pourAt + 0.15 + glide + 0.1;
  tl.to(pot, { cut: 1, duration: 0.3, ease: 'power1.in' }, endAt)
    .set(stream, { opacity: 0 }, endAt + 0.3)
    .to(pot, { r: 0, x: 1800 - stove.x, y: -260 - stove.y, duration: 0.9, ease: 'power2.in' }, endAt + 0.1)
    .fromTo(
      q(film, '.film-steam'),
      { opacity: 0, y: 30, strokeDasharray: 200, strokeDashoffset: 200 },
      { opacity: 0.45, y: 0, strokeDashoffset: 0, duration: 1.4, stagger: 0.15, ease: 'sine.out' },
      endAt + 0.3,
    )
    .to(
      q(film, '.film-finale-line'),
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.7, ease: 'power2.out' },
      endAt + 0.6,
    )
    .to(q(film, '.film-cta'), { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(2)' })
    .to(q(film, '.film-steam'), { opacity: 0.25, duration: 1 }, '<')
    .add(() => root.classList.add('intro-done'));

  return {
    tl,
    /** 跳到結尾 */
    skip() {
      docked = false;
      tl.progress(1);
      flicker.pause();
      loops.forEach((l) => l.pause());
    },
    kill() {
      window.removeEventListener('resize', onResize);
      tl.kill();
      flicker.kill();
      loops.forEach((l) => l.kill());
    },
  };
}
