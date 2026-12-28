import type { SeriesDefinition, StarterDefinition, StarterId } from '../types';
import {
  HEART_SM,
  PixelCanvas,
  SPARKLE_LG,
  SPARKLE_SM,
  rgb,
  type StarterPixelArt,
} from './pixelCanvas';
import type { RawRgb } from './quantizePixels';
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
  buildConeCorgi,
  buildDaisyCorgi,
  buildDinoCorgi,
  buildDonutFrenchie,
  buildElfPoodle,
  buildFrogPug,
  buildGhostPoodle,
  buildGingerPug,
  buildJackolanternHusky,
  buildLatteShiba,
  buildLavenderBeagle,
  buildLeafBeagle,
  buildMintchipFrenchie,
  buildMoonHusky,
  buildMummyPug,
  buildNapCorgi,
  buildBlanketPoodle,
  buildBasketBeagle,
  buildTeddyShiba,
  buildYawnPug,
  buildPancakeDachshund,
  buildPandaShiba,
  buildPizzaPug,
  buildPopsicleShiba,
  buildPresentFrenchie,
  buildPumpkinBeagle,
  buildRamenCorgi,
  buildReindeerRetriever,
  buildRoseFrenchie,
  buildSakuraShiba,
  buildSandwichPug,
  buildSantaCorgi,
  buildSharkHusky,
  buildSkeletonDalmatian,
  buildSnowSamoyed,
  buildSnowyHusky,
  buildSplitDachshund,
  buildSundaeSamoyed,
  buildSunflowerGolden,
  buildSwirlPoodle,
  buildTulipPoodle,
  buildUnicornPoodle,
  buildVampireCorgi,
  buildWitchFrenchie,
  buildYarnFrenchie,
} from './seriesArtThemed';
import {
  buildBakerBeagle,
  buildBerrycupCorgi,
  buildChococupPoodle,
  buildLickShiba,
  buildMintcupFrenchie,
  buildMunchPug,
} from './seriesArtCupcake';
import {
  buildBasketFrenchie,
  buildBonnetBeagle,
  buildBunnyCorgi,
  buildChickPoodle,
  buildEggPug,
  buildLambSamoyed,
} from './seriesArtEaster';
import {
  buildClownfishFrenchie,
  buildMermaidPoodle,
  buildOctoCorgi,
  buildPoolfloatGolden,
  buildSnorkelShiba,
  buildTurtlePug,
} from './seriesArtSea';
import {
  buildBalloonPoodle,
  buildBouquetGolden,
  buildChocoPug,
  buildCupidCorgi,
  buildHugShiba,
  buildLoveletterFrenchie,
} from './seriesArtValentines';

export type { StarterPixelArt } from './pixelCanvas';

export const STARTER_CANVAS_SIZE = 384;

export const SERIES_DEFINITIONS: readonly SeriesDefinition[] = [
  { id: 'series-1', label: 'Series 1', shortLabel: 'Series 1', emoji: '🐶' },
  { id: 'series-2', label: 'Series 2', shortLabel: 'Series 2', emoji: '✨' },
  { id: 'series-3', label: 'Series 3', shortLabel: 'Series 3', emoji: '🎁' },
  {
    id: 'christmas',
    label: 'Christmas Puppies',
    shortLabel: 'Christmas',
    emoji: '🎅',
  },
  { id: 'food', label: 'Food Puppies', shortLabel: 'Food', emoji: '🍜' },
  {
    id: 'costume',
    label: 'Costume Puppies',
    shortLabel: 'Costume',
    emoji: '🦖',
  },
  {
    id: 'playful',
    label: 'Playful Puppies',
    shortLabel: 'Playful',
    emoji: '🎾',
  },
  { id: 'sleepy', label: 'Sleepy Puppies', shortLabel: 'Sleepy', emoji: '😴' },
  {
    id: 'ice-cream',
    label: 'Ice Cream Puppies',
    shortLabel: 'Ice Cream',
    emoji: '🍦',
  },
  { id: 'flower', label: 'Flower Puppies', shortLabel: 'Flowers', emoji: '🌸' },
  {
    id: 'halloween',
    label: 'Halloween Puppies',
    shortLabel: 'Halloween',
    emoji: '🎃',
  },
  {
    id: 'cupcake',
    label: 'Cupcake Puppies',
    shortLabel: 'Cupcake',
    emoji: '🧁',
  },
  {
    id: 'easter',
    label: 'Easter Puppies',
    shortLabel: 'Easter',
    emoji: '🐣',
  },
  {
    id: 'sea',
    label: 'Under the Sea Puppies',
    shortLabel: 'Sea',
    emoji: '🐙',
  },
  {
    id: 'valentines',
    label: "Valentine's Puppies",
    shortLabel: 'Valentine',
    emoji: '💘',
  },
];

