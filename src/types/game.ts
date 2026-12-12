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

export interface VnLine {
  bg: BackgroundId;
  speaker: CharacterId;
  pose: SpritePose;
  shot?: VnShot;
  anim?: VnAnim;
  stage?: VnActorSlot[];
  text: string;
}

export interface StudentProfile {
  grade: string;
  classNum: string;
  number: string;
  name: string;
}

export interface DeliveryVehicleOption {
  id: string;
  label: string;
  illustration: IllustrationId;
  powerLabel: string;
}

export interface DeliveryTask {
  id: string;
  eraTag: string;
  routeLabel: string;
  scenario: string;
  travelTimeLabel: string;
  timeGaugePct: number;
  correctVehicleId: string;
  hint: string;
  explanation: string;
  domain: DomainKey;
}

export type CityZoneId = 'sky' | 'sea' | 'land' | 'eco';

export interface CitySlotItem {
  id: string;
  label: string;
  illustration: IllustrationId;
  roleTag: string;
  description: string;
  targetZone: CityZoneId;
  hint: string;
  explanation: string;
  domain: DomainKey;
}

export interface FutureSafetyOption {
  id: string;
  label: string;
  illustration: IllustrationId;
  categoryTag: string;
}

export interface FutureSafetyTask {
  id: string;
  badgeLabel: string;
  situation: string;
  correctOptionId: string;
  hint: string;
  explanation: string;
  domain: DomainKey;
}

export interface CommToolOption {
  id: string;
  label: string;
  illustration: IllustrationId;
  eraTag: string;
}

export interface CommRelayTask {
  id: string;
  weatherIcon: string;
  weatherLabel: string;
  eraLabel: string;
  situation: string;
  correctToolId: string;
  hint: string;
  explanation: string;
  domain: DomainKey;
}

export interface EtiquetteCase {
  id: string;
  illustration: IllustrationId;
  placeTag: string;
  situation: string;
  isGood: boolean;
  hint: string;
  explanation: string;
  domain: DomainKey;
}

export interface OrderStep {
  id: string;
  label: string;
  illustration: IllustrationId;
  eraTag: string;
  detail: string;
  orderIndex: number;
}

export interface QuizQuestion {
  id: string;
  kind: 'choice' | 'ox' | 'detective';
  speaker?: CharacterId;
  pose?: SpritePose;
  clues?: string[];
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  domain: DomainKey;
  vaultDigit?: string;
}

export type EpisodeMissionKind =
  | 'delivery'
  | 'city'
  | 'future_safety'
  | 'comm_relay'
  | 'etiquette_and_vault';

export interface EpisodeConfig {
  id: string;
  number: number;
  code: string;
  gearName: string;
  category: string;
  title: string;
  subtitle: string;
  textbookPages: string;
  accent: 'cyan' | 'amber' | 'emerald' | 'violet' | 'rose';
  mainBg: BackgroundId;
  hearts: number;
  badgeTitle: string;
  missionKind: EpisodeMissionKind;
  missionTitle: string;
  missionSubtitle: string;
  briefing: VnLine[];
  deliveryMission?: {
    vehicles: DeliveryVehicleOption[];
    tasks: DeliveryTask[];
  };
  cityMission?: {
    items: CitySlotItem[];
  };
  futureSafetyMission?: {
    options: FutureSafetyOption[];
    tasks: FutureSafetyTask[];
  };
  commRelayMission?: {
    tools: CommToolOption[];
    tasks: CommRelayTask[];
  };
  orderTask?: {
    title: string;
    instruction: string;
    hint: string;
    explanation: string;
    domain: DomainKey;
    steps: OrderStep[];
  };
  etiquetteCases?: EtiquetteCase[];
  quizzes: QuizQuestion[];
  clearDialogue: VnLine[];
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
