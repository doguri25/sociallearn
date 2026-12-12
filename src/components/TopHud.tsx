import { Music, Volume2, VolumeX } from 'lucide-react';

interface TopHudProps {
  totalScore: number;
  accuracy: number;
  combo: number;
  completedEpisodes: number;
  totalEpisodes: number;
  muted: boolean;
  bgmMuted: boolean;
  onGoHome: () => void;
  onOpenEpisodes: () => void;
  onOpenTeam: () => void;
  onToggleMute: () => void;
  onToggleBgmMute: () => void;
}

export function TopHud({
  totalScore,
  accuracy,
  combo,
  completedEpisodes,
  totalEpisodes,
  muted,
  bgmMuted,
  onGoHome,
  onOpenEpisodes,
  onOpenTeam,
  onToggleMute,
  onToggleBgmMute,
}: TopHudProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-sky-200 bg-white/92 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:px-5">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 text-left group focus:outline-none min-w-0 cursor-pointer"
        >
          <div
            className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center bg-gradient-to-br from-sky-400 to-violet-500 text-white font-black text-base sm:text-lg shadow-md shadow-sky-200"
            style={{ clipPath: 'polygon(15% 0, 100% 0, 85% 100%, 0 100%)' }}
          >
            3
          </div>
          <div className="truncate">
            <div className="text-[9px] sm:text-[10px] font-black tracking-widest text-sky-600 uppercase leading-none truncate">
              SOCIAL OPS · 초3 사회 2단원
            </div>
            <div className="text-xs sm:text-base font-black tracking-tight text-slate-900 group-hover:text-sky-600 transition truncate">
              시간여행 특파원 3인방
            </div>
          </div>
        </button>

        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg bg-sky-50 border border-sky-200 px-3 py-1">
            <span className="text-[11px] font-bold text-slate-500">싱크로 점수</span>
            <span className="text-base font-black text-sky-700 tabular-nums">
              {totalScore.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1">
            <span className="text-[11px] font-bold text-slate-500">정확도</span>
            <span className="text-sm font-black text-emerald-700 tabular-nums">{accuracy}%</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1">
            <span className="text-[11px] font-bold text-slate-500">콤보</span>
            <span className="text-base font-black text-amber-600 tabular-nums">{combo}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-violet-50 border border-violet-200 px-3 py-1">
            <span className="text-[11px] font-bold text-slate-500">클리어</span>
            <span className="text-sm font-black text-violet-700 tabular-nums">
              {completedEpisodes} / {totalEpisodes}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenEpisodes}
            className="slant-btn rounded-sm border border-sky-300 bg-sky-50 px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-bold text-sky-800 hover:bg-sky-100"
          >
            <span>에피소드</span>
          </button>
          <button
            type="button"
            onClick={onOpenTeam}
            className="slant-btn rounded-sm border border-violet-300 bg-violet-50 px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-bold text-violet-800 hover:bg-violet-100"
          >
            <span>팀원 도감</span>
          </button>
          <button
            type="button"
            onClick={onToggleBgmMute}
            aria-label={bgmMuted || muted ? '배경음악 켜기' : '배경음악 끄기'}
            title={bgmMuted || muted ? 'BGM 켜기' : 'BGM 끄기'}
            className={`rounded-md border px-2 py-1.5 text-[11px] font-black flex items-center gap-1 cursor-pointer transition ${
              bgmMuted || muted
                ? 'border-slate-200 bg-slate-100 text-slate-400'
                : 'border-teal-300 bg-teal-50 text-teal-700 hover:border-teal-500'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">BGM</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '효과음 켜기' : '효과음 끄기'}
            title={muted ? '전체 소리 켜기' : '전체 소리 끄기'}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700 hover:border-sky-400 cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-rose-500" />
            ) : (
              <Volume2 className="h-4 w-4 text-sky-600" />
            )}
          </button>
        </div>
      </div>

      <div className="flex md:hidden items-center justify-around border-t border-sky-100 bg-sky-50/80 px-3 py-1 text-[11px]">
        <div>
          점수 <strong className="text-sky-700 tabular-nums">{totalScore.toLocaleString()}</strong>
        </div>
        <div>
          정확도 <strong className="text-emerald-700 tabular-nums">{accuracy}%</strong>
        </div>
        <div>
          콤보 <strong className="text-amber-600 tabular-nums">{combo}</strong>
        </div>
        <div>
          클리어{' '}
          <strong className="text-violet-700 tabular-nums">
            {completedEpisodes}/{totalEpisodes}
          </strong>
        </div>
      </div>
    </header>
  );
}
