import { useMemo, useState } from 'react';
import { Lightbulb, Sparkles, Timer } from 'lucide-react';
import { BACKGROUNDS, CHARACTERS, getCharSprite } from '../data/episodes';
import type {
  BackgroundId,
  CharacterId,
  DomainKey,
  SpritePose,
  StoryChoiceOption,
  VnActorSlot,
  VnFeaturedTool,
} from '../types/game';
import { COOLDOWN_MS, deterministicShuffle } from '../utils/scoring';
import { playClick } from '../utils/sound';
import { SocialIllustration } from './illustrations/SocialIllustrations';

interface StoryChoiceStageProps {
  sceneId: string;
  bg: BackgroundId;
  speaker: CharacterId;
  pose: SpritePose;
  stage: VnActorSlot[];
  featuredTool?: VnFeaturedTool;
  prompt: string;
  hint: string;
  domain: DomainKey;
  options: StoryChoiceOption[];
  isLocked: boolean;
  cooldownMs: number;
  failedOut: boolean;
  onSelectCorrect: (option: StoryChoiceOption, domain: DomainKey) => void;
  onSelectWrong: (option: StoryChoiceOption, hint: string, domain: DomainKey) => void;
  onContinue: () => void;
}

export function StoryChoiceStage({
  sceneId,
  bg,
  speaker,
  pose,
  stage,
  featuredTool,
  prompt,
  hint,
  domain,
  options,
  isLocked,
  cooldownMs,
  failedOut,
  onSelectCorrect,
  onSelectWrong,
  onContinue,
}: StoryChoiceStageProps) {
  const [pickedOption, setPickedOption] = useState<StoryChoiceOption | null>(null);
  const [resolvedCorrect, setResolvedCorrect] = useState(false);

  const shuffledOptions = useMemo(
    () => deterministicShuffle(options, sceneId),
    [options, sceneId]
  );

  const bgInfo = BACKGROUNDS[bg] ?? BACKGROUNDS.timebase;
  const activeSpeakerId = pickedOption ? pickedOption.reactionSpeaker : speaker;
  const activePose = pickedOption ? pickedOption.reactionPose : pose;
  const activeSpeaker = CHARACTERS[activeSpeakerId];
  const displayText = pickedOption ? pickedOption.reactionText : prompt;

  const posStyle = (pos: 'left' | 'center' | 'right') => {
    if (pos === 'left') return { left: '3%' };
    if (pos === 'right') return { right: '3%' };
    return { left: '50%', transform: 'translateX(-50%)' };
  };

  const handlePick = (opt: StoryChoiceOption) => {
    if (isLocked || resolvedCorrect || failedOut) return;
    setPickedOption(opt);
    if (opt.isCorrect) {
      setResolvedCorrect(true);
      onSelectCorrect(opt, domain);
    } else {
      onSelectWrong(opt, hint, domain);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="vn-stage" style={{ height: 'clamp(245px, 38svh, 335px)' }}>
        <div className="vn-bg" style={{ backgroundImage: `url('${bgInfo.img}')` }} />
        <div className="vn-bg-vignette" />

        <div className="absolute left-2.5 top-2.5 sm:left-3.5 sm:top-3 z-30 flex items-center gap-2">
          <div className="slant-badge bg-white/92 border border-amber-400/70 px-3 py-1 shadow-md">
            <span className="text-[11px] sm:text-xs font-black text-amber-800">
              🧭 이야기 선택 분기 · {bgInfo.name}
            </span>
          </div>
        </div>

        {featuredTool && (
          <div className="animate-pop pointer-events-none absolute right-2.5 top-2.5 sm:right-4 sm:top-3.5 z-30 flex items-center gap-2 rounded-xl border-2 border-amber-300 bg-white/94 px-3 py-1.5 shadow-xl max-w-[235px] sm:max-w-[280px]">
            <SocialIllustration
              id={featuredTool.illustration}
              className="w-11 h-11 sm:w-14 sm:h-14"
            />
            <div className="min-w-0 text-left">
              {featuredTool.personTag && (
                <span className="inline-block rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-black text-amber-800">
                  {featuredTool.personTag}
                </span>
              )}
              <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                {featuredTool.title}
              </div>
              <div className="text-[10px] sm:text-xs font-medium text-slate-600 line-clamp-2">
                {featuredTool.subtitle}
              </div>
            </div>
          </div>
        )}

        {stage.map((actor) => {
          const isActorActive = actor.id === activeSpeakerId;
          const actorPose = isActorActive ? activePose : actor.pose ?? 'base';
          const spriteUrl = getCharSprite(actor.id, actorPose);

          return (
            <div
              key={`${sceneId}-${actor.id}-${actor.pos}`}
              className={`vn-actor-wrap shot-full ${
                isActorActive
                  ? `active ${pickedOption && !pickedOption.isCorrect ? 'anim-shake' : 'anim-bounce'}`
                  : 'inactive'
              }`}
              style={posStyle(actor.pos)}
            >
              <div className="h-full vn-idle-breathe">
                <img
                  src={spriteUrl}
                  alt={CHARACTERS[actor.id].name}
                  className="vn-sprite-img"
                />
              </div>
            </div>
          );
        })}

        <div className="absolute inset-x-2.5 bottom-2.5 z-30 sm:inset-x-5 sm:bottom-3.5">
          <div
            className="vn-dialogue-box rounded-xl border-2 bg-white/95 p-3.5 sm:p-4 backdrop-blur-md shadow-xl"
            style={{
              borderColor: resolvedCorrect
                ? '#10b981'
                : pickedOption && !pickedOption.isCorrect
                ? '#f43f5e'
                : `${activeSpeaker.borderHex}aa`,
            }}
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <span
                className="slant-badge px-3 py-0.5 text-xs font-black text-white shadow-sm"
                style={{ backgroundColor: activeSpeaker.color }}
              >
                <span>
                  {activeSpeaker.name} ·{' '}
                  {resolvedCorrect
                    ? '선택 성공!'
                    : pickedOption && !pickedOption.isCorrect
                    ? '다시 생각해 보자!'
                    : '어떻게 도와줄까?'}
                </span>
              </span>
            </div>
            <p className="text-sm sm:text-base font-bold leading-relaxed text-slate-800">
              “{displayText}”
            </p>
          </div>
        </div>
      </div>

      {cooldownMs > 0 && (
        <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-3 shadow-xs animate-pop">
          <div className="flex items-center justify-between gap-2 text-rose-800 font-black text-xs sm:text-sm">
            <span className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-rose-600 animate-spin" />
              마구 클릭 방지 잠금 중! {(cooldownMs / 1000).toFixed(1)}초 뒤 다시 선택하세요.
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-rose-200">
            <div
              className="h-full bg-rose-500 transition-all duration-100"
              style={{ width: `${Math.round((cooldownMs / COOLDOWN_MS) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {pickedOption && !pickedOption.isCorrect && (
        <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-3.5 flex items-start gap-2.5 animate-pop">
          <Lightbulb className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm font-bold text-rose-800 leading-relaxed">
            하린의 분석 힌트: {hint}
          </p>
        </div>
      )}

      {!resolvedCorrect ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
          {shuffledOptions.map((opt) => {
            const wasWrongPicked = pickedOption?.id === opt.id && !opt.isCorrect;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isLocked}
                onClick={() => handlePick(opt)}
                className={`slant-btn border-2 p-3 sm:p-4 rounded-xl text-left transition flex items-center gap-3 ${
                  isLocked
                    ? 'border-slate-200 bg-slate-100 text-slate-400'
                    : wasWrongPicked
                    ? 'border-rose-300 bg-rose-50/70 text-rose-800'
                    : 'border-sky-300 bg-white hover:border-amber-400 hover:bg-amber-50/70 text-slate-900 shadow-xs'
                }`}
              >
                <span className="w-full justify-start gap-3 text-left">
                  {opt.illustration && (
                    <SocialIllustration
                      id={opt.illustration}
                      className="w-12 h-12 sm:w-14 sm:h-14"
                    />
                  )}
                  <span className="text-xs sm:text-sm font-black leading-snug flex-1">
                    {opt.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="sticky bottom-2 z-30 cyber-panel border-emerald-400 bg-emerald-50/98 p-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 shadow-2xl animate-pop">
          <div className="flex items-center gap-2 text-emerald-900 font-black text-xs sm:text-sm">
            <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>스토리 선택 성공! 선택한 도구와 함께 다음 장면으로 이어집니다.</span>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onContinue();
            }}
            className="slant-btn bg-emerald-400 px-5 py-2 text-xs sm:text-sm font-black text-slate-950 shadow-sm shrink-0 w-full sm:w-auto"
          >
            <span>이야기 이어가기 ▶</span>
          </button>
        </div>
      )}
    </div>
  );
}
