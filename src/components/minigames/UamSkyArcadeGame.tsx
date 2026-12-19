import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Play, Wind } from 'lucide-react';
import { playClick } from '../../utils/sound';
import { SocialIllustration } from '../illustrations/SocialIllustrations';
import type { MiniGameProps } from './types';

interface SkyItem {
  id: number;
  lane: 0 | 1 | 2;
  x: number;
  kind: 'eco' | 'smog';
}

export function UamSkyArcadeGame({
  domain,
  isPaused,
  onScoreAction,
  onMistake,
  onComplete,
}: MiniGameProps) {
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [scoreCount, setScoreCount] = useState(0);
  const [items, setItems] = useState<SkyItem[]>([]);
  const [invulnUntil, setInvulnUntil] = useState(0);

  const laneRef = useRef<0 | 1 | 2>(1);
  const countRef = useRef(0);
  const itemsRef = useRef<SkyItem[]>([]);
  const invulnRef = useRef(0);
  const nextIdRef = useRef(1);
  const spawnElapsedRef = useRef(0.9);
  const lastFrameRef = useRef<number | null>(null);

  laneRef.current = lane;
  const targetCount = 4;

  const selectLane = (next: 0 | 1 | 2) => {
    if (!started || done) return;
    playClick();
    setLane(next);
  };

  useEffect(() => {
    if (!started || done || isPaused) {
      lastFrameRef.current = null;
      return;
    }

    const speedPerSec = 26;
    const spawnIntervalSec = 1.3;
    let rafId = 0;

    const tick = (nowMs: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = nowMs;
      }
      const dt = Math.min((nowMs - lastFrameRef.current) / 1000, 0.05);
      lastFrameRef.current = nowMs;

      spawnElapsedRef.current += dt;
      const shouldSpawn = spawnElapsedRef.current >= spawnIntervalSec;
      if (shouldSpawn) spawnElapsedRef.current = 0;

      const moved = itemsRef.current.map((it) => ({ ...it, x: it.x - speedPerSec * dt }));
      const kept: SkyItem[] = [];
      const wallNow = Date.now();
      let gotEco = false;
      let hitSmog = false;

      for (const it of moved) {
        if (it.lane === laneRef.current) {
          if (it.kind === 'eco' && it.x >= 7 && it.x <= 23) {
            gotEco = true;
            continue;
          }
          if (it.kind === 'smog' && it.x >= 11 && it.x <= 19) {
            hitSmog = true;
            continue;
          }
        }
        if (it.x > -8) kept.push(it);
      }

      if (shouldSpawn) {
        kept.push({
          id: nextIdRef.current++,
          lane: Math.floor(Math.random() * 3) as 0 | 1 | 2,
          x: 102,
          kind: Math.random() < 0.65 ? 'eco' : 'smog',
        });
      }

      itemsRef.current = kept;
      setItems(kept);

      if (gotEco) {
        countRef.current += 1;
        const nextCnt = countRef.current;
        setScoreCount(nextCnt);
        onScoreAction(
          `친환경 UAM 비행 충전! (${nextCnt}/${targetCount})`,
          '활주로 없이 도심 하늘길을 날아 도로 혼잡을 줄여 가고 있어요!',
          domain
        );
        if (nextCnt >= targetCount) {
          setDone(true);
          onComplete('도심 항공 교통(UAM) 하늘길 비행을 안전하게 완주했습니다!');
          return;
        }
      }

      if (hitSmog && wallNow > invulnRef.current) {
        invulnRef.current = wallNow + 2000;
        setInvulnUntil(wallNow + 2000);
        onMistake(
          '매연 구름과 살짝 스쳤어요! 다른 고도 레인을 터치해 피해 비행하세요.',
          domain,
          false
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [started, done, isPaused, domain, onScoreAction, onMistake, onComplete]);

  const isInvuln = Date.now() < invulnUntil;

  return (
    <div className="space-y-3 animate-pop">
      <div className="rounded-xl border-2 border-sky-300 bg-sky-50/90 p-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-black text-sky-700 flex items-center gap-1.5">
            <Wind className="h-4 w-4" />
            미래 하늘길 비행: 도심 항공 교통(UAM) 시운전
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">
            하늘 고도 레인을 터치해 매연 구름(💨)을 피하고 친환경 에너지(🌿) 4개를 모으세요!
          </p>
        </div>
        <span className="rounded-full bg-white border border-sky-300 px-3 py-1 text-xs font-black text-emerald-700">
          🌿 {scoreCount} / {targetCount}
        </span>
      </div>

      <div
        className="relative rounded-xl border-2 border-sky-400 bg-cover bg-center overflow-hidden select-none"
        style={{ backgroundImage: "url('./assets/img/bg-future-city.webp')" }}
      >
        {[0, 1, 2].map((lIdx) => {
          const isHere = lane === lIdx;
          const laneItems = items.filter((i) => i.lane === lIdx);
          return (
            <div
              key={lIdx}
              onClick={() => selectLane(lIdx as 0 | 1 | 2)}
              className={`relative h-20 sm:h-24 border-b last:border-b-0 border-white/40 flex items-center cursor-pointer ${
                isHere ? 'bg-white/28' : 'bg-slate-900/10 hover:bg-white/18'
              }`}
            >
              {isHere && (
                <div
                  className={`absolute left-[10%] z-20 transition-opacity duration-150 ${
                    isInvuln ? 'opacity-45 animate-pulse' : ''
                  }`}
                >
                  <SocialIllustration id="uam" className="w-14 h-14 sm:w-16 sm:h-16" />
                </div>
              )}

              {laneItems.map((it) => (
                <div
                  key={it.id}
                  className="absolute z-10 text-2xl sm:text-3xl -translate-x-1/2 pointer-events-none"
                  style={{ left: `${it.x}%`, willChange: 'left' }}
                >
                  {it.kind === 'eco' ? '🌿' : '💨'}
                </div>
              ))}

              <span className="absolute right-2.5 top-1.5 text-[10px] font-black text-white/90 drop-shadow pointer-events-none">
                고도 {3 - lIdx}층 터치
              </span>
            </div>
          );
        })}

        {!started && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/40 p-4">
            <div className="cyber-panel max-w-sm p-5 text-center space-y-3">
              <div className="text-base font-black text-sky-900">🚁 UAM 하늘길 이륙 준비!</div>
              <p className="text-xs font-medium text-slate-600">
                고도 층을 직접 터치하거나 아래 ▲/▼ 버튼으로 상승·하강해 친환경 에너지 4개를 모으세요!
              </p>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setStarted(true);
                }}
                className="slant-btn bg-sky-400 px-6 py-2.5 text-sm font-black text-slate-950"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Play className="h-4 w-4" /> 이륙하기!
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={!started || done}
          onClick={() => selectLane(Math.max(0, lane - 1) as 0 | 1 | 2)}
          className="slant-btn border-2 border-sky-300 bg-white py-2.5 text-sm font-black text-sky-800 hover:bg-sky-50"
        >
          <span className="inline-flex items-center gap-1.5">
            <ArrowUp className="h-5 w-5" /> 고도 상승
          </span>
        </button>
        <button
          type="button"
          disabled={!started || done}
          onClick={() => selectLane(Math.min(2, lane + 1) as 0 | 1 | 2)}
          className="slant-btn border-2 border-sky-300 bg-white py-2.5 text-sm font-black text-sky-800 hover:bg-sky-50"
        >
          <span className="inline-flex items-center gap-1.5">
            <ArrowDown className="h-5 w-5" /> 고도 하강
          </span>
        </button>
      </div>
    </div>
  );
}
