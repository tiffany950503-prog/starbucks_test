import { useState } from 'react';
import type { Answers, Recommendation } from './data/types';
import LogicTestPage from './dev/LogicTestPage';
import Intro from './intro/Intro';
import { recommend } from './lib/recommend';
import Quiz from './quiz/Quiz';
import ResultPreview from './result/ResultPreview';

type Stage = 'intro' | 'quiz' | 'result';

const params = new URLSearchParams(window.location.search);
/** ?debug 打開邏輯測試頁；?start=quiz 可跳過開場直接從題目開始 */
const DEBUG = params.has('debug');
const START = (params.get('start') as Stage | null) ?? 'intro';

export default function App() {
  const [stage, setStage] = useState<Stage>(START === 'quiz' ? 'quiz' : 'intro');
  const [rec, setRec] = useState<Recommendation | null>(null);

  if (DEBUG) return <LogicTestPage />;

  const finishQuiz = (answers: Answers) => {
    // 推薦只算一次，之後的製作動畫和結果頁都用同一個結果
    setRec(recommend(answers));
    setStage('result');
    window.scrollTo(0, 0);
  };

  switch (stage) {
    case 'intro':
      return <Intro onEnter={() => setStage('quiz')} />;
    case 'quiz':
      return <Quiz onDone={finishQuiz} />;
    case 'result':
      return <ResultPreview rec={rec!} onRestart={() => setStage('quiz')} />;
  }
}