export const STARTER_DEFINITIONS: readonly StarterDefinition[] = [
  // Series 1
  {
    id: 'sunny-corgi',
    series: 'series-1',
    name: 'Sunny Corgi',
    shortLabel: 'Sunny',
    subtitle: 'Pointy-eared grin',
    accentHex: '#f97316',
  },
  {
    id: 'berry-frenchie',
    series: 'series-1',
    name: 'Berry Frenchie',
    shortLabel: 'Berry',
    subtitle: 'Bat-eared sweetheart',
    accentHex: '#a855f7',
  },
  {
    id: 'minty-shiba',
    series: 'series-1',
    name: 'Minty Pup',
    shortLabel: 'Minty',
    subtitle: 'Floppy-eared buddy',
    accentHex: '#14b8a6',
  },
  {
    id: 'astro-husky',
    series: 'series-1',
    name: 'Astro Husky',
    shortLabel: 'Astro',
    subtitle: 'Space-helmet explorer',
    accentHex: '#38bdf8',
  },
  {
    id: 'boba-poodle',
    series: 'series-1',
    name: 'Boba Poodle',
    shortLabel: 'Boba',
    subtitle: 'Teacup fluffball',
    accentHex: '#ec4899',
  },
  {
    id: 'pirate-pug',
    series: 'series-1',
    name: 'Pirate Pug',
    shortLabel: 'Pirate',
    subtitle: 'Captain of treats',
    accentHex: '#ef4444',
  },

  // Series 2
  {
    id: 'wizard-dachshund',
    series: 'series-2',
    name: 'Wizard Doxie',
    shortLabel: 'Wizard',
    subtitle: 'Starry spellcaster',
    accentHex: '#8b5cf6',
  },
  {
    id: 'chef-samoyed',
    series: 'series-2',
    name: 'Chef Sammy',
    shortLabel: 'Chef',
    subtitle: 'Fluffy pastry pro',
    accentHex: '#f59e0b',
  },
  {
    id: 'ninja-akita',
    series: 'series-2',
    name: 'Ninja Akita',
    shortLabel: 'Ninja',
    subtitle: 'Stealthy snack master',
    accentHex: '#e11d48',
  },
  {
    id: 'bee-chihuahua',
    series: 'series-2',
    name: 'Honey Bee Pup',
    shortLabel: 'Honey',
    subtitle: 'Buzzy flower friend',
    accentHex: '#eab308',
  },
  {
    id: 'royal-cavalier',
    series: 'series-2',
    name: 'Royal Cavie',
    shortLabel: 'Royal',
    subtitle: 'Crowned cuddle king',
    accentHex: '#6366f1',
  },
  {
    id: 'dj-dalmatian',
    series: 'series-2',
    name: 'DJ Spots',
    shortLabel: 'Disco',
    subtitle: 'Party-beat pup',
    accentHex: '#06b6d4',
  },

  // Series 3 (Surprise!)
  {
    id: 'surfer-golden',
    series: 'series-3',
    name: 'Surfer Golden',
    shortLabel: 'Surfer',
    subtitle: 'Catching wave treats',
    accentHex: '#0ea5e9',
  },
  {
    id: 'detective-bloodhound',
    series: 'series-3',
    name: 'Sherlock Hound',
    shortLabel: 'Sleuth',
    subtitle: 'Sniffing out clues',
    accentHex: '#10b981',
  },
  {
    id: 'gardener-bichon',
    series: 'series-3',
    name: 'Garden Bichon',
    shortLabel: 'Garden',
    subtitle: 'Straw-hat sprout pal',
    accentHex: '#22c55e',
  },
  {
    id: 'painter-beagle',
    series: 'series-3',
    name: 'Painter Beagle',
    shortLabel: 'Artist',
    subtitle: 'Beret & paint dabs',
    accentHex: '#e11d48',
  },
  {
    id: 'skater-bullterrier',
    series: 'series-3',
    name: 'Skater Pup',
    shortLabel: 'Skater',
    subtitle: 'Kickflip champion',
    accentHex: '#14b8a6',
  },
  {
    id: 'sleepy-lab',
    series: 'series-3',
    name: 'Sleepy Lab',
    shortLabel: 'Sleepy',
    subtitle: 'Cloud-pillow dreamer',
    accentHex: '#6366f1',
  },

  // Christmas Puppies
  {
    id: 'santa-corgi',
    series: 'christmas',
    name: 'Santa Corgi',
    shortLabel: 'Santa',
    subtitle: 'Jingle-bell cheer',
    accentHex: '#dc2626',
  },
  {
    id: 'reindeer-retriever',
    series: 'christmas',
    name: 'Rudolph Pup',
    shortLabel: 'Rudolph',
    subtitle: 'Shiny red nose',
    accentHex: '#ef4444',
  },
  {
    id: 'snowy-husky',
    series: 'christmas',
    name: 'Snowy Husky',
    shortLabel: 'Snowy',
    subtitle: 'Holly-hat explorer',
    accentHex: '#38bdf8',
  },
  {
    id: 'ginger-pug',
    series: 'christmas',
    name: 'Cocoa Pug',
    shortLabel: 'Cocoa',
    subtitle: 'Candy-cane buddy',
    accentHex: '#2dd4bf',
  },
  {
    id: 'elf-poodle',
    series: 'christmas',
    name: 'Elf Poodle',
    shortLabel: 'Elfie',
    subtitle: 'Workshop helper',
    accentHex: '#22c55e',
  },
  {
    id: 'present-frenchie',
    series: 'christmas',
    name: 'Gift Frenchie',
    shortLabel: 'Gift',
    subtitle: 'Wrapped-up surprise',
    accentHex: '#9333ea',
  },

  // Food Puppies
  {
    id: 'latte-shiba',
    series: 'food',
    name: 'Latte Shiba',
    shortLabel: 'Latte',
    subtitle: 'Foamy mug buddy',
    accentHex: '#f43f5e',
  },
  {
    id: 'ramen-corgi',
    series: 'food',
    name: 'Ramen Corgi',
    shortLabel: 'Ramen',
    subtitle: 'Warm noodle bowl',
    accentHex: '#f97316',
  },
  {
    id: 'donut-frenchie',
    series: 'food',
    name: 'Donut Frenchie',
    shortLabel: 'Donut',
    subtitle: 'Sprinkled stack pal',
    accentHex: '#ec4899',
  },
  {
    id: 'sundae-samoyed',
    series: 'food',
    name: 'Sundae Sammy',
    shortLabel: 'Sundae',
    subtitle: 'Cherry on top',
    accentHex: '#38bdf8',
  },
  {
    id: 'pancake-dachshund',
    series: 'food',
    name: 'Pancake Doxie',
    shortLabel: 'Pancake',
    subtitle: 'Buttery stack nap',
    accentHex: '#f59e0b',
  },
  {
    id: 'pizza-pug',
    series: 'food',
    name: 'Pizza Pug',
    shortLabel: 'Pizza',
    subtitle: 'Cheesy slice king',
    accentHex: '#14b8a6',
  },

  // Costume Puppies
  {
    id: 'dino-corgi',
    series: 'costume',
    name: 'Dino Corgi',
    shortLabel: 'Dino',
    subtitle: 'Tiny T-Rex roar',
    accentHex: '#22c55e',
  },
  {
    id: 'frog-pug',
    series: 'costume',
    name: 'Frog Pug',
    shortLabel: 'Froggy',
    subtitle: 'Ribbit hood buddy',
    accentHex: '#10b981',
  },
  {
    id: 'shark-husky',
    series: 'costume',
    name: 'Shark Husky',
    shortLabel: 'Sharky',
    subtitle: 'Toothy sea chomp',
    accentHex: '#0ea5e9',
  },
  {
    id: 'unicorn-poodle',
    series: 'costume',
    name: 'Unicorn Poodle',
    shortLabel: 'Unicorn',
    subtitle: 'Sparkle horn dream',
    accentHex: '#a855f7',
  },
  {
    id: 'pumpkin-beagle',
    series: 'costume',
    name: 'Pumpkin Beagle',
    shortLabel: 'Pumpkin',
    subtitle: 'Patch-night cutie',
    accentHex: '#f97316',
  },
  {
    id: 'panda-shiba',
    series: 'costume',
    name: 'Panda Shiba',
    shortLabel: 'Panda',
    subtitle: 'Bamboo onesie pal',
    accentHex: '#14b8a6',
  },

  // Playful Puppies
  {
    id: 'belly-corgi',
    series: 'playful',
    name: 'Belly Corgi',
    shortLabel: 'Belly',
    subtitle: 'Paws-up roll over',
    accentHex: '#22c55e',
  },
  {
    id: 'ball-retriever',
    series: 'playful',
    name: 'Fetch Golden',
    shortLabel: 'Fetch',
    subtitle: 'Tennis-ball tumble',
    accentHex: '#a3e635',
  },
  {
    id: 'leaf-beagle',
    series: 'playful',
    name: 'Leaf Beagle',
    shortLabel: 'Leaves',
    subtitle: 'Autumn pile roll',
    accentHex: '#f97316',
  },
  {
    id: 'bubble-poodle',
    series: 'playful',
    name: 'Bubble Poodle',
    shortLabel: 'Bubbles',
    subtitle: 'Bath-time somersault',
    accentHex: '#14b8a6',
  },
  {
    id: 'yarn-frenchie',
    series: 'playful',
    name: 'Yarn Frenchie',
    shortLabel: 'Yarn',
    subtitle: 'Tangled play ball',
    accentHex: '#f472b6',
  },
  {
    id: 'snow-samoyed',
    series: 'playful',
    name: 'Snowball Sammy',
    shortLabel: 'Snowball',
    subtitle: 'Downhill fluff roll',
    accentHex: '#6366f1',
  },

  // Sleepy Puppies
  {
    id: 'nap-corgi',
    series: 'sleepy',
    name: 'Nap Corgi',
    shortLabel: 'Nappy',
    subtitle: 'Cloud-pillow snoozer',
    accentHex: '#8b5cf6',
  },
  {
    id: 'blanket-poodle',
    series: 'sleepy',
    name: 'Quilt Poodle',
    shortLabel: 'Quilty',
    subtitle: 'Tucked under patchwork',
    accentHex: '#f472b6',
  },
  {
    id: 'yawn-pug',
    series: 'sleepy',
    name: 'Yawn Pug',
    shortLabel: 'Yawny',
    subtitle: 'Big bedtime yawn',
    accentHex: '#0ea5e9',
  },
  {
    id: 'moon-husky',
    series: 'sleepy',
    name: 'Moon Husky',
    shortLabel: 'Moony',
    subtitle: 'Crescent-moon napper',
    accentHex: '#eab308',
  },
  {
    id: 'basket-beagle',
    series: 'sleepy',
    name: 'Basket Beagle',
    shortLabel: 'Basket',
    subtitle: 'Woven-bed dreamer',
    accentHex: '#14b8a6',
  },
  {
    id: 'teddy-shiba',
    series: 'sleepy',
    name: 'Teddy Shiba',
    shortLabel: 'Teddy',
    subtitle: 'Cuddling a plushie',
    accentHex: '#a78bfa',
  },

  // Ice Cream Puppies
  {
    id: 'cone-corgi',
    series: 'ice-cream',
    name: 'Cone Spots',
    shortLabel: 'Cone',
    subtitle: 'Spotted pup & double scoop',
    accentHex: '#6366f1',
  },
  {
    id: 'swirl-poodle',
    series: 'ice-cream',
    name: 'Swirl Poodle',
    shortLabel: 'Swirl',
    subtitle: 'Soft-serve waffle hat',
    accentHex: '#f472b6',
  },
  {
    id: 'popsicle-shiba',
    series: 'ice-cream',
    name: 'Popsicle Shiba',
    shortLabel: 'Popsy',
    subtitle: 'Chilly berry pop',
    accentHex: '#e11d48',
  },
  {
    id: 'split-dachshund',
    series: 'ice-cream',
    name: 'Split Doxie',
    shortLabel: 'Split',
    subtitle: 'Banana-split lounger',
    accentHex: '#facc15',
  },
  {
    id: 'sandwich-pug',
    series: 'ice-cream',
    name: 'Sandwich Pug',
    shortLabel: 'Sammy',
    subtitle: 'Cookie-cream peek',
    accentHex: '#92400e',
  },
  {
    id: 'mintchip-frenchie',
    series: 'ice-cream',
    name: 'Mint Chip Pup',
    shortLabel: 'Mintchip',
    subtitle: 'Sundae wafer friend',
    accentHex: '#6ee7b7',
  },

  // Flower Puppies
  {
    id: 'daisy-corgi',
    series: 'flower',
    name: 'Daisy Corgi',
    shortLabel: 'Daisy',
    subtitle: 'Rolling in a daisy meadow',
    accentHex: '#22c55e',
  },
  {
    id: 'sunflower-golden',
    series: 'flower',
    name: 'Sunny Golden',
    shortLabel: 'Sunflower',
    subtitle: 'Peeking through a sunflower',
    accentHex: '#eab308',
  },
  {
    id: 'tulip-poodle',
    series: 'flower',
    name: 'Tulip Poodle',
    shortLabel: 'Tulip',
    subtitle: 'Popping out of a tulip cup',
    accentHex: '#e11d48',
  },
  {
    id: 'sakura-shiba',
    series: 'flower',
    name: 'Sakura Shiba',
    shortLabel: 'Sakura',
    subtitle: 'Tumbling in cherry blossoms',
    accentHex: '#f472b6',
  },
  {
    id: 'rose-frenchie',
    series: 'flower',
    name: 'Rose Frenchie',
    shortLabel: 'Rosie',
    subtitle: 'Holding a rose in its mouth',
    accentHex: '#f43f5e',
  },
  {
    id: 'lavender-beagle',
    series: 'flower',
    name: 'Crown Beagle',
    shortLabel: 'Crown',
    subtitle: 'Wearing a blooming wreath',
    accentHex: '#a855f7',
  },

  // Halloween Puppies
  {
    id: 'vampire-corgi',
    series: 'halloween',
    name: 'Count Corgi',
    shortLabel: 'Dracula',
    subtitle: 'Cape, fangs & bat friends',
    accentHex: '#dc2626',
  },
  {
    id: 'ghost-poodle',
    series: 'halloween',
    name: 'Boo Poodle',
    shortLabel: 'Ghosty',
    subtitle: 'Sheet-ghost trick-or-treater',
    accentHex: '#a855f7',
  },
  {
    id: 'witch-frenchie',
    series: 'halloween',
    name: 'Brew Frenchie',
    shortLabel: 'Witchy',
    subtitle: 'Pointy hat & bubbling cauldron',
    accentHex: '#22c55e',
  },
  {
    id: 'mummy-pug',
    series: 'halloween',
    name: 'Mummy Pug',
    shortLabel: 'Mummy',
    subtitle: 'Bandage-wrapped candy buddy',
    accentHex: '#f59e0b',
  },
  {
    id: 'skeleton-dalmatian',
    series: 'halloween',
    name: 'Bony Spots',
    shortLabel: 'Bones',
    subtitle: 'Glow-in-the-dark skeleton hoodie',
    accentHex: '#38bdf8',
  },
  {
    id: 'jackolantern-husky',
    series: 'halloween',
    name: 'Lantern Husky',
    shortLabel: 'Lantern',
    subtitle: 'Popping out of a carved pumpkin',
    accentHex: '#f97316',
  },

  // Cupcake Puppies
  {
    id: 'berrycup-corgi',
    series: 'cupcake',
    name: 'Berrycup Corgi',
    shortLabel: 'Berrycup',
    subtitle: 'Frosted strawberry cupcake pup',
    accentHex: '#f472b6',
  },
  {
    id: 'chococup-poodle',
    series: 'cupcake',
    name: 'Chococup Poodle',
    shortLabel: 'Chococup',
    subtitle: 'Fudge swirl & cherry on top',
    accentHex: '#9333ea',
  },
  {
    id: 'mintcup-frenchie',
    series: 'cupcake',
    name: 'Mintcup Frenchie',
    shortLabel: 'Mintcup',
    subtitle: 'Cool mint frosting sweetheart',
    accentHex: '#2dd4bf',
  },
  {
    id: 'munch-pug',
    series: 'cupcake',
    name: 'Munch Pug',
    shortLabel: 'Munch',
    subtitle: 'Happy frosting-nose snacker',
    accentHex: '#e11d48',
  },
  {
    id: 'lick-shiba',
    series: 'cupcake',
    name: 'Lick Shiba',
    shortLabel: 'Lick',
    subtitle: 'Sneaking a taste of icing',
    accentHex: '#f97316',
  },
  {
    id: 'baker-beagle',
    series: 'cupcake',
    name: 'Baker Beagle',
    shortLabel: 'Baker',
    subtitle: 'Fresh from the patisserie',
    accentHex: '#ec4899',
  },

  // Easter Puppies
  {
    id: 'bunny-corgi',
    series: 'easter',
    name: 'Bunny Corgi',
    shortLabel: 'Bunny',
    subtitle: 'Fluffy bunny onesie hopper',
    accentHex: '#0ea5e9',
  },
  {
    id: 'egg-pug',
    series: 'easter',
    name: 'Egg Pug',
    shortLabel: 'Egg',
    subtitle: 'Popping out of a painted egg',
    accentHex: '#9333ea',
  },
  {
    id: 'chick-poodle',
    series: 'easter',
    name: 'Chick Poodle',
    shortLabel: 'Chick',
    subtitle: 'Sunny springtime peep pal',
    accentHex: '#facc15',
  },
  {
    id: 'basket-frenchie',
    series: 'easter',
    name: 'Basket Frenchie',
    shortLabel: 'Basket',
    subtitle: 'Tucked in an egg-hunt basket',
    accentHex: '#ec4899',
  },
  {
    id: 'lamb-samoyed',
    series: 'easter',
    name: 'Lamb Sammy',
    shortLabel: 'Lamb',
    subtitle: 'Woolly meadow cuddle buddy',
    accentHex: '#22c55e',
  },
  {
    id: 'bonnet-beagle',
    series: 'easter',
    name: 'Bonnet Beagle',
    shortLabel: 'Bonnet',
    subtitle: 'Dressed in a sunny Easter bonnet',
    accentHex: '#f43f5e',
  },

  // Under the Sea Puppies
  {
    id: 'octo-corgi',
    series: 'sea',
    name: 'Octo Corgi',
    shortLabel: 'Octo',
    subtitle: 'Eight-armed cuddle costume',
    accentHex: '#9333ea',
  },
  {
    id: 'turtle-pug',
    series: 'sea',
    name: 'Turtle Pug',
    shortLabel: 'Turtle',
    subtitle: 'Cozy sea-turtle shell cruiser',
    accentHex: '#22c55e',
  },
  {
    id: 'clownfish-frenchie',
    series: 'sea',
    name: 'Clownfish Pup',
    shortLabel: 'Clownfish',
    subtitle: 'Striped reef swimmer',
    accentHex: '#f97316',
  },
  {
    id: 'poolfloat-golden',
    series: 'sea',
    name: 'Floatie Golden',
    shortLabel: 'Floatie',
    subtitle: 'Cruising on a ducky ring',
    accentHex: '#0ea5e9',
  },
  {
    id: 'snorkel-shiba',
    series: 'sea',
    name: 'Snorkel Shiba',
    shortLabel: 'Snorkel',
    subtitle: 'Goggles on for reef exploring',
    accentHex: '#38bdf8',
  },
  {
    id: 'mermaid-poodle',
    series: 'sea',
    name: 'Mermaid Poodle',
    shortLabel: 'Mermaid',
    subtitle: 'Shimmering tail & starfish bow',
    accentHex: '#2dd4bf',
  },

  // Valentine's Puppies
  {
    id: 'cupid-corgi',
    series: 'valentines',
    name: 'Cupid Corgi',
    shortLabel: 'Cupid',
    subtitle: 'Golden halo & floating hearts',
    accentHex: '#e11d48',
  },
  {
    id: 'loveletter-frenchie',
    series: 'valentines',
    name: 'Loveletter Pup',
    shortLabel: 'Letter',
    subtitle: 'Delivering a heart-sealed note',
    accentHex: '#7c3aed',
  },
  {
    id: 'choco-pug',
    series: 'valentines',
    name: 'Choco Pug',
    shortLabel: 'Choco',
    subtitle: 'Heart-shaped truffle box buddy',
    accentHex: '#e11d48',
  },
  {
    id: 'balloon-poodle',
    series: 'valentines',
    name: 'Balloon Poodle',
    shortLabel: 'Balloon',
    subtitle: 'Floating with heart balloons',
    accentHex: '#f472b6',
  },
  {
    id: 'hug-shiba',
    series: 'valentines',
    name: 'Hug Shiba',
    shortLabel: 'Hug',
    subtitle: 'Squeezing a plush red heart',
    accentHex: '#ea7324',
  },
  {
    id: 'bouquet-golden',
    series: 'valentines',
    name: 'Bouquet Golden',
    shortLabel: 'Bouquet',
    subtitle: 'Carrying a bundle of roses',
    accentHex: '#ec4899',
  },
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
  // Sleepy
  'nap-corgi': buildNapCorgi,
  'blanket-poodle': buildBlanketPoodle,
  'yawn-pug': buildYawnPug,
  'moon-husky': buildMoonHusky,
  'basket-beagle': buildBasketBeagle,
  'teddy-shiba': buildTeddyShiba,
  // Ice Cream
  'cone-corgi': buildConeCorgi,
  'swirl-poodle': buildSwirlPoodle,
  'popsicle-shiba': buildPopsicleShiba,
  'split-dachshund': buildSplitDachshund,
  'sandwich-pug': buildSandwichPug,
  'mintchip-frenchie': buildMintchipFrenchie,
  // Flower
  'daisy-corgi': buildDaisyCorgi,
  'sunflower-golden': buildSunflowerGolden,
  'tulip-poodle': buildTulipPoodle,
  'sakura-shiba': buildSakuraShiba,
  'rose-frenchie': buildRoseFrenchie,
  'lavender-beagle': buildLavenderBeagle,
  // Halloween
  'vampire-corgi': buildVampireCorgi,
  'ghost-poodle': buildGhostPoodle,
  'witch-frenchie': buildWitchFrenchie,
  'mummy-pug': buildMummyPug,
  'skeleton-dalmatian': buildSkeletonDalmatian,
  'jackolantern-husky': buildJackolanternHusky,
  // Cupcake
  'berrycup-corgi': buildBerrycupCorgi,
  'chococup-poodle': buildChococupPoodle,
  'mintcup-frenchie': buildMintcupFrenchie,
  'munch-pug': buildMunchPug,
  'lick-shiba': buildLickShiba,
  'baker-beagle': buildBakerBeagle,
  // Easter
  'bunny-corgi': buildBunnyCorgi,
  'egg-pug': buildEggPug,
  'chick-poodle': buildChickPoodle,
  'basket-frenchie': buildBasketFrenchie,
  'lamb-samoyed': buildLambSamoyed,
  'bonnet-beagle': buildBonnetBeagle,
  // Under the Sea
  'octo-corgi': buildOctoCorgi,
  'turtle-pug': buildTurtlePug,
  'clownfish-frenchie': buildClownfishFrenchie,
  'poolfloat-golden': buildPoolfloatGolden,
  'snorkel-shiba': buildSnorkelShiba,
  'mermaid-poodle': buildMermaidPoodle,
  // Valentine's
  'cupid-corgi': buildCupidCorgi,
  'loveletter-frenchie': buildLoveletterFrenchie,
  'choco-pug': buildChocoPug,
  'balloon-poodle': buildBalloonPoodle,
  'hug-shiba': buildHugShiba,
  'bouquet-golden': buildBouquetGolden,
};

