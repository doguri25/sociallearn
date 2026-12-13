import { Award, ShieldAlert, Timer, Heart } from 'lucide-react';
import { BACKGROUNDS, CHARACTERS } from '../data/episodes';
import type { EpisodeConfig, StageResult } from '../types/game';
import { playClick } from '../utils/sound';

interface TitleScreenProps {
  episodes: EpisodeConfig[];
  results: Record<string, StageResult>;
  onStartTutorial: () => void;
  onStartEpisode: (epIndex: number) => void;
  onOpenEnding: () => void;
}

export function TitleScreen({
  episodes,
  results,
  onStartTutorial,
  onStartEpisode,
  onOpenEnding,
}: TitleScreenProps) {
  const allCleared = episodes.every((ep) => results[ep.id]?.completed);

  const isUnlocked = (idx: number) => {
    if (idx === 0) return true;
    return Boolean(results[episodes[idx - 1].id]?.completed);
  };

  return (
    <section className="space-y-5 sm:space-y-6">
      <div className="relative overflow-hidden rounded-xl border-2 border-sky-300/60 bg-white shadow-xl shadow-sky-100/80">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url('${BACKGROUNDS.timebase.img}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b md:bg-gradient-to-r from-white/95 via-sky-50/88 to-sky-100/45" />

        <div className="relative z-10 grid gap-4 md:grid-cols-12 items-end px-5 pt-6 pb-0 sm:px-8 sm:pt-8">
          <div className="md:col-span-6 space-y-3.5 pb-5 md:pb-8 self-center">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="slant-badge bg-sky-500 px-3 py-1 text-[11px] sm:text-xs font-black text-white shadow-xs">
                <span>초등 3학년 2학기 사회 2단원</span>
              </span>
              <span className="slant-badge bg-teal-100 border border-teal-300 px-3 py-1 text-[11px] sm:text-xs font-bold text-teal-800">
                <span>비주얼 노벨 5부작 × 7종 터치 미니게임</span>
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-tight text-slate-900">
              시간여행 특파원 3인방:
              <br />
              <span className="bg-gradient-to-r from-sky-600 via-teal-600 to-orange-500 bg-clip-text text-transparent">
                교통과 통신 대작전
              </span>
            </h1>

            <p className="text-xs sm:text-sm lg:text-base text-slate-600 leading-relaxed font-medium">
              <strong>민준 · 하린 · 도윤</strong>과 함께 「황금 시간 나침반」의 잃어버린 <strong>5개의 시대 톱니</strong>를 회수하라!
              <br className="hidden sm:inline" />
              제1장부터 최종장까지 이어지는 모험 속에서 교통과 통신의 발전을 체험하자!
            </p>

            <div className="flex flex-wrap gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onStartTutorial();
                }}
                className="slant-btn glow-cyan bg-gradient-to-r from-sky-400 to-cyan-400 px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-base font-black text-slate-950 shadow-md"
              >
                <span>⚡ 작전 개시 (30초 튜토리얼)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onStartEpisode(0);
                }}
                className="slant-btn border border-teal-400 bg-white/90 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-base font-bold text-teal-800 hover:bg-teal-50"
              >
                <span>제1장 바로 시작 ▶</span>
              </button>
              {allCleared && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onOpenEnding();
                  }}
                  className="slant-btn border border-amber-400 bg-amber-300 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-base font-black text-amber-950 shadow-sm"
                >
                  <span>🏆 최종 랭크 카드 보기</span>
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-6 relative h-[255px] sm:h-[315px] lg:h-[360px] pt-4 flex items-end justify-center">
            <img
              src={CHARACTERS.doyun.sprites.cheer}
              alt="도윤"
              className="absolute left-0 sm:left-2 bottom-0 h-[82%] max-h-[290px] w-auto object-contain object-bottom drop-shadow-[0_10px_18px_rgba(15,23,42,0.22)] vn-idle-breathe"
            />
            <img
              src={CHARACTERS.harin.sprites.cheer}
              alt="하린"
              className="absolute right-0 sm:right-2 bottom-0 h-[84%] max-h-[295px] w-auto object-contain object-bottom drop-shadow-[0_10px_18px_rgba(15,23,42,0.22)] vn-idle-breathe"
            />
            <img
              src={CHARACTERS.minjun.sprites.base}
              alt="민준"
              className="relative z-10 h-[90%] max-h-[320px] w-auto object-contain object-bottom drop-shadow-[0_12px_22px_rgba(2,132,199,0.28)] vn-idle-breathe"
            />
          </div>
        </div>
      </div>

      {/* 4중 마구 클릭 방지 규칙 배너 */}
      <div className="cyber-panel cyber-panel-amber p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs sm:text-sm font-black text-amber-800">
            ⚠️ 특파원 3인방 신중 수칙 (마구 클릭 금지!)
          </span>
          <span className="text-[11px] font-bold text-slate-500">
            5개의 시대 톱니를 모두 모으면 최종 랭크 카드가 열립니다!
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-lg bg-white/90 border border-amber-200 p-2.5 flex items-start gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800 block">미니게임 · 오답 감점</strong>
              <span className="text-slate-500">-70점 (-110, -150) & 콤보 0</span>
            </div>
          </div>
          <div className="rounded-lg bg-white/90 border border-amber-200 p-2.5 flex items-start gap-2">
            <Timer className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800 block">3.0초 연타 잠금</strong>
              <span className="text-slate-500">틀리면 3.0초 잠금 + 하린 힌트</span>
            </div>
          </div>
          <div className="rounded-lg bg-white/90 border border-amber-200 p-2.5 flex items-start gap-2">
            <Heart className="h-4 w-4 text-rose-500 fill-rose-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800 block">하트 소진 재도전</strong>
              <span className="text-slate-500">하트 2~3개 소진 시 처음부터</span>
            </div>
          </div>
          <div className="rounded-lg bg-white/90 border border-amber-200 p-2.5 flex items-start gap-2">
            <Award className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800 block">신중함 등급 · 랭크 카드</strong>
              <span className="text-slate-500">정확도(S/A/B/C) PNG 저장</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Chapter Balanced Roadmap Grid (Top 3 + Bottom 2) */}
      <div className="grid gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {episodes.map((ep, i) => {
          const cleared = Boolean(results[ep.id]?.completed);
          const unlocked = isUnlocked(i);
          const bgInfo = BACKGROUNDS[ep.mainBg];
          const spanCls = i < 3 ? 'lg:col-span-2' : 'lg:col-span-3';

          const borderCls = !unlocked
            ? 'border-slate-200 opacity-75'
            : ep.accent === 'cyan'
            ? 'border-sky-300'
            : ep.accent === 'amber'
            ? 'border-amber-300'
            : ep.accent === 'emerald'
            ? 'border-emerald-300'
            : ep.accent === 'rose'
            ? 'border-rose-300'
            : 'border-teal-300';

          const textCls = !unlocked
            ? 'text-slate-400'
            : ep.accent === 'cyan'
            ? 'text-sky-700'
            : ep.accent === 'amber'
            ? 'text-amber-700'
            : ep.accent === 'emerald'
            ? 'text-emerald-700'
            : ep.accent === 'rose'
            ? 'text-rose-700'
            : 'text-teal-700';

          return (
            <button
              key={ep.id}
              type="button"
              disabled={!unlocked}
              onClick={() => {
                playClick();
                onStartEpisode(i);
              }}
              className={`cyber-panel ${spanCls} ${
                unlocked ? 'scan-card hover:-translate-y-1 cursor-pointer' : 'cursor-not-allowed'
              } ${borderCls} overflow-hidden text-left flex flex-col justify-between transition`}
            >
              <div>
                <div className="relative h-24 sm:h-28 w-full overflow-hidden border-b border-slate-200">
                  <img
                    src={bgInfo.img}
                    alt={bgInfo.name}
                    className={`h-full w-full object-cover ${unlocked ? '' : 'grayscale opacity-50'}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />
                  <span className="absolute left-3 bottom-2 text-[11px] font-bold text-white">
                    📍 {bgInfo.name}
                  </span>
                  <span
                    className={`absolute right-2.5 top-2.5 rounded px-2 py-0.5 text-[10px] sm:text-[11px] font-black ${
                      cleared
                        ? 'bg-emerald-400 text-slate-950'
                        : unlocked
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800/85 text-slate-200'
                    }`}
                  >
                    {cleared ? `✓ ${ep.gearName}` : unlocked ? '도전 가능' : '🔒 잠김'}
                  </span>
                </div>

                <div className="p-3.5 sm:p-4 pb-2">
                  <div className={`text-[11px] sm:text-xs font-black tracking-wider ${textCls} mb-1`}>
                    {ep.code} · ⚙️ {ep.gearName}
                  </div>
                  <div className="mb-1">
                    <span className="inline-block rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {ep.pacingTag}
                    </span>
                  </div>
                  <h3 className={`text-sm sm:text-base font-black ${unlocked ? 'text-slate-900' : 'text-slate-400'} mb-1`}>
                    {ep.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {unlocked ? ep.subtitle : `제${i}장을 완료해 이전 톱니를 회수하면 열립니다.`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200/80 px-3.5 sm:px-4 py-2.5 text-xs bg-white/70">
                <span className="font-bold text-slate-500">{ep.textbookPages}</span>
                <span className={`font-black ${textCls}`}>
                  {unlocked ? (cleared ? '다시 도전 ▶' : '출동하기 ▶') : '🔒 잠김'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
