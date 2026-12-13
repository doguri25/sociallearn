export type DomainKey = 'transport' | 'communication' | 'safety';

export type BackgroundId =
  | 'timebase'
  | 'joseon'
  | 'modern_hub'
  | 'future_city'
  | 'smart_school';

export type CharacterId = 'minjun' | 'harin' | 'doyun';

export type SpritePose = 'base' | 'cheer' | 'think' | 'surprise';

export type VnShot = 'full' | 'bust' | 'closeup';

export type VnAnim = 'enter' | 'bounce' | 'shake' | 'lean' | 'nod' | 'jump';

export type IllustrationId =
  | 'gama'
  | 'narutbae'
  | 'dalguji'
  | 'dotdanbae'
  | 'steam'
  | 'car'
  | 'ktx'
  | 'plane'
  | 'bike'
  | 'uam'
  | 'maglev'
  | 'spaceship'
  | 'airport'
  | 'harbor'
  | 'ship_pilot'
  | 'station'
  | 'control_tower'
  | 'lowfloor'
  | 'truck'
  | 'crosswalk'
  | 'bongsu'
  | 'pabal'
  | 'drum_wall'
  | 'walkie'
  | 'alarm'
  | 'smartboard'
  | 'smartphone'
  | 'phone_early'
  | 'phone_wired'
  | 'phone_mobile'
  | 'etq_mute'
  | 'etq_walk'
  | 'etq_chat'
  | 'etq_timer'
  | 'etq_photo'
  | 'etq_balance';

export interface VnActorSlot {
  id: CharacterId;
  pos: 'left' | 'center' | 'right';
  pose?: SpritePose;
}

export interface VnFeaturedTool {
  illustration: IllustrationId;
  title: string;
  subtitle: string;
  personTag?: string;
}

export interface VnLine {
  bg: BackgroundId;
  speaker: CharacterId;
  pose: SpritePose;
  shot?: VnShot;
  anim?: VnAnim;
  stage?: VnActorSlot[];
  featuredTool?: VnFeaturedTool;
  text: string;
}

export interface StoryChoiceOption {
  id: string;
  label: string;
  illustration?: IllustrationId;
  isCorrect: boolean;
  reactionSpeaker: CharacterId;
  reactionPose: SpritePose;
  reactionText: string;
}

export type MiniGameType =
  | 'tool_repair'
  | 'river_rail_arcade'
  | 'harbor_pilot_sim'
  | 'crosswalk_timing'
  | 'uam_sky_arcade'
  | 'bongsu_signal_sim'
  | 'phone_evolution_repair'
  | 'digital_shield_arcade';

export interface QuizQuestion {
  id: string;
  kind: 'choice' | 'ox' | 'detective' | 'seat_map';
  speaker?: CharacterId;
  pose?: SpritePose;
  sceneImg?: string;
  clues?: string[];
  prompt: string;
  options: string[];
  optionIllustrations?: IllustrationId[];
  seatTarget?: { car: 1 | 2; side: 'left' | 'right'; seat: number };
  correctIndex: number;
  hint: string;
  explanation: string;
  domain: DomainKey;
  vaultDigit?: string;
}

export type EpisodeScene =
  | {
      id: string;
      kind: 'vn';
      phaseLabel: string;
      isClearScene?: boolean;
      lines: VnLine[];
    }
  | {
      id: string;
      kind: 'story_choice';
      phaseLabel: string;
      bg: BackgroundId;
      speaker: CharacterId;
      pose: SpritePose;
      stage: VnActorSlot[];
      featuredTool?: VnFeaturedTool;
      prompt: string;
      domain: DomainKey;
      hint: string;
      options: StoryChoiceOption[];
    }
  | {
      id: string;
      kind: 'minigame';
      phaseLabel: string;
      bg: BackgroundId;
      gameType: MiniGameType;
      configId: string;
      title: string;
      subtitle: string;
      domain: DomainKey;
    }
  | {
      id: string;
      kind: 'quiz';
      phaseLabel: string;
      bg: BackgroundId;
      isVault?: boolean;
      questions: QuizQuestion[];
    };

export interface StudentProfile {
  grade: string;
  classNum: string;
  number: string;
  name: string;
}

export interface EpisodeConfig {
  id: string;
  number: number;
  code: string;
  gearName: string;
  pacingTag: string;
  category: string;
  title: string;
  subtitle: string;
  eraBadge: string;
  accent: 'cyan' | 'amber' | 'emerald' | 'violet' | 'rose';
  mainBg: BackgroundId;
  hearts: number;
  badgeTitle: string;
  scenes: EpisodeScene[];
}

export interface DomainStat {
  correct: number;
  wrong: number;
}

export type DomainStatsMap = Record<DomainKey, DomainStat>;

export interface StageResult {
  completed: boolean;
  score: number;
  penaltyPoints: number;
  correctCount: number;
  wrongCount: number;
  retries: number;
  maxCombo: number;
  stars: number;
  domainStats: DomainStatsMap;
  completedAt?: string;
}

export interface GameState {
  profile: StudentProfile | null;
  results: Record<string, StageResult>;
  tutDone: boolean;
  muted: boolean;
  bgmMuted: boolean;
}
