import { useState } from 'react';
import { Anchor, Compass } from 'lucide-react';
import type { DomainKey, IllustrationId } from '../../types/game';
import { playClick } from '../../utils/sound';
import { SocialIllustration } from '../illustrations/SocialIllustrations';
import type { MiniGameProps } from './types';

// 3 rows x 5 cols grids
const HARBOR_ROUNDS = [
  {
    id: 'harbor-1',
    title: '도선사 항로 유도 ①: 여객선 안전 입항',
    start: { r: 1, c: 0 },
    goal: { r: 1, c: 4 },
    rocks: ['0-1', '1-1', '2-3', '0-3'],
  },
  {
    id: 'harbor-2',
    title: '도선사 항로 유도 ②: 대형 화물선 좁은 수로 통과',
    start: { r: 0, c: 0 },
    goal: { r: 2, c: 4 },
    rocks: ['0-2', '1-0', '1-1', '1-3', '2-1', '0-4'],
  },
];

const DISPATCH_CARDS: Array<{
  id: string;
  label: string;
  illustration: IllustrationId;
  desc: string;
  zone: 'sky' | 'sea' | 'land' | 'eco';
  domain: DomainKey;
  hint: string;
  explain: string;
}> = [
  {
    id: 'disp-1',
    label: '항공 관제사 · 공항 활주로',
    illustration: 'control_tower',
    desc: '비행기가 안전하게 뜨고 내리며 하늘에서 부딪치지 않게 안내해요.',
    zone: 'sky',
    domain: 'transport',
    hint: '비행기가 다니는 하늘길 시설·직업은 어느 구역일까요?',
    explain: '관제사와 항공 정비사 덕분에 공항의 비행기가 안전하게 오갑니다!',
  },
  {
    id: 'disp-2',
    label: '항구 등대와 도선사',
    illustration: 'ship_pilot',
    desc: '바다 지형을 꿰뚫어 보고 큰 배를 안전한 바닷길로 이끌어요.',
    zone: 'sea',
    domain: 'transport',
    hint: '배가 항구에 안전하게 들어오도록 돕는 바닷길 안내 전문가예요!',
    explain: '항구·등대·도선사가 힘을 합쳐 바닷길 안전을 지킵니다!',
  },
  {
    id: 'disp-3',
    label: '물류 창고 · 화물차 기사',
    illustration: 'truck',
    desc: '고속도로와 휴게소를 오가며 전국의 물건을 빠르게 배달해요.',
    zone: 'land',
    domain: 'transport',
    hint: '포장된 도로와 휴게소, 기차역이 모인 땅 위 교통 구역이에요!',
    explain: '도로·철도 물류 시설 덕분에 다양한 지역 물건을 쉽게 받아요!',
  },
  {
    id: 'disp-4',
    label: '저상버스 · 공유 자전거',
    illustration: 'lowfloor',
    desc: '교통약자도 편히 타고, 매연을 줄여 깨끗한 거리를 만들어요.',
    zone: 'eco',
    domain: 'safety',
    hint: '교통약자 배려와 환경 보호를 지키는 친환경·안전 구역이에요!',
    explain: '모두를 위한 교통약자 배려 시설과 친환경 수단이 도시를 지켜요!',
  },
];

