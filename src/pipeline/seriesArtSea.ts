import { GRID_SIZE } from '../types';
import {
  BUBBLE_SM,
  EYE_5X5,
  HEART_SM,
  PixelCanvas,
  SPARKLE_LG,
  SPARKLE_SM,
  rgb,
  type StarterPixelArt,
} from './pixelCanvas';
import type { RawRgb } from './quantizePixels';

// ============================================================================
// UNDER THE SEA PUPPIES (6 aquatic costumes, pool floaties & swimming pups!)
// ============================================================================

export function buildOctoCorgi(): StarterPixelArt {
  // 0: Ocean Sky, 1: Octopus Purple, 2: Corgi Orange, 3: Cream Muzzle, 4: Coral Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(14, 165, 233), // #0ea5e9
    rgb(147, 51, 234), // #9333ea
    rgb(249, 115, 22), // #f97316
    rgb(255, 251, 235), // #fffbeb
    rgb(244, 114, 182), // #f472b6
    rgb(30, 27, 75), // #1e1b4b
  ];
  const SEA = 0,
    OCT = 1,
    ORG = 2,
    CRM = 3,
    PNK = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SEA);
  bg.stamp(3, 5, BUBBLE_SM, { '#': CRM, W: CRM });
  bg.stamp(39, 6, BUBBLE_SM, { '#': CRM, W: CRM });
  bg.stamp(4, 19, BUBBLE_SM, { '#': OCT, W: CRM });
  bg.stamp(40, 19, SPARKLE_LG, { '#': CRM });
  bg.stamp(4, 30, SPARKLE_SM, { '#': CRM });
  bg.stamp(39, 30, BUBBLE_SM, { '#': OCT, W: CRM });
  bg.rect(0, 44, 48, 4, PNK);

  const fg = new PixelCanvas();
  // 6 cheerful curling purple octopus tentacles fanning out at bottom!
  fg.rotEllipse(8.8, 39.2, 4.6, 2.8, 0.35, OCT);
  fg.rotEllipse(13.8, 41.2, 4.0, 2.6, 0.65, OCT);
  fg.rotEllipse(19.6, 42.2, 3.0, 3.2, 0.15, OCT);
  fg.rotEllipse(27.4, 42.2, 3.0, 3.2, -0.15, OCT);
  fg.rotEllipse(33.2, 41.2, 4.0, 2.6, -0.65, OCT);
  fg.rotEllipse(38.2, 39.2, 4.6, 2.8, -0.35, OCT);

  // Bulbous purple octopus costume hood & plump body!
  fg.ellipse(23.5, 34.4, 9.6, 8.2, OCT);
  fg.ellipse(23.5, 18.6, 11.6, 12.2, OCT);
  fg.ellipse(23.5, 12.2, 9.6, 6.2, OCT);

  // Cute pink suction-cup dots along the curling tentacles
  fg.circle(7.6, 39.6, 1.3, PNK);
  fg.circle(11.6, 41.6, 1.3, PNK);
  fg.circle(19.4, 42.6, 1.2, PNK);
  fg.circle(27.6, 42.6, 1.2, PNK);
  fg.circle(35.4, 41.6, 1.3, PNK);
  fg.circle(39.4, 39.6, 1.3, PNK);

  // Cute cartoon white-and-ink googly octopus eyes on top of the hood!
  fg.circle(18.6, 10.6, 2.6, CRM);
  fg.circle(28.4, 10.6, 2.6, CRM);
  fg.circle(18.8, 10.8, 1.2, INK);
  fg.circle(28.2, 10.8, 1.2, INK);

  // Beaming orange-and-cream Corgi face peeking out inside the octopus hood!
  fg.ellipse(23.5, 22.8, 8.8, 7.2, ORG);
  fg.poly(
    [
      [21.8, 16.4],
      [25.2, 16.4],
      [24.4, 21.4],
      [22.6, 21.4],
    ],
    CRM,
  );
  fg.ellipse(23.5, 25.8, 5.8, 3.5, CRM);
  fg.stamp(16.6, 19.6, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(25.6, 19.6, EYE_5X5, { '#': INK, W: CRM });
  fg.ellipse(16.0, 24.8, 1.8, 1.1, PNK);
  fg.ellipse(31.0, 24.8, 1.8, 1.1, PNK);
  fg.roundRect(21.9, 23.2, 3.2, 2.0, 0.9, INK);
  fg.set(22.5, 23.2, CRM);
  fg.arc(21.2, 25.8, 1.9, 1.1, 0.15, Math.PI - 0.1, INK);
  fg.arc(25.8, 25.8, 1.9, 1.1, 0.1, Math.PI - 0.15, INK);
  fg.roundRect(22.1, 26.4, 2.8, 2.2, 0.9, PNK);

  // Tiny octopus bubble-gloss dot on top-left dome
  fg.circle(14.8, 13.6, 1.3, PNK);
  fg.addOuterOutline(INK);

  // Cute coral collar bow tucked right beneath the Corgi's chin!
  const bow = new PixelCanvas();
  bow.poly(
    [
      [18.8, 30.8],
      [23.2, 32.8],
      [18.8, 34.8],
    ],
    PNK,
  );
  bow.poly(
    [
      [28.2, 30.8],
      [23.8, 32.8],
      [28.2, 34.8],
    ],
    PNK,
  );
  bow.circle(23.5, 32.8, 1.7, CRM);
  bow.addOuterOutline(INK);
  fg.blit(bow);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildTurtlePug(): StarterPixelArt {
  // 0: Reef Blue, 1: Turtle Green, 2: Pug Tan, 3: Shell Gold, 4: Coral Rose, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(37, 99, 235), // #2563eb
    rgb(34, 197, 94), // #22c55e
    rgb(234, 179, 128), // #eab380
    rgb(250, 204, 21), // #facc15
    rgb(244, 63, 94), // #f43f5e
    rgb(30, 27, 75), // #1e1b4b
  ];
  const BLU = 0,
    GRN = 1,
    TAN = 2,
    GLD = 3,
    COR = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(BLU);
  bg.stamp(3, 5, BUBBLE_SM, { '#': GLD, W: GLD });
  bg.stamp(39, 5, HEART_SM, { '#': COR });
  bg.stamp(4, 19, HEART_SM, { '#': COR });
  bg.stamp(39, 19, BUBBLE_SM, { '#': GLD, W: GLD });
  bg.stamp(4, 33, SPARKLE_SM, { '#': GLD });
  bg.stamp(40, 33, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, GRN);

  const fg = new PixelCanvas();
  // Happy flapping green sea-turtle flippers paddling outward on sides!
  fg.rotEllipse(9.2, 33.4, 5.4, 2.8, -0.35, GRN);
  fg.rotEllipse(37.8, 33.4, 5.4, 2.8, 0.35, GRN);
  fg.rotEllipse(16.6, 42.6, 3.6, 2.3, 0.25, GRN);
  fg.rotEllipse(30.4, 42.6, 3.6, 2.3, -0.25, GRN);

  // Big round green sea-turtle shell rim behind body
  fg.ellipse(23.5, 35.4, 11.4, 8.8, GRN);
  // Golden-yellow segmented turtle belly plastron!
  fg.ellipse(23.5, 35.8, 8.6, 6.8, GLD);
  fg.line(23.5, 29.4, 23.5, 42.4, INK, 1);
  fg.line(15.6, 33.6, 31.4, 33.6, INK, 1);
  fg.line(15.8, 37.8, 31.2, 37.8, INK, 1);

  // Cute round green sea-turtle costume hood!
  fg.ellipse(23.5, 19.8, 11.4, 10.6, GRN);
  // Cute tiny turtle eyes perched on top of the hood!
  fg.circle(18.6, 11.2, 2.2, GLD);
  fg.circle(28.4, 11.2, 2.2, GLD);
  fg.circle(18.6, 11.4, 1.1, INK);
  fg.circle(28.4, 11.4, 1.1, INK);

  // Warm tan Pug face peeking happily out of the turtle hood!
  fg.ellipse(23.5, 21.6, 8.6, 7.0, TAN);
  fg.ellipse(23.5, 24.8, 5.2, 3.2, INK);
  fg.line(21.4, 17.6, 25.6, 17.6, INK, 1);
  fg.stamp(16.6, 18.6, EYE_5X5, { '#': INK, W: GLD });
  fg.stamp(25.6, 18.6, EYE_5X5, { '#': INK, W: GLD });
  fg.ellipse(15.8, 23.6, 1.8, 1.1, COR);
  fg.ellipse(31.2, 23.6, 1.8, 1.1, COR);
  fg.roundRect(21.9, 22.4, 3.2, 1.9, 0.9, TAN);
  fg.set(22.5, 22.4, GLD);
  fg.arc(21.3, 25.0, 1.7, 1.0, 0.15, Math.PI - 0.1, TAN);
  fg.arc(25.7, 25.0, 1.7, 1.0, 0.1, Math.PI - 0.15, TAN);
  fg.roundRect(22.1, 25.6, 2.8, 2.4, 1.0, COR);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildClownfishFrenchie(): StarterPixelArt {
  // 0: Lagoon Teal, 1: Clown Orange, 2: Stripe White, 3: Anemone Pink, 4: Sparkle Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(15, 118, 110), // #0f766e
    rgb(249, 115, 22), // #f97316
    rgb(255, 251, 235), // #fffbeb
    rgb(244, 114, 182), // #f472b6
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const TEL = 0,
    ORG = 1,
    WHT = 2,
    PNK = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(TEL);
  bg.stamp(3, 5, BUBBLE_SM, { '#': WHT, W: WHT });
  bg.stamp(39, 5, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 15, SPARKLE_LG, { '#': GLD });
  bg.stamp(40, 15, SPARKLE_LG, { '#': GLD });
  bg.stamp(3, 24, SPARKLE_SM, { '#': GLD });
  bg.stamp(39, 24, BUBBLE_SM, { '#': WHT, W: WHT });
  bg.stamp(4, 33, HEART_SM, { '#': PNK });
  bg.stamp(39, 33, HEART_SM, { '#': PNK });
  // Scattered golden reef pearl bubbles along seabed
  bg.circle(9, 41.2, 2.0, GLD);
  bg.circle(38, 41.2, 2.0, GLD);
  // Wavy pink sea-anemone reef strip at bottom
  bg.rect(0, 44, 48, 4, PNK);
  for (let x = 5; x <= 43; x += 6) {
    bg.circle(x, 43.2, 2.0, PNK);
  }

  const fg = new PixelCanvas();
  // Scalloped bright orange clownfish dorsal fin crest atop hood!
  fg.circle(18.6, 8.2, 3.0, ORG);
  fg.circle(23.5, 7.0, 3.4, ORG);
  fg.circle(28.4, 8.2, 3.0, ORG);
  // Waving orange pectoral side fins!
  fg.rotEllipse(10.0, 33.4, 5.2, 3.2, -0.35, ORG);
  fg.rotEllipse(37.0, 33.4, 5.2, 3.2, 0.35, ORG);

  // Plump clownfish onesie torso & hood!
  fg.ellipse(23.5, 35.6, 10.2, 8.6, ORG);
  fg.ellipse(23.5, 20.4, 11.4, 10.2, ORG);
  // Crisp white vertical clownfish belly stripe bordered in ink!
  fg.rect(19.2, 29.8, 8.6, 13.6, WHT);
  fg.line(19.2, 29.8, 19.2, 43.2, INK, 1.4);
  fg.line(27.8, 29.8, 27.8, 43.2, INK, 1.4);
  // Cute white stripe accents on pectoral fins
  fg.line(8.2, 32.2, 11.2, 35.0, WHT, 1.6);
  fg.line(38.8, 32.2, 35.8, 35.0, WHT, 1.6);

  // Beaming bat-eared cream Frenchie face peeking out of the clownfish hood!
  fg.rotEllipse(14.8, 14.8, 3.2, 4.6, -0.25, WHT);
  fg.rotEllipse(32.2, 14.8, 3.2, 4.6, 0.25, WHT);
  fg.rotEllipse(15.2, 15.2, 1.6, 2.8, -0.25, PNK);
  fg.rotEllipse(31.8, 15.2, 1.6, 2.8, 0.25, PNK);
  fg.roundRect(14.8, 16.0, 17.4, 12.6, 5.8, WHT);
  fg.stamp(17.2, 19.2, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(25.2, 19.2, EYE_5X5, { '#': INK, W: WHT });
  fg.ellipse(16.4, 24.4, 1.8, 1.1, PNK);
  fg.ellipse(30.6, 24.4, 1.8, 1.1, PNK);
  fg.roundRect(21.9, 22.8, 3.2, 2.0, 0.9, INK);
  fg.set(22.5, 22.8, WHT);
  fg.arc(21.3, 25.4, 1.8, 1.1, 0.15, Math.PI - 0.1, INK);
  fg.arc(25.7, 25.4, 1.8, 1.1, 0.1, Math.PI - 0.15, INK);
  fg.roundRect(22.2, 26.0, 2.6, 2.0, 0.9, PNK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildPoolfloatGolden(): StarterPixelArt {
  // 0: Pool Blue, 1: Ducky Yellow, 2: Golden Orange, 3: Splash White, 4: Happy Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(14, 165, 233), // #0ea5e9
    rgb(250, 204, 21), // #facc15
    rgb(234, 88, 12), // #ea580c
    rgb(248, 250, 252), // #f8fafc
    rgb(244, 63, 94), // #f43f5e
    rgb(30, 27, 75), // #1e1b4b
  ];
  const POL = 0,
    YEL = 1,
    ORG = 2,
    WHT = 3,
    PNK = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(POL);
  bg.stamp(3, 5, SPARKLE_LG, { '#': WHT });
  bg.stamp(39, 5, HEART_SM, { '#': PNK });
  bg.stamp(4, 19, HEART_SM, { '#': PNK });
  bg.stamp(40, 19, SPARKLE_LG, { '#': WHT });
  // Playful white pool water ripple lines
  bg.line(4, 38, 10, 38, WHT, 1.5);
  bg.line(37, 36, 43, 36, WHT, 1.5);
  bg.rect(0, 44, 48, 4, WHT);

  const fg = new PixelCanvas();
  // Happy floppy-eared Golden Retriever floating in a yellow ducky pool ring!
  const pup = new PixelCanvas();
  pup.rotEllipse(9.6, 22.8, 3.8, 7.2, 0.28, ORG);
  pup.rotEllipse(34.4, 22.8, 3.8, 7.2, -0.28, ORG);
  pup.ellipse(22.0, 20.0, 9.6, 7.8, ORG);
  pup.ellipse(22.0, 23.4, 6.2, 3.8, WHT);
  pup.stamp(15.2, 16.8, EYE_5X5, { '#': INK, W: WHT });
  pup.stamp(24.2, 16.8, EYE_5X5, { '#': INK, W: WHT });
  pup.ellipse(14.4, 22.4, 1.9, 1.2, PNK);
  pup.ellipse(29.6, 22.4, 1.9, 1.2, PNK);
  pup.roundRect(20.4, 20.8, 3.2, 2.0, 0.9, INK);
  pup.set(21.0, 20.8, WHT);
  pup.arc(19.8, 23.6, 1.9, 1.1, 0.15, Math.PI - 0.1, INK);
  pup.arc(24.2, 23.6, 1.9, 1.1, 0.1, Math.PI - 0.15, INK);
  pup.roundRect(20.6, 24.4, 2.8, 2.6, 1.0, PNK);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Big plump inflatable yellow rubber-ducky pool floatie ring!
  const ring = new PixelCanvas();
  ring.ellipse(23.5, 35.6, 14.0, 6.8, YEL);
  // Subtle inner water hole peeking behind the pup's chest
  ring.ellipse(22.0, 32.2, 7.8, 2.8, POL);
  // Cute inflatable rubber-ducky head & orange beak rising on right rim!
  ring.circle(34.6, 27.2, 4.4, YEL);
  ring.ellipse(39.4, 28.0, 2.6, 1.7, ORG);
  ring.addOuterOutline(INK);
  // Ducky eye & glossy white floatie shine highlight
  ring.set(35.6, 26.2, INK);
  ring.arc(15.6, 36.2, 4.0, 1.6, Math.PI * 0.7, Math.PI * 1.35, WHT, 1.4);
  fg.blit(ring);

  // Two cute Golden paws happily resting on the ducky floatie rim!
  const paws = new PixelCanvas();
  paws.ellipse(15.6, 31.0, 2.9, 2.1, ORG);
  paws.ellipse(27.8, 31.0, 2.9, 2.1, ORG);
  paws.addOuterOutline(INK);
  paws.line(14.6, 31.6, 14.6, 32.6, INK);
  paws.line(16.6, 31.6, 16.6, 32.6, INK);
  paws.line(26.8, 31.6, 26.8, 32.6, INK);
  paws.line(28.8, 31.6, 28.8, 32.6, INK);
  fg.blit(paws);

  // Cheerful white pool splash droplets around floatie!
  fg.circle(7.4, 34.0, 1.5, WHT);
  fg.circle(9.2, 30.2, 1.2, WHT);
  fg.circle(39.8, 39.2, 1.4, WHT);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildSnorkelShiba(): StarterPixelArt {
  // 0: Deep Indigo, 1: Shiba Orange, 2: Cream Fur, 3: Goggle Sky, 4: Snorkel Green, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(67, 56, 202), // #4338ca
    rgb(249, 115, 22), // #f97316
    rgb(255, 251, 235), // #fffbeb
    rgb(56, 189, 248), // #38bdf8
    rgb(34, 197, 94), // #22c55e
    rgb(30, 27, 75), // #1e1b4b
  ];
  const IND = 0,
    SHB = 1,
    CRM = 2,
    SKY = 3,
    GRN = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(IND);
  // Rising snorkel bubbles streaming out of the tube at upper-right!
  bg.stamp(37, 4, BUBBLE_SM, { '#': SKY, W: CRM });
  bg.stamp(32, 10, BUBBLE_SM, { '#': CRM, W: CRM });
  bg.stamp(4, 14, BUBBLE_SM, { '#': SKY, W: CRM });
  bg.stamp(4, 28, SPARKLE_SM, { '#': SKY });
  // Wavy water currents in background
  bg.line(3, 22, 9, 22, SKY, 1.3);
  bg.line(38, 28, 43, 28, SKY, 1.3);
  // Lush green seabed strip & swaying kelp leaves
  bg.rect(0, 44, 48, 4, GRN);
  bg.rotEllipse(6.8, 39.2, 2.0, 4.6, -0.25, GRN);
  bg.rotEllipse(40.8, 39.2, 2.0, 4.6, 0.25, GRN);

  const fg = new PixelCanvas();
  // Happy paddling Shiba Inu swimming underwater!
  const pup = new PixelCanvas();
  // Paddling front paws stretching out to the sides
  pup.rotEllipse(11.6, 36.2, 4.0, 2.6, -0.35, SHB);
  pup.rotEllipse(34.2, 36.2, 4.0, 2.6, 0.35, SHB);
  pup.circle(9.2, 36.6, 1.6, CRM);
  pup.circle(36.6, 36.6, 1.6, CRM);
  pup.ellipse(22.8, 36.0, 9.2, 7.8, SHB);
  pup.ellipse(22.8, 37.8, 5.4, 5.8, CRM);

  // Perky triangular Shiba ears
  pup.poly(
    [
      [13.4, 20.6],
      [11.8, 10.6],
      [18.8, 13.8],
      [19.6, 17.2],
    ],
    SHB,
  );
  pup.poly(
    [
      [32.2, 20.6],
      [33.8, 10.6],
      [26.8, 13.8],
      [26.0, 17.2],
    ],
    SHB,
  );
  pup.poly(
    [
      [14.4, 19.2],
      [13.4, 13.6],
      [17.6, 15.2],
    ],
    CRM,
  );
  pup.poly(
    [
      [31.2, 19.2],
      [32.2, 13.6],
      [28.0, 15.2],
    ],
    CRM,
  );

  // Round beaming Shiba face with classic cream cheek mask
  pup.ellipse(22.8, 22.0, 10.2, 8.2, SHB);
  pup.ellipse(17.0, 25.6, 4.8, 3.8, CRM);
  pup.ellipse(28.6, 25.6, 4.8, 3.8, CRM);
  pup.ellipse(22.8, 26.0, 5.8, 3.4, CRM);
  pup.roundRect(21.2, 23.0, 3.2, 2.0, 0.9, INK);
  pup.set(21.8, 23.0, CRM);
  pup.arc(20.6, 25.8, 1.8, 1.1, 0.15, Math.PI - 0.1, INK);
  pup.arc(25.0, 25.8, 1.8, 1.1, 0.1, Math.PI - 0.15, INK);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Bright sky-blue underwater swim goggles framed in crisp ink!
  const goggles = new PixelCanvas();
  goggles.line(12.8, 20.2, 32.8, 20.2, INK, 2.0);
  goggles.roundRect(13.8, 17.0, 8.4, 6.2, 2.2, INK);
  goggles.roundRect(23.4, 17.0, 8.4, 6.2, 2.2, INK);
  goggles.roundRect(15.0, 18.2, 6.0, 3.8, 1.2, SKY);
  goggles.roundRect(24.6, 18.2, 6.0, 3.8, 1.2, SKY);
  // Happy shiny eyes gleaming clearly inside the goggle lenses!
  goggles.circle(18.0, 20.2, 1.3, INK);
  goggles.circle(27.6, 20.2, 1.3, INK);
  goggles.set(17.4, 19.4, CRM);
  goggles.set(27.0, 19.4, CRM);
  fg.blit(goggles);

  // Bright green J-shaped snorkel tube curving up past the right cheek!
  const snorkel = new PixelCanvas();
  snorkel.line(25.0, 26.8, 35.8, 26.8, GRN, 3.2);
  snorkel.line(36.2, 26.2, 36.2, 14.0, GRN, 3.2);
  snorkel.roundRect(34.2, 12.6, 4.2, 2.8, 0.8, SKY);
  snorkel.addOuterOutline(INK);
  fg.blit(snorkel);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildMermaidPoodle(): StarterPixelArt {
  // 0: Ocean Violet, 1: Poodle White, 2: Mermaid Mint, 3: Shell Pink, 4: Starfish Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(124, 58, 237), // #7c3aed
    rgb(248, 250, 252), // #f8fafc
    rgb(45, 212, 191), // #2dd4bf
    rgb(244, 114, 182), // #f472b6
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const PRP = 0,
    WHT = 1,
    MNT = 2,
    PNK = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PRP);
  bg.stamp(3, 5, BUBBLE_SM, { '#': MNT, W: WHT });
  bg.stamp(39, 5, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 19, HEART_SM, { '#': PNK });
  bg.stamp(40, 17, BUBBLE_SM, { '#': WHT, W: WHT });
  bg.stamp(4, 32, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, MNT);

  const fg = new PixelCanvas();
  // Shimmering curved turquoise-mint mermaid tail sweeping playfully right!
  const tail = new PixelCanvas();
  // Flared bifurcated mermaid tail fin!
  tail.rotEllipse(36.0, 29.0, 5.2, 2.8, -0.55, MNT);
  tail.rotEllipse(37.4, 35.0, 5.2, 2.8, 0.35, MNT);
  // Curved mermaid tail torso
  tail.ellipse(19.6, 36.2, 8.6, 6.8, MNT);
  tail.ellipse(27.0, 38.0, 7.6, 4.8, MNT);
  tail.rotEllipse(33.2, 34.4, 4.6, 3.2, -0.5, MNT);
  tail.addOuterOutline(INK);
  // Crisp mermaid scale arc accents across the tail!
  tail.arc(17.8, 35.6, 2.4, 1.8, 0.1, Math.PI - 0.1, INK, 1);
  tail.arc(22.4, 37.0, 2.4, 1.8, 0.1, Math.PI - 0.1, INK, 1);
  tail.arc(27.8, 37.6, 2.2, 1.6, 0.1, Math.PI - 0.1, INK, 1);
  fg.blit(tail);

  // Joyful fluffy curly white Poodle upper body & head!
  const pup = new PixelCanvas();
  pup.circle(10.0, 22.8, 3.6, WHT);
  pup.circle(9.8, 27.0, 3.2, WHT);
  pup.circle(29.2, 22.8, 3.6, WHT);
  pup.circle(29.4, 27.0, 3.2, WHT);
  pup.circle(15.2, 14.2, 3.4, WHT);
  pup.circle(19.6, 13.0, 4.0, WHT);
  pup.circle(24.0, 14.2, 3.4, WHT);
  pup.ellipse(19.6, 22.0, 8.8, 7.6, WHT);
  pup.stamp(12.8, 18.8, EYE_5X5, { '#': INK, W: WHT });
  pup.stamp(21.8, 18.8, EYE_5X5, { '#': INK, W: WHT });
  pup.ellipse(12.0, 24.0, 1.8, 1.1, PNK);
  pup.ellipse(27.2, 24.0, 1.8, 1.1, PNK);
  pup.roundRect(18.1, 22.4, 3.0, 1.9, 0.9, INK);
  pup.set(18.7, 22.4, WHT);
  pup.arc(17.5, 25.0, 1.8, 1.1, 0.15, Math.PI - 0.1, INK);
  pup.arc(21.7, 25.0, 1.8, 1.1, 0.1, Math.PI - 0.15, INK);
  pup.roundRect(18.3, 25.6, 2.6, 2.0, 0.9, PNK);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Cute pink scallop-shell mermaid collar!
  const shell = new PixelCanvas();
  shell.ellipse(15.6, 30.6, 3.4, 2.4, PNK);
  shell.ellipse(23.6, 30.6, 3.4, 2.4, PNK);
  shell.circle(19.6, 30.8, 1.8, GLD);
  shell.addOuterOutline(INK);
  fg.blit(shell);

  // Bright golden 5-point starfish crown perched on curly topknot!
  const star = new PixelCanvas();
  star.circle(23.8, 9.6, 2.4, GLD);
  star.line(23.8, 5.2, 23.8, 12.6, GLD, 2.0);
  star.line(19.6, 8.6, 28.0, 10.6, GLD, 2.0);
  star.line(20.8, 12.8, 27.0, 6.8, GLD, 2.0);
  star.addOuterOutline(INK);
  star.set(23.8, 9.6, PNK);
  fg.blit(star);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}
