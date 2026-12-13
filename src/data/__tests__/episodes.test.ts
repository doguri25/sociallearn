import { describe, expect, it } from 'vitest';
import { BACKGROUNDS, CHARACTERS, EPISODES, TUTORIAL_QUESTIONS } from '../episodes';

describe('episodes visual-novel scenes and content integrity', () => {
  it('defines 5 sequential chapters with varied pacing and 2-3 hearts', () => {
    expect(EPISODES).toHaveLength(5);
    const pacingTags = new Set(EPISODES.map((ep) => ep.pacingTag));
    expect(pacingTags.size).toBe(5);

    EPISODES.forEach((ep, idx) => {
      expect(ep.number).toBe(idx + 1);
      expect(ep.hearts).toBeGreaterThanOrEqual(2);
      expect(ep.hearts).toBeLessThanOrEqual(3);

      const kinds = ep.scenes.map((sc) => sc.kind);
      expect(kinds).toContain('vn');
      expect(kinds).toContain('minigame');
      expect(kinds).toContain('quiz');

      const lastScene = ep.scenes[ep.scenes.length - 1];
      expect(lastScene.kind).toBe('vn');
      if (lastScene.kind === 'vn') {
        expect(lastScene.isClearScene).toBe(true);
      }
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

  it('validates story_choice branches have valid correct and distractor reactions', () => {
    const choiceScenes = EPISODES.flatMap((ep) => ep.scenes).filter(
      (sc) => sc.kind === 'story_choice'
    );
    expect(choiceScenes.length).toBeGreaterThanOrEqual(6);

    for (const sc of choiceScenes) {
      if (sc.kind !== 'story_choice') continue;
      const correctCount = sc.options.filter((o) => o.isCorrect).length;
      const wrongCount = sc.options.filter((o) => !o.isCorrect).length;
      expect(correctCount).toBe(1);
      expect(wrongCount).toBeGreaterThanOrEqual(1);
      for (const opt of sc.options) {
        expect(opt.reactionText.length).toBeGreaterThan(5);
      }
    }
  });

  it('keeps quiz answers valid and balanced across options and O/X', () => {
    const quizScenes = EPISODES.flatMap((ep) => ep.scenes).filter((sc) => sc.kind === 'quiz');
    const allQuizzes = [
      ...TUTORIAL_QUESTIONS,
      ...quizScenes.flatMap((sc) => (sc.kind === 'quiz' ? sc.questions : [])),
    ];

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
    for (const count of indexCounts) {
      expect(count).toBeGreaterThanOrEqual(2);
    }

    const oxTrueCount = oxQuestions.filter((q) => q.correctIndex === 0).length;
    const oxFalseCount = oxQuestions.filter((q) => q.correctIndex === 1).length;
    expect(oxTrueCount).toBeGreaterThanOrEqual(2);
    expect(oxFalseCount).toBeGreaterThanOrEqual(2);
  });

  it('validates visual sceneImg paths and seat_map targets', () => {
    const serialized = JSON.stringify({ EPISODES, TUTORIAL_QUESTIONS });
    expect(serialized).not.toMatch(/교과서|[0-9]+쪽|p\.[0-9]+/);

    const quizScenes = EPISODES.flatMap((ep) => ep.scenes).filter((sc) => sc.kind === 'quiz');
    const allQuizzes = quizScenes.flatMap((sc) => (sc.kind === 'quiz' ? sc.questions : []));

    for (const q of allQuizzes) {
      if (q.sceneImg) {
        expect(q.sceneImg.startsWith('./assets/img/')).toBe(true);
      }
      if (q.kind === 'seat_map') {
        expect(q.seatTarget).toBeDefined();
        expect([1, 2]).toContain(q.seatTarget?.car);
        expect(['left', 'right']).toContain(q.seatTarget?.side);
        expect(q.seatTarget?.seat).toBeGreaterThanOrEqual(1);
        expect(q.seatTarget?.seat).toBeLessThanOrEqual(4);
      }
    }

    const ep1Choice = EPISODES[0].scenes.find((sc) => sc.kind === 'story_choice');
    expect(ep1Choice?.kind).toBe('story_choice');
    if (ep1Choice?.kind === 'story_choice') {
      const choiceText = JSON.stringify(ep1Choice);
      expect(choiceText).not.toMatch(/KTX|기계|전기|엔진/);
    }
  });
});
