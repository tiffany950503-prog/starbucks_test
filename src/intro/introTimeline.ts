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
  merge: 0.8,
  expand: 1.4,
  perLetterMove: 0.22,
  perLetterFill: 0.42,
};

const q = (root: Element, sel: string) => Array.from(root.querySelectorAll<SVGElement | HTMLElement>(sel));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

// ── 四格各自循環的小動畫 ──────────────────────────────────────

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

function loopNames(panel: Element) {
  const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.2 });
  const name = q(panel, '.p4-name');
  const windows = q(panel, '.p4-window');
  tl.set(name, { strokeDasharray: 420, strokeDashoffset: 420, fill: 'transparent' })
    .set(windows, { fill: '#3b2b20' })
    .set(q(panel, '.p4-heart'), { opacity: 0 })
    .fromTo(q(panel, '.p4-marker'), { x: 108, y: 98 }, { x: 196, y: 104, duration: 1.4, ease: 'none' }, 0)
    .to(name, { strokeDashoffset: 0, duration: 1.4, ease: 'none' }, 0)
    .to(name, { fill: '#1e3932', duration: 0.3 })
    .to(q(panel, '.p4-heart'), { opacity: 1, duration: 0.3 }, '<')
    .to(windows, { fill: '#f4c97a', duration: 0.15, stagger: { each: 0.09, from: 'random' } });
  return tl;
}

const panelLoops = [loopBeans, loopEspresso, loopThirdPlace, loopNames];

// ── 長鏡頭 ──────────────────────────────────────────────────

