import { useEffect, useRef, useState } from 'react';
import { CloudRain, Flame, Moon, Sun } from 'lucide-react';
import { playClick } from '../../utils/sound';
import { SocialIllustration } from '../illustrations/SocialIllustrations';
import type { MiniGameProps } from './types';

export function BongsuSignalSimGame({
  domain,
  isLocked,
  isPaused,
  onScoreAction,
  onMistake,
  onComplete,
}: MiniGameProps) {
  // round 0: day smoke (3 burners), round 1: night fire (1 burner), round 2: storm -> choose pabal -> pabal run
  const [round, setRound] = useState<0 | 1 | 2>(0);
  const [litBurners, setLitBurners] = useState<boolean[]>([false, false, false, false, false]);
  const [pabalStarted, setPabalStarted] = useState(false);
  const [pabalProgress, setPabalProgress] = useState(0);
  const [puddleX, setPuddleX] = useState(110);
  const [jumping, setJumping] = useState(false);
  const [done, setDone] = useState(false);

  const jumpingRef = useRef(false);
  const hitCooldownRef = useRef(0);
  jumpingRef.current = jumping;

  const litCount = litBurners.filter(Boolean).length;

  const toggleBurner = (idx: number) => {
    if (isLocked || round === 2) return;
    playClick();
    setLitBurners((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const handleSendSignal = (mode: 'smoke' | 'fire' | 'pabal') => {
    if (isLocked || done) return;
    playClick();

    if (round === 0) {
      if (mode !== 'smoke' || litCount !== 3) {
        onMistake(
          '낮에는 불빛보다 "연기"가 잘 보이고, 화덕 3개에 불을 붙여야 위급 경보를 제대로 보낼 수 있어요!',
          domain,
          true
        );
        return;
      }
      onScoreAction('맑은 낮 봉수 연기 3줄기 전송!', '산과 산을 이어 위급한 소식을 빠르게 전했어요.', domain);
      setRound(1);
      setLitBurners([false, false, false, false, false]);
      return;
    }

    if (round === 1) {
      if (mode !== 'fire' || litCount !== 1) {
        onMistake(
          '밤에는 연기 대신 어둠을 밝히는 "횃불 불빛" 1개를 올려 평온함을 알려야 해요!',
          domain,
          true
        );
        return;
      }
      onScoreAction('맑은 밤 봉수 횃불 1개 전송!', '밤에는 불빛으로 다음 봉수대에 신호를 보냈어요.', domain);
      setRound(2);
      setLitBurners([false, false, false, false, false]);
      return;
    }

    if (round === 2) {
      if (mode !== 'pabal') {
        onMistake(
          '폭우와 안개가 심할 때는 봉수 연기나 불빛이 전혀 보이지 않아요! 말을 타고 직접 달리는 "파발"을 출동시켜야 해요!',
          domain,
          true
        );
        return;
      }
      onScoreAction('파발마 긴급 전환 성공!', '날씨에 흔들리지 않도록 파발꾼이 직접 문서를 들고 출발합니다!', domain);
      setPabalStarted(true);
    }
  };

  // Pabal puddle scrolling animation
  useEffect(() => {
    if (!pabalStarted || done || isPaused) return;
    const timer = window.setInterval(() => {
      setPuddleX((prev) => {
        const next = prev - 3.6;
        if (next >= 12 && next <= 24 && !jumpingRef.current) {
          const now = Date.now();
          if (now > hitCooldownRef.current) {
            hitCooldownRef.current = now + 1200;
            onMistake('물웅덩이에 빠졌어요! 웅덩이가 오면 "⬆️ 점프" 버튼을 누르세요!', domain, false);
          }
        }
        if (next < -15) return 110;
        return next;
      });
    }, 60);
    return () => window.clearInterval(timer);
  }, [pabalStarted, done, isPaused, domain, onMistake]);

  const handlePabalDash = () => {
    if (done || !pabalStarted) return;
    playClick();
    setPabalProgress((prev) => {
      const next = Math.min(100, prev + 10);
      if (next >= 100) {
        setDone(true);
        onScoreAction('한양 역참 도착!', '폭우 속에서도 파발마가 무사히 긴급 문서를 전했어요!', domain);
        onComplete('봉수 신호 전달과 폭우 속 파발마 긴급 질주까지 모두 완수했습니다!');
      }
      return next;
    });
  };

  const handlePabalJump = () => {
    if (done || !pabalStarted || jumping) return;
    playClick();
    setJumping(true);
    window.setTimeout(() => setJumping(false), 620);
  };

  if (pabalStarted) {
    return (
      <div className="space-y-4 animate-pop">
        <div className="rounded-xl border-2 border-amber-300 bg-amber-50/90 p-3.5 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-amber-800">🐎 파발마 긴급 질주!</div>
            <p className="text-xs sm:text-sm font-bold text-slate-800">
              <strong>이랴! 달리기</strong>를 연타해 전진하고, 물웅덩이(🌊) 앞에서는 <strong>점프</strong>를 누르세요!
            </p>
          </div>
          <span className="rounded-full bg-white border border-amber-300 px-3 py-1 text-xs font-black text-amber-800">
            거리 {pabalProgress}%
          </span>
        </div>

        <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all duration-150"
            style={{ width: `${pabalProgress}%` }}
          />
        </div>

        <div className="relative h-36 sm:h-44 rounded-2xl border-2 border-slate-400 bg-gradient-to-b from-slate-300 to-amber-100 overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 h-10 bg-amber-800/35 border-t-2 border-amber-700/40" />

          <div
            className={`absolute left-[12%] z-20 transition-all duration-150 ${
              jumping ? 'bottom-16 scale-105' : 'bottom-4'
            }`}
          >
            <SocialIllustration id="pabal" className="w-16 h-16 sm:w-20 sm:h-20" />
          </div>

          <div
            className="absolute bottom-3 z-10 text-3xl sm:text-4xl pointer-events-none -translate-x-1/2"
            style={{ left: `${puddleX}%` }}
          >
            🌊
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={done}
            onClick={handlePabalDash}
            className="slant-btn bg-gradient-to-r from-amber-400 to-orange-400 py-4 text-sm sm:text-base font-black text-slate-950 shadow-md"
          >
            <span>🐎 이랴! 달리기 (+10%)</span>
          </button>
          <button
            type="button"
            disabled={done}
            onClick={handlePabalJump}
            className="slant-btn bg-sky-400 py-4 text-sm sm:text-base font-black text-slate-950 shadow-md"
          >
            <span>⬆️ 물웅덩이 점프!</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-pop">
      <div
        className={`rounded-xl border-2 p-4 ${
          round === 0
            ? 'border-amber-300 bg-amber-50/85'
            : round === 1
            ? 'border-indigo-300 bg-indigo-50/85'
            : 'border-rose-300 bg-rose-50/85'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
            {round === 0 ? (
              <>
                <Sun className="h-4 w-4 text-amber-500" /> 상황 ①: 맑은 낮 · 적 출현! (3개 점화)
              </>
            ) : round === 1 ? (
              <>
                <Moon className="h-4 w-4 text-indigo-600" /> 상황 ②: 맑은 밤 · 평온함! (1개 점화)
              </>
            ) : (
              <>
                <CloudRain className="h-4 w-4 text-rose-600" /> 상황 ③: 폭우와 짙은 안개!
              </>
            )}
          </span>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-black text-slate-700">
            점화 {litCount} / 5
          </span>
        </div>
        <p className="text-xs sm:text-sm font-bold text-slate-800">
          {round === 0
            ? '봉수 화덕 5개 중 정확히 3개를 터치해 불을 붙인 뒤, 낮에 알맞은 신호 버튼을 누르세요!'
            : round === 1
            ? '이번엔 맑은 밤! 화덕 1개만 터치해 불을 붙인 뒤, 밤에 알맞은 신호 버튼을 누르세요!'
            : '갑자기 비와 안개가 쏟아져 산 위 연기도 불빛도 보이지 않습니다! 어떤 통신수단으로 바꿔야 할까요?'}
        </p>
      </div>

      {/* 5 Clickable Bongsu Burners */}
      <div className="grid grid-cols-5 gap-2 rounded-2xl border-2 border-slate-300 bg-gradient-to-b from-sky-100 to-emerald-100 p-4">
        {litBurners.map((lit, idx) => (
          <button
            key={idx}
            type="button"
            disabled={isLocked || round === 2}
            onClick={() => toggleBurner(idx)}
            className={`h-20 sm:h-24 rounded-xl border-2 flex flex-col items-center justify-center transition ${
              round === 2
                ? 'border-slate-300 bg-slate-200/70 opacity-60 cursor-not-allowed'
                : lit
                ? 'border-orange-500 bg-orange-100 shadow-md scale-105 cursor-pointer'
                : 'border-slate-300 bg-white/85 hover:border-amber-400 cursor-pointer'
            }`}
          >
            <span className="text-2xl sm:text-3xl">
              {round === 2 ? '🌧️' : lit ? (round === 0 ? '💨' : '🔥') : '🪨'}
            </span>
            <span className="text-[11px] font-black text-slate-700 mt-1">
              {idx + 1}번 화덕
            </span>
          </button>
        ))}
      </div>

      {/* Transmit Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          disabled={isLocked}
          onClick={() => handleSendSignal('smoke')}
          className="slant-btn border-2 border-amber-300 bg-amber-50 py-3 text-xs sm:text-sm font-black text-amber-900"
        >
          <span>☁️ 낮: 연기 피우기</span>
        </button>
        <button
          type="button"
          disabled={isLocked}
          onClick={() => handleSendSignal('fire')}
          className="slant-btn border-2 border-indigo-300 bg-indigo-50 py-3 text-xs sm:text-sm font-black text-indigo-900"
        >
          <span className="inline-flex items-center gap-1">
            <Flame className="h-4 w-4" /> 밤: 횃불 비추기
          </span>
        </button>
        <button
          type="button"
          disabled={isLocked}
          onClick={() => handleSendSignal('pabal')}
          className="slant-btn border-2 border-teal-400 bg-teal-50 py-3 text-xs sm:text-sm font-black text-teal-900"
        >
          <span>🐎 파발마 출동 전환!</span>
        </button>
      </div>
    </div>
  );
}
