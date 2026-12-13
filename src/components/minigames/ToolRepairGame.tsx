import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Hand, Wrench } from 'lucide-react';
import type { IllustrationId } from '../../types/game';
import { deterministicShuffle } from '../../utils/scoring';
import { playClick } from '../../utils/sound';
import { SocialIllustration } from '../illustrations/SocialIllustrations';
import type { MiniGameProps } from './types';

interface PartToken {
  id: string;
  label: string;
  emoji: string;
}

interface HotspotSlot {
  slotLabel: string;
  xPct: number;
  yPct: number;
  correctPartId: string;
  choices: PartToken[];
  hint: string;
  explain: string;
}

interface RepairRound {
  id: string;
  sceneImg: string;
  clientBadge: string;
  toolTitle: string;
  prompt: string;
  slots: HotspotSlot[];
}

const TRANSPORT_ROUNDS: RepairRound[] = [
  {
    id: 'round-dalguji',
    sceneImg: './assets/img/scenes/workshop-dalguji.webp',
    clientBadge: '조선시대 · 영남대로 농부',
    toolTitle: '달구지 그림 위 수리 공방',
    prompt: '아래 부품 토큰을 끌어다 그림 속 반짝이는 수리 부위에 직접 끼워 넣으세요!',
    slots: [
      {
        slotLabel: '1. 바퀴',
        xPct: 33,
        yPct: 72,
        correctPartId: '나무 바퀴',
        choices: [
          { id: '나무 바퀴', label: '나무 바퀴', emoji: '🛞' },
          { id: '한지 바퀴', label: '한지 바퀴', emoji: '📜' },
          { id: '진흙 바퀴', label: '진흙 바퀴', emoji: '🟤' },
        ],
        hint: '옛날 달구지는 숲에서 구하는 튼튼한 나무 같은 자연 재료로 만들었어요!',
        explain: '자연 재료인 단단한 나무 바퀴를 축에 끼웠어요!',
      },
      {
        slotLabel: '2. 동력',
        xPct: 70,
        yPct: 76,
        correctPartId: '힘센 소',
        choices: [
          { id: '힘센 소', label: '힘센 소', emoji: '🐂' },
          { id: '바람 돛', label: '바람 돛', emoji: '⛵' },
          { id: '나무 노', label: '나무 노', emoji: '🚣' },
        ],
        hint: '흙길에서 무거운 짐 수레를 끄는 데 알맞은 가축의 힘을 골라 보세요!',
        explain: '힘센 소를 연결해 무거운 쌀 가마니도 끌 수 있어요!',
      },
      {
        slotLabel: '3. 다닐 길',
        xPct: 48,
        yPct: 43,
        correctPartId: '마을 흙길',
        choices: [
          { id: '마을 흙길', label: '마을 흙길', emoji: '🛤️' },
          { id: '넓은 바다', label: '넓은 바다', emoji: '🌊' },
          { id: '강물 물결', label: '강물 물결', emoji: '💧' },
        ],
        hint: '바퀴 달린 달구지가 짐을 싣고 달리는 땅 위의 길을 골라 보세요!',
        explain: '달구지 수리 완벽 완료! 농부 아저씨가 환하게 웃으시네요!',
      },
    ],
  },
  {
    id: 'round-steam',
    sceneImg: './assets/img/scenes/workshop-steam.webp',
    clientBadge: '⏱️ 시간 도약 · 근대 철도역',
    toolTitle: '증기 기차 그림 위 정비 공방',
    prompt: '시간 나침반이 근대로 도약했어요! 알맞은 부품을 끌어다 기관차 그림 위 원형 자리에 놓으세요!',
    slots: [
      {
        slotLabel: '1. 동력원',
        xPct: 44,
        yPct: 42,
        correctPartId: '수증기 힘',
        choices: [
          { id: '수증기 힘', label: '수증기 힘', emoji: '💨' },
          { id: '사공 노', label: '사공 노', emoji: '🚣' },
          { id: '천 돛', label: '천 돛', emoji: '⛵' },
        ],
        hint: '증기 기차는 물을 끓여 나온 뜨거운 수증기의 힘(기계)으로 움직여요!',
        explain: '수증기 보일러 가동! 사람 힘보다 훨씬 강하고 빠르게 움직여요!',
      },
      {
        slotLabel: '2. 선로',
        xPct: 54,
        yPct: 82,
        correctPartId: '쇠 철길',
        choices: [
          { id: '쇠 철길', label: '쇠 철길', emoji: '🛤️' },
          { id: '좁은 흙길', label: '좁은 흙길', emoji: '🪵' },
          { id: '바다 물길', label: '바다 물길', emoji: '🌊' },
        ],
        hint: '무거운 기차가 많은 짐을 싣고 달리려면 단단한 쇠로 만든 선로가 필요해요.',
        explain: '튼튼한 철길 장착 완료! 이제 많은 짐도 한 번에 실을 수 있어요!',
      },
      {
        slotLabel: '3. 변화',
        xPct: 84,
        yPct: 54,
        correctPartId: '빠른 이동',
        choices: [
          { id: '빠른 이동', label: '빠른 이동', emoji: '⚡' },
          { id: '보름 소요', label: '보름 소요', emoji: '🐢' },
          { id: '이동 불가', label: '이동 불가', emoji: '⛔' },
        ],
        hint: '기계 힘을 쓰기 시작하면서 이동 시간과 거리가 어떻게 달라졌나요?',
        explain: '증기 기차 정비 완료! 보름 걸리던 먼 길도 훨씬 빠르게 오가게 됐어요!',
      },
    ],
  },
];

