import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, GripVertical, Hand, Wrench } from 'lucide-react';
import type { IllustrationId } from '../../types/game';
import { deterministicShuffle } from '../../utils/scoring';
import { playClick } from '../../utils/sound';
import { SocialIllustration } from '../illustrations/SocialIllustrations';
import type { MiniGameProps } from './types';

interface RepairRound {
  id: string;
  clientBadge: string;
  toolTitle: string;
  illustration: IllustrationId;
  prompt: string;
  slots: Array<{
    slotLabel: string;
    correctPart: string;
    choices: string[];
    hint: string;
    explain: string;
  }>;
}

const TRANSPORT_ROUNDS: RepairRound[] = [
  {
    id: 'round-dalguji',
    clientBadge: '조선시대 · 영남대로 농부 아저씨',
    toolTitle: '고장 난 나무 달구지 수리하기',
    illustration: 'dalguji',
    prompt: '알맞은 부품을 끌어다 위 반짝이는 수리 슬롯에 올려놓으세요!',
    slots: [
      {
        slotLabel: '1. 재료 선택',
        correctPart: '단단한 나무 바퀴',
        choices: ['단단한 나무 바퀴', '얇은 한지 바퀴', '쉽게 깨지는 진흙 바퀴'],
        hint: '옛날 달구지는 숲에서 구할 수 있는 튼튼한 나무 같은 자연 재료로 만들었어요!',
        explain: '자연에서 얻은 튼튼한 나무로 달구지 바퀴를 맞췄어요!',
      },
      {
        slotLabel: '2. 움직이는 힘',
        correctPart: '힘센 소의 힘',
        choices: ['힘센 소의 힘', '바람을 받는 돛', '사공이 노를 젓는 힘'],
        hint: '흙길 위에서 무거운 짐 수레를 끄는 데 알맞은 가축(동물)의 힘을 골라 보세요!',
        explain: '동물의 힘으로 무거운 쌀 가마니도 끌 수 있게 됐어요!',
      },
      {
        slotLabel: '3. 달릴 길',
        correctPart: '영남대로 흙길',
        choices: ['영남대로 흙길', '깊은 남해 바닷길', '물살 센 낙동강'],
        hint: '바퀴 달린 달구지가 짐을 싣고 지나가는 땅 위의 길은 어디일까요?',
        explain: '흙길에 딱 맞게 수리 완료! 농부 아저씨가 환하게 웃으며 고마워하시네요!',
      },
    ],
  },
  {
    id: 'round-steam',
    clientBadge: '⏱️ 시간 도약 · 근대 철도 기관사',
    toolTitle: '최초의 기계 교통수단: 증기 기차 정비',
    illustration: 'steam',
    prompt: '시간 나침반이 근대로 도약했어요! 알맞은 부품을 끌어다 수리 슬롯에 끼워 넣으세요!',
    slots: [
      {
        slotLabel: '1. 동력 만들기',
        correctPart: '물을 끓인 수증기의 힘',
        choices: ['물을 끓인 수증기의 힘', '노를 젓는 사공의 힘', '바람을 받는 천 돛'],
        hint: '증기 기차는 이름처럼 석탄 불로 물을 끓여 나온 수증기의 힘을 써요!',
        explain: '수증기의 힘 덕분에 사람의 힘보다 훨씬 강하고 빠르게 달릴 수 있어요!',
      },
      {
        slotLabel: '2. 달릴 선로',
        correctPart: '단단한 쇠 철길',
        choices: ['단단한 쇠 철길', '좁은 산골 흙길', '물결치는 바닷길'],
        hint: '무거운 기차가 많은 짐을 싣고 안정적으로 달리려면 쇠로 만든 선로가 필요해요.',
        explain: '철길 위를 달리며 이전보다 훨씬 많은 물건과 사람을 옮기게 됐어요!',
      },
      {
        slotLabel: '3. 달라진 생활',
        correctPart: '먼 곳도 빠르게 이동',
        choices: ['먼 곳도 빠르게 이동', '보름 이상 더 오래 걸림', '집 밖 이동 불가능'],
        hint: '기계의 힘을 쓰기 시작하면서 이동 시간과 거리가 어떻게 변했나요?',
        explain: '증기 기차 정비 완벽 완료! 이제 오늘날 KTX 시대까지 시간여행을 이어 가요!',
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
    desc: '전화국의 교환원이 선을 직접 꽂아 연결했어요.',
    hint: '가장 먼저 등장한 전화기는 교환원이 직접 선을 연결하던 방식이에요.',
  },
  {
    id: 'ph-2',
    order: 2,
    label: '유선 전화기',
    illustration: 'phone_wired',
    desc: '집이나 사무실의 선에 연결해 번호를 눌러 통화했어요.',
    hint: '교환원 이후 집집마다 선을 깔아 번호를 돌려 거는 유선 전화기가 보급됐어요.',
  },
  {
    id: 'ph-3',
    order: 3,
    label: '초기 휴대 전화',
    illustration: 'phone_mobile',
    desc: '선이 사라져 밖으로 들고 다니며 통화·문자를 보냈어요.',
    hint: '유선 전화기 다음으로 선 없이 들고 다니는 초기 휴대 전화가 등장했어요.',
  },
  {
    id: 'ph-4',
    order: 4,
    label: '스마트폰',
    illustration: 'smartphone',
    desc: '영상 통화·인터넷·메신저까지 손안에서 한 번에 해요.',
    hint: '가장 최근 단계는 인터넷과 앱까지 모두 쓰는 스마트폰이에요.',
  },
];

interface DragState {
  itemKey: string;
  label: string;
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
    const pad = 16;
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
        setDragGuide('👆 카드를 꾹 눌러 위 반짝이는 빈 슬롯까지 끌어다 놓으세요!');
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
            `${expectedIdx + 1}단계 반짝이는 빈 슬롯에 순서대로 끌어다 연결해 주세요!`,
            domain,
            true
          );
          return;
        }

        if (step.order === expectedIdx + 1) {
          const nextList = [...phonePlaced, step.id];
          setPhonePlaced(nextList);
          onScoreAction(`${step.order}단계 "${step.label}" 회로 연결!`, step.desc, domain);
          if (nextList.length === PHONE_STEPS.length) {
            setFinished(true);
            onComplete('교환원 아주머니의 4단계 전화기 통신 회로를 드래그로 모두 연결했습니다!');
          }
        } else {
          onMistake(step.hint, domain, true);
        }
        return;
      }

      if (!curRound || !curSlot) return;

      if (droppedSlotIdx !== slotIdx) {
        onMistake(
          `지금 조립할 칸은 "${curSlot.slotLabel}" 슬롯이에요! 반짝이는 칸에 올려놓아 주세요.`,
          domain,
          true
        );
        return;
      }

      if (itemKey === curSlot.correctPart) {
        onScoreAction(`${curSlot.slotLabel} 장착 완료!`, curSlot.explain, domain);
        if (slotIdx + 1 < curRound.slots.length) {
          setSlotIdx((i) => i + 1);
        } else if (roundIdx + 1 < TRANSPORT_ROUNDS.length) {
          setRoundIdx((r) => r + 1);
          setSlotIdx(0);
        } else {
          setFinished(true);
          onComplete('달구지와 증기 기차를 모두 드래그 조립으로 완벽히 수리했어요!');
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
    illustration?: IllustrationId
  ) => {
    if (isLocked || finished) return;
    e.preventDefault();
    playClick();
    setDragGuide(null);
    setDrag({
      itemKey,
      label,
      illustration,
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
      <div className="space-y-3 animate-pop select-none">
        <div className="rounded-xl border-2 border-teal-300 bg-teal-50/90 p-3 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-teal-700 flex items-center gap-1.5">
              <Wrench className="h-4 w-4" />
              전화국 교환원 수리 공방 · 드래그 앤 드롭 연결
            </div>
            <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">
              아래 전화기 카드를 끌어다 위 <strong>1 → 2 → 3 → 4단계 빈 슬롯</strong>에 놓으세요!
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-white border border-teal-300 px-2.5 py-0.5 text-xs font-black text-teal-800">
            {phonePlaced.length} / 4
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                className={`rounded-xl border-2 p-2.5 flex flex-col items-center justify-center min-h-[104px] text-center transition-all ${
                  filledStep
                    ? 'border-emerald-400 bg-emerald-50'
                    : isHovered
                    ? 'border-amber-400 bg-amber-100/90 scale-[1.03] shadow-md ring-2 ring-amber-300'
                    : isTarget
                    ? 'border-dashed border-sky-500 bg-sky-50/90 ring-2 ring-sky-200'
                    : 'border-dashed border-slate-200 bg-slate-50'
                }`}
              >
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black mb-1 ${
                    filledStep
                      ? 'bg-emerald-500 text-white'
                      : isHovered
                      ? 'bg-amber-500 text-white'
                      : isTarget
                      ? 'bg-sky-500 text-white animate-pulse'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {idx + 1}단계
                </span>
                {filledStep ? (
                  <>
                    <SocialIllustration id={filledStep.illustration} className="w-11 h-11" />
                    <span className="text-xs font-black text-emerald-950 mt-0.5">
                      {filledStep.label}
                    </span>
                  </>
                ) : (
                  <span className="text-[11px] font-black text-sky-700 mt-1">
                    {isHovered ? '⬇ 여기에 놓기!' : isTarget ? '여기로 드래그!' : '대기 중'}
                  </span>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {shuffledPhoneSteps.map((step) => {
            const done = phonePlaced.includes(step.id);
            const isBeingDragged = drag?.itemKey === step.id;
            return (
              <div
                key={step.id}
                onPointerDown={(e) => {
                  if (!done) startDrag(e, step.id, step.label, step.illustration);
                }}
                className={`touch-none border-2 p-2.5 sm:p-3 rounded-xl flex items-center gap-2.5 transition ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/70 opacity-60 cursor-default'
                    : isLocked
                    ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                    : isBeingDragged
                    ? 'border-sky-400 bg-sky-50 opacity-45 scale-95'
                    : 'border-sky-300 bg-white hover:border-teal-400 hover:bg-teal-50/50 text-slate-900 shadow-xs cursor-grab active:cursor-grabbing'
                }`}
              >
                <GripVertical className="h-4 w-4 text-slate-400 shrink-0" />
                <SocialIllustration id={step.illustration} className="w-12 h-12 sm:w-14 sm:h-14" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs sm:text-sm font-black text-slate-900">{step.label}</span>
                    {done && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                  </div>
                  <p className="text-[11px] sm:text-xs font-medium text-slate-600 mt-0.5 leading-snug">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {drag && (
          <div
            className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-teal-500 bg-white/95 px-3.5 py-2 shadow-2xl flex items-center gap-2"
            style={{ left: drag.x, top: drag.y }}
          >
            {drag.illustration && <SocialIllustration id={drag.illustration} className="w-10 h-10" />}
            <span className="text-xs sm:text-sm font-black text-teal-900">{drag.label}</span>
          </div>
        )}
      </div>
    );
  }

  if (!curRound || !curSlot) return null;

  return (
    <div className="space-y-3 animate-pop select-none">
      <div className="rounded-xl border-2 border-amber-300 bg-amber-50/90 p-3 sm:p-3.5 flex items-center gap-3">
        <SocialIllustration id={curRound.illustration} className="w-16 h-16 sm:w-20 sm:h-20" />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
            <span className="slant-badge bg-amber-400 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-black text-amber-950">
              <span>🛠️ 수리 의뢰 {roundIdx + 1}/2 · {curRound.clientBadge}</span>
            </span>
            <span className="text-xs font-black text-sky-800">{curRound.toolTitle}</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-800">{curRound.prompt}</p>
        </div>
      </div>

      {/* 조립 3단계 드롭 슬롯 */}
      <div className="grid grid-cols-3 gap-2">
        {curRound.slots.map((sl, idx) => {
          const isDone = finished || idx < slotIdx;
          const isCurrent = !finished && idx === slotIdx;
          const isHovered = hoverSlotIdx === idx && Boolean(drag);
          return (
            <div
              key={sl.slotLabel}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              className={`rounded-xl border-2 p-2.5 text-center min-h-[76px] flex flex-col justify-center transition-all ${
                isDone
                  ? 'border-emerald-400 bg-emerald-50'
                  : isHovered
                  ? 'border-amber-400 bg-amber-100/90 scale-[1.03] shadow-md ring-2 ring-amber-300'
                  : isCurrent
                  ? 'border-dashed border-sky-500 bg-sky-50 ring-2 ring-sky-200'
                  : 'border-dashed border-slate-200 bg-slate-50'
              }`}
            >
              <div className="text-[10px] sm:text-[11px] font-black text-slate-500">{sl.slotLabel}</div>
              <div className="mt-1 text-xs font-black text-slate-900">
                {isDone
                  ? `✓ ${sl.correctPart}`
                  : isHovered
                  ? '⬇ 여기에 놓기!'
                  : isCurrent
                  ? '여기로 드래그!'
                  : '대기 중'}
              </div>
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

      {!finished && (
        <div className="space-y-1.5">
          <div className="text-xs font-black text-sky-800">
            🔧 {curSlot.slotLabel} 부품을 잡아서 위 점선 슬롯으로 끌어다 놓으세요:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {shuffledChoices.map((ch) => {
              const isBeingDragged = drag?.itemKey === ch;
              return (
                <div
                  key={ch}
                  onPointerDown={(e) => startDrag(e, ch, ch)}
                  className={`touch-none border-2 px-3 py-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition ${
                    isLocked
                      ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                      : isBeingDragged
                      ? 'border-sky-400 bg-sky-50 opacity-45 scale-95'
                      : 'border-sky-300 bg-white hover:border-amber-400 hover:bg-amber-50 text-slate-900 shadow-xs cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <GripVertical className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>⚙️ {ch}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {drag && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-amber-500 bg-white/95 px-4 py-2.5 shadow-2xl font-black text-xs sm:text-sm text-slate-900 whitespace-nowrap"
          style={{ left: drag.x, top: drag.y }}
        >
          ⚙️ {drag.label}
        </div>
      )}
    </div>
  );
}
