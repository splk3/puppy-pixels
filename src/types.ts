export const GRID_SIZE = 48;
export const ACTIVE_SLOT_COUNT = 6;
export const QUEUE_SLOT_COUNT = 6;
export const MAX_PALETTE_COLORS = 8;
export const MIN_DISTINCT_COLOR_DISTANCE = 58;
export const MIN_PUPPY_CAPACITY = 15;
export const MAX_PUPPY_CAPACITY = 25;
export const HARD_MAX_PUPPY_CAPACITY = 50;
export const MIN_COLOR_CLUSTER_PIXELS = 15;
export const LICK_DURATION_MS = 48;
export const MIN_LICK_DURATION_MS = 22;
export const LICK_COOLDOWN_GAP_MS = 4;
export const STALEMATE_GRACE_MS = 900;
export const CELEBRATE_DURATION_MS = 380;

export type GameState = 'MENU' | 'PLAYING' | 'WIN' | 'GAME_OVER';

export type Difficulty = 'normal' | 'hard';
export type GridEdge = 'top' | 'right' | 'bottom' | 'left';
export const DEFAULT_DIFFICULTY: Difficulty = 'normal';

export type StarterSeries =
  | 'series-1'
  | 'series-2'
  | 'series-3'
  | 'christmas'
  | 'food'
  | 'costume'
  | 'playful'
  | 'sleepy'
  | 'ice-cream'
  | 'flower'
  | 'halloween'
  | 'cupcake'
  | 'easter'
  | 'sea'
  | 'valentines';

export interface SeriesDefinition {
  id: StarterSeries;
  label: string;
  shortLabel: string;
  emoji: string;
}

export type StarterId =
  // Series 1
  | 'sunny-corgi'
  | 'berry-frenchie'
  | 'minty-shiba'
  | 'astro-husky'
  | 'boba-poodle'
  | 'pirate-pug'
  // Series 2
  | 'wizard-dachshund'
  | 'chef-samoyed'
  | 'ninja-akita'
  | 'bee-chihuahua'
  | 'royal-cavalier'
  | 'dj-dalmatian'
  // Series 3 (Surprise!)
  | 'surfer-golden'
  | 'detective-bloodhound'
  | 'gardener-bichon'
  | 'painter-beagle'
  | 'skater-bullterrier'
  | 'sleepy-lab'
  // Christmas Puppies
  | 'santa-corgi'
  | 'reindeer-retriever'
  | 'snowy-husky'
  | 'ginger-pug'
  | 'elf-poodle'
  | 'present-frenchie'
  // Food Puppies
  | 'latte-shiba'
  | 'ramen-corgi'
  | 'donut-frenchie'
  | 'sundae-samoyed'
  | 'pancake-dachshund'
  | 'pizza-pug'
  // Costume Puppies
  | 'dino-corgi'
  | 'frog-pug'
  | 'shark-husky'
  | 'unicorn-poodle'
  | 'pumpkin-beagle'
  | 'panda-shiba'
  // Playful Puppies
  | 'belly-corgi'
  | 'ball-retriever'
  | 'leaf-beagle'
  | 'bubble-poodle'
  | 'yarn-frenchie'
  | 'snow-samoyed'
  // Sleepy Puppies
  | 'nap-corgi'
  | 'blanket-poodle'
  | 'yawn-pug'
  | 'moon-husky'
  | 'basket-beagle'
  | 'teddy-shiba'
  // Ice Cream Puppies
  | 'cone-corgi'
  | 'swirl-poodle'
  | 'popsicle-shiba'
  | 'split-dachshund'
  | 'sandwich-pug'
  | 'mintchip-frenchie'
  // Flower Puppies
  | 'daisy-corgi'
  | 'sunflower-golden'
  | 'tulip-poodle'
  | 'sakura-shiba'
  | 'rose-frenchie'
  | 'lavender-beagle'
  // Halloween Puppies
  | 'vampire-corgi'
  | 'ghost-poodle'
  | 'witch-frenchie'
  | 'mummy-pug'
  | 'skeleton-dalmatian'
  | 'jackolantern-husky'
  // Cupcake Puppies
  | 'berrycup-corgi'
  | 'chococup-poodle'
  | 'mintcup-frenchie'
  | 'munch-pug'
  | 'lick-shiba'
  | 'baker-beagle'
  // Easter Puppies
  | 'bunny-corgi'
  | 'egg-pug'
  | 'chick-poodle'
  | 'basket-frenchie'
  | 'lamb-samoyed'
  | 'bonnet-beagle'
  // Under the Sea Puppies
  | 'octo-corgi'
  | 'turtle-pug'
  | 'clownfish-frenchie'
  | 'poolfloat-golden'
  | 'snorkel-shiba'
  | 'mermaid-poodle'
  // Valentine's Puppies
  | 'cupid-corgi'
  | 'loveletter-frenchie'
  | 'choco-pug'
  | 'balloon-poodle'
  | 'hug-shiba'
  | 'bouquet-golden';

export type PuppyStatus =
  'QUEUED' | 'ACTIVE' | 'EATING' | 'STUCK' | 'CELEBRATING';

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
  targetEdge?: GridEdge | null;
  orbitPos: number;
  orbitDir: 1 | -1;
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
  straightEdge?: GridEdge | null;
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
  orbitLeft: number;
  orbitRight: number;
  orbitTop: number;
  orbitBottom: number;
  orbitCornerRadius: number;
  floaterSize: number;
  activeSlots: SlotRect[];
  queueSlots: SlotRect[];
}

export interface StarterDefinition {
  id: StarterId;
  series: StarterSeries;
  name: string;
  shortLabel: string;
  subtitle: string;
  accentHex: string;
}

export interface GameStats {
  state: GameState;
  difficulty: Difficulty;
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
