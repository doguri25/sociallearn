import { useEffect } from 'react';
import { BACKGROUNDS } from '../data/episodes';
import type { EpisodeConfig } from '../types/game';
import { playSplash } from '../utils/sound';

interface EpisodeSplashProps {
  episode: EpisodeConfig | null;
  onDismiss: () => void;
}

export function EpisodeSplash({ episode, onDismiss }: EpisodeSplashProps) {
  useEffect(() => {
    if (!episode) return;
    playSplash();
    const t = window.setTimeout(onDismiss, 1850);
    return () => window.clearTimeout(t);
  }, [episode, onDismiss]);

  if (!episode) return null;

  const accentHex =
    episode.accent === 'amber'
      ? '#d97706'
      : episode.accent === 'emerald'
      ? '#059669'
      : episode.accent === 'violet'
      ? '#0d9488'
      : episode.accent === 'rose'
      ? '#e11d48'
      : '#0284c7';

  return (
    <div
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[2px] cursor-pointer ep-splash-overlay"
    >
      <div
        className="ep-splash-band w-full py-7 sm:py-9 px-6 shadow-2xl border-y-4"
        style={{ borderColor: accentHex }}
      >
        <div className="mx-auto max-w-4xl text-center" style={{ transform: 'skewY(4deg)' }}>
          <div
            className="inline-block slant-badge px-4 py-1 text-xs sm:text-sm font-black text-white mb-2 shadow"
            style={{ backgroundColor: accentHex }}
          >
            <span>
              {episode.code} · {episode.textbookPages}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-slate-900">
            {episode.title}
          </h2>
          <p className="mt-2 text-xs sm:text-sm font-bold text-slate-600">
            📍 {BACKGROUNDS[episode.mainBg].name} — 화면을 누르면 바로 시작합니다
          </p>
        </div>
      </div>
    </div>
  );
}
