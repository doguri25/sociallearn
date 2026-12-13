import { useCallback, useEffect, useRef, useState } from 'react';
import { BACKGROUNDS, CHARACTERS, getCharSprite } from '../data/episodes';
import type { BackgroundId, SpritePose, VnLine } from '../types/game';
import { playClick, playCutin, playLocationShift, playTypeBlip } from '../utils/sound';
import { SocialIllustration } from './illustrations/SocialIllustrations';

interface VnStageProps {
  lines: VnLine[];
  stepIdx: number;
  locationJustChanged: boolean;
  disabled?: boolean;
  onNext: () => void;
  onSkip?: () => void;
  nextLabel: string;
  skipLabel?: string;
  badgeSlot?: React.ReactNode;
}

function EmotionBadge({ pose, color }: { pose: SpritePose; color: string }) {
  if (pose === 'surprise') {
    return (
      <div
        aria-hidden="true"
        className="vn-emote-pop slant-badge absolute -top-2 right-2 z-30 border-2 bg-white px-2.5 py-0.5 font-mono text-base font-black shadow-lg"
        style={{ borderColor: color, color }}
      >
        <span>!</span>
      </div>
    );
  }
  if (pose === 'think') {
    return (
      <div
        aria-hidden="true"
        className="vn-emote-pop slant-badge absolute -top-2 right-2 z-30 border-2 bg-white px-2.5 py-0.5 font-mono text-base font-black shadow-lg"
        style={{ borderColor: color, color }}
      >
        <span>?</span>
      </div>
    );
  }
  if (pose === 'cheer') {
    return (
      <div
        aria-hidden="true"
        className="vn-emote-pop slant-badge absolute -top-2 right-2 z-30 border-2 bg-amber-50 px-2 py-0.5 text-sm font-black shadow-lg"
        style={{ borderColor: '#f59e0b', color: '#d97706' }}
      >
        <span>✨</span>
      </div>
    );
  }
  return null;
}

