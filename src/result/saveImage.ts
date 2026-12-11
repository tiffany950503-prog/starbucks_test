/** 把 "U+4E00-4FFF, U+20" 這類 unicode-range 拆成 [起, 迄] */
function parseRanges(range: string): [number, number][] {
  if (!range) return [[0, 0x10ffff]];
  return range.split(',').map((part) => {
    const p = part.trim().replace(/^U\+/i, '');
    if (p.includes('?')) return [parseInt(p.replace(/\?/g, '0'), 16), parseInt(p.replace(/\?/g, 'F'), 16)];
    const [a, b] = p.split('-');
    return [parseInt(a, 16), parseInt(b ?? a, 16)];
  });
}

async function toDataUrl(url: string) {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

/**
 * html-to-image 預設會把網頁上「所有」字型都抓下來內嵌，
 * 中文字型被 Google Fonts 切成上百個小檔，會非常慢。
 * 這裡只挑出卡片上真的用到的字所在的那幾個檔。
 */
async function buildFontCSS(node: HTMLElement) {
  const text = node.textContent ?? '';
  const codes = new Set([...text].map((c) => c.codePointAt(0)!));
  // 英數字跟標點一定要有
  for (let c = 0x20; c < 0x7f; c++) codes.add(c);

  const rules: CSSFontFaceRule[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let list: CSSRuleList;
    try {
      list = sheet.cssRules;
    } catch {
      continue; // 讀不到的跨網域樣式表（沒有 crossorigin）就跳過
    }
    for (const rule of Array.from(list)) {
      if (rule instanceof CSSFontFaceRule) rules.push(rule);
    }
  }

  const used = rules.filter((r) => {
    const ranges = parseRanges(r.style.getPropertyValue('unicode-range'));
    for (const c of codes) if (ranges.some(([a, b]) => c >= a && c <= b)) return true;
    return false;
  });

  const css = await Promise.all(
    used.map(async (r) => {
      const src = r.style.getPropertyValue('src');
      const m = src.match(/url\(["']?([^"')]+)["']?\)/);
      if (!m) return '';
      try {
        const data = await toDataUrl(new URL(m[1], r.parentStyleSheet?.href ?? location.href).href);
        return r.cssText.replace(m[0], `url(${data})`);
      } catch {
        return '';
      }
    }),
  );
  return css.join('\n');
}

const isWebKit = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);

/** 把卡片轉成 1080×1920 的 PNG */
export async function renderCard(node: HTMLElement): Promise<Blob> {
  // 存圖套件只在按下按鈕時才載入，不拖慢首頁
  const { toBlob } = await import('html-to-image');
  await document.fonts.ready;
  const fontEmbedCSS = await buildFontCSS(node);
  const opts = {
    pixelRatio: 3,
    width: 360,
    height: 640,
    cacheBust: false,
    fontEmbedCSS,
    backgroundColor: '#f7f1e5',
  };
  // Safari 第一次畫常常會漏掉字型或圖，先空跑一次
  if (isWebKit) await toBlob(node, opts);
  const blob = await toBlob(node, opts);
  if (!blob) throw new Error('render failed');
  return blob;
}

/** 手機上叫出分享選單（可以直接分享到 IG 限動），不支援就下載 */
export async function shareOrDownload(blob: Blob, filename: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: '期末救星特調' });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled';
      // 其他錯誤就退回下載
    }
  }
  download(blob, filename);
  return 'downloaded';
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
