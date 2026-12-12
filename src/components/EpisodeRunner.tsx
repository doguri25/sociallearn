import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Heart,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Timer,
} from 'lucide-react';
import { BACKGROUNDS, CHARACTERS } from '../data/episodes';
import type {
  CitySlotItem,
  CityZoneId,
  DomainKey,
  EpisodeConfig,
  OrderStep,
  StageResult,
} from '../types/game';
import {
  COOLDOWN_MS,
  calculateCorrectPoints,
  calculateStars,
  calculateWrongPenalty,
  createEmptyDomainStats,
} from '../utils/scoring';
import {
  playClick,
  playCooldownReady,
  playCorrect,
  playHeartBreak,
  playStageClear,
  playVaultDigit,
  playWrong,
} from '../utils/sound';
import { fireConfetti } from '../utils/confetti';
import { VnStage } from './VnStage';
import { TimeTravelDeliveryMission } from './missions/TimeTravelDeliveryMission';
import { TrafficCityBuilderMission } from './missions/TrafficCityBuilderMission';
import { FutureSafetyMission } from './missions/FutureSafetyMission';
import { CommRelayMission } from './missions/CommRelayMission';
import { DigitalEtiquetteMission } from './missions/DigitalEtiquetteMission';
import { OrderMission } from './missions/OrderMission';
import { QuizMission } from './missions/QuizMission';

type EpScreen = 'BRIEFING' | 'MISSION' | 'QUIZ' | 'CLEAR';

interface EpisodeRunnerProps {
  episode: EpisodeConfig;
  hasNextEpisode: boolean;
  isOverlayOpen?: boolean;
  onEpisodeComplete: (result: StageResult) => void;
  onNextEpisode: () => void;
  onGoEnding: () => void;
  onGoHome: () => void;
  onLiveComboChange: (combo: number) => void;
}

interface FeedbackState {
  type: 'correct' | 'wrong';
  title: string;
  detail: string;
}

const EMPTY_CITY_ZONES = (): Record<CityZoneId, CitySlotItem[]> => ({
  sky: [],
  sea: [],
  land: [],
  eco: [],
});

