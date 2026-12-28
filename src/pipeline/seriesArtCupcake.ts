import { GRID_SIZE } from '../types';
import {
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
// CUPCAKE PUPPIES (6 sweet pups inside frosted cupcakes or eating them!)
// ============================================================================

function drawCupcakeLiner(
  target: PixelCanvas,
  cx: number,
  topY: number,
  bottomY: number,
  topHalfW: number,
  botHalfW: number,
  fill: number,
  ink: number,
): void {
  const liner = new PixelCanvas();
  liner.poly(
    [
      [cx - topHalfW, topY],
      [cx + topHalfW, topY],
      [cx + botHalfW, bottomY],
      [cx - botHalfW, bottomY],
    ],
    fill,
  );
  liner.addOuterOutline(ink);
  // Crisp vertical pleat ribs converging slightly toward bottom
  const ribs = 5;
  for (let i = 1; i <= ribs; i++) {
    const t = i / (ribs + 1);
    const xTop = cx - topHalfW + t * topHalfW * 2;
    const xBot = cx - botHalfW + t * botHalfW * 2;
    liner.line(xTop, topY + 2, xBot, bottomY - 1, ink, 1);
  }
  target.blit(liner);
}

export function buildBerrycupCorgi(): StarterPixelArt {
  // 0: Bakery Sky, 1: Strawberry Pink, 2: Corgi Orange, 3: Cream Fur, 4: Cherry Red, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(56, 189, 248), // #38bdf8
    rgb(244, 114, 182), // #f472b6
    rgb(249, 115, 22), // #f97316
    rgb(255, 251, 235), // #fffbeb
    rgb(225, 29, 72), // #e11d48
    rgb(30, 27, 75), // #1e1b4b
  ];
  const SKY = 0,
    PNK = 1,
    ORG = 2,
    CRM = 3,
    RED = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(3, 5, HEART_SM, { '#': PNK });
  bg.stamp(39, 5, SPARKLE_LG, { '#': CRM });
  bg.stamp(4, 18, SPARKLE_SM, { '#': CRM });
  bg.stamp(39, 18, HEART_SM, { '#': PNK });
  bg.stamp(4, 32, SPARKLE_LG, { '#': CRM });
  bg.stamp(40, 32, SPARKLE_SM, { '#': CRM });
  bg.rect(0, 44, 48, 4, RED);

  const fg = new PixelCanvas();
  // Happy pointy-eared Corgi popping right out of a strawberry cupcake!
  const pup = new PixelCanvas();
  pup.poly(
    [
      [14.0, 21.0],
      [11.8, 10.6],
      [19.0, 14.0],
      [20.0, 17.6],
    ],
    ORG,
  );
  pup.poly(
    [
      [33.0, 21.0],
      [35.2, 10.6],
      [28.0, 14.0],
      [27.0, 17.6],
    ],
    ORG,
  );
  pup.poly(
    [
      [15.0, 19.6],
      [13.6, 13.6],
      [18.0, 15.4],
    ],
    PNK,
  );
  pup.poly(
    [
      [32.0, 19.6],
      [33.4, 13.6],
      [29.0, 15.4],
    ],
    PNK,
  );
  pup.ellipse(23.5, 22.0, 9.8, 7.6, ORG);
  pup.poly(
    [
      [21.6, 15.4],
      [25.4, 15.4],
      [24.4, 20.6],
      [22.6, 20.6],
    ],
    CRM,
  );
  pup.ellipse(23.5, 25.0, 6.2, 3.6, CRM);
  pup.stamp(16.2, 18.6, EYE_5X5, { '#': INK, W: CRM });
  pup.stamp(26.0, 18.6, EYE_5X5, { '#': INK, W: CRM });
  pup.ellipse(15.6, 24.0, 1.8, 1.1, PNK);
  pup.ellipse(31.4, 24.0, 1.8, 1.1, PNK);
  pup.roundRect(21.9, 22.4, 3.2, 2.0, 0.9, INK);
  pup.set(22.5, 22.4, CRM);
  pup.arc(21.2, 25.2, 1.9, 1.1, 0.15, Math.PI - 0.1, INK);
  pup.arc(25.8, 25.2, 1.9, 1.1, 0.1, Math.PI - 0.15, INK);
  pup.roundRect(22.1, 25.8, 2.8, 2.2, 0.9, RED);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Cute glossy cherry & frosting dollop perched right on the Corgi's head!
  const cherry = new PixelCanvas();
  cherry.ellipse(23.5, 13.8, 4.4, 2.2, PNK);
  cherry.circle(23.5, 10.2, 3.2, RED);
  cherry.line(23.8, 7.2, 26.8, 4.6, INK, 1.4);
  cherry.addOuterOutline(INK);
  cherry.set(22.4, 9.0, CRM);
  fg.blit(cherry);

  // Tapered pleated crimson cupcake liner!
  drawCupcakeLiner(fg, 23.5, 32.2, 44.0, 12.2, 9.2, RED, INK);

  // Fluffy scalloped strawberry frosting swirl ring spilling over liner rim!
  const frost = new PixelCanvas();
  for (let x = 12; x <= 35; x += 4.6) {
    frost.circle(x, 31.2, 3.6, PNK);
  }
  frost.roundRect(10.0, 27.2, 27.0, 5.2, 2.6, PNK);
  frost.addOuterOutline(INK);
  // Crisp cream & red bakery sprinkles across frosting ring
  frost.line(13.2, 29.0, 15.2, 29.0, CRM, 1.4);
  frost.line(18.5, 31.0, 20.5, 30.0, RED, 1.4);
  frost.line(25.2, 29.2, 27.2, 30.2, CRM, 1.4);
  frost.line(30.4, 30.8, 32.4, 29.4, RED, 1.4);
  frost.set(22.5, 31.8, CRM);
  fg.blit(frost);

  // Two cute cream Corgi paws gripping the frosting rim!
  const paws = new PixelCanvas();
  paws.ellipse(16.6, 27.8, 2.8, 2.1, CRM);
  paws.ellipse(30.4, 27.8, 2.8, 2.1, CRM);
  paws.addOuterOutline(INK);
  paws.line(15.6, 28.4, 15.6, 29.4, INK);
  paws.line(17.6, 28.4, 17.6, 29.4, INK);
  paws.line(29.4, 28.4, 29.4, 29.4, INK);
  paws.line(31.4, 28.4, 31.4, 29.4, INK);
  fg.blit(paws);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildChococupPoodle(): StarterPixelArt {
  // 0: Bakery Plum, 1: Poodle White, 2: Fudge Brown, 3: Liner Gold, 4: Cherry Red, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(147, 51, 234), // #9333ea
    rgb(248, 250, 252), // #f8fafc
    rgb(120, 53, 15), // #78350f
    rgb(250, 204, 21), // #facc15
    rgb(225, 29, 72), // #e11d48
    rgb(30, 27, 75), // #1e1b4b
  ];
  const PRP = 0,
    WHT = 1,
    CHC = 2,
    GLD = 3,
    RED = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PRP);
  bg.stamp(3, 5, SPARKLE_LG, { '#': GLD });
  bg.stamp(39, 5, HEART_SM, { '#': RED });
  bg.stamp(4, 19, HEART_SM, { '#': RED });
  bg.stamp(40, 19, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 33, SPARKLE_SM, { '#': GLD });
  bg.stamp(40, 33, SPARKLE_SM, { '#': WHT });
  bg.rect(0, 44, 48, 4, GLD);

  const fg = new PixelCanvas();
  // Fluffy curly white Poodle sitting snugly inside a chocolate fudge cupcake!
  const pup = new PixelCanvas();
  pup.circle(13.2, 22.8, 3.6, WHT);
  pup.circle(33.8, 22.8, 3.6, WHT);
  pup.circle(18.6, 14.2, 3.6, WHT);
  pup.circle(23.5, 13.0, 4.2, WHT);
  pup.circle(28.4, 14.2, 3.6, WHT);
  pup.ellipse(23.5, 21.8, 9.2, 7.6, WHT);
  pup.stamp(16.6, 18.8, EYE_5X5, { '#': INK, W: WHT });
  pup.stamp(25.6, 18.8, EYE_5X5, { '#': INK, W: WHT });
  pup.ellipse(15.6, 24.0, 1.8, 1.1, RED);
  pup.ellipse(31.4, 24.0, 1.8, 1.1, RED);
  pup.roundRect(22.0, 22.4, 3.0, 1.9, 0.9, INK);
  pup.set(22.6, 22.4, WHT);
  pup.arc(21.4, 25.0, 1.8, 1.1, 0.15, Math.PI - 0.1, INK);
  pup.arc(25.6, 25.0, 1.8, 1.1, 0.1, Math.PI - 0.15, INK);
  pup.roundRect(22.1, 25.6, 2.8, 2.0, 0.9, RED);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Glossy crimson cherry perched right atop the curly whipped-cream head!
  const cherry = new PixelCanvas();
  cherry.circle(23.5, 8.6, 3.3, RED);
  cherry.line(23.8, 5.4, 26.8, 3.6, INK, 1.4);
  cherry.addOuterOutline(INK);
  cherry.set(22.4, 7.4, WHT);
  fg.blit(cherry);

  // Golden pleated cupcake liner!
  drawCupcakeLiner(fg, 23.5, 32.8, 44.0, 12.2, 9.2, GLD, INK);

  // Rich scalloped chocolate fudge frosting cloud!
  const frost = new PixelCanvas();
  for (let x = 12; x <= 35; x += 4.6) {
    frost.circle(x, 31.6, 3.7, CHC);
  }
  frost.roundRect(10.0, 27.6, 27.0, 5.2, 2.6, CHC);
  frost.addOuterOutline(INK);
  // Colorful gold, red & white sprinkles across chocolate fudge
  frost.line(13.2, 29.4, 15.2, 30.2, GLD, 1.4);
  frost.line(19.0, 31.2, 21.0, 30.0, RED, 1.4);
  frost.line(24.8, 29.2, 26.8, 30.4, WHT, 1.4);
  frost.line(30.4, 31.0, 32.4, 29.4, GLD, 1.4);
  frost.set(16.6, 31.8, WHT);
  frost.set(28.4, 29.0, RED);
  fg.blit(frost);

  // Two fluffy white Poodle paws resting on the fudge rim!
  const paws = new PixelCanvas();
  paws.ellipse(16.6, 28.0, 2.8, 2.1, WHT);
  paws.ellipse(30.4, 28.0, 2.8, 2.1, WHT);
  paws.addOuterOutline(INK);
  fg.blit(paws);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildMintcupFrenchie(): StarterPixelArt {
  // 0: Royal Blue, 1: Mint Frosting, 2: Cream Fur, 3: Berry Liner, 4: Sparkle Gold, 5: Chip Ink
  const palette: readonly RawRgb[] = [
    rgb(37, 99, 235), // #2563eb
    rgb(45, 212, 191), // #2dd4bf
    rgb(255, 251, 235), // #fffbeb
    rgb(236, 72, 153), // #ec4899
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const BLU = 0,
    MNT = 1,
    CRM = 2,
    PNK = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(BLU);
  bg.stamp(3, 5, SPARKLE_LG, { '#': GLD });
  bg.stamp(39, 5, HEART_SM, { '#': PNK });
  bg.stamp(4, 19, HEART_SM, { '#': PNK });
  bg.stamp(40, 19, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 33, SPARKLE_SM, { '#': GLD });
  bg.stamp(40, 33, SPARKLE_SM, { '#': CRM });
  bg.rect(0, 44, 48, 4, GLD);

  const fg = new PixelCanvas();
  // Bat-eared cream French Bulldog smiling inside a mint-chip cupcake!
  const pup = new PixelCanvas();
  pup.rotEllipse(13.0, 16.0, 4.2, 6.6, -0.24, CRM);
  pup.rotEllipse(34.0, 16.0, 4.2, 6.6, 0.24, CRM);
  pup.rotEllipse(13.4, 16.4, 2.0, 4.2, -0.24, PNK);
  pup.rotEllipse(33.6, 16.4, 2.0, 4.2, 0.24, PNK);
  pup.roundRect(13.5, 14.8, 20.0, 14.2, 6.4, CRM);
  pup.stamp(16.2, 18.6, EYE_5X5, { '#': INK, W: CRM });
  pup.stamp(26.0, 18.6, EYE_5X5, { '#': INK, W: CRM });
  pup.ellipse(15.2, 23.8, 1.9, 1.1, PNK);
  pup.ellipse(31.8, 23.8, 1.9, 1.1, PNK);
  pup.roundRect(21.9, 22.2, 3.2, 2.0, 0.9, INK);
  pup.set(22.5, 22.2, CRM);
  pup.arc(21.2, 24.8, 1.9, 1.1, 0.15, Math.PI - 0.1, INK);
  pup.arc(25.8, 24.8, 1.9, 1.1, 0.1, Math.PI - 0.15, INK);
  pup.roundRect(22.2, 25.4, 2.6, 2.0, 0.9, PNK);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Cute mint-frosting swirl dollop perched between Frenchie's ears!
  const swirl = new PixelCanvas();
  swirl.ellipse(23.5, 13.6, 5.2, 2.4, MNT);
  swirl.ellipse(23.5, 10.8, 3.6, 2.1, MNT);
  swirl.poly(
    [
      [21.6, 10.0],
      [24.4, 6.2],
      [25.8, 10.0],
    ],
    MNT,
  );
  swirl.addOuterOutline(INK);
  swirl.set(22.4, 12.6, INK);
  swirl.set(25.4, 10.4, GLD);
  fg.blit(swirl);

  // Berry-pink pleated cupcake liner!
  drawCupcakeLiner(fg, 23.5, 32.8, 44.0, 12.2, 9.2, PNK, INK);

  // Thick billowing mint-chip frosting mound speckled with chocolate chips!
  const frost = new PixelCanvas();
  for (let x = 12; x <= 35; x += 4.6) {
    frost.circle(x, 31.6, 3.7, MNT);
  }
  frost.roundRect(10.0, 27.6, 27.0, 5.2, 2.6, MNT);
  frost.addOuterOutline(INK);
  // Crisp chocolate chips & gold sprinkles
  frost.roundRect(13.2, 29.0, 2.0, 2.0, 0.5, INK);
  frost.roundRect(19.2, 31.0, 2.0, 2.0, 0.5, INK);
  frost.roundRect(24.6, 28.8, 2.0, 2.0, 0.5, INK);
  frost.roundRect(30.4, 30.8, 2.0, 2.0, 0.5, INK);
  frost.set(16.8, 29.4, GLD);
  frost.set(28.2, 29.6, GLD);
  frost.set(22.4, 31.8, CRM);
  fg.blit(frost);

  // Two cute cream paws resting on the mint frosting rim!
  const paws = new PixelCanvas();
  paws.ellipse(16.6, 28.0, 2.8, 2.1, CRM);
  paws.ellipse(30.4, 28.0, 2.8, 2.1, CRM);
  paws.addOuterOutline(INK);
  paws.line(15.6, 28.6, 15.6, 29.6, INK);
  paws.line(17.6, 28.6, 17.6, 29.6, INK);
  paws.line(29.4, 28.6, 29.4, 29.6, INK);
  paws.line(31.4, 28.6, 31.4, 29.6, INK);
  fg.blit(paws);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildMunchPug(): StarterPixelArt {
  // 0: Bakery Teal, 1: Pug Tan, 2: Frosting Pink, 3: Cherry Red, 4: Crumb Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(15, 118, 110), // #0f766e
    rgb(234, 179, 128), // #eab380
    rgb(244, 114, 182), // #f472b6
    rgb(225, 29, 72), // #e11d48
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const TEL = 0,
    TAN = 1,
    PNK = 2,
    RED = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(TEL);
  bg.stamp(3, 5, HEART_SM, { '#': PNK });
  bg.stamp(39, 5, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 18, SPARKLE_SM, { '#': GLD });
  bg.stamp(39, 18, HEART_SM, { '#': PNK });
  bg.stamp(4, 33, SPARKLE_LG, { '#': GLD });
  bg.stamp(40, 33, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, GLD);

  const fg = new PixelCanvas();
  // Chubby tan Pug happily holding and munching a frosted cupcake!
  fg.ellipse(23.5, 34.4, 10.6, 9.0, TAN);
  // Dark folded Pug ears
  fg.poly(
    [
      [13.4, 14.0],
      [9.2, 21.0],
      [13.4, 23.6],
      [16.0, 17.0],
    ],
    INK,
  );
  fg.poly(
    [
      [33.6, 14.0],
      [37.8, 21.0],
      [33.6, 23.6],
      [31.0, 17.0],
    ],
    INK,
  );
  // Round beaming Pug head with open chomping grin!
  fg.ellipse(23.5, 18.2, 10.0, 8.2, TAN);
  fg.ellipse(23.5, 21.6, 5.6, 3.6, INK);
  fg.line(21.2, 14.0, 25.8, 14.0, INK, 1);
  fg.stamp(16.0, 15.0, EYE_5X5, { '#': INK, W: GLD });
  fg.stamp(26.0, 15.0, EYE_5X5, { '#': INK, W: GLD });
  fg.ellipse(15.2, 20.6, 1.9, 1.2, PNK);
  fg.ellipse(31.8, 20.6, 1.9, 1.2, PNK);
  // Cute pink frosting smudge on the Pug's nose & cheek!
  fg.circle(26.8, 21.2, 1.3, PNK);
  fg.roundRect(21.9, 19.0, 3.2, 2.0, 0.9, TAN);
  fg.set(22.5, 19.0, GLD);
  // Big open happy eating mouth with red tongue peeking toward cupcake!
  fg.roundRect(20.6, 22.0, 5.8, 3.6, 1.4, RED);
  fg.addOuterOutline(INK);

  // Delicious frosted cupcake held right in front of the Pug's mouth!
  drawCupcakeLiner(fg, 23.5, 35.6, 43.8, 8.4, 6.2, RED, INK);

  const frost = new PixelCanvas();
  frost.ellipse(23.5, 33.4, 8.8, 3.8, PNK);
  frost.ellipse(23.5, 30.6, 6.4, 3.0, PNK);
  frost.circle(23.5, 28.0, 2.3, RED);
  frost.addOuterOutline(INK);
  // Tiny bite notch + flying golden crumbs & sprinkles!
  frost.circle(27.8, 29.8, 1.8, TAN);
  frost.set(19.0, 32.6, GLD);
  frost.set(23.2, 33.8, GLD);
  frost.set(26.8, 33.0, GLD);
  frost.set(22.6, 27.2, GLD);
  fg.blit(frost);

  // Flying happy crumbs near the bite!
  fg.set(30.4, 27.6, GLD);
  fg.set(32.2, 29.2, GLD);
  fg.set(15.2, 28.4, GLD);

  // Both tan Pug paws eagerly holding the cupcake liner!
  const paws = new PixelCanvas();
  paws.ellipse(15.0, 37.8, 3.0, 2.2, TAN);
  paws.ellipse(32.0, 37.8, 3.0, 2.2, TAN);
  paws.addOuterOutline(INK);
  paws.line(14.0, 38.4, 14.0, 39.4, INK);
  paws.line(16.0, 38.4, 16.0, 39.4, INK);
  paws.line(31.0, 38.4, 31.0, 39.4, INK);
  paws.line(33.0, 38.4, 33.0, 39.4, INK);
  fg.blit(paws);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildLickShiba(): StarterPixelArt {
  // 0: Bakery Indigo, 1: Shiba Orange, 2: Vanilla Cream, 3: Rose Pink, 4: Mint Liner, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(79, 70, 229), // #4f46e5
    rgb(249, 115, 22), // #f97316
    rgb(255, 251, 235), // #fffbeb
    rgb(244, 63, 94), // #f43f5e
    rgb(34, 197, 94), // #22c55e
    rgb(30, 27, 75), // #1e1b4b
  ];
  const IND = 0,
    SHB = 1,
    CRM = 2,
    PNK = 3,
    GRN = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(IND);
  bg.stamp(3, 5, HEART_SM, { '#': PNK });
  bg.stamp(39, 5, SPARKLE_LG, { '#': CRM });
  bg.stamp(4, 18, SPARKLE_SM, { '#': CRM });
  bg.stamp(39, 18, HEART_SM, { '#': PNK });
  bg.stamp(4, 33, SPARKLE_SM, { '#': CRM });
  bg.stamp(40, 32, SPARKLE_LG, { '#': CRM });
  bg.rect(0, 44, 48, 4, GRN);

  const fg = new PixelCanvas();
  // Happy Shiba Inu leaning eagerly toward a tall vanilla-frosted cupcake!
  const pup = new PixelCanvas();
  pup.ellipse(17.5, 35.8, 8.6, 8.2, SHB);
  pup.ellipse(17.5, 37.8, 5.2, 6.2, CRM);
  // Perky triangular Shiba ears
  pup.poly(
    [
      [9.4, 21.6],
      [7.8, 12.2],
      [14.6, 15.2],
      [15.4, 18.6],
    ],
    SHB,
  );
  pup.poly(
    [
      [25.6, 21.6],
      [27.2, 12.2],
      [20.4, 15.2],
      [19.6, 18.6],
    ],
    SHB,
  );
  pup.poly(
    [
      [10.4, 20.2],
      [9.4, 15.0],
      [13.4, 16.6],
    ],
    CRM,
  );
  pup.poly(
    [
      [24.6, 20.2],
      [25.6, 15.0],
      [21.6, 16.6],
    ],
    CRM,
  );
  // Eager Shiba head with signature cream cheek mask & brow dots
  pup.ellipse(17.5, 22.8, 9.2, 7.6, SHB);
  pup.ellipse(12.2, 26.2, 4.4, 3.6, CRM);
  pup.ellipse(22.8, 26.2, 4.4, 3.6, CRM);
  pup.ellipse(17.5, 26.6, 5.6, 3.4, CRM);
  pup.circle(13.6, 18.2, 1.1, CRM);
  pup.circle(21.4, 18.2, 1.1, CRM);
  pup.stamp(11.4, 19.6, EYE_5X5, { '#': INK, W: CRM });
  pup.stamp(19.6, 19.6, EYE_5X5, { '#': INK, W: CRM });
  pup.ellipse(10.6, 24.8, 1.7, 1.1, PNK);
  pup.roundRect(17.6, 23.6, 3.2, 2.0, 0.9, INK);
  pup.set(18.2, 23.6, CRM);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Tall vanilla-frosted cupcake sitting right beside the Shiba!
  drawCupcakeLiner(fg, 32.8, 34.4, 43.8, 7.8, 5.6, GRN, INK);

  const frost = new PixelCanvas();
  frost.ellipse(32.8, 32.0, 8.2, 3.6, CRM);
  frost.ellipse(32.8, 28.8, 6.2, 2.9, CRM);
  frost.ellipse(32.8, 25.8, 4.0, 2.2, CRM);
  frost.circle(32.8, 22.8, 2.6, PNK);
  frost.addOuterOutline(INK);
  // Colorful sprinkles across vanilla frosting
  frost.set(28.4, 31.8, PNK);
  frost.set(32.6, 33.0, GRN);
  frost.set(36.4, 31.2, PNK);
  frost.set(30.4, 28.4, GRN);
  frost.set(35.2, 28.2, PNK);
  frost.set(31.8, 21.8, CRM);
  fg.blit(frost);

  // Long joyful rose-pink tongue stretching right onto the vanilla frosting!
  const tongue = new PixelCanvas();
  tongue.line(20.6, 26.8, 27.6, 29.8, PNK, 3.2);
  tongue.addOuterOutline(INK);
  tongue.set(25.2, 28.8, CRM);
  fg.blit(tongue);

  // Shiba paw resting eagerly beside the cupcake liner!
  const paw = new PixelCanvas();
  paw.ellipse(25.4, 38.6, 2.8, 2.1, CRM);
  paw.addOuterOutline(INK);
  paw.line(24.6, 39.2, 24.6, 40.2, INK);
  paw.line(26.2, 39.2, 26.2, 40.2, INK);
  fg.blit(paw);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildBakerBeagle(): StarterPixelArt {
  // 0: Patisserie Pink, 1: Beagle Brown, 2: Cream White, 3: Blueberry Sky, 4: Liner Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(236, 72, 153), // #ec4899
    rgb(161, 78, 28), // #a14e1c
    rgb(255, 251, 235), // #fffbeb
    rgb(56, 189, 248), // #38bdf8
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const PNK = 0,
    BRN = 1,
    CRM = 2,
    SKY = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PNK);
  bg.stamp(3, 5, SPARKLE_LG, { '#': CRM });
  bg.stamp(39, 5, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 19, SPARKLE_SM, { '#': GLD });
  bg.stamp(40, 19, SPARKLE_SM, { '#': CRM });
  bg.stamp(4, 33, SPARKLE_SM, { '#': CRM });
  bg.stamp(40, 33, SPARKLE_LG, { '#': GLD });
  bg.rect(0, 44, 48, 4, GLD);

  const fg = new PixelCanvas();
  // Happy Beagle body with cream chest & floppy chestnut ears!
  const pup = new PixelCanvas();
  pup.ellipse(23.5, 35.0, 10.4, 8.8, BRN);
  pup.ellipse(23.5, 36.2, 6.2, 6.6, CRM);
  pup.rotEllipse(10.8, 22.8, 4.0, 7.6, 0.25, BRN);
  pup.rotEllipse(36.2, 22.8, 4.0, 7.6, -0.25, BRN);
  pup.ellipse(23.5, 20.4, 9.4, 7.6, BRN);
  // Classic Beagle cream blaze & beaming muzzle
  pup.poly(
    [
      [21.4, 13.6],
      [25.6, 13.6],
      [24.8, 19.6],
      [22.2, 19.6],
    ],
    CRM,
  );
  pup.ellipse(23.5, 23.6, 6.2, 3.8, CRM);
  pup.stamp(16.6, 17.2, EYE_5X5, { '#': INK, W: CRM });
  pup.stamp(25.6, 17.2, EYE_5X5, { '#': INK, W: CRM });
  // Cute sky-blue frosting dab smudged on Beagle's smiling cheek!
  pup.circle(30.4, 23.2, 1.8, SKY);
  pup.roundRect(21.9, 21.0, 3.2, 2.0, 0.9, INK);
  pup.set(22.5, 21.0, CRM);
  pup.arc(21.2, 23.8, 1.9, 1.1, 0.15, Math.PI - 0.1, INK);
  pup.arc(25.8, 23.8, 1.9, 1.1, 0.1, Math.PI - 0.15, INK);
  pup.roundRect(22.1, 24.4, 2.8, 2.2, 0.9, PNK);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Puffy scalloped white pastry-chef toque hat perched proudly on head!
  const hat = new PixelCanvas();
  hat.circle(17.8, 8.8, 3.8, CRM);
  hat.circle(23.5, 7.4, 4.4, CRM);
  hat.circle(29.2, 8.8, 3.8, CRM);
  hat.roundRect(16.6, 10.6, 13.8, 4.4, 1.4, CRM);
  hat.addOuterOutline(INK);
  hat.line(18.0, 12.6, 29.0, 12.6, INK, 1);
  fg.blit(hat);

  // Big blueberry-frosted cupcake with rich chocolate cake rim!
  drawCupcakeLiner(fg, 23.5, 36.2, 43.8, 8.8, 6.6, GLD, INK);

  const frost = new PixelCanvas();
  // Rich brown chocolate cake peeking right below the icing
  frost.ellipse(23.5, 35.6, 9.0, 2.2, BRN);
  // Tall swirled sky-blue blueberry frosting mound!
  frost.ellipse(23.5, 33.4, 8.8, 3.4, SKY);
  frost.ellipse(23.5, 30.6, 6.2, 2.6, SKY);
  frost.circle(23.5, 28.0, 2.1, SKY);
  frost.addOuterOutline(INK);
  // Playful gold & pink sprinkles on blueberry icing
  frost.set(18.6, 33.0, GLD);
  frost.set(22.8, 34.0, PNK);
  frost.set(27.2, 33.2, GLD);
  frost.set(21.4, 30.2, CRM);
  frost.set(25.6, 30.6, PNK);
  frost.set(23.0, 27.6, CRM);
  fg.blit(frost);

  // Both Beagle cream paws happily hugging the cupcake!
  const paws = new PixelCanvas();
  paws.ellipse(14.8, 38.2, 2.9, 2.1, CRM);
  paws.ellipse(32.2, 38.2, 2.9, 2.1, CRM);
  paws.addOuterOutline(INK);
  paws.line(13.8, 38.8, 13.8, 39.8, INK);
  paws.line(15.8, 38.8, 15.8, 39.8, INK);
  paws.line(31.2, 38.8, 31.2, 39.8, INK);
  paws.line(33.2, 38.8, 33.2, 39.8, INK);
  fg.blit(paws);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}
