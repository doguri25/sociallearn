import { useEffect, useState } from 'react';
import { Eye, Headphones, ShieldCheck, Smartphone } from 'lucide-react';
import { playClick } from '../../utils/sound';
import { SocialIllustration } from '../illustrations/SocialIllustrations';
import type { MiniGameProps } from './types';

const SCENARIOS = [
  {
    id: 'cw-1',
    title: '1차 횡단: 학교 앞 횡단보도',
    subtitle: '스마트폰과 이어폰을 모두 끄고, 초록불일 때 건너세요!',
    illustration: 'crosswalk' as const,
  },
  {
    id: 'cw-2',
    title: '2차 횡단: 휠체어 친구 지우와 함께!',
    subtitle: '저상버스를 타러 건너는 길! 신호가 바뀌기 전, 안전 준비 후 건너세요!',
    illustration: 'lowfloor' as const,
  },
  {
    id: 'cw-3',
    title: '3차 횡단: 바쁜 하굣길 교차로',
    subtitle: '자동차가 멈추고 초록불이 켜질 때까지 기다린 뒤 좌우를 살펴 건너세요!',
    illustration: 'crosswalk' as const,
  },
];

export function CrosswalkTimingGame({
  domain,
  isPaused,
  onScoreAction,
  onMistake,
  onComplete,
}: MiniGameProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [phoneOn, setPhoneOn] = useState(true);
  const [earphoneOn, setEarphoneOn] = useState(true);
  const [isGreen, setIsGreen] = useState(false);
  const [carX, setCarX] = useState(110); // 0..100 passing across crosswalk during red
  const [finished, setFinished] = useState(false);

  // Alternate traffic signal: 4.5s red (car passes) -> 4.0s green (car stops)
  useEffect(() => {
    if (isPaused || finished) return;
    let tick = 0;
    const interval = window.setInterval(() => {
      tick = (tick + 1) % 85; // 8.5s cycle
      const greenNow = tick >= 45;
      setIsGreen(greenNow);
      if (!greenNow) {
        // car crosses during tick 5..40
        const progress = ((tick - 5) / 35) * 120 - 10;
        setCarX(tick < 5 ? -15 : tick > 40 ? 115 : progress);
      } else {
        setCarX(-20);
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPaused, finished]);

  const cur = SCENARIOS[stepIdx];
  if (!cur) return null;

  const carInZone = carX > 15 && carX < 85;

  const handleCross = () => {
    if (finished) return;
    playClick();

    if (phoneOn || earphoneOn) {
      onMistake(
        '잠깐! 걸으면서 스마트폰을 보거나 이어폰을 끼고 있으면 다가오는 차 소리를 못 들어 위험해요! 먼저 아래 버튼으로 끄고 빼세요.',
        domain,
        false
      );
      return;
    }

    if (!isGreen || carInZone) {
      onMistake(
        '위험해요! 아직 빨간불이거나 자동차가 지나가고 있어요. 신호등이 초록불로 바뀔 때까지 기다리세요!',
        domain,
        false
      );
      return;
    }

    onScoreAction(
      `${cur.title} 안전 통과!`,
      '스마트폰·이어폰을 멈추고 초록불에 좌우를 살피며 안전하게 건넜어요!',
      domain
    );

    if (stepIdx + 1 < SCENARIOS.length) {
      setStepIdx((i) => i + 1);
      // Reset habits to tempt player into remembering safety check each round!
      setPhoneOn(true);
      setEarphoneOn(true);
    } else {
      setFinished(true);
      onComplete('3단계 교통안전 수칙을 모두 지켜 지우와 함께 안전하게 건넜습니다!');
    }
  };

  return (
    <div className="space-y-4 animate-pop">
      <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/85 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-black text-emerald-800 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            {cur.title} ({stepIdx + 1} / {SCENARIOS.length})
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">{cur.subtitle}</p>
        </div>
      </div>

      {/* Interactive Crosswalk Viewport */}
      <div
        className="relative rounded-2xl border-2 border-slate-300 bg-cover bg-center p-3.5 sm:p-4 overflow-hidden shadow-sm"
        style={{ backgroundImage: "url('./assets/img/scenes/sim-crosswalk.webp')" }}
      >
        <div className="relative z-10 flex items-center justify-between mb-2.5">
          {/* Traffic Signal */}
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3.5 py-1.5 shadow-md">
            <span
              className={`h-5 w-5 rounded-full transition ${
                !isGreen ? 'bg-rose-500 shadow-[0_0_12px_#f43f5e]' : 'bg-slate-700'
              }`}
            />
            <span
              className={`h-5 w-5 rounded-full transition ${
                isGreen ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]' : 'bg-slate-700'
              }`}
            />
            <span className="text-xs font-black text-white ml-1">
              {isGreen ? '초록불! 건너도 돼요' : '빨간불! 정지!'}
            </span>
          </div>

          <span className="rounded-lg bg-white/90 border border-slate-300 px-2.5 py-1 text-[11px] font-black text-slate-700">
            안전 체크: {!phoneOn && !earphoneOn ? '🟢 준비 완료' : '🔴 스마트폰/이어폰 확인!'}
          </span>
        </div>

        {/* Road & Crosswalk */}
        <div className="relative h-28 sm:h-32 rounded-xl bg-slate-800/35 backdrop-blur-[0.5px] flex items-center justify-center overflow-hidden border-2 border-white/60">
          {/* Zebra Stripes */}
          <div className="grid grid-cols-6 gap-2 w-4/5 h-full py-2">
            {[0, 1, 2, 3, 4, 5].map((stripe) => (
              <div key={stripe} className="bg-white/85 rounded-xs" />
            ))}
          </div>

          {/* Passing Car during Red */}
          {carX > -15 && carX < 115 && (
            <div
              className="absolute top-1/2 -translate-y-1/2 z-20 transition-none"
              style={{ left: `${carX}%` }}
            >
              <SocialIllustration id="car" className="w-16 h-16 sm:w-20 sm:h-20" />
            </div>
          )}

          <div className="absolute left-3 bottom-2 z-10 flex items-center gap-1.5 rounded-lg bg-white/90 px-2 py-1 text-xs font-black text-slate-800 shadow">
            <SocialIllustration id={cur.illustration} className="w-8 h-8" />
            <span>대기 중</span>
          </div>
        </div>
      </div>

      {/* 1. Safety Gear Toggle Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            playClick();
            setPhoneOn((p) => !p);
          }}
          className={`slant-btn border-2 p-3 rounded-xl text-xs sm:text-sm font-black ${
            phoneOn
              ? 'border-rose-400 bg-rose-50 text-rose-800 animate-pulse'
              : 'border-emerald-400 bg-emerald-50 text-emerald-800'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Smartphone className="h-4 w-4" />
            {phoneOn ? '📱 스마트폰 끄기 (켜짐)' : '✓ 스마트폰 주머니에 넣음'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            playClick();
            setEarphoneOn((e) => !e);
          }}
          className={`slant-btn border-2 p-3 rounded-xl text-xs sm:text-sm font-black ${
            earphoneOn
              ? 'border-rose-400 bg-rose-50 text-rose-800 animate-pulse'
              : 'border-emerald-400 bg-emerald-50 text-emerald-800'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Headphones className="h-4 w-4" />
            {earphoneOn ? '🎧 이어폰 빼기 (착용중)' : '✓ 이어폰 빼고 소리 확인'}
          </span>
        </button>
      </div>

      {/* 2. Main Cross Action Button */}
      <button
        type="button"
        disabled={finished}
        onClick={handleCross}
        className={`w-full slant-btn py-3.5 text-sm sm:text-base font-black shadow-md ${
          isGreen && !phoneOn && !earphoneOn
            ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 glow-cyan'
            : 'bg-slate-200 text-slate-700 border-2 border-slate-300'
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <Eye className="h-5 w-5" />
          👀 좌우 살피고 횡단보도 건너기!
        </span>
      </button>
    </div>
  );
}
