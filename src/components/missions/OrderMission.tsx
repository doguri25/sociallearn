import { useMemo } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { OrderStep } from '../../types/game';
import { SocialIllustration } from '../illustrations/SocialIllustrations';

interface OrderMissionProps {
  title: string;
  instruction: string;
  steps: OrderStep[];
  placedIds: string[];
  isLocked: boolean;
  onPickStep: (step: OrderStep) => void;
}

export function OrderMission({
  title,
  instruction,
  steps,
  placedIds,
  isLocked,
  onPickStep,
}: OrderMissionProps) {
  const shuffledSteps = useMemo(() => {
    const order = [2, 0, 3, 1];
    if (steps.length === 4) {
      return order.map((idx) => steps[idx]);
    }
    return [...steps].reverse();
  }, [steps]);

  const nextExpectedNumber = placedIds.length + 1;

  return (
    <div className="animate-pop">
      <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 mb-5">
        <h3 className="font-display text-xl text-teal-950">{title}</h3>
        <p className="mt-1 text-sm font-medium text-teal-800">{instruction}</p>
      </div>

      {/* 타임라인 슬롯 */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 mb-6">
        {steps.map((step, idx) => {
          const isFilled = idx < placedIds.length;
          const filledStep = isFilled ? steps.find((s) => s.id === placedIds[idx]) : null;
          const isCurrentTarget = idx + 1 === nextExpectedNumber;
          return (
            <div
              key={step.id}
              className={`relative flex flex-col items-center justify-center rounded-xl border-2 p-3 text-center min-h-[126px] transition-all ${
                filledStep
                  ? 'border-emerald-400 bg-emerald-50'
                  : isCurrentTarget
                  ? 'border-dashed border-sky-400 bg-sky-50/60'
                  : 'border-dashed border-slate-200 bg-slate-50/60'
              }`}
            >
              <span
                className={`mb-1.5 rounded-full px-2.5 py-0.5 text-xs font-black ${
                  filledStep
                    ? 'bg-emerald-500 text-white'
                    : isCurrentTarget
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {idx + 1}단계
              </span>
              {filledStep ? (
                <>
                  <SocialIllustration id={filledStep.illustration} className="w-14 h-14" />
                  <span className="font-display text-sm text-emerald-950 mt-1">
                    {filledStep.label}
                  </span>
                </>
              ) : (
                <span className="text-xs font-bold text-slate-400 mt-2">
                  {isCurrentTarget ? '여기를 채워 주세요!' : '대기 중'}
                </span>
              )}
              {idx < steps.length - 1 && (
                <ArrowRight className="hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 z-10 bg-white rounded-full" />
              )}
            </div>
          );
        })}
      </div>

      {/* 대형 삽화 전화기 카드들 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {shuffledSteps.map((step) => {
          const picked = placedIds.includes(step.id);
          return (
            <button
              key={step.id}
              type="button"
              disabled={picked || isLocked}
              onClick={() => onPickStep(step)}
              className={`flex items-center gap-3.5 rounded-xl border-2 p-4 text-left transition-all ${
                picked
                  ? 'border-emerald-300 bg-emerald-50/70 opacity-65 cursor-default'
                  : isLocked
                  ? 'border-slate-200 bg-slate-100 opacity-55 cursor-not-allowed'
                  : 'border-sky-200 bg-white hover:border-sky-400 hover:bg-sky-50/50 cursor-pointer shadow-xs'
              }`}
            >
              <SocialIllustration
                id={step.illustration}
                className="w-16 h-16 sm:w-20 sm:h-20"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg text-slate-900">{step.label}</span>
                  {picked && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                </div>
                <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600 leading-snug">
                  {step.detail}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
