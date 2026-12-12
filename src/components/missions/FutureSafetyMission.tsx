import { useMemo } from 'react';
import type { FutureSafetyOption, FutureSafetyTask } from '../../types/game';
import { deterministicShuffle } from '../../utils/scoring';
import { SocialIllustration } from '../illustrations/SocialIllustrations';

interface FutureSafetyMissionProps {
  options: FutureSafetyOption[];
  task: FutureSafetyTask;
  currentIndex: number;
  totalCount: number;
  isLocked: boolean;
  onSelectOption: (optionId: string) => void;
}

export function FutureSafetyMission({
  options,
  task,
  currentIndex,
  totalCount,
  isLocked,
  onSelectOption,
}: FutureSafetyMissionProps) {
  const shuffledOptions = useMemo(
    () => deterministicShuffle(options, task.id),
    [options, task.id]
  );

  return (
    <div className="animate-pop space-y-5">
      <div className="flex items-center justify-between text-xs font-black text-slate-500">
        <span>교통 문제 해결 & 미래 교통 ({currentIndex + 1} / {totalCount})</span>
        <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-emerald-900">
          친환경 · 안전 · 미래
        </span>
      </div>

      <div className="rounded-xl border-2 border-emerald-300 bg-gradient-to-b from-emerald-50/75 to-white p-5 shadow-xs">
        <span className="slant-badge bg-emerald-600 px-3 py-0.5 text-xs font-black text-white mb-2">
          <span>{task.badgeLabel}</span>
        </span>
        <p className="mt-1 text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
          {task.situation}
        </p>
      </div>

      <div>
        <p className="text-xs font-black text-slate-500 mb-2.5">
          알맞은 해결 방법이나 미래 교통수단 삽화 버튼을 크게 눌러 선택하세요:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {shuffledOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectOption(opt.id)}
              className={`slant-btn border-2 p-3 sm:p-4 rounded-xl flex flex-col items-center justify-center transition ${
                isLocked
                  ? 'border-slate-200 bg-slate-100 text-slate-400'
                  : 'border-emerald-300 bg-white hover:border-sky-400 hover:bg-sky-50/60 text-slate-800 shadow-xs'
              }`}
            >
              <span className="flex-col gap-2 text-center">
                <SocialIllustration
                  id={opt.illustration}
                  className="w-16 h-16 sm:w-20 sm:h-20"
                />
                <span className="text-xs sm:text-sm font-black text-slate-900 leading-tight">
                  {opt.label}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
