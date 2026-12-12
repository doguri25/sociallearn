import { describe, expect, it } from 'vitest';
import {
  COOLDOWN_MS,
  calculateAccuracy,
  calculateCorrectPoints,
  calculateStars,
  calculateWrongPenalty,
  deterministicShuffle,
  getCarefulnessGrade,
  summarizeResults,
} from '../scoring';
import type { StageResult } from '../../types/game';

describe('scoring utilities', () => {
  it('uses 3.0s anti-spam cooldown and calculates points with bonuses', () => {
    expect(COOLDOWN_MS).toBe(3000);
    expect(calculateCorrectPoints(1, true)).toBe(130);
    expect(calculateCorrectPoints(2, true)).toBe(150);
    expect(calculateCorrectPoints(4, true)).toBe(190);
    expect(calculateCorrectPoints(10, true)).toBe(190); // 콤보 보너스 최대 60점
    expect(calculateCorrectPoints(3, false)).toBe(140); // 재시도 시 첫 시도 보너스 제외
  });

  it('escalates high-difficulty wrong answer penalty on repeated guesses', () => {
    expect(calculateWrongPenalty(1)).toBe(70);
    expect(calculateWrongPenalty(2)).toBe(110);
    expect(calculateWrongPenalty(3)).toBe(150);
    expect(calculateWrongPenalty(5)).toBe(150);
  });

  it('computes accuracy and stricter carefulness grades accurately', () => {
    expect(calculateAccuracy(0, 0)).toBe(100);
    expect(calculateAccuracy(9, 1)).toBe(90);
    expect(calculateAccuracy(3, 1)).toBe(75);

    expect(getCarefulnessGrade(96).grade).toBe('S');
    expect(getCarefulnessGrade(95).grade).toBe('A');
    expect(getCarefulnessGrade(88).grade).toBe('A');
    expect(getCarefulnessGrade(80).grade).toBe('B');
    expect(getCarefulnessGrade(75).grade).toBe('B');
    expect(getCarefulnessGrade(74).grade).toBe('C');
  });

  it('awards 3 stars only for zero mistakes', () => {
    expect(calculateStars(2, 0)).toBe(3);
    expect(calculateStars(1, 0)).toBe(3);
    expect(calculateStars(2, 1)).toBe(2);
    expect(calculateStars(1, 2)).toBe(1);
    expect(calculateStars(1, 4)).toBe(1);
  });

  it('deterministically shuffles options across task seeds', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f'];
    const s1 = deterministicShuffle(items, 'del-1');
    const s1Again = deterministicShuffle(items, 'del-1');
    const s2 = deterministicShuffle(items, 'del-2');

    expect(s1).toEqual(s1Again);
    expect(new Set(s1)).toEqual(new Set(items));
    expect(s1).not.toEqual(items);
    expect(s1).not.toEqual(s2);
  });

  it('summarizes multiple stage results correctly', () => {
    const results: Record<string, StageResult> = {
      'stage-1': {
        completed: true,
        score: 900,
        penaltyPoints: 70,
        correctCount: 8,
        wrongCount: 1,
        retries: 0,
        maxCombo: 6,
        stars: 2,
        domainStats: {
          transport: { correct: 8, wrong: 1 },
          communication: { correct: 0, wrong: 0 },
          safety: { correct: 0, wrong: 0 },
        },
      },
      'stage-2': {
        completed: true,
        score: 780,
        penaltyPoints: 180,
        correctCount: 8,
        wrongCount: 2,
        retries: 1,
        maxCombo: 4,
        stars: 1,
        domainStats: {
          transport: { correct: 8, wrong: 2 },
          communication: { correct: 0, wrong: 0 },
          safety: { correct: 0, wrong: 0 },
        },
      },
    };

    const summary = summarizeResults(results);
    expect(summary.completedStages).toBe(2);
    expect(summary.totalScore).toBe(1680);
    expect(summary.totalPenalty).toBe(250);
    expect(summary.totalCorrect).toBe(16);
    expect(summary.totalWrong).toBe(3);
    expect(summary.accuracy).toBe(84);
    expect(summary.gradeInfo.grade).toBe('B');
    expect(summary.totalStars).toBe(3);
    expect(summary.maxCombo).toBe(6);
  });
});
