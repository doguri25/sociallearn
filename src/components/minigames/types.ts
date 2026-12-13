import type { DomainKey } from '../../types/game';

export interface MiniGameProps {
  configId: string;
  domain: DomainKey;
  isLocked: boolean;
  isPaused: boolean;
  onScoreAction: (title: string, detail: string, domain: DomainKey) => void;
  onMistake: (hint: string, domain: DomainKey, useCooldown?: boolean) => void;
  onComplete: (summaryText: string) => void;
}
