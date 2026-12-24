export const GRID_SIZE = 48;
export const ACTIVE_SLOT_COUNT = 4;
export const QUEUE_SLOT_COUNT = 4;
export const MAX_PALETTE_COLORS = 6;
export const MIN_PUPPY_CAPACITY = 15;
export const MAX_PUPPY_CAPACITY = 25;
export const MIN_COLOR_CLUSTER_PIXELS = 15;
export const LICK_DURATION_MS = 115;
export const LICK_COOLDOWN_GAP_MS = 10;
export const STALEMATE_GRACE_MS = 800;
export const CELEBRATE_DURATION_MS = 380;

export type GameState = 'MENU' | 'PLAYING' | 'WIN' | 'GAME_OVER';

export type StarterId = 'sunny-corgi' | 'berry-frenchie' | 'minty-shiba';

export type PuppyStatus =
  | 'QUEUED'
  | 'ACTIVE'
  | 'EATING'
  | 'STUCK'
  | 'CELEBRATING';

export type PuppyBreedVariant = 'pointy' | 'floppy' | 'curly';

export interface PaletteColor {
  id: number;
  r: number;
  g: number;
  b: number;
  hex: string;
  darkHex: string;
  lightHex: string;
  textHex: string;
  totalPixels: number;
}

export interface GridCell {
  row: number;
  col: number;
  colorId: number | null;
  active: boolean;
  exposed: boolean;
  reservedBy: string | null;
}

export interface PuppyUnit {
  id: string;
  colorId: number;
  maxCapacity: number;
  remainingCapacity: number;
  status: PuppyStatus;
  breed: PuppyBreedVariant;
  cooldownMs: number;
  celebrateMs: number;
  bouncePhase: number;
  targetRow: number | null;
  targetCol: number | null;
}

export interface TongueAttack {
  id: string;
  puppyId: string;
  activeSlotIndex: number;
  colorId: number;
  targetRow: number;
  targetCol: number;
  progress: number;
  durationMs: number;
  blockDetached: boolean;
}

export type ParticleKind = 'crumb' | 'star' | 'heart';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  kind: ParticleKind;
}

export interface LevelData {
  id: string;
  name: string;
  kind: 'starter' | 'upload';
  starterId?: StarterId;
  grid: GridCell[][];
  palette: PaletteColor[];
  totalActivePixels: number;
  sourcePreviewUrl: string;
}

export interface SlotRect {
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  mouthX: number;
  mouthY: number;
}

export interface PlayfieldLayout {
  canvasWidth: number;
  canvasHeight: number;
  columnX: number;
  columnWidth: number;
  gridX: number;
  gridY: number;
  gridSizePx: number;
  cellSize: number;
  activeTrayY: number;
  activeTrayHeight: number;
  queueTrayY: number;
  queueTrayHeight: number;
  activeSlots: SlotRect[];
  queueSlots: SlotRect[];
}

export interface StarterDefinition {
  id: StarterId;
  name: string;
  shortLabel: string;
  subtitle: string;
  accentHex: string;
}

export interface GameStats {
  state: GameState;
  levelId: string | null;
  levelName: string;
  totalPixels: number;
  eatenPixels: number;
  remainingPixels: number;
  deckRemaining: number;
  queueCount: number;
  puppiesDeployed: number;
  elapsedMs: number;
  stalemateActive: boolean;
  palette: PaletteColor[];
}

export interface EngineCallbacks {
  onStateChange?: (stats: GameStats) => void;
  onDeploy?: () => void;
  onLickPop?: () => void;
  onCelebrate?: () => void;
  onWin?: () => void;
  onGameOver?: () => void;
}