export function VnStage({
  lines,
  stepIdx,
  locationJustChanged,
  disabled = false,
  onNext,
  onSkip,
  nextLabel,
  skipLabel = '스토리 건너뛰기 ⏭',
  badgeSlot,
}: VnStageProps) {
  const line = lines[stepIdx] ?? lines[0];
  const [typedLen, setTypedLen] = useState(0);
  const rafRef = useRef(0);

  const rawText = line?.text ?? '';

  // Smooth typewriter reveal per line
  useEffect(() => {
    setTypedLen(0);
    if (!rawText) return;
    let current = 0;
    let lastTick = performance.now();

    const frame = (now: number) => {
      if (now - lastTick >= 20) {
        const due = Math.max(1, Math.floor((now - lastTick) / 20));
        lastTick = now;
        const nextLen = Math.min(rawText.length, current + due * 2);
        const ch = rawText[nextLen - 1];
        if (ch && ch !== ' ' && ch !== '.' && ch !== ',') {
          playTypeBlip(line?.speaker);
        }
        current = nextLen;
        setTypedLen(current);
        if (current >= rawText.length) {
          rafRef.current = 0;
          return;
        }
      }
      rafRef.current = window.requestAnimationFrame(frame);
    };

    rafRef.current = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [stepIdx, rawText, line?.speaker]);

  const isTyping = typedLen < rawText.length;
  const visibleText = isTyping ? rawText.slice(0, typedLen) : rawText;

  const shot = line?.shot ?? 'full';

  useEffect(() => {
    if (locationJustChanged) {
      playLocationShift();
    } else if (shot === 'closeup') {
      playCutin();
    }
  }, [stepIdx, locationJustChanged, shot]);

  const handleAdvanceClick = useCallback(() => {
    if (isTyping) {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      setTypedLen(rawText.length);
      return;
    }
    playClick();
    onNext();
  }, [isTyping, rawText.length, onNext]);

  const advanceRef = useRef(handleAdvanceClick);
  advanceRef.current = handleAdvanceClick;

  useEffect(() => {
    if (disabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'Enter' || e.key === ' ') {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
        e.preventDefault();
        advanceRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [disabled]);

  if (!line) return null;

  const bgInfo = BACKGROUNDS[line.bg as BackgroundId] ?? BACKGROUNDS.timebase;
  const speaker = CHARACTERS[line.speaker];
  const animClass = line.anim ? `anim-${line.anim}` : 'anim-enter';
  const actors = line.stage ?? [{ id: line.speaker, pos: 'center' as const, pose: line.pose }];

  const posStyle = (pos: 'left' | 'center' | 'right') => {
    if (pos === 'left') return { left: '3%' };
    if (pos === 'right') return { right: '3%' };
    return { left: '50%', transform: 'translateX(-50%)' };
  };

  return (
    <div className="vn-stage">
      <div className="vn-bg" style={{ backgroundImage: `url('${bgInfo.img}')` }} />
      <div className="vn-bg-vignette" />

      {/* Top-Left Location HUD Tag */}
      <div className="absolute left-2.5 top-2.5 sm:left-3.5 sm:top-3 z-30 flex flex-wrap items-center gap-1.5 sm:gap-2">
        <div className="slant-badge bg-white/92 border border-sky-400/60 px-3 py-1 shadow-md backdrop-blur-xs">
          <span className="text-[11px] sm:text-xs font-black text-sky-800">
            📍 {bgInfo.name}{' '}
            <span className="text-slate-500 font-medium hidden md:inline">· {bgInfo.sub}</span>
          </span>
        </div>
      </div>

      {locationJustChanged && (
        <div
          key={`loc-${stepIdx}-${line.bg}`}
          className="loc-shift-banner pointer-events-none absolute left-4 sm:left-6 top-14 z-30 bg-gradient-to-r from-sky-500 to-teal-500 px-4 sm:px-5 py-1.5 text-white font-black text-xs sm:text-sm shadow-xl"
        >
          <span className="inline-block" style={{ transform: 'skewX(10deg)' }}>
            LOCATION MOVE ▶ {bgInfo.name}
          </span>
        </div>
      )}

      {line.featuredTool && (
        <div
          key={`tool-${stepIdx}-${line.featuredTool.illustration}`}
          className="animate-pop pointer-events-none absolute right-2.5 top-2.5 sm:right-4 sm:top-3.5 z-30 flex items-center gap-2.5 rounded-xl border-2 border-amber-300/90 bg-white/94 px-3 py-2 shadow-xl backdrop-blur-xs max-w-[235px] sm:max-w-[290px]"
        >
          <SocialIllustration
            id={line.featuredTool.illustration}
            className="w-12 h-12 sm:w-16 sm:h-16"
          />
          <div className="min-w-0 text-left">
            {line.featuredTool.personTag && (
              <span className="inline-block rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-black text-amber-800 mb-0.5">
                {line.featuredTool.personTag}
              </span>
            )}
            <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
              {line.featuredTool.title}
            </div>
            <div className="text-[10px] sm:text-xs font-medium text-slate-600 leading-tight line-clamp-2">
              {line.featuredTool.subtitle}
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Face Close-up Cut-In OR Dynamic Multi-Character Stage */}
      {shot === 'closeup' ? (
        <div
          key={`cutin-${stepIdx}`}
          className="vn-closeup-strip"
          style={
            {
              '--cutin-color': speaker.color,
              '--cutin-glow': `${speaker.color}55`,
              '--cutin-stripe': `${speaker.color}1e`,
            } as React.CSSProperties
          }
        >
          <div className="vn-cutin-speedlines" />
          <img
            src={getCharSprite(speaker.id, line.pose)}
            alt={speaker.name}
            className="vn-closeup-face"
          />
          <div
            className="absolute left-4 sm:left-6 top-2.5 slant-badge px-3 py-0.5 text-[10px] sm:text-xs font-black text-white shadow-md"
            style={{ backgroundColor: speaker.color }}
          >
            <span>FOCUS CUT-IN · {speaker.name}</span>
          </div>
          <div className="absolute right-6 bottom-2.5 hidden sm:block">
            <EmotionBadge pose={line.pose} color={speaker.color} />
          </div>
        </div>
      ) : (
        actors.map((actor) => {
          const isSpeaker = actor.id === line.speaker;
          const activePose = isSpeaker ? line.pose : actor.pose ?? 'base';
          const spriteUrl = getCharSprite(actor.id, activePose);
          const shotCls = isSpeaker ? `shot-${shot}` : 'shot-full';
          const stateCls = isSpeaker ? `active ${animClass}` : 'inactive';
          const motionCls = isSpeaker
            ? isTyping
              ? 'vn-talk-cadence'
              : 'vn-idle-breathe'
            : 'vn-idle-breathe';

          return (
            <div
              key={`${stepIdx}-${actor.id}-${actor.pos}`}
              className={`vn-actor-wrap ${shotCls} ${stateCls}`}
              style={posStyle(actor.pos)}
            >
              {isSpeaker && <EmotionBadge pose={activePose} color={speaker.color} />}
              <div className={`h-full ${motionCls}`}>
                <img
                  src={spriteUrl}
                  alt={CHARACTERS[actor.id].name}
                  className="vn-sprite-img"
                />
              </div>
            </div>
          );
        })
      )}

      {/* Bright Daylight Visual Novel Dialogue Overlay */}
      <div
        onClick={handleAdvanceClick}
        className="absolute inset-x-2.5 bottom-2.5 z-30 sm:inset-x-5 sm:bottom-4 cursor-pointer"
      >
        <div
          className="vn-dialogue-box rounded-xl border-2 bg-white/95 p-3.5 sm:p-5 backdrop-blur-md shadow-xl transition hover:bg-white"
          style={{ borderColor: `${speaker.borderHex}aa` }}
        >
          <div className="mb-1.5 sm:mb-2 flex items-center justify-between gap-2">
            <span
              className="slant-badge px-3 py-0.5 sm:py-1 text-xs sm:text-sm font-black text-white shadow-sm"
              style={{ backgroundColor: speaker.color }}
            >
              <span>
                {speaker.name} · {speaker.role.split('·')[1].trim()}
              </span>
            </span>
            <span className="text-[11px] sm:text-xs font-bold text-slate-400 tabular-nums">
              {stepIdx + 1} / {lines.length}
            </span>
          </div>

          <p className="vn-dialogue-text min-h-[48px] sm:min-h-[54px] text-sm sm:text-base md:text-lg font-bold leading-relaxed text-slate-800">
            “{visibleText}”
            {isTyping && (
              <span className="ml-1 inline-block h-4 w-1.5 animate-pulse bg-sky-500 align-middle" />
            )}
          </p>

          <div className="mt-2.5 sm:mt-3 flex items-center justify-between gap-2">
            <div onClick={(e) => e.stopPropagation()}>
              {badgeSlot}
              {onSkip && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onSkip();
                  }}
                  className="text-[11px] sm:text-xs font-bold text-slate-500 hover:text-sky-700 cursor-pointer"
                >
                  {skipLabel}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAdvanceClick();
              }}
              className="slant-btn bg-gradient-to-r from-sky-400 to-cyan-400 px-4 sm:px-6 py-2 text-xs sm:text-sm font-black text-slate-950 shadow-md"
            >
              <span>
                {isTyping ? '전체 보기' : nextLabel}{' '}
                <span className="vn-diamond-bounce">◆</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
