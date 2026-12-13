import type { DomainStatsMap, StageResult } from '../types/game';

export const COOLDOWN_MS = 3000;

export interface CarefulnessGradeInfo {
  grade: 'S' | 'A' | 'B' | 'C';
  title: string;
  description: string;
  bgHex: string;
  borderHex: string;
  textHex: string;
}

export function createEmptyDomainStats(): DomainStatsMap {
  return {
    transport: { correct: 0, wrong: 0 },
    communication: { correct: 0, wrong: 0 },
    safety: { correct: 0, wrong: 0 },
  };
}

/**
 * 시드 문자열을 기반으로 배열 순서를 결정적으로 섞습니다.
 * 매 문항마다 버튼 위치를 바꿔 순서 찍기(1→N) 꼼수를 방지합니다.
 */
export function deterministicShuffle<T>(items: readonly T[], seed: string): T[] {
  const result = [...items];
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let i = result.length - 1; i > 0; i -= 1) {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const j = Math.abs(hash) % (i + 1);
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }

  return result;
}

/**
 * 정답 획득 점수를 계산합니다.
 * 기본 100점 + 연속 콤보 보너스(최대 60점) + 첫 시도 보너스(30점).
 */
export function calculateCorrectPoints(combo: number, isFirstTry: boolean): number {
  const safeCombo = Math.max(1, combo);
  const comboBonus = Math.min((safeCombo - 1) * 20, 60);
  const firstTryBonus = isFirstTry ? 30 : 0;
  return 100 + comboBonus + firstTryBonus;
}

/**
 * 오답 감점을 계산합니다.
 * 마구 클릭을 막기 위해 같은 문항 연속 오답 시 감점이 크게 커집니다.
 * 1회 오답: 70점, 2회: 110점, 3회 이상: 150점.
 */
export function calculateWrongPenalty(wrongStreakOnItem: number): number {
  if (wrongStreakOnItem <= 1) return 70;
  if (wrongStreakOnItem === 2) return 110;
  return 150;
}

/**
 * 정확도(%)를 계산합니다.
 */
export function calculateAccuracy(correct: number, wrong: number): number {
  const total = correct + wrong;
  if (total <= 0) return 100;
  return Math.round((correct / total) * 100);
}

/**
 * 정확도에 따른 신중함 등급(S/A/B/C) 정보를 반환합니다.
 * 고난도 기준: S >= 96%, A >= 88%, B >= 75%, C < 75%.
 */
export function getCarefulnessGrade(accuracy: number): CarefulnessGradeInfo {
  if (accuracy >= 96) {
    return {
      grade: 'S',
      title: '최고의 신중 탐험대장',
      description: '현장 단서를 꼼꼼히 읽고 정확하게 해결했어요!',
      bgHex: '#FEF3C7',
      borderHex: '#F59E0B',
      textHex: '#B45309',
    };
  }
  if (accuracy >= 88) {
    return {
      grade: 'A',
      title: '든든한 사회 탐험가',
      description: '차분하게 생각하며 대부분의 문제를 맞혔어요!',
      bgHex: '#DCFCE7',
      borderHex: '#22C55E',
      textHex: '#15803D',
    };
  }
  if (accuracy >= 75) {
    return {
      grade: 'B',
      title: '성장하는 꼬마 탐정',
      description: '조금 더 천천히 단서를 읽으면 최고 등급에 도전할 수 있어요!',
      bgHex: '#E0F2FE',
      borderHex: '#0EA5E9',
      textHex: '#0369A1',
    };
  }
  return {
    grade: 'C',
    title: '서두름 주의 탐험가',
    description: '찍기보다 하린의 분석 힌트를 먼저 읽고 신중하게 선택해 보아요!',
    bgHex: '#FFE4E6',
    borderHex: '#F43F5E',
    textHex: '#BE123C',
  };
}

/**
 * 스테이지 클리어 별점(1~3개)을 계산합니다.
 * 고난도 기준: 오답 0회(노미스)일 때만 3별, 1회 오답 2별, 2회 이상 1별.
 */
export function calculateStars(heartsLeft: number, wrongCount: number): number {
  if (wrongCount === 0 && heartsLeft >= 1) return 3;
  if (wrongCount <= 1) return 2;
  return 1;
}

export function summarizeResults(results: Record<string, StageResult>) {
  const values = Object.values(results);
  const completedStages = values.filter((r) => r.completed).length;
  const totalScore = values.reduce((acc, r) => acc + r.score, 0);
  const totalPenalty = values.reduce((acc, r) => acc + r.penaltyPoints, 0);
  const totalCorrect = values.reduce((acc, r) => acc + r.correctCount, 0);
  const totalWrong = values.reduce((acc, r) => acc + r.wrongCount, 0);
  const totalRetries = values.reduce((acc, r) => acc + r.retries, 0);
  const maxCombo = values.reduce((acc, r) => Math.max(acc, r.maxCombo), 0);
  const totalStars = values.reduce((acc, r) => acc + r.stars, 0);
  const accuracy = calculateAccuracy(totalCorrect, totalWrong);

  const domainStats = createEmptyDomainStats();
  for (const res of values) {
    (['transport', 'communication', 'safety'] as const).forEach((key) => {
      domainStats[key].correct += res.domainStats[key]?.correct ?? 0;
      domainStats[key].wrong += res.domainStats[key]?.wrong ?? 0;
    });
  }

  return {
    completedStages,
    totalScore,
    totalPenalty,
    totalCorrect,
    totalWrong,
    totalRetries,
    maxCombo,
    totalStars,
    accuracy,
    domainStats,
    gradeInfo: getCarefulnessGrade(accuracy),
  };
}
