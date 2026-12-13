import { useEffect, useState } from 'react';
import { Lock, Search, TrainFront, Unlock } from 'lucide-react';
import { CHARACTERS, getCharSprite } from '../../data/episodes';
import type { QuizQuestion } from '../../types/game';
import { SocialIllustration } from '../illustrations/SocialIllustrations';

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
  const isSeatMap = question.kind === 'seat_map' && question.seatTarget;
  const speaker = CHARACTERS[question.speaker ?? 'minjun'];
  const sprite = getCharSprite(speaker.id, question.pose ?? 'base');
  const [selectedSeatKey, setSelectedSeatKey] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSeatKey(null);
  }, [question.id]);

  const handleSeatClick = (car: 1 | 2, side: 'left' | 'right', seat: number) => {
    if (isLocked || !question.seatTarget) return;
    const key = `${car}-${side}-${seat}`;
    setSelectedSeatKey(key);
    const hit =
      car === question.seatTarget.car &&
      side === question.seatTarget.side &&
      seat === question.seatTarget.seat;
    onSelectOption(hit ? question.correctIndex : -1);
  };

  return (
    <div className="animate-pop space-y-2.5 sm:space-y-3">
      {/* Golden Time Capsule Visual Vault Banner (EP 5) */}
      {unlockedDigits && (
        <div className="relative rounded-2xl border-2 border-amber-400 overflow-hidden shadow-md bg-slate-900">
          <img
            src="./assets/img/scenes/vault-timecapsule.webp"
            alt="황금 타임캡슐 금고"
            className="w-full h-24 sm:h-28 object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-amber-950/75 via-slate-900/55 to-amber-950/75" />
          <div className="absolute inset-0 p-2.5 sm:p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-black text-amber-200">
              <span className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-amber-300" />
                황금 타임캡슐 {totalCount}자리 다이얼 금고
              </span>
              <span className="rounded-full bg-amber-400/90 px-2.5 py-0.5 text-slate-950">
                {unlockedDigits.length} / {totalCount} 해금
              </span>
            </div>

            <div
              className="grid gap-1.5 sm:gap-2.5 max-w-md mx-auto w-full"
              style={{ gridTemplateColumns: `repeat(${totalCount}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: totalCount }).map((_, idx) => {
                const digit = unlockedDigits[idx];
                const isOpen = digit !== undefined;
                return (
                  <div
                    key={idx}
                    className={`flex flex-col items-center justify-center h-11 sm:h-12 rounded-full border-2 font-display text-lg sm:text-xl transition-all ${
                      isOpen
                        ? 'border-emerald-300 bg-gradient-to-b from-amber-200 to-yellow-400 text-amber-950 shadow-[0_0_14px_rgba(251,191,36,0.85)]'
                        : 'border-dashed border-sky-300/80 bg-slate-900/70 text-sky-300'
                    }`}
                  >
                    <span className="leading-none">{isOpen ? digit : '?'}</span>
                    {isOpen && <Unlock className="h-2.5 w-2.5 text-emerald-800 mt-0.5" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Scene Visual Header (when provided and not already using Vault or SeatMap full frame) */}
      {question.sceneImg && !unlockedDigits && !isSeatMap && (
        <div className="relative rounded-xl border-2 border-sky-200 overflow-hidden h-24 sm:h-32 shadow-xs">
          <img
            src={question.sceneImg}
            alt="장면 삽화"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent" />
          <span className="absolute left-3 bottom-2 slant-badge bg-white/92 px-2.5 py-0.5 text-[10px] sm:text-xs font-black text-sky-900 shadow">
            <span>🎬 현장 장면을 보고 해결하세요!</span>
          </span>
        </div>
      )}

      <div className="cyber-panel p-3 sm:p-4" style={{ borderColor: `${speaker.borderHex}88` }}>
        <div className="flex items-center gap-2.5 sm:gap-3 mb-2.5">
          <img
            src={sprite}
            alt={speaker.name}
            className="h-14 sm:h-18 w-auto object-contain shrink-0 drop-shadow-[0_4px_10px_rgba(15,23,42,0.2)] anim-enter"
          />
          <div className="flex-1 text-left min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="slant-badge px-2.5 py-0.5 text-[11px] font-black text-white shadow-xs"
                style={{ backgroundColor: speaker.color }}
              >
                <span>
                  {speaker.name} · {currentIndex + 1} / {totalCount}
                </span>
              </span>
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-sky-800">
                {isSeatMap
                  ? '🚄 KTX 객실 좌석 찾기'
                  : question.kind === 'detective'
                  ? '🔍 그림 탐정 추리'
                  : isOx
                  ? '⭕❌ O/X 스탬프'
                  : '📝 현장 퀴즈'}
              </span>
            </div>
            <h3 className="mt-1 text-xs sm:text-base font-black text-slate-900 leading-snug">
              {question.prompt}
            </h3>
          </div>
        </div>

        {question.clues && question.clues.length > 0 && (
          <div className="mb-2.5 rounded-xl border-2 border-indigo-200 bg-indigo-50/75 p-2 sm:p-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-black text-indigo-900 mb-1">
              <Search className="h-3.5 w-3.5 text-indigo-600" />
              특파원 수사 수첩 단서 (아래 열차 그림에서 자리를 직접 터치하세요!)
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {question.clues.map((clue, idx) => (
                <li
                  key={idx}
                  className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 border border-indigo-100"
                >
                  {clue}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* INTERACTIVE KTX SEAT MAP GAME */}
        {isSeatMap && question.seatTarget ? (
          <div className="relative rounded-xl border-2 border-sky-300 overflow-hidden bg-slate-900 p-2.5 sm:p-3">
            <img
              src={question.sceneImg ?? './assets/img/scenes/detective-ktx-cabin.webp'}
              alt="KTX 객실 내부"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {([1, 2] as const).map((carNum) => (
                <div
                  key={carNum}
                  className="rounded-xl border-2 border-sky-200/90 bg-white/92 backdrop-blur-xs p-2.5"
                >
                  <div className="flex items-center justify-between text-[11px] font-black text-sky-900 mb-2">
                    <span className="flex items-center gap-1">
                      <TrainFront className="h-3.5 w-3.5 text-sky-600" />
                      {carNum}호차 ({carNum === 1 ? '앞칸' : '뒤칸'})
                    </span>
                    <span className="text-[10px] text-slate-500">⬆ 진행 방향</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 items-center text-center">
                    <div className="text-[10px] font-black text-sky-700">왼쪽 창가</div>
                    <div className="text-[10px] font-bold text-slate-400">통로</div>
                    <div className="text-[10px] font-black text-indigo-700">오른쪽 창가</div>

                    {[1, 2, 3, 4].map((seatNum) => {
                      const leftKey = `${carNum}-left-${seatNum}`;
                      const rightKey = `${carNum}-right-${seatNum}`;
                      const isTargetLeft =
                        question.seatTarget?.car === carNum &&
                        question.seatTarget.side === 'left' &&
                        question.seatTarget.seat === seatNum;
                      const isTargetRight =
                        question.seatTarget?.car === carNum &&
                        question.seatTarget.side === 'right' &&
                        question.seatTarget.seat === seatNum;

                      return (
                        <div key={seatNum} className="contents">
                          <button
                            type="button"
                            disabled={isLocked}
                            onClick={() => handleSeatClick(carNum, 'left', seatNum)}
                            className={`rounded-lg border-2 py-1.5 text-xs font-black transition cursor-pointer ${
                              isLocked && isTargetLeft && selectedSeatKey === leftKey
                                ? 'border-emerald-500 bg-emerald-400 text-slate-950'
                                : selectedSeatKey === leftKey && !isTargetLeft
                                ? 'border-rose-400 bg-rose-100 text-rose-800'
                                : isLocked
                                ? 'border-slate-200 bg-slate-100 text-slate-400'
                                : 'border-sky-300 bg-sky-50 hover:bg-sky-200 text-sky-900'
                            }`}
                          >
                            💺 {seatNum}번
                          </button>
                          <div className="text-[10px] text-slate-300 font-bold">│</div>
                          <button
                            type="button"
                            disabled={isLocked}
                            onClick={() => handleSeatClick(carNum, 'right', seatNum)}
                            className={`rounded-lg border-2 py-1.5 text-xs font-black transition cursor-pointer ${
                              isLocked && isTargetRight && selectedSeatKey === rightKey
                                ? 'border-emerald-500 bg-emerald-400 text-slate-950'
                                : selectedSeatKey === rightKey && !isTargetRight
                                ? 'border-rose-400 bg-rose-100 text-rose-800'
                                : isLocked
                                ? 'border-slate-200 bg-slate-100 text-slate-400'
                                : 'border-indigo-300 bg-indigo-50 hover:bg-indigo-200 text-indigo-900'
                            }`}
                          >
                            💺 {seatNum}번
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className={`grid gap-2 ${isOx ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
            {question.options.map((opt, idx) => {
              const ill = question.optionIllustrations?.[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isLocked}
                  onClick={() => onSelectOption(idx)}
                  className={`slant-btn border-2 px-3 py-2.5 text-left transition ${
                    isOx
                      ? 'justify-center py-3.5 sm:py-4 font-display text-lg sm:text-xl'
                      : ill
                      ? 'py-2'
                      : ''
                  } ${
                    isLocked
                      ? 'border-slate-200 bg-slate-100 text-slate-400'
                      : isOx && idx === 0
                      ? 'border-sky-300 bg-sky-50/85 text-sky-900 hover:bg-sky-100 hover:border-sky-500'
                      : isOx && idx === 1
                      ? 'border-rose-300 bg-rose-50/85 text-rose-900 hover:bg-rose-100 hover:border-rose-500'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-sky-500 hover:bg-sky-50/60'
                  }`}
                >
                  <span className="w-full justify-start text-left gap-2">
                    {ill && <SocialIllustration id={ill} className="w-11 h-11 sm:w-12 sm:h-12" />}
                    {!isOx && !ill && <strong className="text-sky-600 mr-1">{idx + 1}.</strong>}
                    <span className={isOx ? '' : 'text-xs sm:text-sm font-bold leading-snug'}>
                      {opt}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
