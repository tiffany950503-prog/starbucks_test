import { useEffect, useRef, useState } from 'react';
import type { ExamType, Recommendation } from '../data/types';
import StoryCard from './StoryCard';
import { download, renderCard, shareOrDownload } from './saveImage';

type State = { kind: 'idle' } | { kind: 'rendering' } | { kind: 'ready'; blob: Blob; url: string } | { kind: 'error' };

/** 「存成圖片」按鈕 + 預覽彈窗。卡片只在產圖的時候才放進畫面外。 */
export default function SaveCard({ rec, exam }: { rec: Recommendation; exam: ExamType }) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [toast, setToast] = useState('');
  const card = useRef<HTMLDivElement>(null);
  // 檔名用英數字：有些瀏覽器遇到中文檔名會直接改成 "download"
  const filename = `exam-brew-${rec.drink.id}.png`;
  const canShare = typeof navigator !== 'undefined' && !!navigator.canShare;

  useEffect(() => {
    if (state.kind !== 'rendering') return;
    let alive = true;
    // 等卡片（和裡面的飲料照片）畫好兩個影格再拍
    requestAnimationFrame(() =>
      requestAnimationFrame(async () => {
        try {
          const blob = await renderCard(card.current!);
          if (alive) setState({ kind: 'ready', blob, url: URL.createObjectURL(blob) });
        } catch (e) {
          console.error(e);
          if (alive) setState({ kind: 'error' });
        }
      }),
    );
    return () => {
      alive = false;
    };
  }, [state.kind]);

  useEffect(() => {
    if (state.kind === 'ready') return () => URL.revokeObjectURL(state.url);
  }, [state]);

  useEffect(() => {
    if (state.kind === 'idle') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setState({ kind: 'idle' });
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.kind]);

  const share = async () => {
    if (state.kind !== 'ready') return;
    const r = await shareOrDownload(state.blob, filename);
    if (r === 'downloaded') setToast('已下載到你的裝置 ✓');
  };

  return (
    <>
      <button type="button" className="back save-btn" onClick={() => setState({ kind: 'rendering' })}>
        ⤓ 存成圖片
      </button>

      {state.kind === 'rendering' && (
        <div className="card-stage" aria-hidden="true">
          <StoryCard ref={card} rec={rec} exam={exam} />
        </div>
      )}

      {state.kind !== 'idle' && (
        <div className="save-modal" role="dialog" aria-modal="true" aria-label="存成圖片" onClick={(e) => e.target === e.currentTarget && setState({ kind: 'idle' })}>
          {state.kind === 'rendering' && <p className="loading">正在幫你貼拼貼…</p>}
          {state.kind === 'error' && <p className="loading">圖片產生失敗了，再試一次看看？</p>}
          {state.kind === 'ready' && (
            <>
              <img src={state.url} alt={`${rec.drink.name} 的限動卡`} />
              <p className="hint">{toast || '手機也可以長按圖片儲存'}</p>
              <div className="save-actions">
                {canShare && (
                  <button type="button" className="next-btn" onClick={share}>
                    分享 / 存到相簿
                  </button>
                )}
                <button
                  type="button"
                  className={canShare ? 'back' : 'next-btn'}
                  onClick={() => {
                    download(state.blob, filename);
                    setToast('已下載到你的裝置 ✓');
                  }}
                >
                  下載 PNG
                </button>
              </div>
            </>
          )}
          <button type="button" className="back close-btn" onClick={() => setState({ kind: 'idle' })}>
            關閉
          </button>
        </div>
      )}
    </>
  );
}
