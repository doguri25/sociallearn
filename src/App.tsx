import { useCallback, useEffect, useState } from 'react';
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
  const [episodeRunKey, setEpisodeRunKey] = useState(0);
  const [liveCombo, setLiveCombo] = useState(0);
  const [splashEp, setSplashEp] = useState<EpisodeConfig | null>(null);
  const [modal, setModal] = useState<'episodes' | 'team' | null>(null);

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

  const startEpisode = useCallback((idx: number) => {
    const target = EPISODES[idx];
    if (!target) return;
    unlockAudio();
    setEpIndex(idx);
    setEpisodeRunKey((k) => k + 1);
    setLiveCombo(0);
    setScreen('EPISODE');
    setSplashEp(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDismissSplash = useCallback(() => {
    setSplashEp(null);
  }, []);

  const handleGoHome = useCallback(() => {
    setLiveCombo(0);
    setScreen('TITLE');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenEnding = useCallback(() => {
    setScreen('ENDING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
        onOpenEpisodes={() => setModal('episodes')}
        onOpenTeam={() => setModal('team')}
        onToggleMute={toggleMute}
        onToggleBgmMute={toggleBgmMute}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-2.5 py-3 sm:px-5 sm:py-6">
        {screen === 'TITLE' && (
          <TitleScreen
            episodes={EPISODES}
            results={state.results}
            onStartTutorial={() => setScreen('TUTORIAL')}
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
              setScreen('TITLE');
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
          onStartTutorial={() => setScreen('TUTORIAL')}
          onStartEpisode={startEpisode}
          onOpenEnding={handleOpenEnding}
        />
      )}

      {modal === 'team' && <TeamModal onClose={() => setModal(null)} />}
    </div>
  );
}

export default App;