/**
 * Curated 7th and 8th accent colors per starter — every pair is chosen to stay
 * clearly distinguishable (Euclidean RGB distance >= 60) from the 6 base colors
 * so players can tell every puppy option apart at a glance.
 */
const BONUS_COLORS: Record<StarterId, readonly [RawRgb, RawRgb]> = {
  // Series 1
  'sunny-corgi': [rgb(34, 197, 94), rgb(168, 85, 247)], // meadow green + lavender
  'berry-frenchie': [rgb(56, 189, 248), rgb(225, 29, 72)], // sky blue + berry crimson
  'minty-shiba': [rgb(56, 189, 248), rgb(147, 51, 234)], // sky blue + plum
  'astro-husky': [rgb(34, 197, 94), rgb(249, 115, 22)], // aurora green + meteor orange
  'boba-poodle': [rgb(56, 189, 248), rgb(147, 51, 234)], // sky blue + taro purple
  'pirate-pug': [rgb(34, 197, 94), rgb(147, 51, 234)], // emerald + royal purple
  // Series 2
  'wizard-dachshund': [rgb(34, 197, 94), rgb(37, 99, 235)], // potion green + royal blue
  'chef-samoyed': [rgb(45, 212, 191), rgb(120, 53, 15)], // mint icing + cocoa
  'ninja-akita': [rgb(56, 189, 248), rgb(124, 58, 237)], // moon sky + dojo purple
  'bee-chihuahua': [rgb(147, 51, 234), rgb(249, 115, 22)], // lavender + honey orange
  'royal-cavalier': [rgb(34, 197, 94), rgb(56, 189, 248)], // emerald + sapphire
  'dj-dalmatian': [rgb(34, 197, 94), rgb(249, 115, 22)], // laser green + flame orange
  // Series 3
  'surfer-golden': [rgb(34, 197, 94), rgb(147, 51, 234)], // palm green + hibiscus purple
  'detective-bloodhound': [rgb(225, 29, 72), rgb(124, 58, 237)], // crimson wax + twilight purple
  'gardener-bichon': [rgb(225, 29, 72), rgb(147, 51, 234)], // berry red + lavender
  'painter-beagle': [rgb(34, 197, 94), rgb(147, 51, 234)], // paint green + paint purple
  'skater-bullterrier': [rgb(34, 197, 94), rgb(56, 189, 248)], // neon lime + sky blue
  'sleepy-lab': [rgb(45, 212, 191), rgb(249, 115, 22)], // dream mint + warm orange
  // Christmas
  'santa-corgi': [rgb(56, 189, 248), rgb(147, 51, 234)], // ice blue + ribbon purple
  'reindeer-retriever': [rgb(22, 163, 74), rgb(253, 224, 71)], // holly green + bright gold
  'snowy-husky': [rgb(250, 204, 21), rgb(236, 72, 153)], // bell gold + berry pink
  'ginger-pug': [rgb(22, 163, 74), rgb(250, 204, 21)], // pine green + star gold
  'elf-poodle': [rgb(250, 204, 21), rgb(56, 189, 248)], // jingle gold + frost cyan
  'present-frenchie': [rgb(56, 189, 248), rgb(244, 114, 182)], // ice sky + berry pink
  // Food
  'latte-shiba': [rgb(22, 163, 74), rgb(147, 51, 234)], // matcha green + berry purple
  'ramen-corgi': [rgb(34, 197, 94), rgb(244, 114, 182)], // scallion green + fishcake pink
  'donut-frenchie': [rgb(56, 189, 248), rgb(225, 29, 72)], // icing sky + cherry red
  'sundae-samoyed': [rgb(34, 197, 94), rgb(124, 45, 18)], // mint scoop + fudge brown
  'pancake-dachshund': [rgb(37, 99, 235), rgb(34, 197, 94)], // blueberry + mint leaf
  'pizza-pug': [rgb(22, 163, 74), rgb(124, 58, 237)], // basil green + olive purple
  // Costume
  'dino-corgi': [rgb(236, 72, 153), rgb(124, 58, 237)], // cheek pink + dino purple
  'frog-pug': [rgb(2, 132, 199), rgb(250, 204, 21)], // pond blue + crown gold
  'shark-husky': [rgb(34, 197, 94), rgb(250, 204, 21)], // kelp green + treasure gold
  'unicorn-poodle': [rgb(56, 189, 248), rgb(249, 115, 22)], // sky blue + sunset orange
  'pumpkin-beagle': [rgb(244, 114, 182), rgb(56, 189, 248)], // candy pink + ghost cyan
  'panda-shiba': [rgb(56, 189, 248), rgb(239, 68, 68)], // sky blue + collar red
  // Playful
  'belly-corgi': [rgb(56, 189, 248), rgb(147, 51, 234)], // sky blue + meadow purple
  'ball-retriever': [rgb(253, 224, 71), rgb(147, 51, 234)], // sun gold + butterfly purple
  'leaf-beagle': [rgb(14, 165, 233), rgb(124, 58, 237)], // breeze sky + scarf purple
  'bubble-poodle': [rgb(147, 51, 234), rgb(244, 63, 94)], // soap purple + coral rose
  'yarn-frenchie': [rgb(56, 189, 248), rgb(225, 29, 72)], // sky yarn + heart red
  'snow-samoyed': [rgb(250, 204, 21), rgb(22, 163, 74)], // star gold + pine green
  // Sleepy
  'nap-corgi': [rgb(45, 212, 191), rgb(244, 63, 94)], // dream mint + berry rose
  'blanket-poodle': [rgb(34, 197, 94), rgb(249, 115, 22)], // soft emerald + cozy amber
  'yawn-pug': [rgb(34, 197, 94), rgb(168, 85, 247)], // mint stars + dream purple
  'moon-husky': [rgb(34, 197, 94), rgb(244, 63, 94)], // aurora green + dream rose
  'basket-beagle': [rgb(56, 189, 248), rgb(147, 51, 234)], // night sky + dream violet
  'teddy-shiba': [rgb(45, 212, 191), rgb(239, 68, 68)], // mint stars + heart red
  // Ice Cream
  'cone-corgi': [rgb(225, 29, 72), rgb(250, 204, 21)], // cherry red + lemon gold
  'swirl-poodle': [rgb(34, 197, 94), rgb(147, 51, 234)], // pistachio green + grape purple
  'popsicle-shiba': [rgb(147, 51, 234), rgb(56, 189, 248)], // grape pop + sky blue
  'split-dachshund': [rgb(34, 197, 94), rgb(147, 51, 234)], // mint leaf + berry purple
  'sandwich-pug': [rgb(34, 197, 94), rgb(147, 51, 234)], // mint chip + berry purple
  'mintchip-frenchie': [rgb(56, 189, 248), rgb(250, 204, 21)], // ice sky + vanilla gold
  // Flower
  'daisy-corgi': [rgb(56, 189, 248), rgb(147, 51, 234)], // sky blue + lavender
  'sunflower-golden': [rgb(244, 114, 182), rgb(147, 51, 234)], // petal pink + berry purple
  'tulip-poodle': [rgb(249, 115, 22), rgb(56, 189, 248)], // marigold orange + sky blue
  'sakura-shiba': [rgb(34, 197, 94), rgb(124, 58, 237)], // meadow green + iris purple
  'rose-frenchie': [rgb(56, 189, 248), rgb(249, 115, 22)], // sky blue + marigold
  'lavender-beagle': [rgb(244, 114, 182), rgb(250, 204, 21)], // petal pink + daisy gold
  // Halloween
  'vampire-corgi': [rgb(34, 197, 94), rgb(56, 189, 248)], // slime green + moonlight cyan
  'ghost-poodle': [rgb(250, 204, 21), rgb(147, 51, 234)], // lantern gold + haunted plum
  'witch-frenchie': [rgb(56, 189, 248), rgb(248, 250, 252)], // spell cyan + ghost mist
  'mummy-pug': [rgb(132, 204, 22), rgb(56, 189, 248)], // eerie lime + spectral blue
  'skeleton-dalmatian': [rgb(250, 204, 21), rgb(147, 51, 234)], // candle gold + spooky violet
  'jackolantern-husky': [rgb(244, 114, 182), rgb(56, 189, 248)], // candy pink + autumn sky
  // Cupcake
  'berrycup-corgi': [rgb(34, 197, 94), rgb(147, 51, 234)], // mint green + plum purple
  'chococup-poodle': [rgb(56, 189, 248), rgb(34, 197, 94)], // sky icing + mint leaf
  'mintcup-frenchie': [rgb(249, 115, 22), rgb(147, 51, 234)], // apricot + plum
  'munch-pug': [rgb(56, 189, 248), rgb(147, 51, 234)], // sky blue + berry purple
  'lick-shiba': [rgb(56, 189, 248), rgb(250, 204, 21)], // sky blue + lemon gold
  'baker-beagle': [rgb(34, 197, 94), rgb(147, 51, 234)], // mint green + berry purple
  // Easter
  'bunny-corgi': [rgb(147, 51, 234), rgb(250, 204, 21)], // egg lavender + sun gold
  'egg-pug': [rgb(37, 99, 235), rgb(34, 197, 94)], // spring blue + meadow green
  'chick-poodle': [rgb(56, 189, 248), rgb(244, 114, 182)], // sky blue + blossom pink
  'basket-frenchie': [rgb(147, 51, 234), rgb(250, 204, 21)], // easter violet + daffodil gold
  'lamb-samoyed': [rgb(249, 115, 22), rgb(147, 51, 234)], // marigold orange + lilac purple
  'bonnet-beagle': [rgb(56, 189, 248), rgb(147, 51, 234)], // sky blue + lavender
  // Under the Sea
  'octo-corgi': [rgb(34, 197, 94), rgb(250, 204, 21)], // kelp green + starfish gold
  'turtle-pug': [rgb(147, 51, 234), rgb(45, 212, 191)], // urchin purple + lagoon mint
  'clownfish-frenchie': [rgb(56, 189, 248), rgb(147, 51, 234)], // reef sky + anemone purple
  'poolfloat-golden': [rgb(34, 197, 94), rgb(147, 51, 234)], // palm green + floatie purple
  'snorkel-shiba': [rgb(244, 63, 94), rgb(250, 204, 21)], // coral red + sand gold
  'mermaid-poodle': [rgb(37, 99, 235), rgb(249, 115, 22)], // deep sea blue + clownfish orange
  // Valentine's
  'cupid-corgi': [rgb(34, 197, 94), rgb(147, 51, 234)], // stem green + sweet violet
  'loveletter-frenchie': [rgb(56, 189, 248), rgb(34, 197, 94)], // sky ribbon + leaf green
  'choco-pug': [rgb(37, 99, 235), rgb(147, 51, 234)], // sapphire + berry purple
  'balloon-poodle': [rgb(34, 197, 94), rgb(147, 51, 234)], // ribbon green + lavender
  'hug-shiba': [rgb(250, 204, 21), rgb(147, 51, 234)], // star gold + plum
  'bouquet-golden': [rgb(56, 189, 248), rgb(147, 51, 234)], // sky ribbon + iris purple
};

