import { useMemo } from 'react';
import { Clock, MapPin } from 'lucide-react';
import type { DeliveryTask, DeliveryVehicleOption } from '../../types/game';
import { deterministicShuffle } from '../../utils/scoring';
import { SocialIllustration } from '../illustrations/SocialIllustrations';

interface TimeTravelDeliveryMissionProps {
  vehicles: DeliveryVehicleOption[];
  task: DeliveryTask;
  currentIndex: number;
  totalCount: number;
  isLocked: boolean;
  onSelectVehicle: (vehicleId: string) => void;
}

export function TimeTravelDeliveryMission({
  vehicles,
  task,
  currentIndex,
  totalCount,
  isLocked,
  onSelectVehicle,
}: TimeTravelDeliveryMissionProps) {
  const shuffledVehicles = useMemo(
    () => deterministicShuffle(vehicles, task.id),
    [vehicles, task.id]
  );

  return (
    <div className="animate-pop space-y-5">
      {/* 상단 부산 ↔ 한양(서울) 시간여행 노선 맵 & 이동 시간 비교 게이지 */}
      <div className="rounded-xl border-2 border-sky-200 bg-sky-50/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black text-sky-900 mb-3">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-sky-600" />
            부산 ↔ 한양(서울) 시간여행 노선 ({currentIndex + 1} / {totalCount})
          </span>
          <span className="flex items-center gap-1 rounded-full bg-white border border-sky-200 px-2.5 py-0.5 text-amber-700">
            <Clock className="h-3.5 w-3.5" />
            {task.travelTimeLabel}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-sky-100 px-3 py-2.5 text-xs font-bold text-slate-700">
          <span className="shrink-0 rounded bg-sky-100 px-2 py-1 text-sky-800">부산 출발</span>
          <div className="relative flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-sky-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${Math.round(((currentIndex + 1) / totalCount) * 100)}%` }}
            />
          </div>
          <span className="shrink-0 rounded bg-emerald-100 px-2 py-1 text-emerald-800">한양(서울) 도착</span>
        </div>

        <div className="mt-2.5 flex items-center gap-2 text-[11px] font-bold text-slate-600">
          <span className="shrink-0">예상 걸리는 시간:</span>
          <div className="flex-1 h-2 rounded-full bg-amber-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-400 transition-all duration-500"
              style={{ width: `${task.timeGaugePct}%` }}
            />
          </div>
          <span className="shrink-0 text-amber-800">
            {task.timeGaugePct > 60 ? '오래 걸림' : task.timeGaugePct > 30 ? '점점 빨라짐' : '초고속 이동!'}
          </span>
        </div>
      </div>

      {/* 현재 이동 의뢰 카드 */}
      <div className="rounded-xl border-2 border-amber-300 bg-gradient-to-b from-amber-50/75 to-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="slant-badge bg-amber-400 px-3 py-0.5 text-xs font-black text-amber-950">
            <span>{task.eraTag}</span>
          </span>
          <span className="text-xs sm:text-sm font-black text-sky-800">
            📍 {task.routeLabel}
          </span>
        </div>
        <p className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
          {task.scenario}
        </p>
      </div>

      {/* 대형 삽화 교통수단 선택 그리드 */}
      <div>
        <p className="text-xs font-black text-slate-500 mb-2.5">
          이 의뢰에 가장 알맞은 교통수단 삽화를 선택하세요 (틀리면 감점 + 3.0초 잠금):
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {shuffledVehicles.map((v) => (
            <button
              key={v.id}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectVehicle(v.id)}
              className={`slant-btn border-2 p-3 sm:p-3.5 rounded-xl flex flex-col items-center justify-center transition ${
                isLocked
                  ? 'border-slate-200 bg-slate-100 text-slate-400'
                  : 'border-sky-300 bg-white hover:border-amber-400 hover:bg-amber-50/70 text-slate-800 shadow-xs'
              }`}
            >
              <span className="flex-col gap-1.5 text-center">
                <SocialIllustration
                  id={v.illustration}
                  className="w-16 h-16 sm:w-20 sm:h-20"
                />
                <span className="text-xs sm:text-sm font-black text-slate-900">{v.label}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
