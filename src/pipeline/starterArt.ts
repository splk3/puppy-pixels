import type {
  SeriesDefinition,
  StarterDefinition,
  StarterId,
} from '../types';
import type { StarterPixelArt } from './pixelCanvas';
import {
  buildAstroHusky,
  buildBeeChihuahua,
  buildBerryFrenchie,
  buildBobaPoodle,
  buildChefSamoyed,
  buildDetectiveBloodhound,
  buildDjDalmatian,
  buildGardenerBichon,
  buildMintyShiba,
  buildNinjaAkita,
  buildPainterBeagle,
  buildPiratePug,
  buildRoyalCavalier,
  buildSkaterBullterrier,
  buildSleepyLab,
  buildSunnyCorgi,
  buildSurferGolden,
  buildWizardDachshund,
} from './seriesArtClassic';
import {
  buildBallRetriever,
  buildBellyCorgi,
  buildBubblePoodle,
  buildDinoCorgi,
  buildDonutFrenchie,
  buildElfPoodle,
  buildFrogPug,
  buildGingerPug,
  buildLatteShiba,
  buildLeafBeagle,
  buildPancakeDachshund,
  buildPandaShiba,
  buildPizzaPug,
  buildPresentFrenchie,
  buildPumpkinBeagle,
  buildRamenCorgi,
  buildReindeerRetriever,
  buildSantaCorgi,
  buildSharkHusky,
  buildSnowSamoyed,
  buildSnowyHusky,
  buildSundaeSamoyed,
  buildUnicornPoodle,
  buildYarnFrenchie,
} from './seriesArtThemed';

export type { StarterPixelArt } from './pixelCanvas';

export const STARTER_CANVAS_SIZE = 384;

export const SERIES_DEFINITIONS: readonly SeriesDefinition[] = [
  { id: 'series-1', label: 'Series 1', shortLabel: 'Series 1', emoji: '🐶' },
  { id: 'series-2', label: 'Series 2', shortLabel: 'Series 2', emoji: '✨' },
  { id: 'series-3', label: 'Series 3', shortLabel: 'Series 3', emoji: '🎁' },
  { id: 'christmas', label: 'Christmas Puppies', shortLabel: 'Christmas', emoji: '🎅' },
  { id: 'food', label: 'Food Puppies', shortLabel: 'Food', emoji: '🍜' },
  { id: 'costume', label: 'Costume Puppies', shortLabel: 'Costume', emoji: '🦖' },
  { id: 'playful', label: 'Playful Puppies', shortLabel: 'Playful', emoji: '🎾' },
];