/**
 * Enriches a 6-color starter with its 2 curated high-contrast accent colors
 * painted strictly into open outer-border / corner background pixels so the
 * puppy's face, ears, hat, and outlines stay untouched while boosting detail
 * and color variety up to 8 distinct colors.
 */
function enrichToEightColors(
  base: StarterPixelArt,
  bonus: readonly [RawRgb, RawRgb],
): StarterPixelArt {
  const { width, height } = base;
  const rgba = new Uint8ClampedArray(base.rgba);
  // Detect the dominant background color by frequency across the outer 4 columns (y = 4..34)
  const bgCounts = new Map<
    string,
    { r: number; g: number; b: number; count: number }
  >();
  for (let y = 4; y < height - 12; y++) {
    for (const x of [0, 1, width - 2, width - 1]) {
      const o = (y * width + x) * 4;
      const key = `${rgba[o]},${rgba[o + 1]},${rgba[o + 2]}`;
      const existing = bgCounts.get(key);
      if (existing) existing.count++;
      else
        bgCounts.set(key, {
          r: rgba[o],
          g: rgba[o + 1],
          b: rgba[o + 2],
          count: 1,
        });
    }
  }
  const dominant = [...bgCounts.values()].sort((a, b) => b.count - a.count)[0];
  const bgR = dominant.r;
  const bgG = dominant.g;
  const bgB = dominant.b;

  // Build crisp accent ribbons/sparkles/hearts in the 4 open corners & edges
  const overlay = new PixelCanvas(width, height);
  // Color 0 (7th palette color): top-left & bottom-right corners + thin top/side dashes
  overlay.rect(0, 0, 5, 2, 0);
  overlay.rect(0, 0, 2, 5, 0);
  overlay.stamp(1, 2, HEART_SM, { '#': 0 });
  overlay.stamp(width - 6, height - 10, SPARKLE_LG, { '#': 0 });
  overlay.rect(width - 5, height - 2, 5, 2, 0);
  overlay.rect(width - 2, height - 5, 2, 5, 0);
  overlay.rect(8, 0, 6, 1, 0);
  overlay.rect(width - 14, height - 1, 6, 1, 0);
  overlay.rect(0, 18, 2, 8, 0);
  overlay.rect(width - 2, 24, 2, 8, 0);

  // Color 1 (8th palette color): top-right & bottom-left corners + crisp frame confetti
  overlay.rect(width - 5, 0, 5, 2, 1);
  overlay.rect(width - 2, 0, 2, 5, 1);
  overlay.stamp(width - 6, 2, SPARKLE_LG, { '#': 1 });
  overlay.stamp(1, height - 10, HEART_SM, { '#': 1 });
  overlay.rect(0, height - 2, 5, 2, 1);
  overlay.rect(0, height - 5, 2, 5, 1);
  overlay.rect(width - 14, 0, 6, 1, 1);
  overlay.rect(8, height - 1, 6, 1, 1);
  overlay.stamp(width - 4, 15, SPARKLE_SM, { '#': 1 });
  overlay.stamp(1, 30, SPARKLE_SM, { '#': 1 });
  overlay.rect(0, 25, 2, 5, 1);
  overlay.rect(width - 2, 11, 2, 5, 1);

  // Only paint where the pixel is still background (exact top-left bg RGB)
  // so foreground puppy art, hats, eyes, props, and outlines remain intact!
  const count = [0, 0];
  for (let i = 0; i < overlay.data.length; i++) {
    const cIdx = overlay.data[i];
    if (cIdx === -1) continue;
    const o = i * 4;
    if (rgba[o] === bgR && rgba[o + 1] === bgG && rgba[o + 2] === bgB) {
      const col = bonus[cIdx];
      rgba[o] = col.r;
      rgba[o + 1] = col.g;
      rgba[o + 2] = col.b;
      count[cIdx]++;
    }
  }

  // Fallback sweep on outer 2px border & sides if a starter's top/bottom banners covered too much bg
  for (const cIdx of [0, 1] as const) {
    if (count[cIdx] >= 36) continue;
    const col = bonus[cIdx];
    const startCol = cIdx === 0 ? 0 : width - 2;
    const endCol = cIdx === 0 ? 2 : width;
    for (let y = 3; y < height - 3 && count[cIdx] < 44; y++) {
      for (let x = startCol; x < endCol && count[cIdx] < 44; x++) {
        const o = (y * width + x) * 4;
        if (rgba[o] === bgR && rgba[o + 1] === bgG && rgba[o + 2] === bgB) {
          rgba[o] = col.r;
          rgba[o + 1] = col.g;
          rgba[o + 2] = col.b;
          count[cIdx]++;
        }
      }
    }
  }

  return {
    width,
    height,
    palette: [...base.palette, bonus[0], bonus[1]],
    rgba,
  };
}

export function renderStarterArt(id: StarterId): StarterPixelArt {
  const base = ART_BUILDERS[id]();
  return enrichToEightColors(base, BONUS_COLORS[id]);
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
