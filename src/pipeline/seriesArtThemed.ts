import { GRID_SIZE } from '../types';
import type { RawRgb } from './quantizePixels';
import {
  BUBBLE_SM,
  CLOUD_SM,
  EYE_5X5,
  HEART_SM,
  LEAF_SM,
  PixelCanvas,
  SNOWFLAKE_SM,
  SPARKLE_LG,
  SPARKLE_SM,
  ZZZ_SM,
  drawSantaHat,
  rgb,
  type StarterPixelArt,
} from './pixelCanvas';

// ============================================================================
// CHRISTMAS PUPPIES (6 Puppies — all wearing festive Santa hats!)
// ============================================================================

export function buildSantaCorgi(): StarterPixelArt {
  // 0: Pine Green, 1: Santa Red, 2: Snow White, 3: Corgi Orange, 4: Bell Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(21, 128, 61),   // #15803d
    rgb(220, 38, 38),   // #dc2626
    rgb(248, 250, 252), // #f8fafc
    rgb(249, 115, 22),  // #f97316
    rgb(250, 204, 21),  // #facc15
    rgb(23, 21, 59),    // #17153b
  ];
  const GRN = 0, RED = 1, WHT = 2, ORG = 3, GLD = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(GRN);
  bg.stamp(2, 4, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(41, 6, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(2, 20, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 20, SPARKLE_LG, { '#': GLD });
  bg.stamp(3, 32, SPARKLE_SM, { '#': GLD });
  bg.circle(4, 34, 2.5, RED);
  bg.circle(43, 34, 2.5, RED);
  bg.rect(0, 44, 48, 4, WHT);
  bg.rect(0, 44, 48, 1, RED);

  const fg = new PixelCanvas();
  fg.ellipse(23.5, 42.5, 13, 8, ORG);
  fg.ellipse(23.5, 42.5, 7, 7, WHT);
  // Pointy corgi ears poking beside Santa hat
  fg.poly([[10, 24], [6, 12], [12, 12], [16, 19]], ORG);
  fg.poly([[37, 24], [41, 12], [35, 12], [31, 19]], ORG);
  fg.poly([[11, 22], [8.5, 14.5], [11.5, 14.5], [14.5, 20]], RED);
  fg.poly([[36, 22], [38.5, 14.5], [35.5, 14.5], [32.5, 20]], RED);
  // Head & cream blaze
  fg.ellipse(23.5, 27, 13, 10, ORG);
  fg.ellipse(23.5, 31, 9.5, 6.2, WHT);
  fg.ellipse(14.5, 29, 2, 1.3, RED);
  fg.ellipse(32.5, 29, 2, 1.3, RED);
  fg.stamp(14.5, 22.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(28, 22.5, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22, 27.5, 3.8, 2.6, 1, INK);
  fg.set(22.5, 27.5, WHT);
  fg.arc(21, 30.8, 2.6, 1.8, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 30.8, 2.6, 1.8, 0.1, Math.PI - 0.25, INK);
  fg.roundRect(22, 31.8, 3.8, 3, 1.3, RED);
  // Festive red scarf + jingle bell
  fg.roundRect(12.5, 36.5, 22, 4, 1.6, RED);
  fg.circle(23.5, 41, 2.6, GLD);
  fg.ring(23.5, 41, 3.0, 2.1, INK);
  fg.set(22.5, 40, WHT);
  // Iconic fluffy Santa hat!
  drawSantaHat(fg, 23.5, 17, 11, RED, WHT, INK, true);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildReindeerRetriever(): StarterPixelArt {
  // 0: Winter Sky, 1: Santa Red, 2: Snow White, 3: Retriever Gold, 4: Cocoa Antler, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(56, 189, 248),  // #38bdf8
    rgb(220, 38, 38),   // #dc2626
    rgb(248, 250, 252), // #f8fafc
    rgb(245, 158, 11),  // #f59e0b
    rgb(120, 53, 15),   // #78350f
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, RED = 1, WHT = 2, GLD = 3, BRN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 3, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(41, 3, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(3, 21, SPARKLE_SM, { '#': WHT });
  bg.stamp(41, 20, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 43, 48, 5, WHT);
  for (let x = 3; x < 48; x += 8) bg.set(x, 45, SKY);

  const fg = new PixelCanvas();
  // Cute cocoa reindeer antlers peeking out from sides of Santa hat
  fg.line(13, 19, 5, 7, BRN, 3);
  fg.line(8, 13, 13, 7, BRN, 2);
  fg.line(34, 19, 42, 7, BRN, 3);
  fg.line(39, 13, 34, 7, BRN, 2);
  // Shoulders & Rudolph red scarf
  fg.ellipse(23.5, 42.5, 13, 8, GLD);
  fg.roundRect(12, 36.5, 23, 4, 1.5, RED);
  fg.rect(14, 38, 19, 1, WHT);
  // Floppy retriever ears
  fg.rotEllipse(10.5, 29, 4.8, 9.5, 0.28, GLD);
  fg.rotEllipse(36.5, 29, 4.8, 9.5, -0.28, GLD);
  // Head
  fg.ellipse(23.5, 26.5, 12.2, 10, GLD);
  fg.ellipse(23.5, 31, 8.2, 5.2, WHT);
  fg.stamp(15, 22.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(27.5, 22.5, EYE_5X5, { '#': INK, W: WHT });
  // Shiny Rudolph red nose!
  fg.circle(23.5, 28, 2.8, RED);
  fg.set(22.5, 27, WHT);
  fg.arc(21, 31.2, 2.5, 1.8, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 31.2, 2.5, 1.8, 0.1, Math.PI - 0.25, INK);
  // Santa hat!
  drawSantaHat(fg, 23.5, 17, 10.5, RED, WHT, INK, false);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildSnowyHusky(): StarterPixelArt {
  // 0: Frost Indigo, 1: Santa Red, 2: Snow White, 3: Ice Blue, 4: Holly Green, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(55, 48, 163),   // #3730a3
    rgb(239, 68, 68),   // #ef4444
    rgb(248, 250, 252), // #f8fafc
    rgb(56, 189, 248),  // #38bdf8
    rgb(34, 197, 94),   // #22c55e
    rgb(15, 23, 42),    // #0f172a
  ];
  const SKY = 0, RED = 1, WHT = 2, ICE = 3, GRN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(41, 4, SNOWFLAKE_SM, { '#': ICE });
  bg.stamp(3, 22, SPARKLE_SM, { '#': WHT });
  bg.stamp(42, 21, SPARKLE_SM, { '#': ICE });
  bg.rect(0, 43, 48, 5, WHT);
  bg.rect(0, 43, 48, 1, ICE);

  const fg = new PixelCanvas();
  // Shoulders & holly-green scarf
  fg.ellipse(23.5, 42.5, 13, 8, ICE);
  fg.roundRect(12, 36.5, 23, 4, 1.5, GRN);
  fg.rect(14, 38, 19, 1, RED);
  // Pointy husky ears
  fg.poly([[11, 24], [8, 11], [15, 14]], ICE);
  fg.poly([[36, 24], [39, 11], [32, 14]], ICE);
  // Husky face mask
  fg.ellipse(23.5, 27, 12.6, 10, ICE);
  fg.ellipse(18.5, 28, 6.2, 6, WHT);
  fg.ellipse(28.5, 28, 6.2, 6, WHT);
  fg.ellipse(23.5, 30.5, 8.8, 5.5, WHT);
  fg.stamp(15, 23, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(27.5, 23, EYE_5X5, { '#': INK, W: WHT });
  fg.set(17.5, 26, ICE);
  fg.set(30, 26, ICE);
  fg.roundRect(22, 28, 3.8, 2.5, 1, INK);
  fg.set(22.5, 28, WHT);
  fg.arc(21, 31, 2.5, 1.7, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 31, 2.5, 1.7, 0.1, Math.PI - 0.25, INK);
  fg.roundRect(22, 32, 3.6, 2.6, 1.1, RED);
  // Santa hat with holly leaf!
  drawSantaHat(fg, 23.5, 17, 10.5, RED, WHT, INK, true);
  fg.circle(15.5, 15.5, 1.6, GRN);
  fg.circle(17, 16.5, 1.1, RED);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildGingerPug(): StarterPixelArt {
  // 0: Candy Mint, 1: Santa Red, 2: Snow White, 3: Pug Fawn, 4: Ginger Gold, 5: Charcoal Ink
  const palette: readonly RawRgb[] = [
    rgb(45, 212, 191),  // #2dd4bf
    rgb(225, 29, 72),   // #e11d48
    rgb(248, 250, 252), // #f8fafc
    rgb(245, 185, 113), // #f5b971
    rgb(180, 83, 9),    // #b45309
    rgb(30, 36, 51),    // #1e2433
  ];
  const MNT = 0, RED = 1, WHT = 2, FWN = 3, BRN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(MNT);
  // Candy-cane striped border bottom
  bg.rect(0, 44, 48, 4, WHT);
  for (let x = 0; x < 48; x += 6) bg.rect(x, 44, 3, 4, RED);
  bg.stamp(2, 4, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(41, 4, SNOWFLAKE_SM, { '#': WHT });
  bg.circle(4, 24, 2.2, RED);
  bg.circle(43, 24, 2.2, RED);
  bg.stamp(2, 33, SPARKLE_LG, { '#': BRN });
  bg.stamp(41, 33, SPARKLE_LG, { '#': BRN });
  bg.stamp(3, 14, SPARKLE_SM, { '#': BRN });
  bg.stamp(42, 14, SPARKLE_SM, { '#': BRN });

  const fg = new PixelCanvas();
  // Pug body & red Santa suit button coat
  fg.ellipse(23.5, 42.5, 13, 8, RED);
  fg.rect(22, 36, 3, 10, WHT);
  fg.set(23.5, 39, BRN);
  fg.set(23.5, 43, BRN);
  // Folded dark ears
  fg.poly([[10, 22], [6, 28], [10, 32], [13.5, 25]], INK);
  fg.poly([[37, 22], [41, 28], [37, 32], [33.5, 25]], INK);
  // Squishy fawn pug face
  fg.ellipse(23.5, 27.5, 12.6, 10, FWN);
  fg.ellipse(23.5, 31.8, 6.2, 4.4, INK);
  fg.ellipse(13, 29.5, 2, 1.3, RED);
  fg.ellipse(34, 29.5, 2, 1.3, RED);
  fg.stamp(14.5, 23, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(28, 23, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22, 28, 3.6, 2.4, 1, FWN);
  fg.set(22.5, 28, WHT);
  fg.arc(21, 31.2, 2.4, 1.6, 0.25, Math.PI - 0.1, FWN);
  fg.arc(26, 31.2, 2.4, 1.6, 0.1, Math.PI - 0.25, FWN);
  fg.roundRect(22, 32.4, 3.6, 2.6, 1.1, RED);
  // Festive Santa hat!
  drawSantaHat(fg, 23.5, 18, 10.5, RED, WHT, INK, true);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildElfPoodle(): StarterPixelArt {
  // 0: Berry Plum, 1: Santa Red, 2: Snow White, 3: Cotton Pink, 4: Holly Green, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(109, 40, 217),  // #6d28d9
    rgb(239, 68, 68),   // #ef4444
    rgb(248, 250, 252), // #f8fafc
    rgb(244, 114, 182), // #f472b6
    rgb(34, 197, 94),   // #22c55e
    rgb(23, 21, 59),    // #17153b
  ];
  const PRP = 0, RED = 1, WHT = 2, PNK = 3, GRN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PRP);
  bg.stamp(2, 4, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(41, 4, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(3, 21, HEART_SM, { '#': PNK });
  bg.stamp(40, 21, HEART_SM, { '#': PNK });
  bg.rect(0, 44, 48, 4, GRN);
  for (let x = 2; x < 48; x += 6) bg.set(x, 45, RED);

  const fg = new PixelCanvas();
  // Cute elf collar with green zig-zag trim
  fg.ellipse(23.5, 42.5, 12.5, 7.5, GRN);
  fg.poly([[12, 36], [17, 42], [23.5, 37], [30, 42], [35, 36]], RED);
  fg.circle(17, 42.5, 1.4, WHT);
  fg.circle(30, 42.5, 1.4, WHT);
  // Fluffy pink cloud ears
  for (const [cx, cy] of [[10, 24], [9, 29], [37, 24], [38, 29]]) fg.circle(cx, cy, 4.2, PNK);
  fg.ellipse(23.5, 27, 11.2, 9.5, PNK);
  fg.ellipse(23.5, 30.8, 6.8, 4.4, WHT);
  fg.ellipse(14.8, 29, 1.8, 1.2, RED);
  fg.ellipse(32.2, 29, 1.8, 1.2, RED);
  fg.stamp(15.2, 23, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(27.5, 23, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22, 27.8, 3.6, 2.4, 1, INK);
  fg.set(22.5, 27.8, WHT);
  fg.arc(21, 30.8, 2.2, 1.6, 0.2, Math.PI - 0.1, INK);
  fg.arc(26, 30.8, 2.2, 1.6, 0.1, Math.PI - 0.2, INK);
  // Santa hat!
  drawSantaHat(fg, 23.5, 17.5, 10.5, RED, WHT, INK, false);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildPresentFrenchie(): StarterPixelArt {
  // 0: Holiday Gold, 1: Santa Red, 2: Snow White, 3: Frenchie Violet, 4: Ribbon Green, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(253, 224, 71),  // #fde047
    rgb(220, 38, 38),   // #dc2626
    rgb(248, 250, 252), // #f8fafc
    rgb(147, 51, 234),  // #9333ea
    rgb(22, 163, 74),   // #16a34a
    rgb(23, 21, 59),    // #17153b
  ];
  const CRM = 0, RED = 1, WHT = 2, PRP = 3, GRN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(CRM);
  bg.stamp(2, 4, SPARKLE_LG, { '#': RED });
  bg.stamp(41, 5, SPARKLE_LG, { '#': GRN });
  bg.stamp(2, 22, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(41, 22, SNOWFLAKE_SM, { '#': WHT });
  bg.rect(0, 44, 48, 4, GRN);

  const fg = new PixelCanvas();
  // Cute Frenchie popping out of a wrapped Christmas gift box!
  fg.rect(10, 34, 27, 13, RED);
  fg.rect(21, 34, 5, 13, GRN);
  fg.rect(10, 38, 27, 3, GRN);
  // Wide rounded Frenchie bat ears
  fg.rotEllipse(11.5, 21, 4.5, 7.5, -0.25, PRP);
  fg.rotEllipse(35.5, 21, 4.5, 7.5, 0.25, PRP);
  fg.roundRect(12, 18, 23, 17, 7, PRP);
  fg.ellipse(23.5, 29.5, 8.8, 5, WHT);
  fg.ellipse(14.5, 28, 1.8, 1.1, RED);
  fg.ellipse(32.5, 28, 1.8, 1.1, RED);
  fg.stamp(15.2, 22.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(27.5, 22.5, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(21.8, 27, 3.8, 2.4, 1, INK);
  fg.set(22.2, 27, WHT);
  fg.arc(20.8, 30, 2.5, 1.7, 0.25, Math.PI - 0.1, INK);
  fg.arc(26.2, 30, 2.5, 1.7, 0.1, Math.PI - 0.25, INK);
  // Tiny paws peeking over gift box rim!
  fg.circle(16, 34, 2.6, PRP);
  fg.circle(31, 34, 2.6, PRP);
  // Santa hat!
  drawSantaHat(fg, 23.5, 17.5, 10.5, RED, WHT, INK, true);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

// ============================================================================
// FOOD PUPPIES (6 Puppies — in cups/bowls or on piles of food!)
// ============================================================================

export function buildLatteShiba(): StarterPixelArt {
  // 0: Sage Cafe, 1: Shiba Amber, 2: Latte Foam, 3: Mug Coral, 4: Caramel, 5: Espresso Ink
  const palette: readonly RawRgb[] = [
    rgb(110, 231, 183), // #6ee7b7
    rgb(245, 158, 11),  // #f59e0b
    rgb(255, 251, 235), // #fffbeb
    rgb(244, 63, 94),   // #f43f5e
    rgb(146, 64, 14),   // #92400e
    rgb(30, 27, 45),    // #1e1b2d
  ];
  const MNT = 0, AMB = 1, CRM = 2, CRL = 3, BRN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(MNT);
  // Cute vertical cozy steam wisps above mug
  bg.line(15, 7, 17, 4, CRM, 1);
  bg.line(17, 4, 15, 2, CRM, 1);
  bg.line(31, 7, 33, 4, CRM, 1);
  bg.line(33, 4, 31, 2, CRM, 1);
  bg.stamp(2, 18, HEART_SM, { '#': CRL });
  bg.stamp(41, 18, SPARKLE_SM, { '#': CRM });
  bg.rect(0, 44, 48, 4, CRM);
  bg.rect(0, 44, 48, 2, BRN);

  const fg = new PixelCanvas();
  // Cute mug handle on right side!
  fg.ring(37.5, 36, 5.2, 2.8, CRL);
  // Coral ceramic latte mug
  fg.roundRect(10, 28, 27, 17, 4, CRL);
  fg.stamp(21, 33, HEART_SM, { '#': CRM });
  // Shiba ears & head peeking out of foamy latte!
  fg.poly([[12, 22], [11, 9], [17, 11], [19, 17]], AMB);
  fg.poly([[35, 22], [36, 9], [30, 11], [28, 17]], AMB);
  fg.ellipse(23.5, 21.5, 11.2, 8.8, AMB);
  fg.ellipse(23.5, 25.5, 7.6, 4.6, CRM);
  fg.ellipse(15, 24, 1.8, 1.1, CRL);
  fg.ellipse(32, 24, 1.8, 1.1, CRL);
  fg.stamp(15.5, 18, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(27, 18, EYE_5X5, { '#': INK, W: CRM });
  fg.roundRect(22, 22.8, 3.6, 2.4, 1, INK);
  fg.set(22.5, 22.8, CRM);
  fg.arc(21, 25.5, 2.2, 1.5, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 25.5, 2.2, 1.5, 0.1, Math.PI - 0.25, INK);
  // Scalloped fluffy latte milk foam rim + cocoa dust
  for (let x = 12; x <= 35; x += 5) fg.circle(x, 28.5, 3.1, CRM);
  fg.set(16, 29, BRN);
  fg.set(31, 29, BRN);
  // Two Shiba paws hooked over mug rim
  fg.roundRect(14, 26.5, 5, 4, 1.6, AMB);
  fg.roundRect(28, 26.5, 5, 4, 1.6, AMB);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildRamenCorgi(): StarterPixelArt {
  // 0: Soft Sky, 1: Bowl Crimson, 2: Noodle Gold, 3: Corgi Orange, 4: Cream White, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(56, 189, 248),  // #38bdf8
    rgb(220, 38, 38),   // #dc2626
    rgb(250, 204, 21),  // #facc15
    rgb(249, 115, 22),  // #f97316
    rgb(255, 247, 237), // #fff7ed
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, RED = 1, GLD = 2, ORG = 3, CRM = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 4, SPARKLE_SM, { '#': CRM });
  bg.arc(10, 14, 2, 4, Math.PI * 0.5, Math.PI * 1.5, CRM, 1);
  bg.arc(38, 12, 2, 4, -Math.PI * 0.5, Math.PI * 0.5, CRM, 1);
  bg.rect(0, 44, 48, 4, CRM);

  const fg = new PixelCanvas();
  // Chopsticks sticking up out of right side of ramen bowl
  fg.line(33, 28, 42, 6, GLD, 2);
  fg.line(36, 29, 45, 9, RED, 2);
  // Wide ceramic ramen bowl with gold wave trim
  fg.poly([[6, 28], [41, 28], [35, 43], [12, 43]], RED);
  fg.rect(9, 32, 29, 2, GLD);
  fg.roundRect(14, 42.5, 19, 3, 1, RED);
  // Corgi popping happily out of bowl of golden noodles!
  fg.poly([[11, 21], [8, 7], [14, 7], [18, 15]], ORG);
  fg.poly([[36, 21], [39, 7], [33, 7], [29, 15]], ORG);
  fg.ellipse(23.5, 20.5, 11.5, 8.8, ORG);
  fg.ellipse(23.5, 24.5, 8, 4.8, CRM);
  fg.stamp(15, 17, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(27.5, 17, EYE_5X5, { '#': INK, W: CRM });
  fg.roundRect(22, 21.8, 3.6, 2.4, 1, INK);
  fg.set(22.5, 21.8, CRM);
  fg.arc(21, 24.8, 2.2, 1.5, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 24.8, 2.2, 1.5, 0.1, Math.PI - 0.25, INK);
  // Pile of wavy golden noodles + pink narutomaki swirl on rim!
  for (let x = 9; x <= 38; x += 4) fg.circle(x, 28.5, 2.8, GLD);
  fg.circle(13, 27.5, 2.8, CRM);
  fg.set(13, 27.5, RED);
  fg.roundRect(27, 26, 5, 3.5, 1.4, ORG);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildDonutFrenchie(): StarterPixelArt {
  // 0: Mint Cream, 1: Frosting Pink, 2: Dough Gold, 3: Vanilla Cream, 4: Frenchie Purple, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(110, 231, 183), // #6ee7b7
    rgb(244, 114, 182), // #f472b6
    rgb(245, 158, 11),  // #f59e0b
    rgb(255, 251, 235), // #fffbeb
    rgb(147, 51, 234),  // #9333ea
    rgb(30, 27, 75),    // #1e1b4b
  ];
  const MNT = 0, PNK = 1, GLD = 2, CRM = 3, PRP = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(MNT);
  bg.stamp(2, 4, SPARKLE_LG, { '#': CRM });
  bg.stamp(41, 4, HEART_SM, { '#': PNK });
  bg.stamp(3, 20, SPARKLE_SM, { '#': GLD });
  bg.stamp(42, 20, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, CRM);

  const fg = new PixelCanvas();
  // Tall stack of 3 giant frosted sprinkled donuts!
  for (let i = 0; i < 3; i++) {
    const dy = 41 - i * 5.2;
    fg.roundRect(8, dy - 2.5, 31, 5.5, 2.5, GLD);
    fg.roundRect(8.5, dy - 3, 30, 3.2, 1.5, i % 2 === 0 ? PNK : CRM);
    fg.set(14, dy - 2, i % 2 === 0 ? CRM : PNK);
    fg.set(22, dy - 1.5, GLD);
    fg.set(30, dy - 2, i % 2 === 0 ? CRM : PNK);
  }
  // Happy purple Frenchie sitting right on top of the donut tower!
  fg.rotEllipse(13, 12, 4.2, 6.8, -0.25, PRP);
  fg.rotEllipse(34, 12, 4.2, 6.8, 0.25, PRP);
  fg.rotEllipse(13.5, 12.5, 2.3, 4.5, -0.25, PNK);
  fg.rotEllipse(33.5, 12.5, 2.3, 4.5, 0.25, PNK);
  fg.roundRect(13, 12, 21, 16, 6.5, PRP);
  fg.ellipse(23.5, 22.8, 7.6, 4.6, CRM);
  fg.stamp(15.8, 16.5, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(26.8, 16.5, EYE_5X5, { '#': INK, W: CRM });
  fg.roundRect(22, 20.8, 3.5, 2.3, 0.9, INK);
  fg.set(22.5, 20.8, CRM);
  fg.arc(21, 23.8, 2.2, 1.5, 0.2, Math.PI - 0.1, INK);
  fg.arc(26, 23.8, 2.2, 1.5, 0.1, Math.PI - 0.2, INK);
  // Little paws gripping top donut!
  fg.circle(16, 27.5, 2.6, PRP);
  fg.circle(31, 27.5, 2.6, PRP);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildSundaeSamoyed(): StarterPixelArt {
  // 0: Pastel Cyan, 1: Ice Cream White, 2: Waffle Gold, 3: Cherry Red, 4: Berry Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(125, 211, 252), // #7dd3fc
    rgb(255, 251, 235), // #fffbeb
    rgb(245, 158, 11),  // #f59e0b
    rgb(239, 68, 68),   // #ef4444
    rgb(244, 114, 182), // #f472b6
    rgb(30, 27, 75),    // #1e1b4b
  ];
  const SKY = 0, WHT = 1, GLD = 2, RED = 3, PNK = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, SPARKLE_LG, { '#': WHT });
  bg.stamp(41, 4, SPARKLE_LG, { '#': PNK });
  bg.stamp(3, 21, HEART_SM, { '#': RED });
  bg.stamp(41, 20, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, PNK);

  const fg = new PixelCanvas();
  // Crisp waffle-cone sundae dish!
  fg.poly([[10, 28], [37, 28], [32, 45], [15, 45]], GLD);
  for (let x = 14; x < 34; x += 5) fg.line(x, 29, x - 3, 44, INK);
  for (let y = 33; y < 44; y += 5) fg.line(12, y, 35, y, INK);
  // Pink strawberry sauce scoop base
  for (let x = 12; x <= 35; x += 5) fg.circle(x, 28, 3.8, PNK);
  // Fluffy Samoyed head = giant scoop of vanilla ice cream!
  fg.circle(12, 20, 4.2, WHT);
  fg.circle(35, 20, 4.2, WHT);
  fg.ellipse(23.5, 20, 12, 9.5, WHT);
  fg.ellipse(14.5, 22, 2, 1.3, PNK);
  fg.ellipse(32.5, 22, 2, 1.3, PNK);
  fg.stamp(15.2, 16.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(27.5, 16.5, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22, 21, 3.6, 2.4, 1, INK);
  fg.set(22.5, 21, WHT);
  fg.arc(21, 24, 2.4, 1.6, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 24, 2.4, 1.6, 0.1, Math.PI - 0.25, INK);
  // Glossy red cherry perched on top of Samoyed's fluffy head!
  fg.line(23.5, 8, 28, 3.5, INK, 1);
  fg.circle(23.5, 9.2, 3.2, RED);
  fg.set(22.5, 8, WHT);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildPancakeDachshund(): StarterPixelArt {
  // 0: Berry Sky, 1: Pancake Gold, 2: Cream Butter, 3: Berry Red, 4: Syrup Brown, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(167, 139, 250), // #a78bfa
    rgb(245, 158, 11),  // #f59e0b
    rgb(255, 251, 235), // #fffbeb
    rgb(225, 29, 72),   // #e11d48
    rgb(120, 53, 15),   // #78350f
    rgb(23, 21, 59),    // #17153b
  ];
  const PRP = 0, GLD = 1, CRM = 2, RED = 3, BRN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PRP);
  bg.stamp(2, 4, SPARKLE_LG, { '#': CRM });
  bg.stamp(41, 4, HEART_SM, { '#': RED });
  bg.stamp(2, 20, SPARKLE_SM, { '#': GLD });
  bg.stamp(42, 20, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, CRM);

  const fg = new PixelCanvas();
  // Tall stack of 3 fluffy golden pancakes dripping maple syrup!
  for (let i = 0; i < 3; i++) {
    const py = 41 - i * 5;
    fg.roundRect(7, py - 2.5, 33, 5.2, 2.2, GLD);
    fg.rect(9, py - 2.5, 29, 1.5, BRN);
  }
  // Strawberries around base of plate
  fg.circle(7, 42, 2.6, RED);
  fg.circle(40, 42, 2.6, RED);
  // Silky Dachshund lounging on top of the warm pancake stack!
  fg.rotEllipse(11, 23, 4.5, 8.8, 0.28, BRN);
  fg.rotEllipse(36, 23, 4.5, 8.8, -0.28, BRN);
  fg.ellipse(23.5, 21, 11.2, 8.8, GLD);
  fg.ellipse(23.5, 25, 7.6, 4.6, CRM);
  fg.stamp(15.5, 17.5, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(27.5, 17.5, EYE_5X5, { '#': INK, W: CRM });
  fg.roundRect(22, 22, 3.6, 2.4, 1, INK);
  fg.set(22.5, 22, CRM);
  fg.arc(21, 25, 2.2, 1.5, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 25, 2.2, 1.5, 0.1, Math.PI - 0.25, INK);
  // Cute melting pat of cream butter sitting right on top of pup's head!
  fg.roundRect(19, 8.5, 9, 4.5, 1.2, CRM);
  fg.set(20.5, 9.5, GLD);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildPizzaPug(): StarterPixelArt {
  // 0: Pizzeria Teal, 1: Cheese Gold, 2: Pepperoni Red, 3: Pug Fawn, 4: Cream White, 5: Ink Charcoal
  const palette: readonly RawRgb[] = [
    rgb(20, 184, 166),  // #14b8a6
    rgb(250, 204, 21),  // #facc15
    rgb(220, 38, 38),   // #dc2626
    rgb(245, 185, 113), // #f5b971
    rgb(248, 250, 252), // #f8fafc
    rgb(30, 36, 51),    // #1e2433
  ];
  const TEL = 0, GLD = 1, RED = 2, FWN = 3, WHT = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(TEL);
  bg.stamp(2, 4, SPARKLE_LG, { '#': WHT });
  bg.stamp(41, 4, SPARKLE_LG, { '#': GLD });
  bg.stamp(3, 21, HEART_SM, { '#': RED });
  bg.stamp(41, 21, SPARKLE_SM, { '#': WHT });
  bg.rect(0, 44, 48, 4, WHT);

  const fg = new PixelCanvas();
  // Giant pile of cheesy pepperoni pizza slices beneath pug!
  fg.poly([[4, 43], [23.5, 23], [43, 43]], GLD);
  fg.roundRect(4, 39, 39, 5, 2, FWN);
  // Pepperoni circles & melty cheese drips
  for (const [px, py] of [[15, 36], [23.5, 32], [32, 36], [20, 38], [28, 38]]) {
    fg.circle(px, py, 2.3, RED);
  }
  // Squishy happy pug sitting right on top of the pizza slice pile!
  fg.poly([[12, 16], [8, 22], [11.5, 25], [14, 19]], INK);
  fg.poly([[35, 16], [39, 22], [35.5, 25], [33, 19]], INK);
  fg.ellipse(23.5, 20.5, 11.2, 9, FWN);
  fg.ellipse(23.5, 24.5, 5.8, 3.8, INK);
  fg.stamp(15.2, 17, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(27.5, 17, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22, 21.5, 3.6, 2.2, 0.9, FWN);
  fg.set(22.5, 21.5, WHT);
  fg.arc(21, 24.5, 2.2, 1.4, 0.2, Math.PI - 0.1, FWN);
  fg.arc(26, 24.5, 2.2, 1.4, 0.1, Math.PI - 0.2, FWN);
  fg.roundRect(22, 25.5, 3.5, 2.5, 1, RED);
  // Cute pug paws gripping pizza crust!
  fg.circle(15.5, 28.5, 2.6, FWN);
  fg.circle(31.5, 28.5, 2.6, FWN);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

// ============================================================================
// COSTUME PUPPIES (6 Puppies — adorable full costumes!)
// ============================================================================

export function buildDinoCorgi(): StarterPixelArt {
  // 0: Warm Sky, 1: Dino Green, 2: Belly Gold, 3: Spike Orange, 4: Teeth White, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(125, 211, 252), // #7dd3fc
    rgb(34, 197, 94),   // #22c55e
    rgb(250, 204, 21),  // #facc15
    rgb(249, 115, 22),  // #f97316
    rgb(248, 250, 252), // #f8fafc
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, GRN = 1, GLD = 2, ORG = 3, WHT = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, CLOUD_SM, { '#': WHT });
  bg.stamp(41, 6, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 43, 48, 5, ORG);
  bg.rect(0, 43, 48, 2, GLD);

  const fg = new PixelCanvas();
  // Orange dorsal T-Rex spikes along top of hood!
  for (const sx of [16, 23.5, 31]) fg.poly([[sx - 3, 12], [sx, 5], [sx + 3, 12]], ORG);
  // Green dino onesie body + golden belly patch
  fg.ellipse(23.5, 41.5, 13.5, 8.5, GRN);
  fg.ellipse(23.5, 42, 7.5, 6.5, GLD);
  // Cute tiny dino arms
  fg.roundRect(9, 36, 5, 3.5, 1.5, GRN);
  fg.roundRect(33, 36, 5, 3.5, 1.5, GRN);
  // Giant green T-Rex hood surrounding corgi face!
  fg.circle(23.5, 23, 14.5, GRN);
  // Cute zig-zag white dino hood teeth rim
  for (let tx = 14; tx <= 30; tx += 4) fg.poly([[tx, 11.5], [tx + 2, 14.8], [tx + 4, 11.5]], WHT);
  // Orange-and-cream corgi face peeking happily out!
  fg.ellipse(23.5, 25, 10.5, 9, ORG);
  fg.ellipse(23.5, 28.8, 7.6, 4.8, WHT);
  fg.stamp(16, 21.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(26.5, 21.5, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22, 26, 3.5, 2.3, 1, INK);
  fg.set(22.5, 26, WHT);
  fg.arc(21, 29, 2.2, 1.5, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 29, 2.2, 1.5, 0.1, Math.PI - 0.25, INK);
  // Playful dino eyes on top corners of hood
  fg.circle(13.5, 13.5, 2, WHT);
  fg.set(13.5, 13.5, INK);
  fg.circle(33.5, 13.5, 2, WHT);
  fg.set(33.5, 13.5, INK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildFrogPug(): StarterPixelArt {
  // 0: Lily Sky, 1: Frog Lime, 2: Pug Fawn, 3: Cheek Pink, 4: Eye White, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(167, 243, 208), // #a7f3d0
    rgb(34, 197, 94),   // #22c55e
    rgb(245, 185, 113), // #f5b971
    rgb(244, 114, 182), // #f472b6
    rgb(248, 250, 252), // #f8fafc
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, GRN = 1, FWN = 2, PNK = 3, WHT = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 5, SPARKLE_SM, { '#': WHT });
  bg.stamp(41, 5, SPARKLE_SM, { '#': WHT });
  bg.ellipse(23.5, 45, 22, 5, GRN);
  bg.circle(5, 43, 2, PNK);
  bg.circle(42, 43, 2, PNK);

  const fg = new PixelCanvas();
  // Frog hoodie body
  fg.ellipse(23.5, 42, 13, 8, GRN);
  fg.ellipse(23.5, 42.5, 7, 6, WHT);
  // Big goofy round frog eyes perched on top of hoodie!
  fg.circle(14, 10.5, 5.2, GRN);
  fg.circle(33, 10.5, 5.2, GRN);
  fg.circle(14, 10.5, 3.0, WHT);
  fg.circle(33, 10.5, 3.0, WHT);
  fg.circle(14.5, 10.5, 1.5, INK);
  fg.circle(32.5, 10.5, 1.5, INK);
  // Green frog hood framing squishy pug face!
  fg.circle(23.5, 24.5, 14.5, GRN);
  fg.ellipse(23.5, 26, 10.8, 8.8, FWN);
  fg.ellipse(23.5, 29.8, 5.6, 3.8, INK);
  fg.ellipse(14.8, 28, 1.9, 1.2, PNK);
  fg.ellipse(32.2, 28, 1.9, 1.2, PNK);
  fg.stamp(16, 22, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(26.8, 22, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22, 26.8, 3.5, 2.2, 0.9, FWN);
  fg.set(22.5, 26.8, WHT);
  fg.arc(21, 29.8, 2.2, 1.4, 0.25, Math.PI - 0.1, FWN);
  fg.arc(26, 29.8, 2.2, 1.4, 0.1, Math.PI - 0.25, FWN);
  fg.roundRect(22, 30.8, 3.5, 2.4, 1, PNK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildSharkHusky(): StarterPixelArt {
  // 0: Deep Ocean, 1: Shark Blue, 2: Husky Ice, 3: White Teeth, 4: Coral Blush, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(14, 116, 144),  // #0e7490
    rgb(56, 189, 248),  // #38bdf8
    rgb(148, 163, 184), // #94a3b8
    rgb(248, 250, 252), // #f8fafc
    rgb(251, 113, 133), // #fb7185
    rgb(15, 23, 42),    // #0f172a
  ];
  const SEA = 0, SHK = 1, GRY = 2, WHT = 3, CRL = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SEA);
  bg.stamp(3, 6, BUBBLE_SM, { '#': SHK, W: WHT });
  bg.stamp(39, 10, BUBBLE_SM, { '#': SHK, W: WHT });
  bg.stamp(5, 28, BUBBLE_SM, { '#': SHK, W: WHT });
  bg.stamp(3, 17, HEART_SM, { '#': CRL });
  bg.stamp(40, 22, HEART_SM, { '#': CRL });
  bg.rect(0, 44, 48, 4, SHK);

  const fg = new PixelCanvas();
  // Iconic shark dorsal fin on top of hood!
  fg.poly([[19, 14], [24, 3], [30, 14]], SHK);
  // Shark flipper sleeves + onesie belly
  fg.rotEllipse(8, 36, 5.5, 3.2, -0.45, SHK);
  fg.rotEllipse(39, 36, 5.5, 3.2, 0.45, SHK);
  fg.ellipse(23.5, 42, 12.8, 8.2, SHK);
  fg.ellipse(23.5, 42.5, 7, 6.2, WHT);
  // Round shark costume hood with cute zig-zag teeth!
  fg.circle(23.5, 24.5, 14.5, SHK);
  for (let tx = 14; tx <= 30; tx += 4) fg.poly([[tx, 12], [tx + 2, 15.5], [tx + 4, 12]], WHT);
  // Sweet gray-and-white Husky peeking out!
  fg.ellipse(23.5, 25.5, 10.6, 8.8, GRY);
  fg.ellipse(23.5, 29, 7.8, 5, WHT);
  fg.ellipse(15.2, 27.5, 1.8, 1.1, CRL);
  fg.ellipse(31.8, 27.5, 1.8, 1.1, CRL);
  fg.stamp(16, 22, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(26.8, 22, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22, 26.2, 3.5, 2.3, 1, INK);
  fg.set(22.5, 26.2, WHT);
  fg.arc(21, 29.2, 2.2, 1.4, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 29.2, 2.2, 1.4, 0.1, Math.PI - 0.25, INK);
  fg.roundRect(22, 30.2, 3.4, 2.5, 1, CRL);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildUnicornPoodle(): StarterPixelArt {
  // 0: Lavender Sky, 1: Pearl White, 2: Cotton Pink, 3: Horn Gold, 4: Aqua Mane, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(167, 139, 250), // #a78bfa
    rgb(248, 250, 252), // #f8fafc
    rgb(244, 114, 182), // #f472b6
    rgb(250, 204, 21),  // #facc15
    rgb(45, 212, 191),  // #2dd4bf
    rgb(30, 27, 75),    // #1e1b4b
  ];
  const SKY = 0, WHT = 1, PNK = 2, GLD = 3, AQU = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 4, SPARKLE_LG, { '#': WHT });
  bg.stamp(3, 21, HEART_SM, { '#': PNK });
  bg.stamp(41, 21, SPARKLE_SM, { '#': AQU });
  // Pastel rainbow floor stripe
  bg.rect(0, 42, 48, 2, PNK);
  bg.rect(0, 44, 48, 2, GLD);
  bg.rect(0, 46, 48, 2, AQU);

  const fg = new PixelCanvas();
  // Golden spiral unicorn horn right on top of hood!
  fg.poly([[20, 14], [23.5, 2], [27, 14]], GLD);
  fg.line(21, 11, 26, 10, WHT);
  fg.line(22, 7.5, 25, 6.8, WHT);
  // Pastel rainbow mane puffs flanking hood
  fg.circle(13, 14, 4.2, AQU);
  fg.circle(34, 14, 4.2, PNK);
  fg.circle(9, 21, 3.8, PNK);
  fg.circle(38, 21, 3.8, AQU);
  // White unicorn onesie hood & body
  fg.ellipse(23.5, 42, 12.5, 7.8, WHT);
  fg.circle(23.5, 25.5, 13.5, WHT);
  // Cotton-pink poodle face peeking out!
  fg.ellipse(23.5, 26.5, 10.2, 8.2, PNK);
  fg.ellipse(23.5, 30, 6.8, 4.2, WHT);
  fg.stamp(16, 23, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(26.8, 23, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22, 27.2, 3.5, 2.3, 1, INK);
  fg.set(22.5, 27.2, WHT);
  fg.arc(21, 30.2, 2.2, 1.4, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 30.2, 2.2, 1.4, 0.1, Math.PI - 0.25, INK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildPumpkinBeagle(): StarterPixelArt {
  // 0: Twilight Purple, 1: Pumpkin Orange, 2: Stem Green, 3: Cream Face, 4: Glow Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(88, 28, 135),   // #581c87
    rgb(249, 115, 22),  // #f97316
    rgb(34, 197, 94),   // #22c55e
    rgb(255, 251, 235), // #fffbeb
    rgb(250, 204, 21),  // #facc15
    rgb(23, 21, 39),    // #171527
  ];
  const PRP = 0, ORG = 1, GRN = 2, CRM = 3, GLD = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PRP);
  bg.stamp(2, 4, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 5, SPARKLE_SM, { '#': CRM });
  bg.circle(40, 14, 4, GLD);
  bg.circle(41.8, 12.8, 3.6, PRP);
  bg.rect(0, 44, 48, 4, GRN);

  const fg = new PixelCanvas();
  // Cute green pumpkin stem & curly leaf resting snugly on top of pumpkin!
  fg.roundRect(21.5, 10.5, 4, 7.5, 1.2, GRN);
  fg.rotEllipse(16.5, 16, 5.2, 2.4, -0.35, GRN);
  // Plump ribbed orange pumpkin costume body!
  fg.ellipse(23.5, 31, 16.5, 14.2, ORG);
  fg.arc(16, 31, 4, 13, Math.PI * 0.65, Math.PI * 1.35, INK);
  fg.arc(31, 31, 4, 13, -Math.PI * 0.35, Math.PI * 0.35, INK);
  // Sweet cream-and-gold Beagle face peeking out of pumpkin costume!
  fg.rotEllipse(13, 28, 3.5, 6.8, 0.25, INK);
  fg.rotEllipse(34, 28, 3.5, 6.8, -0.25, INK);
  fg.ellipse(23.5, 26.5, 10, 8.2, CRM);
  fg.ellipse(15.5, 28.5, 1.8, 1.2, ORG);
  fg.ellipse(31.5, 28.5, 1.8, 1.2, ORG);
  fg.stamp(16, 23, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(26.8, 23, EYE_5X5, { '#': INK, W: CRM });
  fg.roundRect(22, 27.5, 3.5, 2.3, 1, INK);
  fg.set(22.5, 27.5, CRM);
  fg.arc(21, 30.5, 2.2, 1.4, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 30.5, 2.2, 1.4, 0.1, Math.PI - 0.25, INK);
  // Tiny cute collar bow at chin
  fg.rect(19, 36.5, 9, 2, GLD);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildPandaShiba(): StarterPixelArt {
  // 0: Bamboo Mint, 1: Panda White, 2: Shiba Amber, 3: Cheek Pink, 4: Bamboo Green, 5: Panda Black
  const palette: readonly RawRgb[] = [
    rgb(110, 231, 183), // #6ee7b7
    rgb(248, 250, 252), // #f8fafc
    rgb(245, 158, 11),  // #f59e0b
    rgb(244, 114, 182), // #f472b6
    rgb(21, 128, 61),   // #15803d
    rgb(23, 21, 35),    // #171523
  ];
  const MNT = 0, WHT = 1, AMB = 2, PNK = 3, GRN = 4, BLK = 5;

  const bg = new PixelCanvas();
  bg.fill(MNT);
  // Fresh green bamboo stalks framing panda pup!
  bg.rect(2, 0, 3, 48, GRN);
  bg.rect(43, 0, 3, 48, GRN);
  for (const by of [12, 26, 38]) {
    bg.rect(2, by, 3, 1, MNT);
    bg.rect(43, by, 3, 1, MNT);
  }
  bg.stamp(7, 6, SPARKLE_SM, { '#': WHT });
  bg.stamp(36, 6, HEART_SM, { '#': PNK });
  bg.stamp(6, 20, HEART_SM, { '#': PNK });
  bg.stamp(36, 28, HEART_SM, { '#': PNK });

  const fg = new PixelCanvas();
  // Round black panda ears on top of white panda hood!
  fg.circle(13, 12.5, 4.5, BLK);
  fg.circle(34, 12.5, 4.5, BLK);
  // Black-and-white panda onesie body
  fg.ellipse(23.5, 42, 13, 8, BLK);
  fg.ellipse(23.5, 42.5, 7.2, 6.2, WHT);
  // Fluffy white panda hood
  fg.circle(23.5, 25, 13.8, WHT);
  // Sweet Shiba face peeking happily out!
  fg.ellipse(23.5, 26, 10.2, 8.2, AMB);
  fg.ellipse(23.5, 29.8, 7.2, 4.6, WHT);
  fg.ellipse(15.2, 27.8, 1.8, 1.1, PNK);
  fg.ellipse(31.8, 27.8, 1.8, 1.1, PNK);
  fg.stamp(16, 22.5, EYE_5X5, { '#': BLK, W: WHT });
  fg.stamp(26.8, 22.5, EYE_5X5, { '#': BLK, W: WHT });
  fg.roundRect(22, 26.8, 3.5, 2.3, 1, BLK);
  fg.set(22.5, 26.8, WHT);
  fg.arc(21, 29.8, 2.2, 1.5, 0.25, Math.PI - 0.1, BLK);
  fg.arc(26, 29.8, 2.2, 1.5, 0.1, Math.PI - 0.25, BLK);

  fg.addOuterOutline(BLK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

// ============================================================================
// PLAYFUL PUPPIES (6 Puppies — rolling, tumbling & waving paws!)
// ============================================================================

export function buildBellyCorgi(): StarterPixelArt {
  // 0: Sunny Grass, 1: Corgi Orange, 2: Cream Belly, 3: Pink Tongue/Pads, 4: Daisy Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(34, 197, 94),   // #22c55e
    rgb(249, 115, 22),  // #f97316
    rgb(255, 247, 237), // #fff7ed
    rgb(244, 114, 182), // #f472b6
    rgb(250, 204, 21),  // #facc15
    rgb(23, 21, 59),    // #17153b
  ];
  const GRN = 0, ORG = 1, CRM = 2, PNK = 3, GLD = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(GRN);
  // Motion swooshes showing pup rolling over on sunny grass!
  bg.arc(23.5, 25, 19.5, 16, Math.PI * 0.85, Math.PI * 1.15, CRM, 1);
  bg.arc(23.5, 25, 19.5, 16, -Math.PI * 0.15, Math.PI * 0.15, CRM, 1);
  bg.stamp(2, 4, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 4, HEART_SM, { '#': PNK });
  bg.stamp(40, 36, HEART_SM, { '#': PNK });
  bg.stamp(2, 30, SPARKLE_LG, { '#': GLD });
  bg.stamp(40, 14, SPARKLE_LG, { '#': GLD });
  bg.stamp(27, 4, SPARKLE_SM, { '#': GLD });
  bg.circle(6, 40, 2.2, CRM);
  bg.set(6, 40, GLD);
  bg.circle(41, 40, 2.2, CRM);
  bg.set(41, 40, GLD);
  // Crisp sunny border trim along bottom so multiple colors start exposed
  bg.rect(0, 45, 48, 3, GLD);
  bg.rect(0, 46, 48, 2, CRM);

  const fg = new PixelCanvas();
  // Rolled upside-down on back — fluffy round orange body & big cream belly!
  fg.rotEllipse(24, 27, 13.5, 9.5, -0.22, ORG);
  fg.rotEllipse(25, 27, 9, 6.2, -0.22, CRM);
  // All 4 adorable corgi paws kicked straight up in the air with pink paw pads!
  const paws: ReadonlyArray<readonly [number, number]> = [
    [13, 17], [21, 14], [29, 34], [36, 30],
  ];
  for (const [px, py] of paws) {
    fg.circle(px, py, 3.2, CRM);
    fg.set(px, py, PNK);
  }
  // Happy tilted corgi head rolled sideways!
  fg.rotEllipse(16.5, 25.5, 8.2, 7.2, -0.35, ORG);
  fg.poly([[8, 25], [3, 17], [11, 19]], ORG);
  fg.poly([[15, 32], [11, 40], [19, 35]], ORG);
  fg.ellipse(15.5, 26.5, 5.2, 4.2, CRM);
  fg.stamp(13.5, 21.5, EYE_5X5, { '#': INK, W: CRM });
  fg.set(17, 24.5, INK);
  fg.roundRect(14, 27.5, 3, 2.6, 1, PNK);
  // Curly fluffy tail wagging at right end!
  fg.circle(38, 21, 3.5, CRM);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildBallRetriever(): StarterPixelArt {
  // 0: Sky Blue, 1: Golden Pup, 2: Tennis Lime, 3: Cream, 4: Coral Tongue, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(56, 189, 248),  // #38bdf8
    rgb(245, 158, 11),  // #f59e0b
    rgb(163, 230, 53),  // #a3e635
    rgb(255, 251, 235), // #fffbeb
    rgb(244, 63, 94),   // #f43f5e
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, GLD = 1, LME = 2, CRM = 3, CRL = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, CLOUD_SM, { '#': CRM });
  bg.rect(0, 41, 48, 7, LME);
  bg.rect(0, 41, 48, 1, CRM);
  // Swooshing tumble lines!
  bg.arc(20, 26, 15, 13, Math.PI * 0.75, Math.PI * 1.25, CRM, 1);
  bg.stamp(38, 4, SPARKLE_SM, { '#': CRM });
  bg.stamp(38, 12, HEART_SM, { '#': CRL });
  bg.stamp(3, 18, HEART_SM, { '#': CRL });

  const fg = new PixelCanvas();
  // Bouncing lime tennis ball with white curved seam!
  fg.circle(38, 30, 5.2, LME);
  fg.arc(38, 30, 4.2, 4.2, -0.8, 0.8, CRM, 1);
  // Tumbling playful golden retriever body leaning toward ball!
  fg.rotEllipse(19, 29, 10.5, 7.2, 0.35, GLD);
  fg.rotEllipse(10, 21, 4.5, 2.5, -0.45, GLD); // wagging tail
  // Playful front paws pouncing at tennis ball
  fg.roundRect(26, 31, 6, 3.6, 1.5, CRM);
  fg.roundRect(12, 34, 6, 3.8, 1.5, CRM);
  // Head tilted joyfully chasing ball!
  fg.ellipse(25, 20, 8.8, 7.6, GLD);
  fg.rotEllipse(16.5, 19.5, 3.4, 6.2, 0.55, GLD);
  fg.ellipse(27.5, 22, 5.5, 3.8, CRM);
  fg.stamp(22, 16, EYE_5X5, { '#': INK, W: CRM });
  fg.set(29.5, 20.5, INK);
  fg.roundRect(27.5, 23, 3.2, 2.8, 1, CRL);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildLeafBeagle(): StarterPixelArt {
  // 0: Autumn Cream, 1: Leaf Orange, 2: Crimson Leaf, 3: Beagle Brown, 4: Gold Leaf, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(254, 243, 199), // #fef3c7
    rgb(249, 115, 22),  // #f97316
    rgb(220, 38, 38),   // #dc2626
    rgb(146, 64, 14),   // #92400e
    rgb(250, 204, 21),  // #facc15
    rgb(23, 21, 39),    // #171527
  ];
  const CRM = 0, ORG = 1, RED = 2, BRN = 3, GLD = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(CRM);
  // Swirling falling autumn leaves!
  bg.stamp(3, 5, LEAF_SM, { '#': ORG });
  bg.stamp(39, 6, LEAF_SM, { '#': RED });
  bg.stamp(2, 23, LEAF_SM, { '#': GLD });
  bg.stamp(40, 22, LEAF_SM, { '#': ORG });
  bg.rect(0, 41, 48, 7, ORG);
  for (let x = 2; x < 48; x += 6) bg.circle(x, 42, 2.8, x % 12 === 2 ? RED : GLD);

  const fg = new PixelCanvas();
  // Beagle rolled happily sideways in giant pile of leaves!
  fg.rotEllipse(23, 29, 12.5, 8.2, 0.25, ORG);
  fg.rotEllipse(23, 29, 7.5, 5.2, 0.25, CRM);
  // Tiny brown paws kicking in the air!
  fg.circle(13, 21, 3, CRM);
  fg.circle(23, 19, 3, CRM);
  fg.circle(32, 35, 3, CRM);
  // Tilted smiling beagle head
  fg.ellipse(29, 22, 8.2, 7.4, BRN);
  fg.ellipse(30, 24.5, 5.2, 4, CRM);
  fg.rotEllipse(22.5, 22.5, 3.2, 6, 0.4, INK);
  fg.stamp(27, 18.5, EYE_5X5, { '#': INK, W: CRM });
  fg.set(33, 23, INK);
  fg.roundRect(30.5, 25, 3, 2.6, 1, RED);
  // Swirling leaf perched on pup's nose!
  bg.stamp(36, 15, LEAF_SM, { '#': GLD });

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildBubblePoodle(): StarterPixelArt {
  // 0: Bath Teal, 1: Cotton Pink, 2: Bubble White, 3: Foam Blue, 4: Duck Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(20, 184, 166),  // #14b8a6
    rgb(244, 114, 182), // #f472b6
    rgb(248, 250, 252), // #f8fafc
    rgb(125, 211, 252), // #7dd3fc
    rgb(250, 204, 21),  // #facc15
    rgb(23, 21, 59),    // #17153b
  ];
  const TEL = 0, PNK = 1, WHT = 2, BLU = 3, GLD = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(TEL);
  // Floating shiny soap bubbles everywhere!
  bg.stamp(2, 4, BUBBLE_SM, { '#': BLU, W: WHT });
  bg.stamp(39, 5, BUBBLE_SM, { '#': BLU, W: WHT });
  bg.stamp(4, 22, BUBBLE_SM, { '#': BLU, W: WHT });
  bg.stamp(40, 24, BUBBLE_SM, { '#': BLU, W: WHT });
  bg.stamp(20, 3, SPARKLE_SM, { '#': WHT });
  bg.rect(0, 42, 48, 6, WHT);
  for (let x = 2; x < 48; x += 6) bg.circle(x, 42, 3.2, WHT);

  const fg = new PixelCanvas();
  // Cute little yellow rubber ducky peeking beside rolling pup!
  fg.circle(40, 38, 4, GLD);
  fg.circle(40, 33, 2.8, GLD);
  fg.set(43, 33, PNK);
  fg.set(41, 32, INK);
  // Somersaulting cotton-pink fluffy poodle curled in a joyous ball!
  for (const [bx, by, br] of [[15, 28, 6], [22, 22, 6.5], [29, 28, 6], [22, 33, 6]]) {
    fg.circle(bx, by, br, PNK);
  }
  // Cute fluffy paws waving out from tumble!
  fg.circle(10, 21, 3, WHT);
  fg.circle(34, 21, 3, WHT);
  // Upside-down laughing poodle face in the center!
  fg.ellipse(22, 27, 7.6, 6.2, WHT);
  fg.stamp(17.5, 23.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(23.5, 23.5, EYE_5X5, { '#': INK, W: WHT });
  fg.set(22, 28.5, INK);
  fg.roundRect(20.5, 29.5, 3, 2.2, 1, PNK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildYarnFrenchie(): StarterPixelArt {
  // 0: Cozy Cream, 1: Frenchie Purple, 2: Yarn Pink, 3: Yarn Gold, 4: Mint Rug, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(254, 243, 199), // #fef3c7
    rgb(147, 51, 234),  // #9333ea
    rgb(244, 114, 182), // #f472b6
    rgb(250, 204, 21),  // #facc15
    rgb(45, 212, 191),  // #2dd4bf
    rgb(30, 27, 75),    // #1e1b4b
  ];
  const CRM = 0, PRP = 1, PNK = 2, GLD = 3, MNT = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(CRM);
  bg.rect(0, 41, 48, 7, MNT);
  bg.rect(0, 41, 48, 1, GLD);
  // Loopy tangled yarn strands flying across room!
  bg.arc(24, 22, 18, 15, Math.PI * 0.9, Math.PI * 1.4, PNK, 1);
  bg.arc(24, 22, 18, 15, -Math.PI * 0.3, Math.PI * 0.2, GLD, 1);
  bg.stamp(3, 5, HEART_SM, { '#': PNK });
  bg.stamp(41, 6, SPARKLE_SM, { '#': GLD });

  const fg = new PixelCanvas();
  // Big bouncing pink yarn ball with crisscross wraps!
  fg.circle(36, 33, 6.2, PNK);
  fg.line(31, 31, 41, 35, CRM);
  fg.line(32, 36, 40, 29, GLD);
  // Frenchie rolled on back batting at the yarn ball!
  fg.rotEllipse(19, 30, 10.5, 7.2, -0.25, PRP);
  fg.rotEllipse(20, 30, 6.2, 4.4, -0.25, CRM);
  // Paws reaching up toward yarn!
  fg.roundRect(26, 28, 5, 3.2, 1.4, PRP);
  fg.roundRect(12, 21, 5, 3.2, 1.4, PRP);
  // Bat-eared smiling tilted head
  fg.ellipse(15.5, 22, 7.6, 6.8, PRP);
  fg.rotEllipse(9, 15, 3, 5, -0.35, PRP);
  fg.rotEllipse(20, 13, 3, 5, 0.25, PRP);
  fg.ellipse(15.5, 24, 4.8, 3.2, CRM);
  fg.stamp(11.5, 19.5, EYE_5X5, { '#': INK, W: CRM });
  fg.set(16.5, 22.8, INK);
  fg.roundRect(14, 24.5, 3, 2.2, 1, PNK);
  // Playful yarn strand wrapped over pup belly
  fg.line(22, 29, 31, 33, GLD, 1);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildSnowSamoyed(): StarterPixelArt {
  // 0: Winter Sky, 1: Snow White, 2: Ice Blue, 3: Scarf Red, 4: Berry Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(67, 56, 202),   // #4338ca
    rgb(248, 250, 252), // #f8fafc
    rgb(56, 189, 248),  // #38bdf8
    rgb(239, 68, 68),   // #ef4444
    rgb(244, 114, 182), // #f472b6
    rgb(15, 23, 42),    // #0f172a
  ];
  const SKY = 0, WHT = 1, ICE = 2, RED = 3, PNK = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, SNOWFLAKE_SM, { '#': WHT });
  bg.stamp(41, 4, SNOWFLAKE_SM, { '#': ICE });
  bg.stamp(3, 20, SPARKLE_SM, { '#': ICE });
  bg.stamp(41, 20, SPARKLE_SM, { '#': WHT });
  bg.stamp(2, 12, HEART_SM, { '#': PNK });
  bg.stamp(40, 12, HEART_SM, { '#': PNK });
  // Rolling snowy hill bottom
  bg.rect(0, 39, 48, 9, WHT);
  bg.ellipse(12, 41, 14, 4, WHT);
  bg.ellipse(38, 41, 14, 4, WHT);
  bg.rect(0, 45, 48, 3, ICE);

  const fg = new PixelCanvas();
  // Giant rolling snowball with cute fluffy Samoyed tumbling out!
  fg.circle(23.5, 28, 12.2, WHT);
  fg.arc(23.5, 28, 10.5, 10.5, Math.PI * 0.7, Math.PI * 1.2, ICE, 1);
  // Fluttering crimson winter scarf trailing behind tumble!
  fg.poly([[11, 24], [3, 20], [5, 25], [11, 28]], RED);
  fg.poly([[10, 27], [3, 28], [4, 32], [11, 30]], RED);
  // Cute Samoyed ears & joyful face tilted inside snowball!
  fg.poly([[16, 17], [15, 9], [20, 14]], WHT);
  fg.poly([[30, 17], [32, 9], [27, 14]], WHT);
  fg.ellipse(24.5, 23.5, 8.8, 7.6, WHT);
  fg.ellipse(18.5, 25, 1.8, 1.1, PNK);
  fg.ellipse(30.5, 25, 1.8, 1.1, PNK);
  fg.stamp(18, 20.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(26.2, 20.5, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(23, 24.5, 3.4, 2.2, 1, INK);
  fg.set(23.5, 24.5, WHT);
  fg.arc(22.5, 27.2, 2.0, 1.4, 0.2, Math.PI - 0.1, INK);
  fg.arc(26.5, 27.2, 2.0, 1.4, 0.1, Math.PI - 0.2, INK);
  fg.roundRect(23, 28, 3.2, 2.4, 1, PNK);
  // Waving paws sticking out!
  fg.circle(13, 35, 3, WHT);
  fg.circle(34, 35, 3, WHT);
  fg.set(13, 35, PNK);
  fg.set(34, 35, PNK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

// ============================================================================
// SLEEPY PUPPIES (6 Cozy Sleeping / Yawning Puppies)
// ============================================================================

export function buildNapCorgi(): StarterPixelArt {
  // 0: Twilight Violet, 1: Corgi Orange, 2: Cream Pillow, 3: Star Gold, 4: Sleepy Pink, 5: Night Ink
  const palette: readonly RawRgb[] = [
    rgb(109, 40, 217),  // #6d28d9
    rgb(249, 115, 22),  // #f97316
    rgb(255, 247, 237), // #fff7ed
    rgb(250, 204, 21),  // #facc15
    rgb(244, 114, 182), // #f472b6
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, ORG = 1, CRM = 2, GLD = 3, PNK = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  // Crescent moon & floating cozy Zzzs!
  bg.circle(39, 8.5, 4.8, GLD);
  bg.circle(41.2, 7.2, 4.2, SKY);
  bg.stamp(7, 8, ZZZ_SM, { '#': CRM });
  bg.stamp(13, 4, ZZZ_SM, { '#': GLD });
  bg.stamp(40, 21, SPARKLE_SM, { '#': CRM });
  bg.stamp(4, 20, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, INK);

  const fg = new PixelCanvas();
  // Giant fluffy cloud pillow beneath snoozing corgi
  fg.roundRect(4, 31, 40, 13, 5.5, CRM);
  fg.circle(9, 34, 4, CRM);
  fg.circle(39, 34, 4, CRM);
  fg.line(8, 41, 40, 41, PNK);

  // Curled-up sleeping corgi body & tucked fluffy tail
  fg.ellipse(26, 31, 12.2, 7.6, ORG);
  fg.circle(37, 27, 4.2, CRM); // curled fluffy corgi tail
  fg.ellipse(28, 35, 6.2, 3.2, CRM); // tucked paw

  // Sleeping corgi head resting peacefully on front paws!
  fg.poly([[11, 27], [6, 17], [14, 20]], ORG);
  fg.poly([[23, 23], [27, 14], [29, 23]], ORG);
  fg.ellipse(19.5, 27.5, 9.5, 7.6, ORG);
  fg.ellipse(19.5, 31, 6.5, 4, CRM);
  // Peaceful closed sleeping eyes `u  u`
  fg.arc(15.5, 27.2, 2.2, 1.5, 0.15, Math.PI - 0.15, INK, 2);
  fg.arc(23.5, 27.2, 2.2, 1.5, 0.15, Math.PI - 0.15, INK, 2);
  fg.ellipse(12.5, 29.8, 1.7, 1.1, PNK);
  fg.ellipse(26.5, 29.8, 1.7, 1.1, PNK);
  fg.roundRect(18, 29, 3.2, 2, 0.8, INK);
  fg.arc(19.5, 31.8, 1.8, 1.2, 0.2, Math.PI - 0.2, INK);
  // Front paws tucked snugly under chin
  fg.roundRect(12, 34, 6, 3.6, 1.5, CRM);
  fg.roundRect(21, 34, 6, 3.6, 1.5, CRM);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildBlanketPoodle(): StarterPixelArt {
  // 0: Bedroom Indigo, 1: Cotton Pink, 2: Cream Sheet, 3: Quilt Gold, 4: Quilt Cyan, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(67, 56, 202),   // #4338ca
    rgb(244, 114, 182), // #f472b6
    rgb(248, 250, 252), // #f8fafc
    rgb(250, 204, 21),  // #facc15
    rgb(56, 189, 248),  // #38bdf8
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, PNK = 1, WHT = 2, GLD = 3, CYN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(6, 7, ZZZ_SM, { '#': WHT });
  bg.stamp(12, 3, ZZZ_SM, { '#': GLD });
  bg.stamp(38, 6, SPARKLE_LG, { '#': GLD });
  bg.stamp(39, 17, SPARKLE_SM, { '#': CYN });
  bg.stamp(4, 19, SPARKLE_SM, { '#': WHT });

  const fg = new PixelCanvas();
  // Headboard pillow behind sleepy poodle
  fg.roundRect(6, 17, 36, 15, 5, WHT);

  // Fluffy pink cloud ears & top-knot resting on pillow!
  for (const [cx, cy, r] of [[12, 23, 4.4], [35, 23, 4.4], [18, 15, 3.8], [23.5, 13.5, 4.4], [29, 15, 3.8]]) {
    fg.circle(cx, cy, r, PNK);
  }
  fg.ellipse(23.5, 23, 10.6, 8.2, PNK);
  fg.ellipse(23.5, 26.5, 6.2, 3.8, WHT);
  // Peaceful closed sleeping eyes
  fg.arc(19, 22.8, 2.3, 1.6, 0.15, Math.PI - 0.15, INK, 2);
  fg.arc(28, 22.8, 2.3, 1.6, 0.15, Math.PI - 0.15, INK, 2);
  fg.roundRect(22, 24.5, 3.2, 2, 0.8, INK);
  fg.arc(23.5, 27.2, 1.8, 1.2, 0.2, Math.PI - 0.2, INK);

  // Cozy striped patchwork quilt tucked right up under chin!
  fg.roundRect(5, 30, 38, 15, 4, CYN);
  fg.rect(5, 30, 38, 3.5, WHT);
  for (let x = 7; x < 41; x += 8) {
    fg.rect(x, 34.5, 4, 4.5, GLD);
    fg.rect(x + 4, 39.5, 4, 4.5, PNK);
  }
  // Tiny fluffy paws resting on folded blanket edge
  fg.circle(16, 30, 2.8, PNK);
  fg.circle(31, 30, 2.8, PNK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildYawnPug(): StarterPixelArt {
  // 0: Dusk Teal, 1: Pug Fawn, 2: Pajama Blue, 3: Cream White, 4: Yawn Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(15, 118, 110),  // #0f766e
    rgb(245, 185, 113), // #f5b971
    rgb(56, 189, 248),  // #38bdf8
    rgb(248, 250, 252), // #f8fafc
    rgb(244, 114, 182), // #f472b6
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, FWN = 1, BLU = 2, WHT = 3, PNK = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(6, 7, ZZZ_SM, { '#': WHT });
  bg.stamp(38, 6, SPARKLE_LG, { '#': BLU });
  bg.stamp(4, 21, SPARKLE_SM, { '#': WHT });
  bg.stamp(40, 20, HEART_SM, { '#': PNK });
  bg.rect(0, 44, 48, 4, WHT);

  const fg = new PixelCanvas();
  // Striped sky-blue bedtime pajamas body!
  fg.ellipse(23.5, 42, 13, 8.2, BLU);
  for (let x = 14; x < 34; x += 5) fg.rect(x, 36, 2, 10, WHT);
  fg.roundRect(14, 34.5, 19, 3, 1.2, WHT);

  // Folded dark pug ears
  fg.poly([[11, 18], [6, 24], [10, 29], [14, 22]], INK);
  fg.poly([[36, 18], [41, 24], [37, 29], [33, 22]], INK);
  // Squishy drowsy pug head
  fg.ellipse(23.5, 24, 12.6, 10.6, FWN);
  // Cute sleepy squinted eyes (`>  <`) during big yawn!
  fg.line(14, 20, 18, 22, INK, 2);
  fg.line(18, 22, 14, 24, INK, 2);
  fg.line(33, 20, 29, 22, INK, 2);
  fg.line(29, 22, 33, 24, INK, 2);
  fg.ellipse(13, 26.5, 2, 1.3, PNK);
  fg.ellipse(34, 26.5, 2, 1.3, PNK);
  //Velvety pug muzzle with big wide cozy bedtime YAWN!
  fg.ellipse(23.5, 29.2, 6.8, 5, INK);
  fg.roundRect(22, 24.5, 3.5, 2.2, 0.9, FWN);
  fg.ellipse(23.5, 29.8, 4.2, 3.6, PNK);
  fg.set(23.5, 27.5, WHT); // tiny cute yawn tooth!
  // Cute sleep cap peeking on top of head
  fg.poly([[15, 15], [23.5, 5], [32, 15]], BLU);
  fg.roundRect(14, 13.5, 19, 2.6, 1.2, WHT);
  fg.circle(23.5, 4.8, 2, WHT);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildMoonHusky(): StarterPixelArt {
  // 0: Twilight Indigo, 1: Moon Gold, 2: Husky Ice, 3: Snow White, 4: Nebula Violet, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(55, 48, 163),   // #3730a3
    rgb(250, 204, 21),  // #facc15
    rgb(56, 189, 248),  // #38bdf8
    rgb(248, 250, 252), // #f8fafc
    rgb(147, 51, 234),  // #9333ea
    rgb(15, 12, 32),    // #0f0c20
  ];
  const SKY = 0, GLD = 1, ICE = 2, WHT = 3, VLT = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  // Twinkling night stars & soft purple dream cloud
  bg.stamp(4, 5, SPARKLE_LG, { '#': WHT });
  bg.stamp(38, 6, ZZZ_SM, { '#': GLD });
  bg.stamp(32, 10, ZZZ_SM, { '#': WHT });
  bg.stamp(5, 36, CLOUD_SM, { '#': VLT });
  bg.stamp(34, 38, CLOUD_SM, { '#': VLT });
  bg.set(16, 4, GLD);
  bg.set(27, 5, WHT);
  bg.set(42, 24, ICE);

  const fg = new PixelCanvas();
  // Giant glowing golden crescent moon cradle!
  fg.circle(23.5, 24.5, 15.8, GLD);
  fg.circle(29, 20.5, 13.0, SKY);
  // Fluffy husky fast asleep curled snugly inside the crescent moon!
  fg.ellipse(22.5, 28, 9.8, 6.2, ICE);
  fg.ellipse(22.5, 30.2, 6.2, 3.6, WHT);
  fg.circle(31, 26, 3.8, WHT); // fluffy curled husky tail
  // Husky head tucked calmly on crescent rim
  fg.poly([[11, 23], [9, 13], [15, 16]], ICE);
  fg.poly([[22, 21], [23, 12], [27, 17]], ICE);
  fg.ellipse(18, 23.5, 7.6, 6.6, ICE);
  fg.ellipse(18, 26.2, 5.2, 3.6, WHT);
  // Closed peacefully sleeping eyes
  fg.arc(14.5, 23.2, 1.9, 1.3, 0.15, Math.PI - 0.15, INK, 2);
  fg.arc(21.2, 23.2, 1.9, 1.3, 0.15, Math.PI - 0.15, INK, 2);
  fg.set(18, 25, INK);
  fg.arc(18, 27.2, 1.6, 1.1, 0.2, Math.PI - 0.2, INK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildBasketBeagle(): StarterPixelArt {
  // 0: Warm Cream, 1: Basket Gold, 2: Beagle Brown, 3: Cushion Mint, 4: Dream Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(254, 243, 199), // #fef3c7
    rgb(245, 158, 11),  // #f59e0b
    rgb(146, 64, 14),   // #92400e
    rgb(45, 212, 191),  // #2dd4bf
    rgb(244, 114, 182), // #f472b6
    rgb(23, 21, 59),    // #17153b
  ];
  const CRM = 0, GLD = 1, BRN = 2, MNT = 3, PNK = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(CRM);
  bg.stamp(6, 7, ZZZ_SM, { '#': MNT });
  bg.stamp(12, 3, ZZZ_SM, { '#': GLD });
  bg.stamp(38, 6, HEART_SM, { '#': PNK });
  bg.stamp(3, 18, HEART_SM, { '#': PNK });
  bg.stamp(40, 20, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, MNT);

  const fg = new PixelCanvas();
  // Plush mint cushion inside cozy woven basket!
  fg.ellipse(23.5, 29, 15.5, 6.2, MNT);
  // Warm woven dog basket base with crisscross weave lines
  fg.poly([[7, 29], [40, 29], [36, 43], [11, 43]], GLD);
  for (let x = 12; x <= 35; x += 5) fg.line(x, 30, x - 2, 42, BRN);
  for (let y = 34; y <= 40; y += 4) fg.line(9, y, 38, y, BRN);
  fg.roundRect(6, 27.5, 35, 3.8, 1.8, BRN);

  // Floppy-eared Beagle snoozing inside basket with ears draped over rim!
  fg.rotEllipse(11.5, 28, 4.2, 8.8, 0.35, BRN);
  fg.rotEllipse(35.5, 28, 4.2, 8.8, -0.35, BRN);
  fg.ellipse(23.5, 24, 10.6, 8.2, GLD);
  fg.ellipse(23.5, 27.5, 7, 4.2, CRM);
  // Peaceful closed sleeping eyes
  fg.arc(19, 23.2, 2.2, 1.5, 0.15, Math.PI - 0.15, INK, 2);
  fg.arc(28, 23.2, 2.2, 1.5, 0.15, Math.PI - 0.15, INK, 2);
  fg.ellipse(15.5, 25.8, 1.8, 1.1, PNK);
  fg.ellipse(31.5, 25.8, 1.8, 1.1, PNK);
  fg.roundRect(22, 25.5, 3.4, 2, 0.8, INK);
  fg.arc(23.5, 28, 1.8, 1.2, 0.2, Math.PI - 0.2, INK);
  // Little paws draped lazily over basket rim!
  fg.roundRect(14, 27.2, 5.2, 3.8, 1.5, CRM);
  fg.roundRect(28, 27.2, 5.2, 3.8, 1.5, CRM);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildTeddyShiba(): StarterPixelArt {
  // 0: Soft Lavender, 1: Shiba Amber, 2: Cream White, 3: Teddy Brown, 4: Sleepy Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(167, 139, 250), // #a78bfa
    rgb(245, 158, 11),  // #f59e0b
    rgb(255, 251, 235), // #fffbeb
    rgb(146, 64, 14),   // #92400e
    rgb(244, 114, 182), // #f472b6
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, AMB = 1, CRM = 2, BRN = 3, PNK = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(5, 7, ZZZ_SM, { '#': CRM });
  bg.stamp(11, 3, ZZZ_SM, { '#': AMB });
  bg.stamp(38, 6, HEART_SM, { '#': PNK });
  bg.stamp(3, 19, HEART_SM, { '#': PNK });
  bg.stamp(40, 19, SPARKLE_SM, { '#': CRM });

  const fg = new PixelCanvas();
  // Cozy cream cloud pillow underneath Shiba + teddy bear
  fg.roundRect(4, 33, 40, 12, 5, CRM);
  fg.circle(8, 35, 3.5, CRM);
  fg.circle(40, 35, 3.5, CRM);

  // Cute tiny brown teddy bear plushie being cuddled on the right!
  fg.circle(31, 25, 2.2, BRN);
  fg.circle(38, 25, 2.2, BRN);
  fg.circle(34.5, 29, 4.4, BRN);
  fg.ellipse(34.5, 36, 4.8, 5, BRN);
  fg.ellipse(34.5, 30.2, 2.4, 1.8, CRM);
  fg.set(33, 28.2, INK);
  fg.set(36, 28.2, INK);
  fg.set(34.5, 29.8, INK);

  // Shiba Inu sleeping peacefully hugging teddy bear!
  fg.ellipse(19.5, 34, 10.5, 7, AMB);
  fg.roundRect(24, 32, 8.5, 4.2, 1.6, CRM); // hugging arm around teddy!
  fg.poly([[10, 22], [8, 12], [14, 14]], AMB);
  fg.poly([[27, 22], [29, 12], [23, 14]], AMB);
  fg.ellipse(18.5, 24.5, 10.2, 8.2, AMB);
  fg.ellipse(18.5, 28, 6.8, 4.2, CRM);
  // Peaceful closed sleeping eyes
  fg.arc(14.5, 24, 2.2, 1.5, 0.15, Math.PI - 0.15, INK, 2);
  fg.arc(22.5, 24, 2.2, 1.5, 0.15, Math.PI - 0.15, INK, 2);
  fg.ellipse(11.5, 26.8, 1.7, 1.1, PNK);
  fg.ellipse(25.5, 26.8, 1.7, 1.1, PNK);
  fg.roundRect(17, 26.2, 3.2, 2, 0.8, INK);
  fg.arc(18.5, 28.8, 1.8, 1.2, 0.2, Math.PI - 0.2, INK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

// ============================================================================
// ICE CREAM PUPPIES (6 Puppies eating or sitting in/on ice cream!)
// ============================================================================

export function buildConeCorgi(): StarterPixelArt {
  // 0: Periwinkle Sky, 1: Dalmatian White, 2: Waffle Orange, 3: Berry Pink, 4: Mint Scoop, 5: Spot Ink
  const palette: readonly RawRgb[] = [
    rgb(99, 102, 241),  // #6366f1
    rgb(248, 250, 252), // #f8fafc
    rgb(249, 115, 22),  // #f97316
    rgb(244, 114, 182), // #f472b6
    rgb(52, 211, 153),  // #34d399
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, WHT = 1, ORG = 2, PNK = 3, MNT = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, SPARKLE_LG, { '#': WHT });
  bg.stamp(40, 4, HEART_SM, { '#': PNK });
  bg.stamp(4, 28, HEART_SM, { '#': MNT });
  bg.stamp(40, 28, SPARKLE_SM, { '#': ORG });
  bg.stamp(4, 36, SPARKLE_SM, { '#': ORG });
  bg.stamp(39, 36, HEART_SM, { '#': MNT });
  bg.rect(0, 44, 48, 4, WHT);

  const fg = new PixelCanvas();
  // Front-facing spotted white Dalmatian body & shoulders
  fg.ellipse(23.5, 35.2, 11.4, 8.8, WHT);
  // Subtle shoulder spots kept clean of paws and waffle cone
  fg.circle(14.5, 30.2, 1.3, INK);
  fg.circle(32.8, 30.4, 1.4, INK);
  fg.circle(15.2, 41.2, 1.1, INK);
  fg.circle(31.8, 41.0, 1.2, INK);
  // Pink collar band peeking behind top scoop
  fg.rect(15, 24.5, 17, 2.6, PNK);

  // Floppy Dalmatian ears (classic asymmetric dark left ear + spotted white right ear)
  fg.rotEllipse(10.5, 18.2, 4.4, 7.2, 0.25, INK);
  fg.rotEllipse(36.5, 18.2, 4.4, 7.2, -0.25, WHT);
  fg.circle(37.6, 20.8, 2.0, INK);
  fg.circle(36.3, 14.5, 1.2, INK);

  // Round white Dalmatian head & clean spots spaced away from eyes
  fg.ellipse(23.5, 15.5, 11.4, 8.8, WHT);
  fg.circle(17.5, 8.3, 1.4, INK);
  fg.circle(26.5, 8.2, 1.2, INK);
  fg.stamp(15, 12, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(28, 12, EYE_5X5, { '#': INK, W: WHT });
  fg.ellipse(15.2, 18.6, 1.9, 1.1, PNK);
  fg.ellipse(31.8, 18.6, 1.9, 1.1, PNK);
  fg.roundRect(21.8, 17.0, 3.6, 2.2, 1.0, INK);
  fg.set(22.5, 17.0, WHT);
  fg.arc(21.2, 20.2, 2.0, 1.2, 0.15, Math.PI - 0.1, INK);
  fg.arc(25.8, 20.2, 2.0, 1.2, 0.1, Math.PI - 0.15, INK);

  fg.addOuterOutline(INK);

  // Centered double-scoop waffle cone outlined cleanly over the white chest
  const cone = new PixelCanvas();
  cone.poly([[16, 33], [31, 33], [23.5, 44.5]], ORG);
  cone.line(19.2, 35.5, 25.4, 40.5, INK);
  cone.line(27.8, 35.5, 21.6, 40.5, INK);
  // Bottom berry-pink scoop with scalloped edge & sprinkles
  cone.ellipse(23.5, 31.2, 6.8, 3.9, PNK);
  cone.circle(18.2, 32.8, 1.8, PNK);
  cone.circle(23.5, 33.2, 1.9, PNK);
  cone.circle(28.8, 32.8, 1.8, PNK);
  cone.set(20, 30.8, WHT);
  cone.set(26.5, 31.0, MNT);
  cone.set(23, 32.4, ORG);
  // Top mint scoop (contrasts with pink tongue!) & sprinkles
  cone.ellipse(23.5, 25.8, 5.7, 4.1, MNT);
  cone.circle(19.3, 27.2, 1.6, MNT);
  cone.circle(23.5, 27.7, 1.8, MNT);
  cone.circle(27.7, 27.2, 1.6, MNT);
  cone.set(20.4, 25.4, WHT);
  cone.set(26.6, 25.0, PNK);
  cone.set(22.5, 27.0, ORG);
  cone.addOuterOutline(INK);
  fg.blit(cone);

  // Happy pink tongue licking down onto the top mint scoop
  const tongue = new PixelCanvas();
  tongue.ellipse(23.5, 22.6, 2.2, 2.6, PNK);
  tongue.addOuterOutline(INK);
  fg.blit(tongue);

  // Both front paws hugging the sides of the waffle cone
  const paws = new PixelCanvas();
  paws.ellipse(15.8, 36.2, 3.1, 2.4, WHT);
  paws.ellipse(31.2, 36.2, 3.1, 2.4, WHT);
  paws.addOuterOutline(INK);
  paws.line(17.3, 35.6, 17.3, 37.3, INK);
  paws.line(29.7, 35.6, 29.7, 37.3, INK);
  fg.blit(paws);

  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildSwirlPoodle(): StarterPixelArt {
  // 0: Pastel Sky, 1: Cotton Pink, 2: Waffle Gold, 3: Vanilla Cream, 4: Cherry Red, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(125, 211, 252), // #7dd3fc
    rgb(244, 114, 182), // #f472b6
    rgb(245, 158, 11),  // #f59e0b
    rgb(255, 251, 235), // #fffbeb
    rgb(225, 29, 72),   // #e11d48
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, PNK = 1, GLD = 2, CRM = 3, RED = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, SPARKLE_LG, { '#': CRM });
  bg.stamp(41, 4, HEART_SM, { '#': RED });
  bg.stamp(4, 34, HEART_SM, { '#': RED });
  bg.stamp(3, 21, HEART_SM, { '#': PNK });
  bg.stamp(41, 21, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, PNK);

  const fg = new PixelCanvas();
  // Tall crispy waffle cone!
  fg.poly([[12, 27], [35, 27], [23.5, 45]], GLD);
  fg.line(16, 29, 28, 37, INK);
  fg.line(31, 29, 19, 37, INK);
  fg.line(20, 39, 27, 39, INK);

  // Fluffy pink Poodle ears & cheeks popping out of cone!
  for (const [cx, cy] of [[11, 22], [10, 26], [36, 22], [37, 26]]) fg.circle(cx, cy, 4.2, PNK);
  fg.ellipse(23.5, 22.5, 11, 8.8, PNK);
  fg.ellipse(23.5, 26.2, 6.8, 4.2, CRM);
  fg.stamp(15.2, 18.8, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(27.5, 18.8, EYE_5X5, { '#': INK, W: CRM });
  fg.roundRect(22, 23.2, 3.4, 2.2, 0.9, INK);
  fg.set(22.5, 23.2, CRM);
  fg.arc(21, 26.2, 2.2, 1.5, 0.2, Math.PI - 0.1, INK);
  fg.arc(26, 26.2, 2.2, 1.5, 0.1, Math.PI - 0.2, INK);

  // Tall swirling vanilla soft-serve crown perched right on Poodle's head!
  fg.ellipse(23.5, 14, 9.8, 3.8, CRM);
  fg.ellipse(23.5, 10, 7.2, 3.4, CRM);
  fg.poly([[19, 9], [23.5, 2.5], [28, 9]], CRM);
  fg.set(20, 14, PNK);
  fg.set(27, 13.5, RED);
  fg.set(23, 9.5, GLD);
  fg.circle(23.5, 6.5, 2.0, RED); // cherry jewel on swirl!

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildPopsicleShiba(): StarterPixelArt {
  // 0: Fresh Mint, 1: Shiba Amber, 2: Cream White, 3: Pop Crimson, 4: Pop Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(110, 231, 183), // #6ee7b7
    rgb(245, 158, 11),  // #f59e0b
    rgb(255, 251, 235), // #fffbeb
    rgb(225, 29, 72),   // #e11d48
    rgb(244, 114, 182), // #f472b6
    rgb(23, 21, 59),    // #17153b
  ];
  const MNT = 0, AMB = 1, CRM = 2, RED = 3, PNK = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(MNT);
  bg.stamp(2, 4, SPARKLE_LG, { '#': CRM });
  bg.stamp(40, 4, HEART_SM, { '#': RED });
  bg.stamp(3, 22, SPARKLE_SM, { '#': AMB });
  bg.rect(0, 44, 48, 4, CRM);

  const fg = new PixelCanvas();
  // Happy Shiba Inu on left holding & licking a giant striped popsicle!
  fg.poly([[7, 20], [5, 8], [12, 10], [15, 16]], AMB);
  fg.poly([[23, 20], [25, 8], [18, 10], [16, 16]], AMB);
  fg.ellipse(16, 36.5, 10.5, 8.2, AMB);
  fg.ellipse(17, 37, 5, 5.8, CRM);
  fg.ellipse(15.5, 24.5, 10.2, 8.8, AMB);
  fg.ellipse(16.5, 28, 6.8, 4.4, CRM);
  fg.stamp(11.8, 21, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(19.5, 21, EYE_5X5, { '#': INK, W: CRM });
  fg.set(17.5, 25.8, INK);
  // Happy licking tongue stretching to popsicle!
  fg.line(18.5, 28.5, 28, 25, PNK, 3);
  fg.circle(28.5, 24.8, 1.9, PNK);

  // Giant striped strawberry-and-cream popsicle on wooden stick!
  fg.roundRect(32.5, 31, 4, 12, 1.2, AMB);
  fg.roundRect(28, 10, 13, 22, 6, RED);
  fg.rect(28, 18, 13, 5, PNK);
  fg.rect(28, 23, 13, 4, CRM);
  fg.line(31, 13, 31, 20, CRM, 1);
  // Paw hugging popsicle stick!
  fg.circle(31, 35, 3.0, CRM);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildSplitDachshund(): StarterPixelArt {
  // 0: Soft Sky, 1: Banana Gold, 2: Cream White, 3: Berry Pink, 4: Choco Brown, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(56, 189, 248),  // #38bdf8
    rgb(250, 204, 21),  // #facc15
    rgb(255, 251, 235), // #fffbeb
    rgb(244, 114, 182), // #f472b6
    rgb(146, 64, 14),   // #92400e
    rgb(23, 21, 59),    // #17153b
  ];
  const SKY = 0, GLD = 1, CRM = 2, PNK = 3, BRN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 4, HEART_SM, { '#': PNK });
  bg.stamp(3, 20, SPARKLE_SM, { '#': CRM });
  bg.stamp(41, 20, SPARKLE_SM, { '#': CRM });
  bg.rect(0, 44, 48, 4, CRM);

  const fg = new PixelCanvas();
  // Classic yellow banana-split boat dish with 3 scoops!
  fg.circle(13, 32, 6, PNK);
  fg.circle(23.5, 31, 6.2, CRM);
  fg.circle(34, 32, 6, BRN);
  // Banana halves flanking scoops
  fg.rotEllipse(8, 34, 3, 7, -0.35, GLD);
  fg.rotEllipse(39, 34, 3, 7, 0.35, GLD);
  // Classic scalloped cream boat dish
  fg.poly([[6, 35], [41, 35], [35, 43], [12, 43]], CRM);
  fg.rect(10, 38, 27, 2, PNK);

  // Silky Dachshund perched happily right on top of the banana split!
  fg.rotEllipse(11.5, 22.5, 4.5, 8.8, 0.28, BRN);
  fg.rotEllipse(35.5, 22.5, 4.5, 8.8, -0.28, BRN);
  fg.ellipse(23.5, 20.5, 11.2, 8.6, BRN);
  fg.ellipse(23.5, 24.2, 7.6, 4.6, CRM);
  fg.stamp(15.5, 17, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(27.5, 17, EYE_5X5, { '#': INK, W: CRM });
  fg.roundRect(22, 21.5, 3.6, 2.4, 1, INK);
  fg.set(22.5, 21.5, CRM);
  fg.arc(21, 24.5, 2.2, 1.5, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 24.5, 2.2, 1.5, 0.1, Math.PI - 0.25, INK);
  // Whipped cream swirl & cherry-pink topping on head
  fg.circle(23.5, 10, 3.2, CRM);
  fg.circle(23.5, 7.2, 2.2, PNK);
  fg.set(22.5, 6.5, CRM);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildSandwichPug(): StarterPixelArt {
  // 0: Soft Sky, 1: Cookie Brown, 2: Cream Filling, 3: Pug Fawn, 4: Cheek Pink, 5: Choco Ink
  const palette: readonly RawRgb[] = [
    rgb(56, 189, 248),  // #38bdf8
    rgb(146, 64, 14),   // #92400e
    rgb(255, 251, 235), // #fffbeb
    rgb(245, 185, 113), // #f5b971
    rgb(244, 114, 182), // #f472b6
    rgb(23, 21, 39),    // #171527
  ];
  const SKY = 0, BRN = 1, CRM = 2, FWN = 3, PNK = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(2, 4, SPARKLE_LG, { '#': CRM });
  bg.stamp(41, 4, HEART_SM, { '#': PNK });
  bg.stamp(2, 21, SPARKLE_SM, { '#': CRM });
  bg.stamp(41, 21, SPARKLE_SM, { '#': CRM });
  bg.rect(0, 44, 48, 4, CRM);

  const fg = new PixelCanvas();
  // Giant chocolate-cookie ice-cream sandwich bottom & top wafers!
  fg.roundRect(6, 33, 36, 9, 3, BRN);
  fg.roundRect(6, 14, 36, 8, 3, BRN);
  // Cookie dimples & chips
  for (const [cx, cy] of [[12, 17], [20, 18], [28, 17], [35, 18], [13, 37], [22, 38], [32, 37]]) {
    fg.circle(cx, cy, 1.3, INK);
  }
  // Thick fluffy vanilla ice-cream filling band between cookies!
  fg.rect(7, 21, 34, 13, CRM);

  // Cute squishy Pug peeking happily right out of the creamy ice-cream center!
  fg.poly([[12, 22], [8, 28], [11.5, 31], [14, 25]], INK);
  fg.poly([[35, 22], [39, 28], [35.5, 31], [33, 25]], INK);
  fg.ellipse(23.5, 27, 10.6, 8.2, FWN);
  fg.ellipse(23.5, 30.8, 5.6, 3.6, INK);
  fg.ellipse(14.8, 28.5, 1.9, 1.2, PNK);
  fg.ellipse(32.2, 28.5, 1.9, 1.2, PNK);
  fg.stamp(16, 23, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(26.8, 23, EYE_5X5, { '#': INK, W: CRM });
  fg.roundRect(22, 27.6, 3.5, 2.2, 0.9, FWN);
  fg.set(22.5, 27.6, CRM);
  fg.arc(21, 30.5, 2.2, 1.4, 0.2, Math.PI - 0.1, FWN);
  fg.arc(26, 30.5, 2.2, 1.4, 0.1, Math.PI - 0.2, FWN);
  fg.roundRect(22, 31.5, 3.4, 2.5, 1, PNK);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}

export function buildMintchipFrenchie(): StarterPixelArt {
  // 0: Berry Pink, 1: Mint Chip, 2: Frenchie Purple, 3: Cream Cup, 4: Choco Brown, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(244, 114, 182), // #f472b6
    rgb(110, 231, 183), // #6ee7b7
    rgb(147, 51, 234),  // #9333ea
    rgb(255, 251, 235), // #fffbeb
    rgb(146, 64, 14),   // #92400e
    rgb(23, 21, 59),    // #17153b
  ];
  const PNK = 0, MNT = 1, PRP = 2, CRM = 3, BRN = 4, INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PNK);
  bg.stamp(2, 4, SPARKLE_LG, { '#': CRM });
  bg.stamp(41, 4, HEART_SM, { '#': MNT });
  bg.stamp(3, 21, SPARKLE_SM, { '#': CRM });
  bg.rect(0, 44, 48, 4, CRM);

  const fg = new PixelCanvas();
  // Crispy chocolate wafer roll stick sticking out right side of sundae!
  fg.line(33, 26, 42, 7, BRN, 4);
  fg.line(34, 24, 41, 9, CRM, 1);

  // Sundae cup dish
  fg.poly([[10, 29], [37, 29], [33, 44], [14, 44]], CRM);
  fg.rect(12, 34, 23, 3, PNK);
  fg.stamp(21, 37, HEART_SM, { '#': MNT });

  // Piled-high mint chocolate-chip scoops!
  for (const [mx, my] of [[15, 29], [23.5, 28], [32, 29]]) fg.circle(mx, my, 5.8, MNT);
  // Crisp chocolate chips!
  for (const [cx, cy] of [[13, 29], [18, 27], [24, 29], [29, 27], [34, 30]]) fg.circle(cx, cy, 1.3, BRN);

  // Bat-eared purple Frenchie perched right in the mint-chip ice cream!
  fg.rotEllipse(13, 12, 4.2, 6.8, -0.25, PRP);
  fg.rotEllipse(34, 12, 4.2, 6.8, 0.25, PRP);
  fg.rotEllipse(13.5, 12.5, 2.2, 4.5, -0.25, PNK);
  fg.rotEllipse(33.5, 12.5, 2.2, 4.5, 0.25, PNK);
  fg.roundRect(13, 12, 21, 15.5, 6.5, PRP);
  fg.ellipse(23.5, 22.5, 7.6, 4.4, CRM);
  fg.stamp(15.8, 16.5, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(26.8, 16.5, EYE_5X5, { '#': INK, W: CRM });
  fg.roundRect(22, 20.8, 3.5, 2.2, 0.9, INK);
  fg.set(22.5, 20.8, CRM);
  fg.arc(21, 23.8, 2.2, 1.4, 0.2, Math.PI - 0.1, INK);
  fg.arc(26, 23.8, 2.2, 1.4, 0.1, Math.PI - 0.2, INK);
  // Mint-chip dollop on Frenchie's forehead!
  fg.circle(23.5, 9.5, 2.8, MNT);
  fg.set(23.5, 9.5, BRN);

  fg.addOuterOutline(INK);
  bg.blit(fg);
  return { width: GRID_SIZE, height: GRID_SIZE, palette, rgba: bg.toRgba(palette) };
}
