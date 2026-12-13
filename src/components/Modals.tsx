import { BACKGROUNDS, CHARACTERS } from '../data/episodes';
import type { EpisodeConfig, StageResult } from '../types/game';
import { playClick } from '../utils/sound';

interface EpisodesModalProps {
  episodes: EpisodeConfig[];
  results: Record<string, StageResult>;
  onClose: () => void;
  onStartTutorial: () => void;
  onStartEpisode: (epIdx: number) => void;
  onOpenEnding: () => void;
}

export function EpisodesModal({
  episodes,
  results,
  onClose,
  onStartTutorial,
  onStartEpisode,
  onOpenEnding,
}: EpisodesModalProps) {
  const allCleared = episodes.every((ep) => results[ep.id]?.completed);
  const isUnlocked = (idx: number) => idx === 0 || Boolean(results[episodes[idx - 1].id]?.completed);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-4 backdrop-blur-xs"
    >
      <div className="cyber-panel relative max-h-[88svh] w-full max-w-3xl overflow-y-auto p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-sky-200 pb-3">
          <h2 className="text-base sm:text-xl font-black text-sky-800">
            에피소드 선택 (자유 이동)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            닫기 ✕
          </button>
        </div>

        <div className="space-y-2.5 sm:space-y-3">
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
              onStartTutorial();
            }}
            className="w-full rounded-xl border-2 border-teal-300 bg-teal-50 p-3.5 text-left hover:bg-teal-100/80 flex items-center justify-between gap-2 cursor-pointer"
          >
            <div>
              <div className="text-[11px] sm:text-xs font-black text-teal-700">
                TUTORIAL · 30초 속성 학습
              </div>
              <div className="text-sm sm:text-base font-black text-slate-900">
                하린의 교통·통신 기본 개념 브리핑
              </div>
            </div>
            <span className="shrink-0 text-xs font-black text-teal-700">시작 ▶</span>
          </button>

          {episodes.map((ep, i) => {
            const unlocked = isUnlocked(i);
            const cleared = Boolean(results[ep.id]?.completed);
            return (
              <button
                key={ep.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  playClick();
                  onClose();
                  onStartEpisode(i);
                }}
                className={`w-full rounded-xl border-2 p-3.5 text-left flex items-center justify-between gap-3 transition ${
                  unlocked
                    ? 'border-sky-200 bg-white hover:border-sky-400 cursor-pointer'
                    : 'border-slate-200 bg-slate-100 opacity-65 cursor-not-allowed'
                }`}
              >
                <div>
                  <div
                    className={`text-[11px] sm:text-xs font-black ${
                      unlocked ? 'text-sky-700' : 'text-slate-400'
                    }`}
                  >
                    {ep.code} · {ep.category}
                  </div>
                  <div
                    className={`text-sm sm:text-base font-black ${
                      unlocked ? 'text-slate-900' : 'text-slate-500'
                    }`}
                  >
                    {ep.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {unlocked
                      ? `📍 ${BACKGROUNDS[ep.mainBg].name} · ⚙️ ${ep.gearName} · ${ep.pacingTag}`
                      : `🔒 제${i}장 클리어 후 열림`}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-black ${
                    cleared
                      ? 'bg-emerald-100 text-emerald-700'
                      : unlocked
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {cleared ? '✓ 재도전' : unlocked ? '출동 ▶' : '🔒 잠김'}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            disabled={!allCleared}
            onClick={() => {
              playClick();
              onClose();
              onOpenEnding();
            }}
            className={`w-full rounded-xl border-2 p-3.5 text-left flex items-center justify-between gap-2 ${
              allCleared
                ? 'border-amber-400 bg-amber-50 hover:bg-amber-100 cursor-pointer'
                : 'border-slate-200 bg-slate-100 opacity-65 cursor-not-allowed'
            }`}
          >
            <div>
              <div
                className={`text-[11px] sm:text-xs font-black ${
                  allCleared ? 'text-amber-700' : 'text-slate-400'
                }`}
              >
                FINAL RANK CARD
              </div>
              <div
                className={`text-sm sm:text-base font-black ${
                  allCleared ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                🏆 최종 랭크 확인 & 이미지 저장 화면
              </div>
            </div>
            <span
              className={`shrink-0 text-xs font-black ${
                allCleared ? 'text-amber-800' : 'text-slate-500'
              }`}
            >
              {allCleared ? '열기 ▶' : '🔒 5단계 완주 시'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function TeamModal({ onClose }: { onClose: () => void }) {
  const chars = [CHARACTERS.minjun, CHARACTERS.harin, CHARACTERS.doyun];

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-4 backdrop-blur-xs"
    >
      <div className="cyber-panel relative max-h-[88svh] w-full max-w-4xl overflow-y-auto p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-teal-200 pb-3">
          <h2 className="text-base sm:text-xl font-black text-teal-800">
            시간여행 특파원 3인방 도감 (전신·다양한 표정)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            닫기 ✕
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {chars.map((c) => {
            const poseList = [
              { label: '기본', src: c.sprites.base },
              { label: '환호', src: c.sprites.cheer },
              { label: '추리', src: c.sprites.think },
              ...(c.sprites.surprise ? [{ label: '깜짝', src: c.sprites.surprise }] : []),
            ];

            return (
              <div
                key={c.id}
                className="rounded-xl border-2 bg-gradient-to-b from-white to-sky-50/70 p-3.5 flex flex-col items-center text-center shadow-xs"
                style={{ borderColor: `${c.borderHex}66` }}
              >
                <div className="flex flex-wrap items-end justify-center gap-1.5 pt-1 min-h-[155px]">
                  {poseList.map((p) => (
                    <div key={p.label} className="flex flex-col items-center">
                      <img
                        src={p.src}
                        alt={`${c.name} ${p.label}`}
                        className="h-28 sm:h-32 w-auto object-contain drop-shadow-[0_4px_10px_rgba(15,23,42,0.18)]"
                      />
                      <span className="mt-1 rounded bg-white/90 border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {p.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 text-base font-black text-slate-900">{c.name}</div>
                <div className="text-[11px] font-bold" style={{ color: c.color }}>
                  {c.role}
                </div>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{c.bio}</p>
                <div className="mt-2 text-[11px] italic text-slate-500">“{c.quote}”</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
