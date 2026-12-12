import { useCallback, useEffect, useState } from 'react';
import type { GameState, StageResult, StudentProfile } from '../types/game';
import { setBgmMuted, setSoundMuted } from '../utils/sound';

const STORAGE_KEY = 'sociallearn_3_2_pictograph_v1';

const DEFAULT_STATE: GameState = {
  profile: null,
  results: {},
  tutDone: false,
  muted: false,
  bgmMuted: false,
};

function loadInitialState(): GameState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return {
      profile: parsed.profile ?? null,
      results: parsed.results ?? {},
      tutDone: Boolean(parsed.tutDone),
      muted: Boolean(parsed.muted),
      bgmMuted: Boolean(parsed.bgmMuted),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useGameStore() {
  const [state, setState] = useState<GameState>(loadInitialState);

  useEffect(() => {
    setSoundMuted(state.muted);
    setBgmMuted(state.bgmMuted);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota error
    }
  }, [state]);

  const setProfile = useCallback((profile: StudentProfile) => {
    setState((prev) => ({ ...prev, profile }));
  }, []);

  const markTutorialDone = useCallback(() => {
    setState((prev) => ({ ...prev, tutDone: true }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const toggleBgmMute = useCallback(() => {
    setState((prev) => ({ ...prev, bgmMuted: !prev.bgmMuted }));
  }, []);

  const saveStageResult = useCallback((stageId: string, nextResult: StageResult) => {
    setState((prev) => {
      const existing = prev.results[stageId];
      let merged: StageResult = nextResult;

      if (existing && existing.completed) {
        const shouldUseNext =
          nextResult.score > existing.score ||
          (nextResult.score === existing.score && nextResult.wrongCount <= existing.wrongCount);

        merged = shouldUseNext
          ? {
              ...nextResult,
              retries: existing.retries + nextResult.retries,
              stars: Math.max(existing.stars, nextResult.stars),
              maxCombo: Math.max(existing.maxCombo, nextResult.maxCombo),
            }
          : {
              ...existing,
              retries: existing.retries + nextResult.retries,
              stars: Math.max(existing.stars, nextResult.stars),
              maxCombo: Math.max(existing.maxCombo, nextResult.maxCombo),
            };
      }

      return {
        ...prev,
        results: {
          ...prev.results,
          [stageId]: merged,
        },
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      results: {},
      tutDone: false,
    }));
  }, []);

  const resetEntireGame = useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    state,
    setProfile,
    markTutorialDone,
    toggleMute,
    toggleBgmMute,
    saveStageResult,
    resetAllProgress,
    resetEntireGame,
  };
}
