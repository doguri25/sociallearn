import { useMemo, useState } from 'react';
import { CheckCircle2, Wrench } from 'lucide-react';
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
    prompt: '바퀴가 부러진 달구지를 옛날 자연 재료·동력·길에 맞게 수리해 주세요!',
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
    prompt: '시간 나침반이 근대로 도약했어요! 증기 기차가 달릴 수 있도록 핵심 부품 3가지를 조립하세요!',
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

export function ToolRepairGame({
  configId,
  domain,
  isLocked,
  onScoreAction,
  onMistake,
  onComplete,
}: MiniGameProps) {
  // Phone evolution repair mode
  const isPhoneMode = configId === 'ep4_phone_workshop';

  const [roundIdx, setRoundIdx] = useState(0);
  const [slotIdx, setSlotIdx] = useState(0);
  const [phonePlaced, setPhonePlaced] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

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

  if (isPhoneMode) {
    const nextOrder = phonePlaced.length + 1;
    const handlePickPhone = (step: (typeof PHONE_STEPS)[number]) => {
      if (isLocked || finished || phonePlaced.includes(step.id)) return;
      playClick();
      if (step.order === nextOrder) {
        const nextList = [...phonePlaced, step.id];
        setPhonePlaced(nextList);
        onScoreAction(
          `${step.order}단계 "${step.label}" 회로 복구!`,
          step.desc,
          domain
        );
        if (nextList.length === PHONE_STEPS.length) {
          setFinished(true);
          onComplete('교환원 아주머니의 4단계 전화기 통신 회로를 모두 복구했습니다!');
        }
      } else {
        onMistake(step.hint, domain, true);
      }
    };

    return (
      <div className="space-y-4 animate-pop">
        <div className="rounded-xl border-2 border-teal-300 bg-teal-50/85 p-3.5 sm:p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-black text-teal-700 flex items-center gap-1.5">
              <Wrench className="h-4 w-4" />
              전화국 교환원 수리 공방 · 전화기 변천 4단계
            </div>
            <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">
              초기 전화기부터 스마트폰까지, 발전 순서대로 1 → 2 → 3 → 4단계 버튼을 눌러 회로를 연결하세요!
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-white border border-teal-300 px-3 py-1 text-xs font-black text-teal-800">
            {phonePlaced.length} / 4
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {PHONE_STEPS.map((st, idx) => {
            const filled = idx < phonePlaced.length;
            const target = idx + 1 === nextOrder;
            return (
              <div
                key={st.id}
                className={`rounded-xl border-2 p-3 flex flex-col items-center justify-center min-h-[112px] text-center ${
                  filled
                    ? 'border-emerald-400 bg-emerald-50'
                    : target
                    ? 'border-dashed border-sky-400 bg-sky-50/75'
                    : 'border-dashed border-slate-200 bg-slate-50'
                }`}
              >
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-black mb-1 ${
                    filled
                      ? 'bg-emerald-500 text-white'
                      : target
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {idx + 1}단계
                </span>
                {filled ? (
                  <>
                    <SocialIllustration id={st.illustration} className="w-12 h-12" />
                    <span className="text-xs font-black text-emerald-950 mt-1">{st.label}</span>
                  </>
                ) : (
                  <span className="text-[11px] font-bold text-slate-400 mt-1">
                    {target ? '여기에 연결!' : '대기 중'}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {shuffledPhoneSteps.map((step) => {
            const done = phonePlaced.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                disabled={isLocked || done || finished}
                onClick={() => handlePickPhone(step)}
                className={`slant-btn border-2 p-3 rounded-xl flex items-center gap-3 text-left ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/70 opacity-65'
                    : isLocked
                    ? 'border-slate-200 bg-slate-100 text-slate-400'
                    : 'border-sky-300 bg-white hover:border-teal-400 hover:bg-teal-50/50 text-slate-900 shadow-xs'
                }`}
              >
                <span className="w-full justify-start gap-3 text-left">
                  <SocialIllustration id={step.illustration} className="w-14 h-14" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black text-slate-900">{step.label}</span>
                      {done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    </div>
                    <p className="text-xs font-medium text-slate-600 mt-0.5 leading-snug">
                      {step.desc}
                    </p>
                  </div>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (!curRound || !curSlot) return null;

  const handleSelectPart = (choice: string) => {
    if (isLocked || finished) return;
    playClick();
    if (choice === curSlot.correctPart) {
      onScoreAction(`${curSlot.slotLabel} 장착 완료!`, curSlot.explain, domain);
      if (slotIdx + 1 < curRound.slots.length) {
        setSlotIdx((i) => i + 1);
      } else if (roundIdx + 1 < TRANSPORT_ROUNDS.length) {
        setRoundIdx((r) => r + 1);
        setSlotIdx(0);
      } else {
        setFinished(true);
        onComplete('달구지와 증기 기차를 모두 완벽히 수리해 옛날과 근대 교통의 변화를 깨달았어요!');
      }
    } else {
      onMistake(curSlot.hint, domain, true);
    }
  };

  return (
    <div className="space-y-4 animate-pop">
      <div className="rounded-xl border-2 border-amber-300 bg-amber-50/85 p-4 flex flex-col sm:flex-row items-center gap-4">
        <SocialIllustration id={curRound.illustration} className="w-20 h-20" />
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
            <span className="slant-badge bg-amber-400 px-3 py-0.5 text-[11px] font-black text-amber-950">
              <span>🛠️ 수리 의뢰 {roundIdx + 1}/2 · {curRound.clientBadge}</span>
            </span>
            <span className="text-xs font-black text-sky-800">{curRound.toolTitle}</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-800">{curRound.prompt}</p>
        </div>
      </div>

      {/* 조립 3단계 슬롯 */}
      <div className="grid grid-cols-3 gap-2">
        {curRound.slots.map((sl, idx) => {
          const isDone = finished || idx < slotIdx;
          const isCurrent = !finished && idx === slotIdx;
          return (
            <div
              key={sl.slotLabel}
              className={`rounded-xl border-2 p-2.5 text-center ${
                isDone
                  ? 'border-emerald-400 bg-emerald-50'
                  : isCurrent
                  ? 'border-sky-400 bg-sky-50'
                  : 'border-dashed border-slate-200 bg-slate-50'
              }`}
            >
              <div className="text-[11px] font-black text-slate-500">{sl.slotLabel}</div>
              <div className="mt-1 text-xs font-black text-slate-900">
                {isDone ? `✓ ${sl.correctPart}` : isCurrent ? '부품을 골라 주세요!' : '대기 중'}
              </div>
            </div>
          );
        })}
      </div>

      {!finished && (
        <div className="space-y-2">
          <div className="text-xs font-black text-sky-800">
            🔧 {curSlot.slotLabel} 부품을 터치해서 끼워 넣으세요:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {shuffledChoices.map((ch) => (
              <button
                key={ch}
                type="button"
                disabled={isLocked}
                onClick={() => handleSelectPart(ch)}
                className={`slant-btn border-2 px-4 py-3.5 rounded-xl font-black text-xs sm:text-sm ${
                  isLocked
                    ? 'border-slate-200 bg-slate-100 text-slate-400'
                    : 'border-sky-300 bg-white hover:border-amber-400 hover:bg-amber-50 text-slate-900 shadow-xs'
                }`}
              >
                <span>⚙️ {ch}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
