import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Play, Sparkles } from 'lucide-react';
import { playClick } from '../../utils/sound';
import { SocialIllustration } from '../illustrations/SocialIllustrations';
import type { MiniGameProps } from './types';

interface ArcadeEntity {
  id: number;
  lane: 0 | 1 | 2;
  x: number;
  kind: 'good' | 'bad';
}

export function RiverRailArcadeGame({
  domain,
  isPaused,
  onScoreAction,
  onMistake,
  onComplete,
}: MiniGameProps) {
  const [phase, setPhase] = useState<'ready1' | 'play1' | 'ready2' | 'play2' | 'done'>('ready1');
  const [playerLane, setPlayerLane] = useState<0 | 1 | 2>(1);
  const [collected, setCollected] = useState(0);
  const [entities, setEntities] = useState<ArcadeEntity[]>([]);
  const [invulnUntil, setInvulnUntil] = useState(0);

  const laneRef = useRef<0 | 1 | 2>(1);
  const collectedRef = useRef(0);
  const entitiesRef = useRef<ArcadeEntity[]>([]);
  const invulnRef = useRef(0);
  const nextIdRef = useRef(1);
  const spawnTickRef = useRef(0);

  laneRef.current = playerLane;

  const isPhase1 = phase === 'ready1' || phase === 'play1';
  const targetCount = isPhase1 ? 4 : 5;

  const moveLane = (next: 0 | 1 | 2) => {
    if (phase !== 'play1' && phase !== 'play2') return;
    playClick();
    setPlayerLane(next);
  };

  useEffect(() => {
    if ((phase !== 'play1' && phase !== 'play2') || isPaused) return;

    const speed = phase === 'play1' ? 2.1 : 3.2;
    const target = phase === 'play1' ? 4 : 5;
    const currentPhase = phase;

    const timer = window.setInterval(() => {
      spawnTickRef.current += 1;
      const shouldSpawn = spawnTickRef.current % (currentPhase === 'play1' ? 14 : 10) === 0;

      const moved = entitiesRef.current.map((e) => ({ ...e, x: e.x - speed }));
      const kept: ArcadeEntity[] = [];
      const now = Date.now();
      let gotGood = false;
      let hitBad = false;

      for (const e of moved) {
        if (e.x >= 9 && e.x <= 21 && e.lane === laneRef.current) {
          if (e.kind === 'good') {
            gotGood = true;
            continue;
          } else {
            hitBad = true;
            continue;
          }
        }
        if (e.x > -8) kept.push(e);
      }

      if (shouldSpawn) {
        kept.push({
          id: nextIdRef.current++,
          lane: Math.floor(Math.random() * 3) as 0 | 1 | 2,
          x: 102,
          kind: Math.random() < 0.48 ? 'good' : 'bad',
        });
      }

      entitiesRef.current = kept;
      setEntities(kept);

      if (gotGood) {
        collectedRef.current += 1;
        const cnt = collectedRef.current;
        setCollected(cnt);
        onScoreAction(
          currentPhase === 'play1'
            ? `나룻배 곡식 운반 성공! (${cnt}/${target})`
            : `KTX 전력 코어 충전! (${cnt}/${target})`,
          currentPhase === 'play1'
            ? '사공과 함께 물결을 헤치고 곡식을 안전하게 실었어요!'
            : '전기의 힘으로 시속 300km 고속철도 운행을 이어갑니다!',
          domain
        );
        if (cnt >= target) {
          entitiesRef.current = [];
          setEntities([]);
          collectedRef.current = 0;
          setCollected(0);
          if (currentPhase === 'play1') {
            setPhase('ready2');
          } else {
            setPhase('done');
            onComplete('조선 나룻배 운항과 오늘날 KTX 초고속 주행을 모두 완주했습니다!');
          }
          return;
        }
      }

      if (hitBad && now > invulnRef.current) {
        invulnRef.current = now + 1300;
        setInvulnUntil(now + 1300);
        onMistake(
          currentPhase === 'play1'
            ? '강바닥 바위와 부딪쳤어요! 위/아래 레일을 눌러 피해 주세요.'
            : '철로 공사 장애물과 부딪쳤어요! 레일을 옮겨 피해 주세요.',
          domain,
          false
        );
      }
    }, 55);

    return () => window.clearInterval(timer);
  }, [phase, isPaused, domain, onScoreAction, onMistake, onComplete]);

  const startPhase = (nextPhase: 'play1' | 'play2') => {
    playClick();
    collectedRef.current = 0;
    entitiesRef.current = [];
    setCollected(0);
    setEntities([]);
    setPlayerLane(1);
    setPhase(nextPhase);
  };

  const isInvuln = Date.now() < invulnUntil;

  return (
    <div className="space-y-4 animate-pop">
      <div className="rounded-xl border-2 border-sky-300 bg-sky-50/90 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-black text-sky-700">
            {isPhase1 ? '🚤 1단계: 조선 낙동강 나룻배 (느린 강길)' : '🚄 2단계: 오늘날 KTX (초고속 철길)'}
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">
            {isPhase1
              ? '물길 레일을 눌러 바위(🪨)를 피하고 곡식 보따리(🌾) 4개를 모아 강을 건너세요!'
              : '철길 레일을 눌러 장애물(🚧)을 피하고 전기 에너지(⚡) 5개를 모아 서울역에 도착하세요!'}
          </p>
        </div>
        <span className="rounded-full bg-white border border-sky-300 px-3 py-1 text-xs font-black text-sky-800">
          수집 {collected} / {targetCount}
        </span>
      </div>

      <div
        className={`relative rounded-xl border-2 overflow-hidden select-none bg-cover bg-center ${
          isPhase1 ? 'border-sky-400' : 'border-indigo-400'
        }`}
        style={{
          backgroundImage: `url('${
            isPhase1 ? './assets/img/scenes/arcade-river.webp' : './assets/img/scenes/arcade-ktx-rail.webp'
          }')`,
        }}
      >
        {[0, 1, 2].map((laneIdx) => {
          const isPlayerHere = playerLane === laneIdx;
          const laneEntities = entities.filter((e) => e.lane === laneIdx);
          return (
            <div
              key={laneIdx}
              onClick={() => moveLane(laneIdx as 0 | 1 | 2)}
              className={`relative h-20 sm:h-24 border-b last:border-b-0 flex items-center cursor-pointer transition-colors ${
                isPhase1 ? 'border-white/40' : 'border-white/45'
              } ${isPlayerHere ? 'bg-white/30 backdrop-blur-[0.5px]' : 'bg-slate-900/10 hover:bg-white/20'}`}
            >
              <div
                className={`absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed ${
                  isPhase1 ? 'border-sky-300/60' : 'border-slate-400/50'
                }`}
              />

              {isPlayerHere && (
                <div
                  className={`absolute left-[10%] z-20 transition-all duration-150 ${
                    isInvuln ? 'opacity-45 animate-pulse' : ''
                  }`}
                >
                  <SocialIllustration
                    id={isPhase1 ? 'narutbae' : 'ktx'}
                    className="w-14 h-14 sm:w-16 sm:h-16"
                  />
                </div>
              )}

              {laneEntities.map((ent) => (
                <div
                  key={ent.id}
                  className="absolute z-10 text-2xl sm:text-3xl pointer-events-none select-none -translate-x-1/2"
                  style={{ left: `${ent.x}%` }}
                >
                  {ent.kind === 'good'
                    ? isPhase1
                      ? '🌾'
                      : '⚡'
                    : isPhase1
                    ? '🪨'
                    : '🚧'}
                </div>
              ))}

              <span className="absolute right-2.5 top-1.5 text-[10px] font-black text-slate-400 pointer-events-none">
                {laneIdx + 1}번 레일 탭
              </span>
            </div>
          );
        })}

        {(phase === 'ready1' || phase === 'ready2' || phase === 'done') && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4 text-center">
            <div className="cyber-panel max-w-sm p-5 space-y-3">
              {phase === 'ready1' && (
                <>
                  <div className="text-base font-black text-sky-900">
                    🚤 낙동강 나룻배 출항 준비!
                  </div>
                  <p className="text-xs font-medium text-slate-600">
                    레일을 직접 터치하거나 아래 ▲/▼ 버튼을 눌러 바위를 피해 곡식 4개를 실으세요!
                  </p>
                  <button
                    type="button"
                    onClick={() => startPhase('play1')}
                    className="slant-btn bg-sky-400 px-6 py-2.5 text-sm font-black text-slate-950"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Play className="h-4 w-4" /> 나룻배 출항!
                    </span>
                  </button>
                </>
              )}
              {phase === 'ready2' && (
                <>
                  <div className="text-base font-black text-emerald-800">
                    🚄 1단계 완주! 이제 오늘날 KTX로 환승!
                  </div>
                  <p className="text-xs font-medium text-slate-600">
                    KTX는 나룻배보다 훨씬 빠르게 달립니다! 장애물을 피해 전력(⚡) 5개를 모으세요!
                  </p>
                  <button
                    type="button"
                    onClick={() => startPhase('play2')}
                    className="slant-btn bg-emerald-400 px-6 py-2.5 text-sm font-black text-slate-950"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Play className="h-4 w-4" /> KTX 초고속 출발!
                    </span>
                  </button>
                </>
              )}
              {phase === 'done' && (
                <div className="flex items-center justify-center gap-2 text-emerald-700 font-black">
                  <Sparkles className="h-5 w-5" /> 시간여행 주행 대작전 완주!
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={phase !== 'play1' && phase !== 'play2'}
          onClick={() => moveLane(Math.max(0, playerLane - 1) as 0 | 1 | 2)}
          className="slant-btn border-2 border-sky-300 bg-white py-3 text-sm font-black text-sky-800 hover:bg-sky-50"
        >
          <span className="inline-flex items-center gap-1.5">
            <ArrowUp className="h-5 w-5" /> 위 레일로 이동
          </span>
        </button>
        <button
          type="button"
          disabled={phase !== 'play1' && phase !== 'play2'}
          onClick={() => moveLane(Math.min(2, playerLane + 1) as 0 | 1 | 2)}
          className="slant-btn border-2 border-sky-300 bg-white py-3 text-sm font-black text-sky-800 hover:bg-sky-50"
        >
          <span className="inline-flex items-center gap-1.5">
            <ArrowDown className="h-5 w-5" /> 아래 레일로 이동
          </span>
        </button>
      </div>
    </div>
  );
}
