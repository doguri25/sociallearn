import { useCallback, useEffect, useRef, useState } from 'react';
import { EPISODES } from './data/episodes';
import { useGameStore } from './hooks/useGameStore';
import { summarizeResults } from './utils/scoring';
import { unlockAudio } from './utils/sound';
import { TopHud } from './components/TopHud';
import { TitleScreen } from './components/TitleScreen';
import { TutorialScreen } from './components/TutorialScreen';
import { EpisodeRunner } from './components/EpisodeRunner';
import { EpisodeSplash } from './components/EpisodeSplash';
import { EndingRankScreen } from './components/EndingRankScreen';
import { EpisodesModal, TeamModal } from './components/Modals';
import type { EpisodeConfig } from './types/game';

type AppScreen = 'TITLE' | 'TUTORIAL' | 'EPISODE' | 'ENDING';

interface NavHistoryState {
  app: 'sociallearn';
  screen: AppScreen;
  epIndex: number;
  sceneIdx: number;
  modal: 'episodes' | 'team' | null;
}

export function App() {
  const {
    state,
    setProfile,
    markTutorialDone,
    toggleMute,
    toggleBgmMute,
    saveStageResult,
    resetAllProgress,
  } = useGameStore();

  const [screen, setScreen] = useState<AppScreen>('TITLE');
  const [epIndex, setEpIndex] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [episodeRunKey, setEpisodeRunKey] = useState(0);
  const [liveCombo, setLiveCombo] = useState(0);
  const [splashEp, setSplashEp] = useState<EpisodeConfig | null>(null);
  const [modal, setModal] = useState<'episodes' | 'team' | null>(null);

  const isPoppingRef = useRef(false);

  const pushNavHistory = useCallback((next: Omit<NavHistoryState, 'app'>) => {
    if (typeof window === 'undefined' || isPoppingRef.current) return;
    const cur = window.history.state as NavHistoryState | null;
    if (
      cur?.app === 'sociallearn' &&
      cur.screen === next.screen &&
      cur.epIndex === next.epIndex &&
      cur.sceneIdx === next.sceneIdx &&
      cur.modal === next.modal
    ) {
      return;
    }
    window.history.pushState({ app: 'sociallearn', ...next } satisfies NavHistoryState, '');
  }, []);

  useEffect(() => {
    const initial: NavHistoryState = {
      app: 'sociallearn',
      screen: 'TITLE',
      epIndex: 0,
      sceneIdx: 0,
      modal: null,
    };
    window.history.replaceState(initial, '');

    const onPopState = (e: PopStateEvent) => {
      const st = e.state as NavHistoryState | null;
      isPoppingRef.current = true;
      setSplashEp(null);

      if (st && st.app === 'sociallearn') {
        setModal(st.modal ?? null);
        setEpIndex(st.epIndex ?? 0);
        setSceneIdx(st.sceneIdx ?? 0);
        setScreen(st.screen ?? 'TITLE');
      } else {
        setModal(null);
        setEpIndex(0);
        setSceneIdx(0);
        setScreen('TITLE');
        window.history.replaceState(initial, '');
      }

      window.setTimeout(() => {
        isPoppingRef.current = false;
      }, 0);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const handleUnlock = () => {
      unlockAudio();
    };
    window.addEventListener('pointerdown', handleUnlock, { once: true });
    window.addEventListener('keydown', handleUnlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, []);

  const summary = summarizeResults(state.results);
  const activeEpisode = EPISODES[epIndex] ?? EPISODES[0];

  const startTutorial = useCallback(() => {
    setScreen('TUTORIAL');
    setSceneIdx(0);
    pushNavHistory({ screen: 'TUTORIAL', epIndex, sceneIdx: 0, modal: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [epIndex, pushNavHistory]);

  const startEpisode = useCallback(
    (idx: number) => {
      const target = EPISODES[idx];
      if (!target) return;
      unlockAudio();
      setEpIndex(idx);
      setSceneIdx(0);
      setEpisodeRunKey((k) => k + 1);
      setLiveCombo(0);
      setScreen('EPISODE');
      setSplashEp(target);
      pushNavHistory({ screen: 'EPISODE', epIndex: idx, sceneIdx: 0, modal: null });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushNavHistory]
  );

  const handleSceneIndexChange = useCallback(
    (nextSceneIdx: number) => {
      setSceneIdx(nextSceneIdx);
      pushNavHistory({
        screen: 'EPISODE',
        epIndex,
        sceneIdx: nextSceneIdx,
        modal: null,
      });
    },
    [epIndex, pushNavHistory]
  );

  const handleDismissSplash = useCallback(() => {
    setSplashEp(null);
  }, []);

  const handleGoHome = useCallback(() => {
    setLiveCombo(0);
    setModal(null);
    setScreen('TITLE');
    setSceneIdx(0);
    pushNavHistory({ screen: 'TITLE', epIndex: 0, sceneIdx: 0, modal: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pushNavHistory]);

  const handleOpenEnding = useCallback(() => {
    setModal(null);
    setScreen('ENDING');
    pushNavHistory({ screen: 'ENDING', epIndex, sceneIdx, modal: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [epIndex, sceneIdx, pushNavHistory]);

  const handleOpenModal = useCallback(
    (targetModal: 'episodes' | 'team') => {
      setModal(targetModal);
      pushNavHistory({ screen, epIndex, sceneIdx, modal: targetModal });
    },
    [screen, epIndex, sceneIdx, pushNavHistory]
  );

  const handleUpdateName = useCallback(
    (name: string) => {
      setProfile({
        grade: state.profile?.grade ?? '3',
        classNum: state.profile?.classNum ?? '',
        number: state.profile?.number ?? '',
        name,
      });
    },
    [setProfile, state.profile]
  );

  const isOverlayOpen = Boolean(splashEp || modal);

  return (
    <div className="min-h-screen flex flex-col">
      <TopHud
        totalScore={summary.totalScore}
        accuracy={summary.accuracy}
        combo={screen === 'EPISODE' ? liveCombo : summary.maxCombo}
        completedEpisodes={summary.completedStages}
        totalEpisodes={EPISODES.length}
        muted={state.muted}
        bgmMuted={state.bgmMuted}
        onGoHome={handleGoHome}
        onOpenEpisodes={() => handleOpenModal('episodes')}
        onOpenTeam={() => handleOpenModal('team')}
        onToggleMute={toggleMute}
        onToggleBgmMute={toggleBgmMute}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-2.5 py-2.5 sm:px-5 sm:py-4">
        {screen === 'TITLE' && (
          <TitleScreen
            episodes={EPISODES}
            results={state.results}
            onStartTutorial={startTutorial}
            onStartEpisode={startEpisode}
            onOpenEnding={handleOpenEnding}
          />
        )}

        {screen === 'TUTORIAL' && (
          <TutorialScreen
            onComplete={markTutorialDone}
            onStartEpisodeOne={() => startEpisode(0)}
          />
        )}

        {screen === 'EPISODE' && (
          <EpisodeRunner
            key={`${activeEpisode.id}-${episodeRunKey}`}
            episode={activeEpisode}
            hasNextEpisode={epIndex < EPISODES.length - 1}
            isOverlayOpen={isOverlayOpen}
            externalSceneIdx={sceneIdx}
            onSceneIndexChange={handleSceneIndexChange}
            onEpisodeComplete={(res) => saveStageResult(activeEpisode.id, res)}
            onNextEpisode={() => startEpisode(epIndex + 1)}
            onGoEnding={handleOpenEnding}
            onGoHome={handleGoHome}
            onLiveComboChange={setLiveCombo}
          />
        )}

        {screen === 'ENDING' && (
          <EndingRankScreen
            profile={state.profile}
            episodes={EPISODES}
            results={state.results}
            onUpdateName={handleUpdateName}
            onRestartAll={() => {
              resetAllProgress();
              handleGoHome();
            }}
            onGoHome={handleGoHome}
          />
        )}
      </main>

      <EpisodeSplash episode={splashEp} onDismiss={handleDismissSplash} />

      {modal === 'episodes' && (
        <EpisodesModal
          episodes={EPISODES}
          results={state.results}
          onClose={() => setModal(null)}
          onStartTutorial={startTutorial}
          onStartEpisode={startEpisode}
          onOpenEnding={handleOpenEnding}
        />
      )}

      {modal === 'team' && <TeamModal onClose={() => setModal(null)} />}
    </div>
  );
}

export default App;
