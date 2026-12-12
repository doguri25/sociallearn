import { useMemo } from 'react';
import { Radio } from 'lucide-react';
import type { CommRelayTask, CommToolOption } from '../../types/game';
import { deterministicShuffle } from '../../utils/scoring';
import { SocialIllustration } from '../illustrations/SocialIllustrations';

interface CommRelayMissionProps {
  tools: CommToolOption[];
  task: CommRelayTask;
  currentIndex: number;
  totalCount: number;
  isLocked: boolean;
  onSelectTool: (toolId: string) => void;
}

export function CommRelayMission({
  tools,
  task,
  currentIndex,
  totalCount,
  isLocked,
  onSelectTool,
}: CommRelayMissionProps) {
  const shuffledTools = useMemo(
    () => deterministicShuffle(tools, task.id),
    [tools, task.id]
  );

  return (
    <div className="animate-pop space-y-5">
      <div className="rounded-xl border-2 border-teal-300 bg-teal-50/75 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="flex items-center gap-1.5 text-xs font-black text-teal-900">
            <Radio className="h-4 w-4 text-teal-600" />
            긴급 소식 전달 릴레이 ({currentIndex + 1} / {totalCount})
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-white border border-teal-200 px-2.5 py-0.5 text-xs font-black text-slate-800">
              {task.weatherIcon} {task.weatherLabel}
            </span>
            <span className="slant-badge bg-teal-600 px-2.5 py-0.5 text-[11px] font-black text-white">
              <span>{task.eraLabel}</span>
            </span>
          </div>
        </div>

        <p className="rounded-lg bg-white/95 border border-teal-200 p-4 text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
          {task.situation}
        </p>
      </div>

      <div>
        <p className="text-xs font-black text-slate-500 mb-2.5">
          시대와 날씨·장소에 딱 맞는 통신수단 삽화 버튼을 눌러 소식을 전해 보세요:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {shuffledTools.map((t) => (
            <button
              key={t.id}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectTool(t.id)}
              className={`slant-btn border-2 p-3 sm:p-3.5 rounded-xl flex flex-col items-center justify-center transition ${
                isLocked
                  ? 'border-slate-200 bg-slate-100 text-slate-400'
                  : 'border-teal-300 bg-white hover:border-amber-400 hover:bg-amber-50/65 text-slate-800 shadow-xs'
              }`}
            >
              <span className="flex-col gap-1.5 text-center">
                <SocialIllustration
                  id={t.illustration}
                  className="w-16 h-16 sm:w-20 sm:h-20"
                />
                <span className="text-xs sm:text-sm font-black text-slate-900">{t.label}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