export const STARTER_DEFINITIONS: readonly StarterDefinition[] = [
  // Series 1
  { id: 'sunny-corgi', series: 'series-1', name: 'Sunny Corgi', shortLabel: 'Sunny', subtitle: 'Pointy-eared grin', accentHex: '#f97316' },
  { id: 'berry-frenchie', series: 'series-1', name: 'Berry Frenchie', shortLabel: 'Berry', subtitle: 'Bat-eared sweetheart', accentHex: '#a855f7' },
  { id: 'minty-shiba', series: 'series-1', name: 'Minty Pup', shortLabel: 'Minty', subtitle: 'Floppy-eared buddy', accentHex: '#14b8a6' },
  { id: 'astro-husky', series: 'series-1', name: 'Astro Husky', shortLabel: 'Astro', subtitle: 'Space-helmet explorer', accentHex: '#38bdf8' },
  { id: 'boba-poodle', series: 'series-1', name: 'Boba Poodle', shortLabel: 'Boba', subtitle: 'Teacup fluffball', accentHex: '#ec4899' },
  { id: 'pirate-pug', series: 'series-1', name: 'Pirate Pug', shortLabel: 'Pirate', subtitle: 'Captain of treats', accentHex: '#ef4444' },

  // Series 2
  { id: 'wizard-dachshund', series: 'series-2', name: 'Wizard Doxie', shortLabel: 'Wizard', subtitle: 'Starry spellcaster', accentHex: '#8b5cf6' },
  { id: 'chef-samoyed', series: 'series-2', name: 'Chef Sammy', shortLabel: 'Chef', subtitle: 'Fluffy pastry pro', accentHex: '#f59e0b' },
  { id: 'ninja-akita', series: 'series-2', name: 'Ninja Akita', shortLabel: 'Ninja', subtitle: 'Stealthy snack master', accentHex: '#e11d48' },
  { id: 'bee-chihuahua', series: 'series-2', name: 'Honey Bee Pup', shortLabel: 'Honey', subtitle: 'Buzzy flower friend', accentHex: '#eab308' },
  { id: 'royal-cavalier', series: 'series-2', name: 'Royal Cavie', shortLabel: 'Royal', subtitle: 'Crowned cuddle king', accentHex: '#6366f1' },
  { id: 'dj-dalmatian', series: 'series-2', name: 'DJ Spots', shortLabel: 'Disco', subtitle: 'Party-beat pup', accentHex: '#06b6d4' },

  // Series 3 (Surprise!)
  { id: 'surfer-golden', series: 'series-3', name: 'Surfer Golden', shortLabel: 'Surfer', subtitle: 'Catching wave treats', accentHex: '#0ea5e9' },
  { id: 'detective-bloodhound', series: 'series-3', name: 'Sherlock Hound', shortLabel: 'Sleuth', subtitle: 'Sniffing out clues', accentHex: '#10b981' },
  { id: 'gardener-bichon', series: 'series-3', name: 'Garden Bichon', shortLabel: 'Garden', subtitle: 'Straw-hat sprout pal', accentHex: '#22c55e' },
  { id: 'painter-beagle', series: 'series-3', name: 'Painter Beagle', shortLabel: 'Artist', subtitle: 'Beret & paint dabs', accentHex: '#e11d48' },
  { id: 'skater-bullterrier', series: 'series-3', name: 'Skater Pup', shortLabel: 'Skater', subtitle: 'Kickflip champion', accentHex: '#14b8a6' },
  { id: 'sleepy-lab', series: 'series-3', name: 'Sleepy Lab', shortLabel: 'Sleepy', subtitle: 'Cloud-pillow dreamer', accentHex: '#6366f1' },

  // Christmas Puppies
  { id: 'santa-corgi', series: 'christmas', name: 'Santa Corgi', shortLabel: 'Santa', subtitle: 'Jingle-bell cheer', accentHex: '#dc2626' },
  { id: 'reindeer-retriever', series: 'christmas', name: 'Rudolph Pup', shortLabel: 'Rudolph', subtitle: 'Shiny red nose', accentHex: '#ef4444' },
  { id: 'snowy-husky', series: 'christmas', name: 'Snowy Husky', shortLabel: 'Snowy', subtitle: 'Holly-hat explorer', accentHex: '#38bdf8' },
  { id: 'ginger-pug', series: 'christmas', name: 'Cocoa Pug', shortLabel: 'Cocoa', subtitle: 'Candy-cane buddy', accentHex: '#2dd4bf' },
  { id: 'elf-poodle', series: 'christmas', name: 'Elf Poodle', shortLabel: 'Elfie', subtitle: 'Workshop helper', accentHex: '#22c55e' },
  { id: 'present-frenchie', series: 'christmas', name: 'Gift Frenchie', shortLabel: 'Gift', subtitle: 'Wrapped-up surprise', accentHex: '#9333ea' },

  // Food Puppies
  { id: 'latte-shiba', series: 'food', name: 'Latte Shiba', shortLabel: 'Latte', subtitle: 'Foamy mug buddy', accentHex: '#f43f5e' },
  { id: 'ramen-corgi', series: 'food', name: 'Ramen Corgi', shortLabel: 'Ramen', subtitle: 'Warm noodle bowl', accentHex: '#f97316' },
  { id: 'donut-frenchie', series: 'food', name: 'Donut Frenchie', shortLabel: 'Donut', subtitle: 'Sprinkled stack pal', accentHex: '#ec4899' },
  { id: 'sundae-samoyed', series: 'food', name: 'Sundae Sammy', shortLabel: 'Sundae', subtitle: 'Cherry on top', accentHex: '#38bdf8' },
  { id: 'pancake-dachshund', series: 'food', name: 'Pancake Doxie', shortLabel: 'Pancake', subtitle: 'Buttery stack nap', accentHex: '#f59e0b' },
  { id: 'pizza-pug', series: 'food', name: 'Pizza Pug', shortLabel: 'Pizza', subtitle: 'Cheesy slice king', accentHex: '#14b8a6' },

  // Costume Puppies
  { id: 'dino-corgi', series: 'costume', name: 'Dino Corgi', shortLabel: 'Dino', subtitle: 'Tiny T-Rex roar', accentHex: '#22c55e' },
  { id: 'frog-pug', series: 'costume', name: 'Frog Pug', shortLabel: 'Froggy', subtitle: 'Ribbit hood buddy', accentHex: '#10b981' },
  { id: 'shark-husky', series: 'costume', name: 'Shark Husky', shortLabel: 'Sharky', subtitle: 'Toothy sea chomp', accentHex: '#0ea5e9' },
  { id: 'unicorn-poodle', series: 'costume', name: 'Unicorn Poodle', shortLabel: 'Unicorn', subtitle: 'Sparkle horn dream', accentHex: '#a855f7' },
  { id: 'pumpkin-beagle', series: 'costume', name: 'Pumpkin Beagle', shortLabel: 'Pumpkin', subtitle: 'Patch-night cutie', accentHex: '#f97316' },
  { id: 'panda-shiba', series: 'costume', name: 'Panda Shiba', shortLabel: 'Panda', subtitle: 'Bamboo onesie pal', accentHex: '#14b8a6' },

  // Playful Puppies
  { id: 'belly-corgi', series: 'playful', name: 'Belly Corgi', shortLabel: 'Belly', subtitle: 'Paws-up roll over', accentHex: '#22c55e' },
  { id: 'ball-retriever', series: 'playful', name: 'Fetch Golden', shortLabel: 'Fetch', subtitle: 'Tennis-ball tumble', accentHex: '#a3e635' },
  { id: 'leaf-beagle', series: 'playful', name: 'Leaf Beagle', shortLabel: 'Leaves', subtitle: 'Autumn pile roll', accentHex: '#f97316' },
  { id: 'bubble-poodle', series: 'playful', name: 'Bubble Poodle', shortLabel: 'Bubbles', subtitle: 'Bath-time somersault', accentHex: '#14b8a6' },
  { id: 'yarn-frenchie', series: 'playful', name: 'Yarn Frenchie', shortLabel: 'Yarn', subtitle: 'Tangled play ball', accentHex: '#f472b6' },
  { id: 'snow-samoyed', series: 'playful', name: 'Snowball Sammy', shortLabel: 'Snowball', subtitle: 'Downhill fluff roll', accentHex: '#6366f1' },
];