function buildFilm(film: Element) {
  const camera = film.querySelector('.film-camera')!;
  const potWrap = film.querySelector('.film-pot-wrap')!;
  const stream = film.querySelector('.film-stream')!;
  const fills = q(film, '.film-fill');
  const splash = film.querySelector('.film-splash')!;
  const { stove, spout, pourY, fillTop, fillHeight, tilt } = FILM;

  // 鏡頭一開始推近在爐子上
  const cam = { s: 1.8, x: 800 - stove.x * 1.8, y: 400 - stove.y * 1.8 };
  // 壺的位置（相對爐子）、角度、咖啡流的長度與截斷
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
  render();

  /** 傾斜後壺嘴要對準第 i 個字母時，壺的 x */
  const tiltRad = (tilt * Math.PI) / 180;
  const spoutDx = spout.x * Math.cos(tiltRad) - spout.y * Math.sin(tiltRad);
  const potXFor = (i: number) => letterCenter(i) - stove.x - spoutDx;

  gsap.set(fills, { y: fillHeight });
  gsap.set(q(film, '.film-finale-line, .film-cta'), { opacity: 0, y: 16 });

  // 火焰一直閃（不放進主時間軸，避免無限長）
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
  tl.add(() => flicker.play(), 0);

  // 1. 咖啡豆落進壺裡
  q(film, '.film-bean').forEach((bean, i) => {
    tl.fromTo(
      bean,
      { x: stove.x + rand(-60, 60), y: -60, rotation: rand(0, 90), opacity: 1 },
      { x: stove.x + rand(-26, 26), y: stove.y - 62, rotation: rand(180, 400), duration: 0.6, ease: 'power2.in' },
      i * 0.09,
    ).set(bean, { opacity: 0 });
  });

  // 2. 熬煮：冒泡、壺輕輕晃
  tl.addLabel('boil', 1.1)
    .to(q(film, '.film-pot-coffee'), { attr: { fill: '#3a1f10' }, duration: 1.4 }, 'boil')
    .fromTo(
      q(film, '.film-bubble'),
      { opacity: 0, y: 0 },
      { opacity: 1, y: -16, duration: 0.35, stagger: { each: 0.1, repeat: 3, yoyo: true } },
      'boil',
    )
    .to(pot, { r: 2.5, duration: 0.12, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 'boil');

  // 3. 鏡頭拉遠，壺被提起、傾斜到第一個字母上方
  tl.addLabel('pull', 'boil+=1.5')
    .to(cam, { s: 1, x: 0, y: 0, duration: 1.6, ease: 'power2.inOut' }, 'pull')
    .to(q(film, '.film-flame'), { opacity: 0, duration: 0.5 }, 'pull')
    .add(() => flicker.pause(), 'pull+=0.5')
    .to(pot, { x: potXFor(0), y: pourY - stove.y, r: tilt, duration: 1.3, ease: 'power2.inOut' }, 'pull+=0.3');

  // 4. 倒咖啡：一個字母一個字母填滿
  tl.addLabel('pour')
    .set(stream, { opacity: 1 }, 'pour')
    .to(pot, { len: 1, duration: 0.3, ease: 'power1.in' }, 'pour');
  fills.forEach((fill, i) => {
    if (i > 0) tl.to(pot, { x: potXFor(i), duration: TIMING.perLetterMove, ease: 'power1.inOut' });
    tl.set(splash, { attr: { transform: `translate(${letterCenter(i)} 0)` }, opacity: 1 })
      .fromTo(
        q(splash, '.film-drop'),
        { x: 0, y: 0, opacity: 1 },
        { x: (_k, el) => Number((el as Element).getAttribute('data-d')) * 46, y: -26, opacity: 0, duration: 0.35, ease: 'power2.out' },
        '<',
      )
      .to(fill, { y: 0, duration: TIMING.perLetterFill, ease: 'power1.out' }, '<');
  });

  // 5. 收尾：咖啡流斷開，壺離場，蒸氣升起
  tl.to(pot, { cut: 1, duration: 0.35, ease: 'power1.in' })
    .set(stream, { opacity: 0 })
    .to(pot, { r: 0, x: 1800 - stove.x, y: -260 - stove.y, duration: 1, ease: 'power2.in' }, '<')
    .fromTo(
      q(film, '.film-steam'),
      { opacity: 0, y: 30, strokeDasharray: 200, strokeDashoffset: 200 },
      { opacity: 0.45, y: 0, strokeDashoffset: 0, duration: 1.4, stagger: 0.18, ease: 'sine.out' },
      '-=0.4',
    );

  // 6. 品牌句子逐句浮現，最後出現按鈕
  tl.addLabel('words', '-=0.6').to(
    q(film, '.film-finale-line'),
    { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.75, ease: 'power2.out' },
    'words',
  );
  tl.to(q(film, '.film-cta'), { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(2)' }).to(
    q(film, '.film-steam'),
    { opacity: 0.25, duration: 1 },
    '<',
  );

  return { tl, flicker };
}

// ── 主時間軸 ────────────────────────────────────────────────

export function buildIntro(root: HTMLElement) {
  const panels = q(root, '.panel');
  const frames = q(root, '.panel-frame');
  const film = root.querySelector<HTMLElement>('.film')!;
  const loops = panels.map((p, i) => panelLoops[i](p));
  const { tl: filmTl, flicker } = buildFilm(film);

  gsap.set(panels, { opacity: 0 });
  gsap.set(frames, { clipPath: 'inset(0% 100% 0% 0%)' });
  gsap.set(q(root, '.panel figcaption > *'), { opacity: 0, y: 10 });
  gsap.set(film, { autoAlpha: 0 });
  gsap.set(q(film, '.film-finale-line'), { filter: 'blur(6px)' });

  const tl = gsap.timeline();
  tl.from(q(root, '.intro-title'), { opacity: 0, letterSpacing: '0.6em', duration: 1 }, 0);

  // 四格從左到右一格一格出現（像拉開底片）
  panels.forEach((panel, i) => {
    const at = TIMING.firstPanelAt + i * TIMING.panelGap;
    tl.set(panel, { opacity: 1 }, at)
      .to(frames[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: TIMING.panelReveal, ease: 'power3.out' }, at)
      .fromTo(frames[i], { filter: 'brightness(2.2)' }, { filter: 'brightness(1)', duration: 0.5 }, at)
      .to(q(panel, 'figcaption > *'), { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, at + 0.3)
      .add(() => loops[i].play(), at);
  });

  // 停 3 秒後，前三格滑進第四格，第四格放大成長鏡頭
  const mergeAt = TIMING.firstPanelAt + 3 * TIMING.panelGap + TIMING.panelReveal + TIMING.holdBeforeMerge;
  const last = panels[panels.length - 1];
  tl.addLabel('merge', mergeAt)
    .to(q(root, '.intro-title'), { opacity: 0, duration: 0.4 }, 'merge')
    .to(q(root, '.panel figcaption'), { opacity: 0, duration: 0.4 }, 'merge')
    .to(
      panels.slice(0, -1),
      {
        x: (_i, el) => last.getBoundingClientRect().left - (el as Element).getBoundingClientRect().left,
        y: (_i, el) => last.getBoundingClientRect().top - (el as Element).getBoundingClientRect().top,
        scale: 0.85,
        opacity: 0,
        duration: TIMING.merge,
        ease: 'power2.in',
        stagger: { each: 0.08, from: 'end' },
      },
      'merge',
    )
    .addLabel('expand')
    // 電影快門：黑一下
    .fromTo(q(root, '.shutter'), { opacity: 0 }, { opacity: 1, duration: 0.06, yoyo: true, repeat: 1 }, 'expand')
    .add(() => {
      // 讓整個長鏡頭先縮小、置中在第四格裡，再放大到全螢幕
      const r = frames[frames.length - 1].getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const s = Math.max(r.width / vw, r.height / vh);
      const insetX = Math.max(0, (vw - r.width / s) / 2);
      const insetY = Math.max(0, (vh - r.height / s) / 2);
      gsap.set(film, {
        autoAlpha: 1,
        transformOrigin: '0 0',
        scale: s,
        x: r.left + r.width / 2 - (vw * s) / 2,
        y: r.top + r.height / 2 - (vh * s) / 2,
        clipPath: `inset(${insetY}px ${insetX}px ${insetY}px ${insetX}px round ${4 / s}px)`,
      });
    }, 'expand')
    .to(
      film,
      { scale: 1, x: 0, y: 0, clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: TIMING.expand, ease: 'power3.inOut' },
      'expand+=0.02',
    )
    .to(q(root, '.storyboard'), { opacity: 0, duration: 0.4 }, 'expand+=0.3')
    .fromTo(q(root, '.light-leak'), { opacity: 0 }, { opacity: 0.85, duration: 0.45, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 'expand+=0.2')
    .to(q(root, '.letterbox'), { height: '7vh', duration: TIMING.expand, ease: 'power3.inOut' }, 'expand')
    .add(() => loops.forEach((l) => l.pause()), `expand+=${TIMING.expand}`)
    .add(filmTl, 'expand+=0.5');

  tl.add(() => root.classList.add('intro-done'));

  return {
    tl,
    /** 跳到結尾 */
    skip() {
      tl.progress(1);
      loops.forEach((l) => l.pause());
      flicker.pause();
    },
    kill() {
      tl.kill();
      filmTl.kill();
      flicker.kill();
      loops.forEach((l) => l.kill());
    },
  };
}

