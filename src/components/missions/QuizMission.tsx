import { Search } from 'lucide-react';
import { CHARACTERS, getCharSprite } from '../../data/episodes';
import type { QuizQuestion } from '../../types/game';

interface QuizMissionProps {
  question: QuizQuestion;
  currentIndex: number;
  totalCount: number;
  isLocked: boolean;
  unlockedDigits?: string[];
  onSelectOption: (optionIndex: number) => void;
}

export function QuizMission({
  question,
  currentIndex,
  totalCount,
  isLocked,
  unlockedDigits,
  onSelectOption,
}: QuizMissionProps) {
  const isOx = question.kind === 'ox';
  const speaker = CHARACTERS[question.speaker ?? 'minjun'];
  const sprite = getCharSprite(speaker.id, question.pose ?? 'base');

  return (
    <div className="animate-pop space-y-4">
      {unlockedDigits && (
        <div className="rounded-xl border-2 border-amber-300 bg-amber-50/90 p-3.5 sm:p-4">
          <div className="flex items-center justify-between text-xs font-black text-amber-900 mb-2">
            <span>🔐 황금 타임캡슐 {totalCount}자리 비밀번호 해금 현황</span>
            <span>
              {unlockedDigits.length} / {totalCount} 자리 완료
            </span>
          </div>
          <div
            className="grid gap-1.5 sm:gap-2"
            style={{ gridTemplateColumns: `repeat(${totalCount}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: totalCount }).map((_, idx) => {
              const digit = unlockedDigits[idx];
              return (
                <div
                  key={idx}
                  className={`flex h-10 sm:h-12 items-center justify-center rounded-lg border-2 font-display text-lg sm:text-xl transition-all ${
                    digit !== undefined
                      ? 'border-amber-400 bg-white text-amber-700 shadow-xs'
                      : 'border-dashed border-amber-300 bg-amber-100/60 text-amber-400'
                  }`}
                >
                  {digit !== undefined ? digit : '?'}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="cyber-panel p-4 sm:p-6" style={{ borderColor: `${speaker.borderHex}88` }}>
        <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 mb-4">
          <img
            src={sprite}
            alt={speaker.name}
            className="h-24 sm:h-32 w-auto object-contain shrink-0 drop-shadow-[0_6px_14px_rgba(15,23,42,0.22)] anim-enter"
          />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span
                className="slant-badge px-3 py-0.5 text-xs font-black text-white shadow-xs"
                style={{ backgroundColor: speaker.color }}
              >
                <span>
                  {speaker.name}의 추리 질문 {currentIndex + 1} / {totalCount}
                </span>
              </span>
              <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
                {question.kind === 'detective'
                  ? '🔍 탐정 단서 추리'
                  : question.kind === 'ox'
                  ? '⭕❌ OX 판별'
                  : '📝 교과서 추리'}
              </span>
            </div>
            <h3 className="mt-2 text-sm sm:text-lg md:text-xl font-black text-slate-900 leading-snug">
              {question.prompt}
            </h3>
          </div>
        </div>

        {question.clues && question.clues.length > 0 && (
          <div className="mb-4 rounded-xl border-2 border-indigo-200 bg-indigo-50/75 p-4">
            <p className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-indigo-900 mb-2">
              <Search className="h-4 w-4 text-indigo-600" />
              탐정 수사 수첩 단서 (교과서 119쪽)
            </p>
            <ul className="space-y-1.5">
              {question.clues.map((clue, idx) => (
                <li
                  key={idx}
                  className="rounded-lg bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-700 border border-indigo-100"
                >
                  {clue}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={`grid gap-2.5 sm:gap-3 ${isOx ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {question.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectOption(idx)}
              className={`slant-btn border-2 px-4 py-3 text-left transition ${
                isOx ? 'justify-center py-5 font-display text-xl' : ''
              } ${
                isLocked
                  ? 'border-slate-200 bg-slate-100 text-slate-400'
                  : isOx && idx === 0
                  ? 'border-sky-300 bg-sky-50/80 text-sky-900 hover:bg-sky-100 hover:border-sky-500'
                  : isOx && idx === 1
                  ? 'border-rose-300 bg-rose-50/80 text-rose-900 hover:bg-rose-100 hover:border-rose-500'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-sky-500 hover:bg-sky-50/60'
              }`}
            >
              <span className="w-full justify-start text-left">
                {!isOx && <strong className="text-sky-600 mr-1.5">{idx + 1}.</strong>}
                <span className={isOx ? '' : 'text-xs sm:text-base font-bold'}>{opt}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