const PHONE_STEPS: Array<{
  id: string;
  order: number;
  label: string;
  illustration: IllustrationId;
  desc: string;
  hint: string;
}> = [
  {
    id: 'ph-1',
    order: 1,
    label: '초기 전화기',
    illustration: 'phone_early',
    desc: '교환원이 선을 직접 꽂아 연결',
    hint: '가장 먼저 등장한 전화기는 교환원이 직접 선을 연결하던 방식이에요.',
  },
  {
    id: 'ph-2',
    order: 2,
    label: '유선 전화기',
    illustration: 'phone_wired',
    desc: '선으로 연결해 번호 눌러 통화',
    hint: '교환원 이후 집집마다 선을 깔아 번호를 돌려 거는 유선 전화기가 보급됐어요.',
  },
  {
    id: 'ph-3',
    order: 3,
    label: '초기 휴대 전화',
    illustration: 'phone_mobile',
    desc: '선 없이 들고 다니며 통화·문자',
    hint: '유선 전화기 다음으로 선 없이 들고 다니는 초기 휴대 전화가 등장했어요.',
  },
  {
    id: 'ph-4',
    order: 4,
    label: '스마트폰',
    illustration: 'smartphone',
    desc: '영상 통화·인터넷까지 한 번에',
    hint: '가장 최근 단계는 인터넷과 앱까지 모두 쓰는 스마트폰이에요.',
  },
];

interface DragState {
  itemKey: string;
  label: string;
  emoji?: string;
  illustration?: IllustrationId;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
}

