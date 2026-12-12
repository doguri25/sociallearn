import type { EtiquetteCase } from '../../types/game';
import { SocialIllustration } from '../illustrations/SocialIllustrations';

interface DigitalEtiquetteMissionProps {
  item: EtiquetteCase;
  currentIndex: number;
  totalCount: number;
  isLocked: boolean;
  onJudge: (isGood: boolean) => void;
}

export function DigitalEtiquetteMission({
  item,
  currentIndex,
  totalCount,
  isLocked,
  onJudge,
}: DigitalEtiquetteMissionProps) {
  return (
    <div className="animate-pop space-y-5">
      <div className="flex items-center justify-between text-xs font-black text-slate-500">
        <span>디지털 시민 신호등 판별 ({currentIndex + 1} / {totalCount})</span>
        <span className="rounded-full bg-rose-100 px-3 py-0.5 text-rose-800">
          통신 예절 & 건강 지키기
        </span>
      </div>

      {/* 대형 삽화 상황 카드 */}
      <div className="mx-auto max-w-xl rounded-xl border-2 border-sky-200 bg-gradient-to-b from-sky-50/70 to-white p-6 text-center shadow-sm flex flex-col items-center">
        <span className="inline-block rounded-full bg-amber-100 border border-amber-300 px-3 py-0.5 text-xs font-black text-amber-900 mb-3">
          📍 {item.placeTag}
        </span>
        <SocialIllustration id={item.illustration} className="w-24 h-24 sm:w-28 sm:h-28 mb-3" />
        <p className="text-base sm:text-lg font-black text-slate-900 leading-relaxed">
          {item.situation}
        </p>
      </div>

      {/* 신호등 2개 선택 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          disabled={isLocked}
          onClick={() => onJudge(true)}
          className={`slant-btn border-2 p-5 rounded-xl flex flex-col items-center justify-center transition ${
            isLocked
              ? 'border-slate-200 bg-slate-100 opacity-55'
              : 'border-emerald-400 bg-emerald-50/85 hover:bg-emerald-100 text-emerald-950 shadow-xs'
          }`}
        >
          <span className="flex-col gap-1 text-center">
            <span className="text-3xl">🟢</span>
            <span className="font-display text-xl text-emerald-900">초록불 · 올바른 이용!</span>
            <span className="text-xs font-bold text-emerald-700">
              나와 다른 사람을 배려하는 바른 행동이에요
            </span>
          </span>
        </button>

        <button
          type="button"
          disabled={isLocked}
          onClick={() => onJudge(false)}
          className={`slant-btn border-2 p-5 rounded-xl flex flex-col items-center justify-center transition ${
            isLocked
              ? 'border-slate-200 bg-slate-100 opacity-55'
              : 'border-rose-400 bg-rose-50/85 hover:bg-rose-100 text-rose-950 shadow-xs'
          }`}
        >
          <span className="flex-col gap-1 text-center">
            <span className="text-3xl">🔴</span>
            <span className="font-display text-xl text-rose-900">빨간불 · 위험·예절 위반!</span>
            <span className="text-xs font-bold text-rose-700">
              안전이나 건강, 예절에 어긋나는 행동이에요
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