export function HarborPilotSimGame({
  domain,
  isLocked,
  onScoreAction,
  onMistake,
  onComplete,
}: MiniGameProps) {
  const [stage, setStage] = useState<'puzzle' | 'dispatch'>('puzzle');
  const [puzzleRound, setPuzzleRound] = useState(0);
  const [shipPos, setShipPos] = useState(HARBOR_ROUNDS[0].start);
  const [visited, setVisited] = useState<string[]>([`${HARBOR_ROUNDS[0].start.r}-${HARBOR_ROUNDS[0].start.c}`]);
  const [dispatchIdx, setDispatchIdx] = useState(0);

  const curPuzzle = HARBOR_ROUNDS[puzzleRound];

  const handleTapCell = (r: number, c: number) => {
    if (isLocked || !curPuzzle) return;
    const key = `${r}-${c}`;
    const dist = Math.abs(r - shipPos.r) + Math.abs(c - shipPos.c);
    if (dist !== 1) return; // only adjacent cells clickable

    playClick();
    if (curPuzzle.rocks.includes(key)) {
      onMistake(
        '암초가 있는 위험한 바닷길이에요! 도선사처럼 암초를 피해 인접한 빈 바다를 눌러 보세요.',
        domain,
        true
      );
      return;
    }

    setShipPos({ r, c });
    if (!visited.includes(key)) {
      setVisited((prev) => [...prev, key]);
    }

    if (r === curPuzzle.goal.r && c === curPuzzle.goal.c) {
      onScoreAction(
        `${curPuzzle.title} 성공!`,
        '암초를 피해 안전한 바닷길로 큰 배를 안내했어요!',
        domain
      );
      if (puzzleRound + 1 < HARBOR_ROUNDS.length) {
        const nextR = puzzleRound + 1;
        setPuzzleRound(nextR);
        setShipPos(HARBOR_ROUNDS[nextR].start);
        setVisited([`${HARBOR_ROUNDS[nextR].start.r}-${HARBOR_ROUNDS[nextR].start.c}`]);
      } else {
        setStage('dispatch');
      }
    }
  };

  const curCard = DISPATCH_CARDS[dispatchIdx];

  const handleSelectZone = (zone: 'sky' | 'sea' | 'land' | 'eco') => {
    if (isLocked || !curCard) return;
    playClick();
    if (zone === curCard.zone) {
      onScoreAction(`"${curCard.label}" 관제 배정 완료!`, curCard.explain, curCard.domain);
      if (dispatchIdx + 1 < DISPATCH_CARDS.length) {
        setDispatchIdx((i) => i + 1);
      } else {
        onComplete('도선사 항로 유도와 4구역 종합 교통 관제를 완벽히 마쳤습니다!');
      }
    } else {
      onMistake(curCard.hint, curCard.domain, true);
    }
  };

  if (stage === 'puzzle' && curPuzzle) {
    return (
      <div className="space-y-4 animate-pop">
        <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50/85 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-indigo-800 flex items-center gap-1.5">
              <Anchor className="h-4 w-4" />
              {curPuzzle.title} ({puzzleRound + 1} / {HARBOR_ROUNDS.length})
            </div>
            <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">
              배(🚢) 옆의 <strong>빛나는 바다 칸</strong>을 한 칸씩 터치해 암초(🪨)를 피해 등대(🗼)까지 안내하세요!
            </p>
          </div>
        </div>

        <div
          className="relative grid grid-cols-5 gap-2 rounded-2xl border-2 border-sky-400 bg-cover bg-center p-3 sm:p-4 shadow-md overflow-hidden"
          style={{ backgroundImage: "url('./assets/img/scenes/sim-harbor-map.webp')" }}
        >
          <div className="absolute inset-0 bg-sky-900/15 pointer-events-none" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3, 4].map((c) => {
              const key = `${r}-${c}`;
              const isShip = shipPos.r === r && shipPos.c === c;
              const isGoal = curPuzzle.goal.r === r && curPuzzle.goal.c === c;
              const isRock = curPuzzle.rocks.includes(key);
              const isVisited = visited.includes(key);
              const isAdj = Math.abs(r - shipPos.r) + Math.abs(c - shipPos.c) === 1;

              return (
                <button
                  key={key}
                  type="button"
                  disabled={!isAdj || isLocked}
                  onClick={() => handleTapCell(r, c)}
                  className={`relative z-10 h-16 sm:h-20 rounded-xl border-2 flex flex-col items-center justify-center text-2xl sm:text-3xl transition backdrop-blur-[1px] ${
                    isShip
                      ? 'border-sky-600 bg-white/95 shadow-lg scale-105'
                      : isRock && isAdj
                      ? 'border-rose-400 bg-rose-100/85 hover:bg-rose-200 cursor-pointer'
                      : isRock
                      ? 'border-slate-300/80 bg-slate-200/70'
                      : isGoal && isAdj
                      ? 'border-amber-400 bg-amber-100/95 ring-2 ring-amber-400 animate-pulse cursor-pointer'
                      : isGoal
                      ? 'border-amber-300 bg-amber-50/90'
                      : isAdj
                      ? 'border-sky-400 bg-white/85 ring-2 ring-sky-300 cursor-pointer hover:bg-white'
                      : isVisited
                      ? 'border-emerald-400 bg-emerald-100/75'
                      : 'border-white/50 bg-sky-900/15'
                  }`}
                >
                  {isShip ? (
                    <SocialIllustration id="ship_pilot" className="w-12 h-12 sm:w-14 sm:h-14" />
                  ) : isGoal ? (
                    <SocialIllustration id="harbor" className="w-12 h-12 sm:w-14 sm:h-14" />
                  ) : isRock ? (
                    '🪨'
                  ) : isAdj ? (
                    <span className="text-xs font-black text-sky-800">이동 ▶</span>
                  ) : isVisited ? (
                    <span className="text-xs font-black text-emerald-800">✓</span>
                  ) : (
                    <span className="text-sm text-white/70">〰️</span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-pop">
      <div className="rounded-xl border-2 border-sky-300 bg-sky-50/90 p-3.5 flex items-center justify-between gap-2">
        <div className="text-xs font-black text-sky-800 flex items-center gap-1.5">
          <Compass className="h-4 w-4" />
          2단계: 종합 교통 허브 4구역 관제 배정 ({dispatchIdx + 1} / {DISPATCH_CARDS.length})
        </div>
      </div>

      {curCard && (
        <div className="mx-auto max-w-xl rounded-xl border-2 border-amber-300 bg-white p-4 flex flex-col sm:flex-row items-center gap-4 shadow-xs text-center sm:text-left">
          <SocialIllustration id={curCard.illustration} className="w-20 h-20" />
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900">{curCard.label}</h3>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">{curCard.desc}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {[
          { id: 'sky' as const, icon: '🛫', title: '하늘 공항 구역', cls: 'border-sky-300 bg-sky-50' },
          { id: 'sea' as const, icon: '🚢', title: '바다 항구 구역', cls: 'border-indigo-300 bg-indigo-50' },
          { id: 'land' as const, icon: '🚄', title: '육지 도로·철도', cls: 'border-amber-300 bg-amber-50' },
          { id: 'eco' as const, icon: '🚲', title: '친환경·안전 거리', cls: 'border-emerald-300 bg-emerald-50' },
        ].map((z) => (
          <button
            key={z.id}
            type="button"
            disabled={isLocked}
            onClick={() => handleSelectZone(z.id)}
            className={`slant-btn border-2 p-4 rounded-xl text-left ${
              isLocked ? 'border-slate-200 bg-slate-100 text-slate-400' : `${z.cls} hover:brightness-97`
            }`}
          >
            <span className="flex items-center gap-2 font-black text-xs sm:text-sm text-slate-900">
              <span className="text-2xl">{z.icon}</span>
              {z.title}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