const ART_BUILDERS: Record<StarterId, () => StarterPixelArt> = {
  // Series 1
  'sunny-corgi': buildSunnyCorgi,
  'berry-frenchie': buildBerryFrenchie,
  'minty-shiba': buildMintyShiba,
  'astro-husky': buildAstroHusky,
  'boba-poodle': buildBobaPoodle,
  'pirate-pug': buildPiratePug,
  // Series 2
  'wizard-dachshund': buildWizardDachshund,
  'chef-samoyed': buildChefSamoyed,
  'ninja-akita': buildNinjaAkita,
  'bee-chihuahua': buildBeeChihuahua,
  'royal-cavalier': buildRoyalCavalier,
  'dj-dalmatian': buildDjDalmatian,
  // Series 3
  'surfer-golden': buildSurferGolden,
  'detective-bloodhound': buildDetectiveBloodhound,
  'gardener-bichon': buildGardenerBichon,
  'painter-beagle': buildPainterBeagle,
  'skater-bullterrier': buildSkaterBullterrier,
  'sleepy-lab': buildSleepyLab,
  // Christmas
  'santa-corgi': buildSantaCorgi,
  'reindeer-retriever': buildReindeerRetriever,
  'snowy-husky': buildSnowyHusky,
  'ginger-pug': buildGingerPug,
  'elf-poodle': buildElfPoodle,
  'present-frenchie': buildPresentFrenchie,
  // Food
  'latte-shiba': buildLatteShiba,
  'ramen-corgi': buildRamenCorgi,
  'donut-frenchie': buildDonutFrenchie,
  'sundae-samoyed': buildSundaeSamoyed,
  'pancake-dachshund': buildPancakeDachshund,
  'pizza-pug': buildPizzaPug,
  // Costume
  'dino-corgi': buildDinoCorgi,
  'frog-pug': buildFrogPug,
  'shark-husky': buildSharkHusky,
  'unicorn-poodle': buildUnicornPoodle,
  'pumpkin-beagle': buildPumpkinBeagle,
  'panda-shiba': buildPandaShiba,
  // Playful
  'belly-corgi': buildBellyCorgi,
  'ball-retriever': buildBallRetriever,
  'leaf-beagle': buildLeafBeagle,
  'bubble-poodle': buildBubblePoodle,
  'yarn-frenchie': buildYarnFrenchie,
  'snow-samoyed': buildSnowSamoyed,
};

export function renderStarterArt(id: StarterId): StarterPixelArt {
  return ART_BUILDERS[id]();
}

export function renderStarterToCanvas(id: StarterId): HTMLCanvasElement {
  const art = renderStarterArt(id);

  const src = document.createElement('canvas');
  src.width = art.width;
  src.height = art.height;
  const srcCtx = src.getContext('2d');
  if (!srcCtx) {
    throw new Error('Could not acquire 2D context for starter sprite buffer.');
  }
  const imageData = new ImageData(
    new Uint8ClampedArray(art.rgba),
    art.width,
    art.height,
  );
  srcCtx.putImageData(imageData, 0, 0);

  const canvas = document.createElement('canvas');
  canvas.width = STARTER_CANVAS_SIZE;
  canvas.height = STARTER_CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D context for starter portrait.');
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, STARTER_CANVAS_SIZE, STARTER_CANVAS_SIZE);

  return canvas;
}
