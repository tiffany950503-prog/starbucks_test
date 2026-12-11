import { useState } from 'react';
import Brew from './brew/Brew';
import { drinkById } from './data/drinks';
import type { Answers, ExamType, Recommendation } from './data/types';
import LogicTestPage from './dev/LogicTestPage';
import Intro from './intro/Intro';
import { buildReason, recommend } from './lib/recommend';
import Quiz from './quiz/Quiz';
import Collage from './result/Collage';

type Stage = 'intro' | 'quiz' | 'brew' | 'result';

const params = new URLSearchParams(window.location.search);
/**
 * 開發用網址參數：
 * ?debug                          邏輯測試頁
 * ?start=quiz                     跳過開場，直接從題目開始
 * ?start=brew&drink=<id>&pumps=2  直接看某杯飲品的製作動畫
 * ?start=result&drink=<id>        直接看某杯飲品的拼貼結果頁（加 &night 看深夜提醒）
 */
const DEBUG = params.has('debug');
const START = (params.get('start') as Stage | null) ?? 'intro';

function previewRec(): Recommendation | null {
  const drink = drinkById(params.get('drink') ?? 'black-tea-latte');
  if ((START !== 'brew' && START !== 'result') || !drink) return null;
  const pumps = Math.max(0, Math.min(3, Number(params.get('pumps') ?? 2)));
  const answers: Answers = {
    exam: 'final',
    daysLeft: '1-3',
    timeSlot: params.get('night') !== null ? 'lateNight' : 'afternoon',
    energy: 40,
    mood: 'tired',
    sleep: '6-8',
    sweetness: 2,
    caffeine: 'full',
  };
  const base = recommend(answers);
  return { ...base, drink, pumps, reason: buildReason(drink, answers) };
}

export default function App() {
  const [rec, setRec] = useState<Recommendation | null>(previewRec);
  const [exam, setExam] = useState<ExamType>('final');
  const [stage, setStage] = useState<Stage>(() => {
    if (START === 'quiz') return 'quiz';
    if ((START === 'brew' || START === 'result') && rec) return START;
    return 'intro';
  });

  if (DEBUG) return <LogicTestPage />;

  const finishQuiz = (answers: Answers) => {
    // 推薦只算一次，之後的製作動畫和結果頁都用同一個結果
    setRec(recommend(answers));
    setExam(answers.exam);
    setStage('brew');
    window.scrollTo(0, 0);
  };

  switch (stage) {
    case 'intro':
      return <Intro onEnter={() => setStage('quiz')} />;
    case 'quiz':
      return <Quiz onDone={finishQuiz} />;
    case 'brew':
      return (
        <Brew
          rec={rec!}
          onDone={() => {
            setStage('result');
            window.scrollTo(0, 0);
          }}
        />
      );
    case 'result':
      return <Collage rec={rec!} exam={exam} onRestart={() => setStage('quiz')} onReplay={() => setStage('brew')} />;
  }
}
