import { useEffect, useState } from 'react';
import { Timer, Lightbulb, CheckCircle2 } from 'lucide-react';
import { BACKGROUNDS, CHARACTERS, TUTORIAL_QUESTIONS } from '../data/episodes';
import { COOLDOWN_MS } from '../utils/scoring';
import { playClick, playCooldownReady, playCorrect, playWrong } from '../utils/sound';
import { fireConfetti } from '../utils/confetti';

interface TutorialScreenProps {
  onComplete: () => void;
  onStartEpisodeOne: () => void;
}

export function TutorialScreen({ onComplete, onStartEpisodeOne }: TutorialScreenProps) {
  const [qIdx, setQIdx] = useState(0);
  const [cooldownMs, setCooldownMs] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong'; text: string } | null>(
    null
  );
  const [done, setDone] = useState(false);

  const harin = CHARACTERS.harin;
  const q = TUTORIAL_QUESTIONS[qIdx];

  useEffect(() => {
    if (cooldownMs <= 0) return;
    const t = window.setInterval(() => {
      setCooldownMs((prev) => {
        if (prev <= 100) {
          playCooldownReady();
          return 0;
        }
        return prev - 100;
      });
    }, 100);
    return () => window.clearInterval(t);
  }, [cooldownMs > 0]);

  const isLocked = cooldownMs > 0 || feedback?.type === 'correct' || done;

  const handleAnswer = (idx: number) => {
    if (isLocked || !q) return;
    if (idx === q.correctIndex) {
      playCorrect(1);
      setFeedback({ type: 'correct', text: q.explanation });
      if (qIdx + 1 >= TUTORIAL_QUESTIONS.length) {
        fireConfetti();
        setDone(true);
        onComplete();
      }
    } else {
      playWrong();
      setCooldownMs(COOLDOWN_MS);
      setFeedback({ type: 'wrong', text: `하린의 힌트: ${q.hint}` });
    }
  };

  const handleNext = () => {
    playClick();
    setFeedback(null);
    setQIdx((i) => i + 1);
  };

  return (
    <section className="space-y-4">
      <div className="scene-backdrop-wrap cyber-panel cyber-panel-violet p-4 sm:p-6">
        <div
          className="scene-backdrop-bg"
          style={{ backgroundImage: `url('${BACKGROUNDS.timebase.img}')` }}
        />

        <div className="relative z-10 grid gap-5 md:grid-cols-12 items-end">
          <div className="md:col-span-4 flex flex-col items-center justify-end pt-1">
            <img
              src={done ? harin.sprites.cheer : harin.sprites.base}
              alt="하린"
              className="h-[160px] sm:h-[250px] md:h-[310px] w-auto object-contain object-bottom drop-shadow-[0_12px_20px_rgba(13,148,136,0.28)] anim-enter vn-idle-breathe"
            />
            <span className="-mt-2 slant-badge bg-teal-600 px-3.5 py-0.5 text-xs font-black text-white shadow-md">
              <span>ANALYST · 하린</span>
            </span>
          </div>

          <div className="md:col-span-8 space-y-3.5">
            <div>
              <span className="text-[11px] sm:text-xs font-black tracking-widest text-teal-700 uppercase">
                시간여행 본부 · 30초 속성 브리핑
              </span>
              <h2 className="mt-1 text-lg sm:text-2xl font-black text-slate-900">
                첫 사건 출동 전, 교통과 통신 뜻부터 짚고 가자!
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                안녕! 난 시간여행 특파원의 기록가 하린이야. 이번 작전에서는{' '}
                <strong>아무거나 막 누르면 3.0초 잠금과 큰 감점</strong>이 걸리니, 아래 설명을 보고 천천히 맞혀 보자!
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-teal-200 bg-white/90 p-3.5 shadow-xs">
              <div className="flex items-start gap-2.5">
                <span className="text-2xl">🚄</span>
                <div>
                  <div className="text-xs sm:text-sm font-black text-sky-700">교통 · 사람과 물건의 이동</div>
                  <div className="text-[11px] sm:text-xs text-slate-600">
                    사람이 이동하거나 물건을 옮기는 것
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-2xl">📱</span>
                <div>
                  <div className="text-xs sm:text-sm font-black text-teal-700">통신 · 소식과 정보의 전달</div>
                  <div className="text-[11px] sm:text-xs text-slate-600">
                    소식이나 정보를 주고받는 것
                  </div>
                </div>
              </div>
            </div>

            {q && (
              <div
                className={`rounded-xl border-2 p-4 space-y-3 bg-white/95 shadow-sm ${
                  done ? 'border-emerald-400' : 'border-sky-300'
                }`}
              >
                <div className="text-sm sm:text-base font-black text-slate-900">{q.prompt}</div>

                {cooldownMs > 0 && (
                  <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 flex items-center gap-2">
                    <Timer className="h-4 w-4 animate-spin" />
                    <span>
                      연타 방지 잠금 중! {(cooldownMs / 1000).toFixed(1)}초 동안 힌트를 읽어 보세요.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  {q.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleAnswer(idx)}
                      className={`slant-btn border-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-left ${
                        isLocked
                          ? 'border-slate-200 bg-slate-100 text-slate-400'
                          : 'border-sky-300 bg-sky-50/70 text-slate-800 hover:bg-sky-100'
                      }`}
                    >
                      <span>
                        <strong className="text-sky-600 mr-1">{idx + 1}.</strong>
                        {opt}
                      </span>
                    </button>
                  ))}
                </div>

                {feedback && (
                  <div
                    className={`rounded-lg border p-3 text-xs sm:text-sm font-bold flex items-start gap-2 ${
                      feedback.type === 'correct'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-amber-300 bg-amber-50 text-rose-700'
                    }`}
                  >
                    {feedback.type === 'correct' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                    ) : (
                      <Lightbulb className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                    )}
                    <span className="flex-1">{feedback.text}</span>
                  </div>
                )}

                {(done || feedback?.type === 'correct') && (
                  <div className="sticky bottom-2 z-20 flex justify-end pt-1">
                    {done ? (
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onStartEpisodeOne();
                        }}
                        className="slant-btn glow-cyan bg-gradient-to-r from-emerald-400 to-sky-400 px-5 py-2.5 text-xs sm:text-sm font-black text-slate-950 shadow-xl w-full sm:w-auto"
                      >
                        <span>완벽해! 에피소드 1 출동 ▶</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="slant-btn bg-teal-500 px-5 py-2.5 text-xs sm:text-sm font-black text-white shadow-xl w-full sm:w-auto"
                      >
                        <span>다음 워밍업 질문 ▶</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
