import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Heart,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Timer,
} from 'lucide-react';
import { BACKGROUNDS, CHARACTERS } from '../data/episodes';
import type { DomainKey, EpisodeConfig, StageResult, StoryChoiceOption } from '../types/game';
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
import { StoryChoiceStage } from './StoryChoiceStage';
import { QuizMission } from './missions/QuizMission';
import { ToolRepairGame } from './minigames/ToolRepairGame';
import { RiverRailArcadeGame } from './minigames/RiverRailArcadeGame';
import { HarborPilotSimGame } from './minigames/HarborPilotSimGame';
import { CrosswalkTimingGame } from './minigames/CrosswalkTimingGame';
import { UamSkyArcadeGame } from './minigames/UamSkyArcadeGame';
import { BongsuSignalSimGame } from './minigames/BongsuSignalSimGame';
import { DigitalShieldArcadeGame } from './minigames/DigitalShieldArcadeGame';

interface EpisodeRunnerProps {
  episode: EpisodeConfig;
  hasNextEpisode: boolean;
  isOverlayOpen?: boolean;
  externalSceneIdx?: number;
  onSceneIndexChange?: (idx: number) => void;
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

export function EpisodeRunner({
  episode,
  hasNextEpisode,
  isOverlayOpen = false,
  externalSceneIdx,
  onSceneIndexChange,
  onEpisodeComplete,
  onNextEpisode,
  onGoEnding,
  onGoHome,
  onLiveComboChange,
}: EpisodeRunnerProps) {
  const [sceneIdx, setSceneIdx] = useState(externalSceneIdx ?? 0);
  const [vnStep, setVnStep] = useState(0);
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

  const [quizIdx, setQuizIdx] = useState(0);
  const [unlockedDigits, setUnlockedDigits] = useState<string[]>([]);
  const [minigameSummary, setMinigameSummary] = useState<string | null>(null);

  const [wrongStreakOnCurrent, setWrongStreakOnCurrent] = useState(0);
  const [cooldownMs, setCooldownMs] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [showCorrectNext, setShowCorrectNext] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [failedOut, setFailedOut] = useState(false);
  const [completedResult, setCompletedResult] = useState<StageResult | null>(null);

  const cooldownRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const wasCooldownRef = useRef(false);
  const sceneIdxRef = useRef(sceneIdx);
  sceneIdxRef.current = sceneIdx;

  const latestRef = useRef({
    score,
    penaltyPoints,
    correctCount,
    wrongCount,
    combo,
    maxCombo,
    hearts,
    domainStats,
    wrongStreakOnCurrent,
    retries,
    failedOut,
  });
  latestRef.current = {
    score,
    penaltyPoints,
    correctCount,
    wrongCount,
    combo,
    maxCombo,
    hearts,
    domainStats,
    wrongStreakOnCurrent,
    retries,
    failedOut,
  };

  useEffect(() => {
    setSceneIdx(0);
    setVnStep(0);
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
    setQuizIdx(0);
    setUnlockedDigits([]);
    setMinigameSummary(null);
    setWrongStreakOnCurrent(0);
    setCooldownMs(0);
    setFeedback(null);
    setShowCorrectNext(false);
    setFailedOut(false);
    setCompletedResult(null);
  }, [episode]);

  // Sync with browser history back navigation (popstate)
  useEffect(() => {
    if (externalSceneIdx === undefined || externalSceneIdx === sceneIdxRef.current) return;
    if (externalSceneIdx >= 0 && externalSceneIdx < episode.scenes.length) {
      setSceneIdx(externalSceneIdx);
      setVnStep(0);
      setLocationJustChanged(false);
      setQuizIdx(0);
      setMinigameSummary(null);
      setFeedback(null);
      setShowCorrectNext(false);
      setCooldownMs(0);
      setWrongStreakOnCurrent(0);
    }
  }, [externalSceneIdx, episode.scenes.length]);

  useEffect(() => {
    onLiveComboChange(combo);
  }, [combo, onLiveComboChange]);

  useEffect(() => {
    return () => {
      if (cooldownRef.current) window.clearInterval(cooldownRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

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

  const curScene = episode.scenes[sceneIdx] ?? episode.scenes[0];

  const recordCorrect = useCallback(
    (
      domain: DomainKey,
      title: string,
      detail: string,
      options?: { autoAdvance?: boolean; digit?: string; customPoints?: number }
    ) => {
      const s = latestRef.current;
      const nextCombo = s.combo + 1;
      const nextMaxCombo = Math.max(s.maxCombo, nextCombo);
      const earned =
        options?.customPoints ?? calculateCorrectPoints(nextCombo, s.wrongStreakOnCurrent === 0);
      const nextScore = s.score + earned;
      const nextCorrect = s.correctCount + 1;
      const nextDomainStats = {
        ...s.domainStats,
        [domain]: {
          correct: s.domainStats[domain].correct + 1,
          wrong: s.domainStats[domain].wrong,
        },
      };

      if (options?.digit) {
        playVaultDigit();
        setUnlockedDigits((prev) => [...prev, options.digit!]);
      } else {
        playCorrect(nextCombo);
      }

      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setScore(nextScore);
      setCorrectCount(nextCorrect);
      setDomainStats(nextDomainStats);
      setWrongStreakOnCurrent(0);

      setFeedback({
        type: 'correct',
        title: `${title} +${earned}점${nextCombo >= 2 ? ` (${nextCombo}연속 콤보!)` : ''}`,
        detail,
      });

      if (options?.autoAdvance === false) {
        setShowCorrectNext(true);
      }
    },
    []
  );

  const recordMistake = useCallback((domain: DomainKey, hint: string, useCooldown = true) => {
    const s = latestRef.current;
    if (s.failedOut) return;

    const nextStreak = useCooldown ? s.wrongStreakOnCurrent + 1 : 1;
    const penalty = useCooldown ? calculateWrongPenalty(nextStreak) : 40;
    const nextScore = Math.max(0, s.score - penalty);
    const nextPenalty = s.penaltyPoints + penalty;
    const nextWrong = s.wrongCount + 1;
    const nextHearts = Math.max(0, s.hearts - 1);
    const nextDomainStats = {
      ...s.domainStats,
      [domain]: {
        correct: s.domainStats[domain].correct,
        wrong: s.domainStats[domain].wrong + 1,
      },
    };

    if (nextHearts === 0) {
      playHeartBreak();
    } else {
      playWrong();
    }

    setWrongStreakOnCurrent(useCooldown ? nextStreak : 0);
    setCombo(0);
    setScore(nextScore);
    setPenaltyPoints(nextPenalty);
    setWrongCount(nextWrong);
    setHearts(nextHearts);
    setDomainStats(nextDomainStats);
    setIsShaking(false);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      shakeTimerRef.current = window.setTimeout(() => setIsShaking(false), 430);
    });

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

    if (useCooldown) {
      setCooldownMs(COOLDOWN_MS);
    }
    setFeedback({
      type: 'wrong',
      title: `주의! -${penalty}점 감점 · 콤보 초기화 (남은 하트 ${nextHearts}개)`,
      detail: `💡 하린의 분석 힌트: ${hint}`,
    });
  }, []);

  const handleMiniScore = useCallback(
    (title: string, detail: string, domain: DomainKey) => {
      recordCorrect(domain, title, detail, { autoAdvance: true, customPoints: 80 });
    },
    [recordCorrect]
  );

  const handleMiniMistake = useCallback(
    (hint: string, domain: DomainKey, useCooldown = true) => {
      recordMistake(domain, hint, useCooldown);
    },
    [recordMistake]
  );

  const handleMiniComplete = useCallback((summaryText: string) => {
    playStageClear();
    setMinigameSummary(summaryText);
    setShowCorrectNext(false);
    setCooldownMs(0);
  }, []);

  const triggerEpisodeCompletion = useCallback(() => {
    const s = latestRef.current;
    playStageClear();
    fireConfetti();
    const res: StageResult = {
      completed: true,
      score: Math.max(0, s.score),
      penaltyPoints: s.penaltyPoints,
      correctCount: s.correctCount,
      wrongCount: s.wrongCount,
      retries: s.retries,
      maxCombo: s.maxCombo,
      stars: calculateStars(s.hearts, s.wrongCount),
      domainStats: s.domainStats,
      completedAt: new Date().toISOString(),
    };
    setCompletedResult(res);
    onEpisodeComplete(res);
  }, [onEpisodeComplete]);

  const advanceToScene = useCallback(
    (nextIdx: number) => {
      setFeedback(null);
      setShowCorrectNext(false);
      setWrongStreakOnCurrent(0);
      setCooldownMs(0);
      setQuizIdx(0);
      setMinigameSummary(null);

      if (nextIdx >= episode.scenes.length) {
        if (hasNextEpisode) {
          onNextEpisode();
        } else {
          onGoEnding();
        }
        return;
      }

      const nextScene = episode.scenes[nextIdx];
      setSceneIdx(nextIdx);
      setVnStep(0);
      setLocationJustChanged(false);
      onSceneIndexChange?.(nextIdx);

      if (nextScene?.kind === 'vn' && nextScene.isClearScene) {
        triggerEpisodeCompletion();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [
      episode.scenes,
      hasNextEpisode,
      onNextEpisode,
      onGoEnding,
      onSceneIndexChange,
      triggerEpisodeCompletion,
    ]
  );

  const handleRetryEpisode = () => {
    playClick();
    setSceneIdx(0);
    setVnStep(0);
    setLocationJustChanged(false);
    setHearts(episode.hearts);
    setScore(0);
    setPenaltyPoints(0);
    setCorrectCount(0);
    setWrongCount(0);
    setRetries((r) => r + 1);
    setCombo(0);
    setMaxCombo(0);
    setDomainStats(createEmptyDomainStats());
    setQuizIdx(0);
    setUnlockedDigits([]);
    setMinigameSummary(null);
    setWrongStreakOnCurrent(0);
    setCooldownMs(0);
    setFeedback(null);
    setShowCorrectNext(false);
    setFailedOut(false);
    setCompletedResult(null);
    onSceneIndexChange?.(0);
  };

  const isLocked = cooldownMs > 0 || showCorrectNext || failedOut;

  const onSelectQuiz = (optionIndex: number) => {
    if (isLocked || curScene.kind !== 'quiz') return;
    const q = curScene.questions[quizIdx];
    if (!q) return;
    if (optionIndex === q.correctIndex) {
      recordCorrect(q.domain, '정답!', q.explanation, {
        autoAdvance: false,
        digit: q.vaultDigit,
      });
    } else {
      recordMistake(q.domain, q.hint, true);
    }
  };

  const handleAdvanceQuiz = () => {
    if (curScene.kind !== 'quiz') return;
    playClick();
    setFeedback(null);
    setShowCorrectNext(false);
    setWrongStreakOnCurrent(0);

    if (quizIdx + 1 >= curScene.questions.length) {
      advanceToScene(sceneIdx + 1);
    } else {
      setQuizIdx((i) => i + 1);
    }
  };

  const onChoiceCorrect = (_opt: StoryChoiceOption, domain: DomainKey) => {
    recordCorrect(domain, '최고의 선택!', '의뢰인에게 꼭 맞는 방법을 찾았어요!', {
      autoAdvance: true,
    });
  };

  const onChoiceWrong = (_opt: StoryChoiceOption, hint: string, domain: DomainKey) => {
    recordMistake(domain, hint, true);
  };

  const sceneBgKey = curScene.kind === 'vn' ? curScene.lines[vnStep]?.bg ?? episode.mainBg : curScene.bg;
  const bgInfo = BACKGROUNDS[sceneBgKey] ?? BACKGROUNDS.timebase;
  const isClearVn = curScene.kind === 'vn' && Boolean(curScene.isClearScene);

  return (
    <section className="space-y-2.5 sm:space-y-3">
      {/* Chapter Header & Multi-Scene Rhythm Bar */}
      <div className="cyber-panel px-3 py-2 sm:px-4 sm:py-2.5 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="slant-badge bg-sky-100 border border-sky-300 px-2 py-0.5 text-[10px] font-black text-sky-800">
                <span>{episode.code}</span>
              </span>
              <span className="slant-badge bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-black text-amber-800">
                <span>⚙️ {episode.gearName}</span>
              </span>
              <span className="hidden sm:inline-block slant-badge bg-teal-100 border border-teal-300 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                <span>{episode.pacingTag}</span>
              </span>
            </div>
            <h1 className="mt-0.5 text-sm sm:text-base font-black text-slate-900 truncate">
              {episode.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-black">
            <span className="rounded-lg bg-sky-50 border border-sky-200 px-2 py-1 text-sky-800">
              점수 {score}
            </span>
            {penaltyPoints > 0 && (
              <span className="rounded-lg bg-rose-100 border border-rose-200 px-2 py-1 text-rose-700">
                감점 -{penaltyPoints}
              </span>
            )}
            <span className="flex items-center gap-1 rounded-lg bg-amber-100 border border-amber-300 px-2 py-1 text-amber-900">
              <Flame className="h-3.5 w-3.5 text-amber-600" />
              {combo}
            </span>
            <span className="flex items-center gap-1 rounded-lg bg-white border border-rose-200 px-2 py-1">
              {Array.from({ length: episode.hearts }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                    idx < hearts ? 'fill-rose-500 text-rose-500' : 'fill-slate-200 text-slate-300'
                  }`}
                />
              ))}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {episode.scenes.map((sc, i) => {
            const active = i === sceneIdx;
            const done = i < sceneIdx;
            const cls = active
              ? 'bg-sky-500 text-white font-black shadow-xs'
              : done
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold'
              : 'bg-slate-100 text-slate-500 border border-slate-200 font-medium';
            return (
              <span key={sc.id} className={`rounded-md px-2 py-0.5 text-[10px] sm:text-[11px] ${cls}`}>
                {done ? '✓ ' : ''}
                {sc.phaseLabel}
              </span>
            );
          })}
        </div>
      </div>

      {/* SCENE KIND 1: VISUAL NOVEL STORY */}
      {curScene.kind === 'vn' && (
        <VnStage
          lines={curScene.lines}
          stepIdx={vnStep}
          locationJustChanged={locationJustChanged}
          disabled={isOverlayOpen}
          onNext={() => {
            if (vnStep < curScene.lines.length - 1) {
              const prevBg = curScene.lines[vnStep].bg;
              const nextLine = curScene.lines[vnStep + 1];
              setLocationJustChanged(nextLine.bg !== prevBg);
              setVnStep((i) => i + 1);
            } else {
              advanceToScene(sceneIdx + 1);
            }
          }}
          onSkip={isClearVn ? undefined : () => advanceToScene(sceneIdx + 1)}
          nextLabel={
            isClearVn && vnStep >= curScene.lines.length - 1
              ? hasNextEpisode
                ? '다음 장으로 이어서 출발 ▶'
                : '🏆 최종 랭크 확인 ▶'
              : vnStep >= curScene.lines.length - 1
              ? '다음 장면으로 ▶'
              : '다음 대사 ▶'
          }
          badgeSlot={
            isClearVn ? (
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
            ) : undefined
          }
        />
      )}

      {/* SCENE KIND 2: VISUAL NOVEL BRANCHING CHOICE */}
      {curScene.kind === 'story_choice' && (
        <StoryChoiceStage
          key={curScene.id}
          sceneId={curScene.id}
          bg={curScene.bg}
          speaker={curScene.speaker}
          pose={curScene.pose}
          stage={curScene.stage}
          featuredTool={curScene.featuredTool}
          prompt={curScene.prompt}
          hint={curScene.hint}
          domain={curScene.domain}
          options={curScene.options}
          isLocked={isLocked}
          cooldownMs={cooldownMs}
          failedOut={failedOut}
          onSelectCorrect={onChoiceCorrect}
          onSelectWrong={onChoiceWrong}
          onContinue={() => advanceToScene(sceneIdx + 1)}
        />
      )}

      {/* SCENE KIND 3 & 4: INTERACTIVE MINIGAME OR QUIZ */}
      {(curScene.kind === 'minigame' || curScene.kind === 'quiz') && (
        <div
          className={`scene-backdrop-wrap p-3 sm:p-4 border-2 border-sky-200 bg-white/85 shadow-md space-y-2.5 sm:space-y-3 ${
            isShaking ? 'animate-shake' : ''
          }`}
        >
          <div className="scene-backdrop-bg" style={{ backgroundImage: `url('${bgInfo.img}')` }} />

          <div className="relative z-10 cyber-panel cyber-panel-amber px-3 py-2 flex items-center gap-2.5">
            <img
              src={CHARACTERS.doyun.sprites.base}
              alt="도윤"
              className="h-11 sm:h-14 w-auto object-contain shrink-0 drop-shadow"
            />
            <div className="min-w-0">
              <div className="text-[11px] sm:text-xs font-black text-orange-700 truncate">
                📍 {bgInfo.name} ·{' '}
                {curScene.kind === 'minigame' ? curScene.title : '사건 추리 & 검증'}
              </div>
              <p className="text-[11px] sm:text-xs font-bold text-slate-800 truncate">
                {curScene.kind === 'minigame'
                  ? curScene.subtitle
                  : '지금까지 체험한 스토리와 현장 단서를 떠올려 답을 고르세요!'}
              </p>
            </div>
          </div>

          {cooldownMs > 0 && (
            <div
              role="status"
              className="relative z-10 rounded-xl border-2 border-rose-300 bg-rose-50 p-2.5 sm:p-3 shadow-xs animate-pop"
            >
              <div className="flex items-center justify-between gap-2 text-rose-800 font-black text-xs">
                <span className="flex items-center gap-1.5">
                  <Timer className="h-4 w-4 text-rose-600 animate-spin" />
                  마구 클릭 방지 잠금 중! {(cooldownMs / 1000).toFixed(1)}초 동안 힌트를 확인하세요.
                </span>
                <span className="rounded bg-rose-200 px-2 py-0.5 text-[10px]">잠김</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-rose-200">
                <div
                  className="h-full bg-rose-500 transition-all duration-100"
                  style={{ width: `${Math.round((cooldownMs / COOLDOWN_MS) * 100)}%` }}
                />
              </div>
            </div>
          )}

          <div className="relative z-10">
            {curScene.kind === 'minigame' && (
              <div className="cyber-panel p-3 sm:p-4 space-y-3">
                {(curScene.gameType === 'tool_repair' ||
                  curScene.gameType === 'phone_evolution_repair') && (
                  <ToolRepairGame
                    key={curScene.id}
                    configId={curScene.configId}
                    domain={curScene.domain}
                    isLocked={isLocked}
                    isPaused={isOverlayOpen || failedOut}
                    onScoreAction={handleMiniScore}
                    onMistake={handleMiniMistake}
                    onComplete={handleMiniComplete}
                  />
                )}
                {curScene.gameType === 'river_rail_arcade' && (
                  <RiverRailArcadeGame
                    key={curScene.id}
                    configId={curScene.configId}
                    domain={curScene.domain}
                    isLocked={isLocked}
                    isPaused={isOverlayOpen || failedOut}
                    onScoreAction={handleMiniScore}
                    onMistake={handleMiniMistake}
                    onComplete={handleMiniComplete}
                  />
                )}
                {curScene.gameType === 'harbor_pilot_sim' && (
                  <HarborPilotSimGame
                    key={curScene.id}
                    configId={curScene.configId}
                    domain={curScene.domain}
                    isLocked={isLocked}
                    isPaused={isOverlayOpen || failedOut}
                    onScoreAction={handleMiniScore}
                    onMistake={handleMiniMistake}
                    onComplete={handleMiniComplete}
                  />
                )}
                {curScene.gameType === 'crosswalk_timing' && (
                  <CrosswalkTimingGame
                    key={curScene.id}
                    configId={curScene.configId}
                    domain={curScene.domain}
                    isLocked={isLocked}
                    isPaused={isOverlayOpen || failedOut}
                    onScoreAction={handleMiniScore}
                    onMistake={handleMiniMistake}
                    onComplete={handleMiniComplete}
                  />
                )}
                {curScene.gameType === 'uam_sky_arcade' && (
                  <UamSkyArcadeGame
                    key={curScene.id}
                    configId={curScene.configId}
                    domain={curScene.domain}
                    isLocked={isLocked}
                    isPaused={isOverlayOpen || failedOut}
                    onScoreAction={handleMiniScore}
                    onMistake={handleMiniMistake}
                    onComplete={handleMiniComplete}
                  />
                )}
                {curScene.gameType === 'bongsu_signal_sim' && (
                  <BongsuSignalSimGame
                    key={curScene.id}
                    configId={curScene.configId}
                    domain={curScene.domain}
                    isLocked={isLocked}
                    isPaused={isOverlayOpen || failedOut}
                    onScoreAction={handleMiniScore}
                    onMistake={handleMiniMistake}
                    onComplete={handleMiniComplete}
                  />
                )}
                {curScene.gameType === 'digital_shield_arcade' && (
                  <DigitalShieldArcadeGame
                    key={curScene.id}
                    configId={curScene.configId}
                    domain={curScene.domain}
                    isLocked={isLocked}
                    isPaused={isOverlayOpen || failedOut}
                    onScoreAction={handleMiniScore}
                    onMistake={handleMiniMistake}
                    onComplete={handleMiniComplete}
                  />
                )}
              </div>
            )}

            {curScene.kind === 'quiz' && curScene.questions[quizIdx] && (
              <QuizMission
                question={curScene.questions[quizIdx]}
                currentIndex={quizIdx}
                totalCount={curScene.questions.length}
                isLocked={isLocked}
                unlockedDigits={curScene.isVault ? unlockedDigits : undefined}
                onSelectOption={onSelectQuiz}
              />
            )}
          </div>

          {minigameSummary && (
            <div className="sticky bottom-2 z-30 rounded-xl border-2 border-emerald-400 bg-emerald-50/98 p-3 sm:p-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 shadow-2xl animate-pop">
              <div className="flex items-center gap-2 text-emerald-900 font-black text-xs sm:text-sm">
                <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{minigameSummary}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  advanceToScene(sceneIdx + 1);
                }}
                className="slant-btn bg-emerald-400 px-5 py-2 text-xs sm:text-sm font-black text-slate-950 shadow-sm shrink-0 w-full sm:w-auto"
              >
                <span>다음 이야기 진행 ▶</span>
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`${
                showCorrectNext ? 'sticky bottom-2 z-30 shadow-2xl' : 'relative z-10'
              } rounded-xl border-2 p-3 sm:p-3.5 animate-pop ${
                feedback.type === 'correct'
                  ? 'border-emerald-400 bg-emerald-50/98'
                  : 'border-amber-300 bg-amber-50/95'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-start gap-2.5 flex-1">
                  {feedback.type === 'correct' ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-black text-xs sm:text-sm ${
                        feedback.type === 'correct' ? 'text-emerald-900' : 'text-rose-800'
                      }`}
                    >
                      {feedback.title}
                    </p>
                    <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-slate-700 leading-snug">
                      {feedback.detail}
                    </p>
                  </div>
                </div>

                {showCorrectNext && (
                  <button
                    type="button"
                    onClick={handleAdvanceQuiz}
                    className="slant-btn bg-emerald-400 px-5 py-2 text-xs sm:text-sm font-black text-slate-950 shadow-sm shrink-0 w-full sm:w-auto"
                  >
                    <span>
                      {curScene.kind === 'quiz' && quizIdx >= curScene.questions.length - 1
                        ? '사건 해결 스토리 보기 ▶'
                        : '다음 문제로 ▶'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hearts Depleted Retry Modal */}
      {failedOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="cyber-panel w-full max-w-md p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100">
              <ShieldAlert className="h-8 w-8 text-rose-600" />
            </div>
            <h3 className="font-display mt-3 text-2xl text-slate-900">하트를 모두 사용했어요!</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              괜찮아요! 마구 누르지 않고 하린의 분석 힌트를 읽으며 다시 도전하면 금방 해결할 수 있어요.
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
