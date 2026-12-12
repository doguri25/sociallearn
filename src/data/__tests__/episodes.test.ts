import { describe, expect, it } from 'vitest';
import { BACKGROUNDS, CHARACTERS, EPISODES, TUTORIAL_QUESTIONS } from '../episodes';

describe('episodes content integrity and difficulty balance', () => {
  it('defines 5 sequential chapters with tightened heart limits', () => {
    expect(EPISODES).toHaveLength(5);
    EPISODES.forEach((ep, idx) => {
      expect(ep.number).toBe(idx + 1);
      expect(ep.briefing.length).toBeGreaterThanOrEqual(3);
      expect(ep.clearDialogue.length).toBeGreaterThanOrEqual(3);
      expect(ep.hearts).toBe(ep.number === 5 ? 3 : 2);
    });
  });

  it('uses relative ./assets/img paths for GitHub Pages compatibility', () => {
    Object.values(BACKGROUNDS).forEach((bg) => {
      expect(bg.img.startsWith('./assets/img/')).toBe(true);
    });
    Object.values(CHARACTERS).forEach((ch) => {
      expect(ch.sprites.base.startsWith('./assets/img/')).toBe(true);
      expect(ch.sprites.cheer.startsWith('./assets/img/')).toBe(true);
      expect(ch.sprites.think.startsWith('./assets/img/')).toBe(true);
      if (ch.sprites.surprise) {
        expect(ch.sprites.surprise.startsWith('./assets/img/')).toBe(true);
      }
    });
  });

  it('links all mission tasks to valid option IDs', () => {
    for (const ep of EPISODES) {
      if (ep.deliveryMission) {
        const vehicleIds = new Set(ep.deliveryMission.vehicles.map((v) => v.id));
        for (const task of ep.deliveryMission.tasks) {
          expect(vehicleIds.has(task.correctVehicleId)).toBe(true);
        }
      }
      if (ep.futureSafetyMission) {
        const optionIds = new Set(ep.futureSafetyMission.options.map((o) => o.id));
        for (const task of ep.futureSafetyMission.tasks) {
          expect(optionIds.has(task.correctOptionId)).toBe(true);
        }
      }
      if (ep.commRelayMission) {
        const toolIds = new Set(ep.commRelayMission.tools.map((t) => t.id));
        for (const task of ep.commRelayMission.tasks) {
          expect(toolIds.has(task.correctToolId)).toBe(true);
        }
      }
      if (ep.orderTask) {
        const indices = ep.orderTask.steps.map((s) => s.orderIndex).sort((a, b) => a - b);
        expect(indices).toEqual([1, 2, 3, 4]);
      }
    }
  });

  it('keeps quiz answers valid and balanced without correctIndex=0 bias', () => {
    const allQuizzes = [...TUTORIAL_QUESTIONS, ...EPISODES.flatMap((ep) => ep.quizzes)];
    const choiceQuestions = allQuizzes.filter((q) => q.kind !== 'ox');
    const oxQuestions = allQuizzes.filter((q) => q.kind === 'ox');

    for (const q of allQuizzes) {
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
    }

    const indexCounts = [0, 0, 0, 0];
    for (const q of choiceQuestions) {
      indexCounts[q.correctIndex] += 1;
    }
    // Each option position 0..3 appears at least 3 times
    for (const count of indexCounts) {
      expect(count).toBeGreaterThanOrEqual(3);
    }

    const oxTrueCount = oxQuestions.filter((q) => q.correctIndex === 0).length;
    const oxFalseCount = oxQuestions.filter((q) => q.correctIndex === 1).length;
    expect(oxTrueCount).toBeGreaterThanOrEqual(2);
    expect(oxFalseCount).toBeGreaterThanOrEqual(2);
  });
});
