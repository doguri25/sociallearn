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
    <div className="animate-pop space-y-2.5 sm:space-y-3">
      {unlockedDigits && (
        <div className="rounded-xl border-2 border-amber-300 bg-amber-50/90 p-2.5 sm:p-3">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-black text-amber-900 mb-1.5">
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
                  className={`flex h-9 sm:h-10 items-center justify-center rounded-lg border-2 font-display text-base sm:text-lg transition-all ${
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

      <div className="cyber-panel p-3 sm:p-4" style={{ borderColor: `${speaker.borderHex}88` }}>
        <div className="flex items-center gap-2.5 sm:gap-3 mb-2.5 sm:mb-3">
          <img
            src={sprite}
            alt={speaker.name}
            className="h-14 sm:h-20 w-auto object-contain shrink-0 drop-shadow-[0_4px_10px_rgba(15,23,42,0.2)] anim-enter"
          />
          <div className="flex-1 text-left min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="slant-badge px-2.5 py-0.5 text-[11px] font-black text-white shadow-xs"
                style={{ backgroundColor: speaker.color }}
              >
                <span>
                  {speaker.name}의 추리 질문 {currentIndex + 1} / {totalCount}
                </span>
              </span>
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-sky-800">
                {question.kind === 'detective'
                  ? '🔍 탐정 단서 추리'
                  : question.kind === 'ox'
                  ? '⭕❌ OX 판별'
                  : '📝 사건 추리'}
              </span>
            </div>
            <h3 className="mt-1 text-xs sm:text-base md:text-lg font-black text-slate-900 leading-snug">
              {question.prompt}
            </h3>
          </div>
        </div>

        {question.clues && question.clues.length > 0 && (
          <div className="mb-2.5 rounded-xl border-2 border-indigo-200 bg-indigo-50/75 p-2.5 sm:p-3">
            <p className="flex items-center gap-1.5 text-[11px] sm:text-xs font-black text-indigo-900 mb-1.5">
              <Search className="h-3.5 w-3.5 text-indigo-600" />
              특파원 수사 수첩 단서
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {question.clues.map((clue, idx) => (
                <li
                  key={idx}
                  className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-slate-700 border border-indigo-100"
                >
                  {clue}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={`grid gap-2 ${isOx ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
          {question.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectOption(idx)}
              className={`slant-btn border-2 px-3.5 py-2.5 text-left transition ${
                isOx ? 'justify-center py-3.5 sm:py-4 font-display text-lg sm:text-xl' : ''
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
                <span className={isOx ? '' : 'text-xs sm:text-sm font-bold leading-snug'}>{opt}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
