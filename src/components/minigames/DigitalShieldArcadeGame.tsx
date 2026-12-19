import { useEffect, useRef, useState } from 'react';
import { ShieldAlert, ShieldCheck, Timer } from 'lucide-react';
import type { IllustrationId } from '../../types/game';
import { playClick } from '../../utils/sound';
import { SocialIllustration } from '../illustrations/SocialIllustrations';
import type { MiniGameProps } from './types';

interface ShieldCard {
  id: string;
  illustration: IllustrationId;
  place: string;
  text: string;
  isGood: boolean;
  explain: string;
  hint: string;
}

const CARDS: ShieldCard[] = [
  {
    id: 'sh-1',
    illustration: 'etq_mute',
    place: '도서관 · 지하철',
    text: '공공장소에 들어가기 전, 스마트폰을 진동·무음 모드로 바꾸어요.',
    isGood: true,
    explain: '공공장소에서는 다른 사람에게 방해가 되지 않도록 진동·무음으로 바꾸어야 해요.',
    hint: '조용한 공공장소에서 주변 사람을 배려하는 행동인지 생각해 보세요!',
  },
  {
    id: 'sh-2',
    illustration: 'etq_photo',
    place: '학급 단체 대화방',
    text: '친구의 웃긴 사진을 허락 없이 올리며 댓글로 놀려요.',
    isGood: false,
    explain: '다른 사람의 사진·정보를 동의 없이 올리거나 놀리는 행동은 절대 안 돼요!',
    hint: '상대방의 허락 없이 사진을 올리면 큰 피해와 상처를 줄 수 있어요.',
  },
  {
    id: 'sh-3',
    illustration: 'etq_timer',
    place: '저녁 우리 집',
    text: '정해진 사용 시간이 끝나면 스스로 알람을 끄고 눈을 쉬게 해요.',
    isGood: true,
    explain: '스스로 정한 사용 시간을 지켜야 눈 건강과 충분한 잠을 지킬 수 있어요!',
    hint: '스마트폰 과의존을 막고 눈과 잠을 지키는 건강한 습관이에요.',
  },
  {
    id: 'sh-4',
    illustration: 'etq_walk',
    place: '학교 앞 길거리',
    text: '걸어가면서도 스마트폰 게임에 집중하며 이어폰을 크게 껴요.',
    isGood: false,
    explain: '보행 중 스마트폰·이어폰 사용은 사고 위험이 크므로 꼭 멈춰야 해요!',
    hint: '주변 위험 소리를 듣지 못하면 큰 사고로 이어질 수 있어요.',
  },
  {
    id: 'sh-5',
    illustration: 'etq_chat',
    place: '온라인 수업 채팅창',
    text: '얼굴이 보이지 않는 화면 너머에서도 예의를 지켜 고운 말을 써요.',
    isGood: true,
    explain: '인터넷에서도 상대를 존중하며 고운 말을 쓰는 디지털 시민 예절이 중요해요!',
    hint: '온라인 대화 상대도 감정을 느끼는 실제 사람이에요.',
  },
  {
    id: 'sh-6',
    illustration: 'etq_balance',
    place: '주말 여가 시간',
    text: '스마트폰만 보지 않고 가족과 대화하고 운동·독서를 함께 즐겨요.',
    isGood: true,
    explain: '다양한 야외·독서 활동을 함께해야 몸과 마음이 건강해집니다!',
    hint: '스마트폰 외의 다양한 활동과 균형을 맞추는 생활 습관이에요.',
  },
];

const CARD_TIME_MS = 16000;

export function DigitalShieldArcadeGame({
  domain,
  isPaused,
  onScoreAction,
  onMistake,
  onComplete,
}: MiniGameProps) {
  const [idx, setIdx] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(CARD_TIME_MS);
  const [done, setDone] = useState(false);

  const timeRef = useRef(CARD_TIME_MS);
  const cur = CARDS[idx];

  useEffect(() => {
    timeRef.current = CARD_TIME_MS;
    setTimeLeftMs(CARD_TIME_MS);
  }, [idx]);

  useEffect(() => {
    if (done || isPaused) return;
    let lastMs = performance.now();
    let rafId = 0;

    const tick = (nowMs: number) => {
      const dtMs = Math.min(nowMs - lastMs, 50);
      lastMs = nowMs;
      timeRef.current = Math.max(0, timeRef.current - dtMs);
      setTimeLeftMs(timeRef.current);

      if (timeRef.current <= 0) {
        onMistake(
          `시간 초과! "${cur?.text ?? ''}" 상황은 천천히 읽고 초록 방패 또는 빨간 차단을 눌러 주세요.`,
          domain,
          false
        );
        if (idx + 1 < CARDS.length) {
          setIdx((i) => i + 1);
        } else {
          setDone(true);
          onComplete('6가지 디지털 시민 방패 방어전을 모두 통과했습니다!');
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [idx, done, isPaused, cur, domain, onMistake, onComplete]);

  if (!cur) return null;

  const handleJudge = (pickGood: boolean) => {
    if (done) return;
    playClick();
    if (pickGood === cur.isGood) {
      onScoreAction(`방어 성공! (${idx + 1}/${CARDS.length})`, cur.explain, domain);
    } else {
      onMistake(cur.hint, domain, false);
    }

    if (idx + 1 < CARDS.length) {
      setIdx((i) => i + 1);
    } else {
      setDone(true);
      onComplete('6가지 디지털 유혹과 위험 신호를 모두 판별해 타임캡슐 봉인을 열었습니다!');
    }
  };

  return (
    <div className="space-y-4 animate-pop">
      <div className="rounded-xl border-2 border-rose-300 bg-rose-50/85 p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs sm:text-sm font-black text-rose-800 flex items-center gap-1.5">
          <Timer className="h-4 w-4 text-rose-600" />
          디지털 방패 아케이드 ({idx + 1} / {CARDS.length}) · 남은 시간 {(timeLeftMs / 1000).toFixed(1)}초
        </div>
        <div className="w-full h-2 rounded-full bg-rose-200 overflow-hidden mt-1">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500"
            style={{ width: `${Math.round((timeLeftMs / CARD_TIME_MS) * 100)}%` }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-xl rounded-2xl border-2 border-sky-300 bg-white p-5 text-center shadow-sm flex flex-col items-center">
        <span className="rounded-full bg-amber-100 border border-amber-300 px-3 py-0.5 text-xs font-black text-amber-900 mb-2">
          📍 {cur.place}
        </span>
        <SocialIllustration id={cur.illustration} className="w-20 h-20 sm:w-24 sm:h-24 mb-2" />
        <p className="text-sm sm:text-lg font-black text-slate-900 leading-relaxed">{cur.text}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          disabled={done}
          onClick={() => handleJudge(true)}
          className="slant-btn border-2 border-emerald-400 bg-emerald-50 hover:bg-emerald-100 p-4 rounded-xl text-emerald-900 font-black"
        >
          <span className="inline-flex items-center gap-2 text-sm sm:text-base">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            🟢 초록 방패 (올바른 실천!)
          </span>
        </button>
        <button
          type="button"
          disabled={done}
          onClick={() => handleJudge(false)}
          className="slant-btn border-2 border-rose-400 bg-rose-50 hover:bg-rose-100 p-4 rounded-xl text-rose-900 font-black"
        >
          <span className="inline-flex items-center gap-2 text-sm sm:text-base">
            <ShieldAlert className="h-5 w-5 text-rose-600" />
            🔴 빨간 차단 (위험 · 위반!)
          </span>
        </button>
      </div>
    </div>
  );
}