export function EpisodeRunner({
  episode,
  hasNextEpisode,
  isOverlayOpen = false,
  onEpisodeComplete,
  onNextEpisode,
  onGoEnding,
  onGoHome,
  onLiveComboChange,
}: EpisodeRunnerProps) {
  const [screen, setScreen] = useState<EpScreen>('BRIEFING');
  const [dialogueStep, setDialogueStep] = useState(0);
  const [clearStep, setClearStep] = useState(0);
  const [locationJustChanged, setLocationJustChanged] = useState(false);

  const [hearts, setHearts] = useState(episode.hearts);
  const [score, setScore] = useState(0);
  const [penaltyPoints, setPenaltyPoints] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [retries, setRetries] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [domainStats, setDomainStats] = useState(createEmptyDomainStats);

  const [missionIdx, setMissionIdx] = useState(0);
  const [placedByZone, setPlacedByZone] = useState<Record<CityZoneId, CitySlotItem[]>>(EMPTY_CITY_ZONES);
  const [orderPlacedIds, setOrderPlacedIds] = useState<string[]>([]);
  const [orderPhase, setOrderPhase] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [unlockedDigits, setUnlockedDigits] = useState<string[]>([]);

  const [wrongStreakOnCurrent, setWrongStreakOnCurrent] = useState(0);
  const [cooldownMs, setCooldownMs] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [showCorrectNext, setShowCorrectNext] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [failedOut, setFailedOut] = useState(false);
  const [completedResult, setCompletedResult] = useState<StageResult | null>(null);

  const cooldownRef = useRef<number | null>(null);
  const wasCooldownRef = useRef(false);

  useEffect(() => {
    setScreen('BRIEFING');
    setDialogueStep(0);
    setClearStep(0);
    setLocationJustChanged(false);
    setHearts(episode.hearts);
    setScore(0);
    setPenaltyPoints(0);
    setCorrectCount(0);
    setWrongCount(0);
    setRetries(0);
    setCombo(0);
    setMaxCombo(0);
    setDomainStats(createEmptyDomainStats());
    setMissionIdx(0);
    setPlacedByZone(EMPTY_CITY_ZONES());
    setOrderPlacedIds([]);
    setOrderPhase(false);
    setQuizIdx(0);
    setUnlockedDigits([]);
    setWrongStreakOnCurrent(0);
    setCooldownMs(0);
    setFeedback(null);
    setShowCorrectNext(false);
    setFailedOut(false);
    setCompletedResult(null);
  }, [episode]);

  useEffect(() => {
    onLiveComboChange(combo);
  }, [combo, onLiveComboChange]);

  useEffect(() => {
    if (cooldownMs <= 0) return;
    cooldownRef.current = window.setInterval(() => {
      setCooldownMs((prev) => {
        if (prev <= 100) {
          if (cooldownRef.current) window.clearInterval(cooldownRef.current);
          return 0;
        }
        return prev - 100;
      });
    }, 100);
    return () => {
      if (cooldownRef.current) window.clearInterval(cooldownRef.current);
    };
  }, [cooldownMs > 0]);

  useEffect(() => {
    if (cooldownMs > 0) {
      wasCooldownRef.current = true;
    } else if (wasCooldownRef.current) {
      wasCooldownRef.current = false;
      if (!failedOut) {
        playCooldownReady();
      }
    }
  }, [cooldownMs, failedOut]);

  const isLocked = cooldownMs > 0 || showCorrectNext || failedOut;
  const bgInfo = BACKGROUNDS[episode.mainBg];

  const startMission = () => {
    setFeedback(null);
    setShowCorrectNext(false);
    setWrongStreakOnCurrent(0);
    setScreen('MISSION');
  };

  const completeEpisode = (
    finalScore: number,
    finalPenalty: number,
    finalCorrect: number,
    finalWrong: number,
    finalMaxCombo: number,
    finalHearts: number,
    finalDomainStats: typeof domainStats
  ) => {
    playStageClear();
    fireConfetti();
    const res: StageResult = {
      completed: true,
      score: Math.max(0, finalScore),
      penaltyPoints: finalPenalty,
      correctCount: finalCorrect,
      wrongCount: finalWrong,
      retries,
      maxCombo: finalMaxCombo,
      stars: calculateStars(finalHearts, finalWrong),
      domainStats: finalDomainStats,
      completedAt: new Date().toISOString(),
    };
    setCompletedResult(res);
    onEpisodeComplete(res);
    setClearStep(0);
    setLocationJustChanged(false);
    setScreen('CLEAR');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCorrect = (
    domain: DomainKey,
    explanation: string,
    autoAdvance: boolean,
    digitToUnlock?: string
  ) => {
    const nextCombo = combo + 1;
    const nextMaxCombo = Math.max(maxCombo, nextCombo);
    const earned = calculateCorrectPoints(nextCombo, wrongStreakOnCurrent === 0);
    const nextScore = score + earned;
    const nextCorrect = correctCount + 1;
    const nextDomainStats = {
      ...domainStats,
      [domain]: {
        correct: domainStats[domain].correct + 1,
        wrong: domainStats[domain].wrong,
      },
    };

    if (digitToUnlock) {
      playVaultDigit();
    } else {
      playCorrect(nextCombo);
    }
    setCombo(nextCombo);
    setMaxCombo(nextMaxCombo);
    setScore(nextScore);
    setCorrectCount(nextCorrect);
    setDomainStats(nextDomainStats);
    setWrongStreakOnCurrent(0);

    if (digitToUnlock) {
      setUnlockedDigits((prev) => [...prev, digitToUnlock]);
    }

    setFeedback({
      type: 'correct',
      title: `정답! +${earned}점${nextCombo >= 2 ? ` (${nextCombo}연속 콤보!)` : ''}`,
      detail: explanation,
    });

    if (!autoAdvance) {
      setShowCorrectNext(true);
    }
  };

  const handleWrong = (domain: DomainKey, hint: string) => {
    const nextStreak = wrongStreakOnCurrent + 1;
    const penalty = calculateWrongPenalty(nextStreak);
    const nextScore = Math.max(0, score - penalty);
    const nextPenalty = penaltyPoints + penalty;
    const nextWrong = wrongCount + 1;
    const nextHearts = Math.max(0, hearts - 1);
    const nextDomainStats = {
      ...domainStats,
      [domain]: {
        correct: domainStats[domain].correct,
        wrong: domainStats[domain].wrong + 1,
      },
    };

    if (nextHearts === 0) {
      playHeartBreak();
    } else {
      playWrong();
    }
    setWrongStreakOnCurrent(nextStreak);
    setCombo(0);
    setScore(nextScore);
    setPenaltyPoints(nextPenalty);
    setWrongCount(nextWrong);
    setHearts(nextHearts);
    setDomainStats(nextDomainStats);
    setShakeKey((k) => k + 1);

    if (nextHearts === 0) {
      setCooldownMs(0);
      setFeedback({
        type: 'wrong',
        title: `아쉬워요! -${penalty}점 · 하트를 모두 사용했어요`,
        detail: hint,
      });
      setFailedOut(true);
      return;
    }

    setCooldownMs(COOLDOWN_MS);
    setFeedback({
      type: 'wrong',
      title: `오답! -${penalty}점 감점 · 콤보 초기화 (남은 하트 ${nextHearts}개)`,
      detail: `💡 하린의 교과서 힌트: ${hint}`,
    });
  };

  const handleRetryEpisode = () => {
    playClick();
    setHearts(episode.hearts);
    setScore(0);
    setPenaltyPoints(0);
    setCorrectCount(0);
    setWrongCount(0);
    setRetries((r) => r + 1);
    setCombo(0);
    setMaxCombo(0);
    setDomainStats(createEmptyDomainStats());
    setMissionIdx(0);
    setPlacedByZone(EMPTY_CITY_ZONES());
    setOrderPlacedIds([]);
    setOrderPhase(false);
    setQuizIdx(0);
    setUnlockedDigits([]);
    setWrongStreakOnCurrent(0);
    setCooldownMs(0);
    setFeedback(null);
    setShowCorrectNext(false);
    setFailedOut(false);
    startMission();
  };

  const onSelectDeliveryVehicle = (vehicleId: string) => {
    if (isLocked || !episode.deliveryMission) return;
    const task = episode.deliveryMission.tasks[missionIdx];
    if (!task) return;
    if (vehicleId === task.correctVehicleId) {
      handleCorrect(task.domain, task.explanation, false);
    } else {
      handleWrong(task.domain, task.hint);
    }
  };

  const onSelectCityZone = (zone: CityZoneId) => {
    if (isLocked || !episode.cityMission) return;
    const item = episode.cityMission.items[missionIdx];
    if (!item) return;
    if (zone === item.targetZone) {
      setPlacedByZone((prev) => ({
        ...prev,
        [zone]: [...prev[zone], item],
      }));
      handleCorrect(item.domain, item.explanation, false);
    } else {
      handleWrong(item.domain, item.hint);
    }
  };

  const onSelectFutureSafetyOption = (optionId: string) => {
    if (isLocked || !episode.futureSafetyMission) return;
    const task = episode.futureSafetyMission.tasks[missionIdx];
    if (!task) return;
    if (optionId === task.correctOptionId) {
      handleCorrect(task.domain, task.explanation, false);
    } else {
      handleWrong(task.domain, task.hint);
    }
  };

  const onSelectCommTool = (toolId: string) => {
    if (isLocked || !episode.commRelayMission) return;
    const task = episode.commRelayMission.tasks[missionIdx];
    if (!task) return;
    if (toolId === task.correctToolId) {
      handleCorrect(task.domain, task.explanation, false);
    } else {
      handleWrong(task.domain, task.hint);
    }
  };

  const onPickOrderStep = (step: OrderStep) => {
    if (isLocked || !episode.orderTask) return;
    const expected = orderPlacedIds.length + 1;
    if (step.orderIndex === expected) {
      const nextPlaced = [...orderPlacedIds, step.id];
      setOrderPlacedIds(nextPlaced);
      const isLast = nextPlaced.length === episode.orderTask.steps.length;
      handleCorrect(
        episode.orderTask.domain,
        isLast ? episode.orderTask.explanation : `${step.orderIndex}단계 "${step.label}" 연결 성공!`,
        !isLast
      );
    } else {
      handleWrong(episode.orderTask.domain, episode.orderTask.hint);
    }
  };

  const onJudgeEtiquette = (isGood: boolean) => {
    if (isLocked || !episode.etiquetteCases) return;
    const item = episode.etiquetteCases[missionIdx];
    if (!item) return;
    if (isGood === item.isGood) {
      handleCorrect(item.domain, item.explanation, false);
    } else {
      handleWrong(item.domain, item.hint);
    }
  };

  const onSelectQuiz = (optionIndex: number) => {
    if (isLocked) return;
    const q = episode.quizzes[quizIdx];
    if (!q) return;
    if (optionIndex === q.correctIndex) {
      handleCorrect(q.domain, q.explanation, false, q.vaultDigit);
    } else {
      handleWrong(q.domain, q.hint);
    }
  };

  const handleAdvanceNext = () => {
    playClick();
    setFeedback(null);
    setShowCorrectNext(false);
    setWrongStreakOnCurrent(0);

    if (screen === 'MISSION') {
      if (episode.missionKind === 'delivery' && episode.deliveryMission) {
        if (missionIdx + 1 >= episode.deliveryMission.tasks.length) {
          setScreen('QUIZ');
          setQuizIdx(0);
        } else {
          setMissionIdx((i) => i + 1);
        }
        return;
      }

      if (episode.missionKind === 'city' && episode.cityMission) {
        if (missionIdx + 1 >= episode.cityMission.items.length) {
          setScreen('QUIZ');
          setQuizIdx(0);
        } else {
          setMissionIdx((i) => i + 1);
        }
        return;
      }

      if (episode.missionKind === 'future_safety' && episode.futureSafetyMission) {
        if (missionIdx + 1 >= episode.futureSafetyMission.tasks.length) {
          setScreen('QUIZ');
          setQuizIdx(0);
        } else {
          setMissionIdx((i) => i + 1);
        }
        return;
      }

      if (episode.missionKind === 'comm_relay') {
        if (!orderPhase && episode.commRelayMission) {
          if (missionIdx + 1 >= episode.commRelayMission.tasks.length) {
            setOrderPhase(true);
          } else {
            setMissionIdx((i) => i + 1);
          }
        } else {
          setScreen('QUIZ');
          setQuizIdx(0);
        }
        return;
      }

      if (episode.missionKind === 'etiquette_and_vault' && episode.etiquetteCases) {
        if (missionIdx + 1 >= episode.etiquetteCases.length) {
          setScreen('QUIZ');
          setQuizIdx(0);
        } else {
          setMissionIdx((i) => i + 1);
        }
        return;
      }
    }

    if (screen === 'QUIZ') {
      if (quizIdx + 1 >= episode.quizzes.length) {
        completeEpisode(score, penaltyPoints, correctCount, wrongCount, maxCombo, hearts, domainStats);
      } else {
        setQuizIdx((i) => i + 1);
      }
    }
  };

  const steps = [
    { key: 'BRIEFING', label: '1. 스토리' },
    { key: 'MISSION', label: '2. 사회 체험 미션' },
    { key: 'QUIZ', label: episode.number === 5 ? '3. 금고 해제' : '3. 사건 추리' },
    { key: 'CLEAR', label: '4. 톱니 회수' },
  ];
  const curPhaseIdx = steps.findIndex((s) => s.key === screen);

  return (
    <section className="space-y-3.5 sm:space-y-4">
      <div className="cyber-panel flex flex-wrap items-center justify-between gap-2 sm:gap-3 px-3.5 py-2.5 sm:px-4 sm:py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="slant-badge bg-sky-100 border border-sky-300 px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-sky-800">
              <span>{episode.code}</span>
            </span>
            <span className="slant-badge bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-amber-800">
              <span>⚙️ {episode.gearName}</span>
            </span>
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 truncate">
              {episode.category}
            </span>
          </div>
          <h1 className="mt-0.5 text-sm sm:text-lg font-black text-slate-900 truncate">
            {episode.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          {steps.map((s, i) => {
            const active = i === curPhaseIdx;
            const done = i < curPhaseIdx;
            const cls = active
              ? 'bg-sky-500 text-white font-black shadow-sm'
              : done
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold'
              : 'bg-slate-100 text-slate-500 border border-slate-200 font-medium';
            return (
              <span
                key={s.key}
                className={`rounded-md px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs ${cls}`}
              >
                {done ? '✓ ' : ''}
                {s.label}
              </span>
            );
          })}
        </div>
      </div>

      {screen === 'BRIEFING' && (
        <VnStage
          lines={episode.briefing}
          stepIdx={dialogueStep}
          locationJustChanged={locationJustChanged}
          disabled={isOverlayOpen}
          onNext={() => {
            if (dialogueStep < episode.briefing.length - 1) {
              const prevBg = episode.briefing[dialogueStep].bg;
              const nextLine = episode.briefing[dialogueStep + 1];
              setLocationJustChanged(nextLine.bg !== prevBg);
              setDialogueStep((i) => i + 1);
            } else {
              startMission();
            }
          }}
          onSkip={startMission}
          nextLabel={dialogueStep >= episode.briefing.length - 1 ? '현장 미션 시작 ▶' : '다음 대화 ▶'}
        />
      )}

      {(screen === 'MISSION' || screen === 'QUIZ') && (
        <div
          key={shakeKey}
          className={`scene-backdrop-wrap p-3.5 sm:p-5 border-2 border-sky-200 bg-white/85 shadow-md space-y-4 ${
            shakeKey > 0 && cooldownMs > 0 ? 'animate-shake' : ''
          }`}
        >
          <div className="scene-backdrop-bg" style={{ backgroundImage: `url('${bgInfo.img}')` }} />

          <div className="relative z-10 cyber-panel cyber-panel-amber px-3.5 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <img
                src={CHARACTERS.doyun.sprites.base}
                alt="도윤"
                className="h-16 sm:h-20 w-auto object-contain shrink-0 drop-shadow"
              />
              <div>
                <div className="text-xs font-black text-orange-700">
                  📍 {bgInfo.name} ·{' '}
                  {screen === 'MISSION' ? episode.missionTitle : '사건 추리 질문'}
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5">
                  {screen === 'MISSION'
                    ? episode.missionSubtitle
                    : '교과서 단서를 떠올리며 신중히 답을 고르세요!'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 shrink-0 text-xs font-black">
              <span className="rounded-lg bg-white border border-sky-200 px-2.5 py-1.5 text-sky-800">
                점수 {score}
              </span>
              {penaltyPoints > 0 && (
                <span className="rounded-lg bg-rose-100 border border-rose-200 px-2.5 py-1.5 text-rose-700">
                  감점 -{penaltyPoints}
                </span>
              )}
              <span className="flex items-center gap-1 rounded-lg bg-amber-100 border border-amber-300 px-2.5 py-1.5 text-amber-900">
                <Flame className="h-3.5 w-3.5 text-amber-600" />
                {combo}
              </span>
              <span className="flex items-center gap-1 rounded-lg bg-white border border-rose-200 px-2.5 py-1.5">
                {Array.from({ length: episode.hearts }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`h-4 w-4 ${
                      idx < hearts ? 'fill-rose-500 text-rose-500' : 'fill-slate-200 text-slate-300'
                    }`}
                  />
                ))}
              </span>
            </div>
          </div>

          {cooldownMs > 0 && (
            <div
              role="status"
              className="relative z-10 rounded-xl border-2 border-rose-300 bg-rose-50 p-3.5 shadow-xs animate-pop"
            >
              <div className="flex items-center justify-between gap-2 text-rose-800 font-black text-xs sm:text-sm">
                <span className="flex items-center gap-2">
                  <Timer className="h-4 w-4 text-rose-600 animate-spin" />
                  마구 클릭 방지 잠금 중! {(cooldownMs / 1000).toFixed(1)}초 동안 하린의 힌트를 읽어 보세요.
                </span>
                <span className="rounded bg-rose-200 px-2 py-0.5 text-[11px]">버튼 잠김</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-rose-200">
                <div
                  className="h-full bg-rose-500 transition-all duration-100"
                  style={{ width: `${Math.round((cooldownMs / COOLDOWN_MS) * 100)}%` }}
                />
              </div>
            </div>
          )}

          <div className="relative z-10">
            {screen === 'MISSION' &&
              episode.missionKind === 'delivery' &&
              episode.deliveryMission &&
              episode.deliveryMission.tasks[missionIdx] && (
                <div className="cyber-panel p-4 sm:p-6">
                  <TimeTravelDeliveryMission
                    vehicles={episode.deliveryMission.vehicles}
                    task={episode.deliveryMission.tasks[missionIdx]}
                    currentIndex={missionIdx}
                    totalCount={episode.deliveryMission.tasks.length}
                    isLocked={isLocked}
                    onSelectVehicle={onSelectDeliveryVehicle}
                  />
                </div>
              )}

            {screen === 'MISSION' &&
              episode.missionKind === 'city' &&
              episode.cityMission && (
                <div className="cyber-panel p-4 sm:p-6">
                  <TrafficCityBuilderMission
                    items={episode.cityMission.items}
                    currentIndex={missionIdx}
                    placedByZone={placedByZone}
                    isLocked={isLocked}
                    onSelectZone={onSelectCityZone}
                  />
                </div>
              )}

            {screen === 'MISSION' &&
              episode.missionKind === 'future_safety' &&
              episode.futureSafetyMission &&
              episode.futureSafetyMission.tasks[missionIdx] && (
                <div className="cyber-panel p-4 sm:p-6">
                  <FutureSafetyMission
                    options={episode.futureSafetyMission.options}
                    task={episode.futureSafetyMission.tasks[missionIdx]}
                    currentIndex={missionIdx}
                    totalCount={episode.futureSafetyMission.tasks.length}
                    isLocked={isLocked}
                    onSelectOption={onSelectFutureSafetyOption}
                  />
                </div>
              )}

            {screen === 'MISSION' &&
              episode.missionKind === 'comm_relay' &&
              !orderPhase &&
              episode.commRelayMission &&
              episode.commRelayMission.tasks[missionIdx] && (
                <div className="cyber-panel p-4 sm:p-6">
                  <CommRelayMission
                    tools={episode.commRelayMission.tools}
                    task={episode.commRelayMission.tasks[missionIdx]}
                    currentIndex={missionIdx}
                    totalCount={episode.commRelayMission.tasks.length}
                    isLocked={isLocked}
                    onSelectTool={onSelectCommTool}
                  />
                </div>
              )}

            {screen === 'MISSION' &&
              episode.missionKind === 'comm_relay' &&
              orderPhase &&
              episode.orderTask && (
                <div className="cyber-panel p-4 sm:p-6">
                  <OrderMission
                    title={episode.orderTask.title}
                    instruction={episode.orderTask.instruction}
                    steps={episode.orderTask.steps}
                    placedIds={orderPlacedIds}
                    isLocked={isLocked}
                    onPickStep={onPickOrderStep}
                  />
                </div>
              )}

            {screen === 'MISSION' &&
              episode.missionKind === 'etiquette_and_vault' &&
              episode.etiquetteCases &&
              episode.etiquetteCases[missionIdx] && (
                <div className="cyber-panel p-4 sm:p-6">
                  <DigitalEtiquetteMission
                    item={episode.etiquetteCases[missionIdx]}
                    currentIndex={missionIdx}
                    totalCount={episode.etiquetteCases.length}
                    isLocked={isLocked}
                    onJudge={onJudgeEtiquette}
                  />
                </div>
              )}

            {screen === 'QUIZ' && episode.quizzes[quizIdx] && (
              <QuizMission
                question={episode.quizzes[quizIdx]}
                currentIndex={quizIdx}
                totalCount={episode.quizzes.length}
                isLocked={isLocked}
                unlockedDigits={episode.number === 5 ? unlockedDigits : undefined}
                onSelectOption={onSelectQuiz}
              />
            )}
          </div>

          {feedback && (
            <div
              className={`relative z-10 rounded-xl border-2 p-4 animate-pop ${
                feedback.type === 'correct'
                  ? 'border-emerald-300 bg-emerald-50'
                  : 'border-amber-300 bg-amber-50'
              }`}
            >
              <div className="flex items-start gap-3">
                {feedback.type === 'correct' ? (
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                ) : (
                  <Lightbulb className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
                )}
                <div className="flex-1">
                  <p
                    className={`font-black text-sm sm:text-base ${
                      feedback.type === 'correct' ? 'text-emerald-900' : 'text-rose-800'
                    }`}
                  >
                    {feedback.title}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                    {feedback.detail}
                  </p>
                </div>
              </div>

              {showCorrectNext && (
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAdvanceNext}
                    className="slant-btn bg-emerald-400 px-5 py-2 text-xs sm:text-sm font-black text-slate-950 shadow-sm"
                  >
                    <span>
                      {screen === 'QUIZ' && quizIdx >= episode.quizzes.length - 1
                        ? '사건 해결 스토리 보기 ▶'
                        : '다음으로 진행 ▶'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {screen === 'CLEAR' && (
        <VnStage
          lines={episode.clearDialogue}
          stepIdx={clearStep}
          locationJustChanged={locationJustChanged}
          disabled={isOverlayOpen}
          onNext={() => {
            if (clearStep < episode.clearDialogue.length - 1) {
              const prevBg = episode.clearDialogue[clearStep].bg;
              const nextLine = episode.clearDialogue[clearStep + 1];
              setLocationJustChanged(nextLine.bg !== prevBg);
              setClearStep((i) => i + 1);
            } else if (hasNextEpisode) {
              onNextEpisode();
            } else {
              onGoEnding();
            }
          }}
          nextLabel={
            clearStep < episode.clearDialogue.length - 1
              ? '다음 대사 ▶'
              : hasNextEpisode
              ? '다음 장으로 이어서 출발 ▶'
              : '🏆 최종 랭크 확인 ▶'
          }
          badgeSlot={
            <div className="flex flex-wrap items-center gap-2">
              <span className="slant-badge bg-emerald-400 px-2.5 py-0.5 text-[11px] font-black text-slate-950">
                <span>✓ {episode.gearName} 회수!</span>
              </span>
              {completedResult && (
                <span className="text-[11px] sm:text-xs font-bold text-slate-600 tabular-nums">
                  <strong className="text-sky-700">{completedResult.score.toLocaleString()}점</strong> ·
                  오답 {completedResult.wrongCount}회 (-{completedResult.penaltyPoints}점) · ⭐{' '}
                  {completedResult.stars}/3
                </span>
              )}
            </div>
          }
        />
      )}

      {failedOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="cyber-panel w-full max-w-md p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100">
              <ShieldAlert className="h-8 w-8 text-rose-600" />
            </div>
            <h3 className="font-display mt-3 text-2xl text-slate-900">하트를 모두 사용했어요!</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              괜찮아요! 마구 누르지 않고 하린의 교과서 힌트를 읽으며 다시 도전하면 금방 해결할 수 있어요.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleRetryEpisode}
                className="slant-btn flex-1 bg-sky-500 px-4 py-2.5 text-sm font-black text-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  <RotateCcw className="h-4 w-4" /> 이 장 다시 도전
                </span>
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="slant-btn flex-1 border border-slate-300 bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-700"
              >
                <span>타이틀 화면으로</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