export function ToolRepairGame({
  configId,
  domain,
  isLocked,
  onScoreAction,
  onMistake,
  onComplete,
}: MiniGameProps) {
  const isPhoneMode = configId === 'ep4_phone_workshop';

  const [roundIdx, setRoundIdx] = useState(0);
  const [slotIdx, setSlotIdx] = useState(0);
  const [phonePlaced, setPhonePlaced] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverSlotIdx, setHoverSlotIdx] = useState<number | null>(null);
  const [dragGuide, setDragGuide] = useState<string | null>(null);

  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dragRef = useRef<DragState | null>(null);
  dragRef.current = drag;

  const shuffledPhoneSteps = useMemo(
    () => deterministicShuffle(PHONE_STEPS, `${configId}-phones`),
    [configId]
  );

  const curRound = TRANSPORT_ROUNDS[roundIdx];
  const curSlot = curRound?.slots[slotIdx];
  const shuffledChoices = useMemo(
    () => (curSlot ? deterministicShuffle(curSlot.choices, `${curRound.id}-${slotIdx}`) : []),
    [curRound, curSlot, slotIdx]
  );

  const findHitSlotIndex = useCallback((clientX: number, clientY: number): number | null => {
    const pad = 20;
    for (let i = 0; i < slotRefs.current.length; i += 1) {
      const el = slotRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left - pad &&
        clientX <= rect.right + pad &&
        clientY >= rect.top - pad &&
        clientY <= rect.bottom + pad
      ) {
        return i;
      }
    }
    return null;
  }, []);

  const handleDropAction = useCallback(
    (itemKey: string, droppedSlotIdx: number | null, movedDistance: number) => {
      if (isLocked || finished) return;

      if (droppedSlotIdx === null || movedDistance < 10) {
        setDragGuide('👆 아래 부품 아이콘을 꾹 눌러 그림 위 반짝이는 원형 자리에 놓아 보세요!');
        return;
      }

      setDragGuide(null);
      playClick();

      if (isPhoneMode) {
        const expectedIdx = phonePlaced.length;
        const step = PHONE_STEPS.find((p) => p.id === itemKey);
        if (!step) return;

        if (droppedSlotIdx !== expectedIdx) {
          onMistake(
            `지금 연결할 곳은 ${expectedIdx + 1}번 반짝이는 회로 소켓이에요! 순서대로 꽂아 주세요.`,
            domain,
            true
          );
          return;
        }

        if (step.order === expectedIdx + 1) {
          const nextList = [...phonePlaced, step.id];
          setPhonePlaced(nextList);
          onScoreAction(`${step.order}단계 "${step.label}" 회로 점등!`, step.desc, domain);
          if (nextList.length === PHONE_STEPS.length) {
            setFinished(true);
            onComplete('교환원 아주머니의 4단계 전화기 통신 회로를 모두 복구했습니다!');
          }
        } else {
          onMistake(step.hint, domain, true);
        }
        return;
      }

      if (!curRound || !curSlot) return;

      if (droppedSlotIdx !== slotIdx) {
        onMistake(
          `지금 끼울 위치는 "${curSlot.slotLabel}" 반짝이는 원형 타겟이에요!`,
          domain,
          true
        );
        return;
      }

      if (itemKey === curSlot.correctPartId) {
        onScoreAction(`${curSlot.slotLabel} 장착 성공!`, curSlot.explain, domain);
        if (slotIdx + 1 < curRound.slots.length) {
          setSlotIdx((i) => i + 1);
        } else if (roundIdx + 1 < TRANSPORT_ROUNDS.length) {
          setRoundIdx((r) => r + 1);
          setSlotIdx(0);
        } else {
          setFinished(true);
          onComplete('달구지와 증기 기차의 고장 난 부위를 직접 수리해 시운전을 마쳤어요!');
        }
      } else {
        onMistake(curSlot.hint, domain, true);
      }
    },
    [
      isLocked,
      finished,
      isPhoneMode,
      phonePlaced,
      curRound,
      curSlot,
      slotIdx,
      roundIdx,
      domain,
      onScoreAction,
      onMistake,
      onComplete,
    ]
  );

  const dropHandlerRef = useRef(handleDropAction);
  dropHandlerRef.current = handleDropAction;

  useEffect(() => {
    if (!drag) return;

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current || e.pointerId !== dragRef.current.pointerId) return;
      setDrag((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
      setHoverSlotIdx(findHitSlotIndex(e.clientX, e.clientY));
    };

    const onUpOrCancel = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current || e.pointerId !== current.pointerId) return;
      const dist = Math.hypot(e.clientX - current.startX, e.clientY - current.startY);
      const hitIdx = findHitSlotIndex(e.clientX, e.clientY);
      setDrag(null);
      setHoverSlotIdx(null);
      if (e.type === 'pointerup') {
        dropHandlerRef.current(current.itemKey, hitIdx, dist);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUpOrCancel);
    window.addEventListener('pointercancel', onUpOrCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUpOrCancel);
      window.removeEventListener('pointercancel', onUpOrCancel);
    };
  }, [Boolean(drag), findHitSlotIndex]);

  const startDrag = (
    e: React.PointerEvent,
    itemKey: string,
    label: string,
    opts?: { emoji?: string; illustration?: IllustrationId }
  ) => {
    if (isLocked || finished) return;
    e.preventDefault();
    playClick();
    setDragGuide(null);
    setDrag({
      itemKey,
      label,
      emoji: opts?.emoji,
      illustration: opts?.illustration,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
    });
    setHoverSlotIdx(findHitSlotIndex(e.clientX, e.clientY));
  };

  if (isPhoneMode) {
    const nextOrder = phonePlaced.length + 1;
    return (
      <div className="space-y-2.5 animate-pop select-none">
        {/* Visual Circuit Board Scene */}
        <div className="relative rounded-2xl border-2 border-teal-300 overflow-hidden bg-slate-900 shadow-sm">
          <img
            src="./assets/img/bg-smart-school.webp"
            alt="통신 박물관 회로판"
            className="w-full h-44 sm:h-52 object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-teal-950/55 via-slate-900/40 to-slate-950/75" />

          <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between text-white">
            <span className="slant-badge bg-teal-500 px-3 py-0.5 text-[11px] font-black shadow">
              <span><Wrench className="inline h-3.5 w-3.5 mr-1" />전화기 진화 회로 연결판</span>
            </span>
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-black text-teal-900">
              {phonePlaced.length} / 4 점등
            </span>
          </div>

          {/* 4 Glowing Circuit Sockets connected by power line */}
          <div className="absolute inset-x-3 sm:inset-x-6 bottom-3.5 flex items-center justify-between gap-2">
            {PHONE_STEPS.map((st, idx) => {
              const filledStep = idx < phonePlaced.length ? PHONE_STEPS[idx] : null;
              const isTarget = !finished && idx + 1 === nextOrder;
              const isHovered = hoverSlotIdx === idx && Boolean(drag);
              return (
                <div
                  key={st.id}
                  ref={(el) => {
                    slotRefs.current[idx] = el;
                  }}
                  className={`relative flex-1 rounded-xl border-2 p-2 flex flex-col items-center justify-center min-h-[92px] sm:min-h-[104px] backdrop-blur-xs transition-all ${
                    filledStep
                      ? 'border-emerald-400 bg-emerald-50/95 shadow-[0_0_18px_rgba(52,211,153,0.5)]'
                      : isHovered
                      ? 'border-amber-400 bg-amber-50/95 scale-105 shadow-[0_0_20px_rgba(251,191,36,0.75)]'
                      : isTarget
                      ? 'border-dashed border-sky-300 bg-sky-900/65 ring-2 ring-sky-300'
                      : 'border-dashed border-white/40 bg-slate-900/60'
                  }`}
                >
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-black mb-1 ${
                      filledStep
                        ? 'bg-emerald-500 text-white'
                        : isHovered
                        ? 'bg-amber-500 text-white'
                        : isTarget
                        ? 'bg-sky-400 text-slate-950 animate-pulse'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {idx + 1}단계
                  </span>
                  {filledStep ? (
                    <>
                      <SocialIllustration id={filledStep.illustration} className="w-11 h-11" />
                      <span className="text-[10px] sm:text-xs font-black text-emerald-950 mt-0.5 text-center leading-tight">
                        {filledStep.label}
                      </span>
                    </>
                  ) : (
                    <span className="text-[10px] sm:text-xs font-black text-sky-200 text-center">
                      {isHovered ? '⬇ 꽂기!' : isTarget ? '여기로!' : '대기'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {dragGuide && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-800 flex items-center gap-1.5 animate-pop">
            <Hand className="h-4 w-4 shrink-0" />
            <span>{dragGuide}</span>
          </div>
        )}

        {/* Draggable Phone Illustration Tokens */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {shuffledPhoneSteps.map((step) => {
            const done = phonePlaced.includes(step.id);
            const isBeingDragged = drag?.itemKey === step.id;
            return (
              <div
                key={step.id}
                onPointerDown={(e) => {
                  if (!done) startDrag(e, step.id, step.label, { illustration: step.illustration });
                }}
                className={`touch-none border-2 p-2.5 rounded-xl flex flex-col items-center text-center gap-1 transition ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/70 opacity-50 cursor-default'
                    : isLocked
                    ? 'border-slate-200 bg-slate-100 opacity-50 cursor-not-allowed'
                    : isBeingDragged
                    ? 'border-sky-400 bg-sky-50 opacity-40 scale-95'
                    : 'border-sky-300 bg-white hover:border-teal-400 hover:bg-teal-50/50 shadow-xs cursor-grab active:cursor-grabbing'
                }`}
              >
                <SocialIllustration id={step.illustration} className="w-14 h-14" />
                <div className="flex items-center gap-1 text-xs font-black text-slate-900">
                  <span>{step.label}</span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                </div>
                <span className="text-[10px] font-medium text-slate-500 leading-tight">
                  {step.desc}
                </span>
              </div>
            );
          })}
        </div>

        {drag && (
          <div
            className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-teal-500 bg-white/95 px-3 py-2 shadow-2xl flex items-center gap-2"
            style={{ left: drag.x, top: drag.y }}
          >
            {drag.illustration && <SocialIllustration id={drag.illustration} className="w-11 h-11" />}
            <span className="text-xs font-black text-teal-900">{drag.label}</span>
          </div>
        )}
      </div>
    );
  }

  if (!curRound || !curSlot) return null;

  return (
    <div className="space-y-2.5 animate-pop select-none">
      {/* Interactive Full-Scene Illustration Canvas with Visual Hotspots */}
      <div className="relative rounded-2xl border-2 border-amber-300 overflow-hidden shadow-md bg-amber-50">
        <img
          src={curRound.sceneImg}
          alt={curRound.toolTitle}
          className="w-full h-52 sm:h-64 md:h-72 object-cover select-none pointer-events-none"
        />

        {/* Top Bar Overlay */}
        <div className="absolute top-2 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none">
          <span className="slant-badge bg-amber-400/95 px-3 py-0.5 text-[11px] font-black text-amber-950 shadow">
            <span>🛠️ {roundIdx + 1}/2 · {curRound.clientBadge}</span>
          </span>
          <span className="rounded-full bg-white/92 border border-sky-200 px-2.5 py-0.5 text-[11px] font-black text-sky-900 shadow">
            {curRound.prompt}
          </span>
        </div>

        {/* Visual Circular Hotspots directly over the artwork */}
        {curRound.slots.map((sl, idx) => {
          const isDone = finished || idx < slotIdx;
          const isCurrent = !finished && idx === slotIdx;
          const isHovered = hoverSlotIdx === idx && Boolean(drag);
          const fittedToken = sl.choices.find((c) => c.id === sl.correctPartId);

          return (
            <div
              key={sl.slotLabel}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              style={{ left: `${sl.xPct}%`, top: `${sl.yPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center rounded-full border-3 transition-all ${
                isDone
                  ? 'w-16 h-16 sm:w-20 sm:h-20 border-emerald-400 bg-emerald-50/95 shadow-[0_0_16px_rgba(16,185,129,0.55)]'
                  : isHovered
                  ? 'w-20 h-20 sm:w-24 sm:h-24 border-amber-400 bg-amber-100/95 scale-110 shadow-[0_0_24px_rgba(251,191,36,0.9)]'
                  : isCurrent
                  ? 'w-18 h-18 sm:w-22 sm:h-22 border-dashed border-sky-500 bg-white/88 shadow-[0_0_18px_rgba(14,165,233,0.65)] animate-pulse'
                  : 'w-14 h-14 sm:w-16 sm:h-16 border-dashed border-white/80 bg-slate-900/45 text-white'
              }`}
            >
              {isDone && fittedToken ? (
                <>
                  <span className="text-xl sm:text-2xl leading-none">{fittedToken.emoji}</span>
                  <span className="text-[9px] sm:text-[10px] font-black text-emerald-900 mt-0.5">
                    ✓ {fittedToken.label}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[10px] font-black px-1 text-center leading-tight">
                    {isHovered ? '⬇ 놓기!' : isCurrent ? '여기에!' : sl.slotLabel}
                  </span>
                  {isCurrent && (
                    <span className="text-[9px] font-bold text-sky-700">{sl.slotLabel}</span>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {dragGuide && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-800 flex items-center gap-1.5 animate-pop">
          <Hand className="h-4 w-4 shrink-0" />
          <span>{dragGuide}</span>
        </div>
      )}

      {/* Compact Visual Part Tokens (Icon + Short Label) */}
      {!finished && (
        <div className="space-y-1">
          <div className="text-xs font-black text-sky-900">
            🔧 {curSlot.slotLabel} 부품을 잡아서 위 그림의 반짝이는 원 안에 끼워 넣으세요:
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {shuffledChoices.map((tok) => {
              const isBeingDragged = drag?.itemKey === tok.id;
              return (
                <div
                  key={tok.id}
                  onPointerDown={(e) => startDrag(e, tok.id, tok.label, { emoji: tok.emoji })}
                  className={`touch-none border-2 py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 transition ${
                    isLocked
                      ? 'border-slate-200 bg-slate-100 opacity-50 cursor-not-allowed'
                      : isBeingDragged
                      ? 'border-sky-400 bg-sky-50 opacity-40 scale-95'
                      : 'border-sky-300 bg-white hover:border-amber-400 hover:bg-amber-50 shadow-xs cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <span className="text-2xl sm:text-3xl leading-none">{tok.emoji}</span>
                  <span className="text-xs sm:text-sm font-black text-slate-900 text-center">
                    {tok.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {drag && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-amber-500 bg-white/95 px-4 py-2 shadow-2xl flex items-center gap-1.5 font-black text-xs sm:text-sm text-slate-900 whitespace-nowrap"
          style={{ left: drag.x, top: drag.y }}
        >
          <span className="text-xl">{drag.emoji}</span>
          <span>{drag.label}</span>
        </div>
      )}
    </div>
  );
}
