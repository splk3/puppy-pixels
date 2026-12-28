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
// VALENTINE'S PUPPIES (6 joyful puppies surrounded by floating hearts!)
// ============================================================================

function drawHeart(
  canvas: PixelCanvas,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: number,
): void {
  const lobeR = rx * 0.56;
  canvas.circle(cx - rx * 0.44, cy - ry * 0.34, lobeR, color);
  canvas.circle(cx + rx * 0.44, cy - ry * 0.34, lobeR, color);
  canvas.poly(
    [
      [cx - rx * 0.98, cy - ry * 0.14],
      [cx + rx * 0.98, cy - ry * 0.14],
      [cx, cy + ry * 0.96],
    ],
    color,
  );
}

export function buildCupidCorgi(): StarterPixelArt {
  // 0: Dreamy Sky, 1: Corgi Orange, 2: Cloud White, 3: Heart Crimson, 4: Halo Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(56, 189, 248), // #38bdf8
    rgb(249, 115, 22), // #f97316
    rgb(255, 251, 235), // #fffbeb
    rgb(225, 29, 72), // #e11d48
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const SKY = 0,
    ORG = 1,
    WHT = 2,
    RED = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  // Surrounding floating crimson hearts & golden sparkles (kept inside x = 3..43)
  bg.stamp(3, 5, HEART_SM, { '#': RED });
  bg.stamp(39, 5, HEART_SM, { '#': RED });
  bg.stamp(4, 15, SPARKLE_LG, { '#': GLD });
  bg.stamp(39, 15, SPARKLE_LG, { '#': GLD });
  bg.stamp(3, 27, HEART_SM, { '#': RED });
  bg.stamp(40, 27, HEART_SM, { '#': RED });
  bg.stamp(4, 36, SPARKLE_SM, { '#': GLD });
  bg.stamp(39, 36, HEART_SM, { '#': RED });
  bg.rect(0, 44, 48, 4, GLD);

  const fg = new PixelCanvas();
  // Fluffy scalloped white Cupid angel wings fanning out from both shoulders!
  fg.rotEllipse(11.0, 28.5, 5.2, 3.0, -0.42, WHT);
  fg.rotEllipse(12.2, 32.5, 4.4, 2.4, -0.22, WHT);
  fg.rotEllipse(13.6, 35.8, 3.4, 2.0, -0.05, WHT);
  fg.rotEllipse(36.0, 28.5, 5.2, 3.0, 0.42, WHT);
  fg.rotEllipse(34.8, 32.5, 4.4, 2.4, 0.22, WHT);
  fg.rotEllipse(33.4, 35.8, 3.4, 2.0, 0.05, WHT);

  // Cute sitting Corgi body with fluffy white chest & tummy
  fg.ellipse(23.5, 36.2, 8.6, 8.0, ORG);
  fg.ellipse(23.5, 37.8, 5.2, 6.2, WHT);

  // Perky pointy Corgi ears with crimson inner ears
  fg.poly(
    [
      [14.2, 20.0],
      [12.0, 9.6],
      [19.2, 13.0],
      [20.2, 16.6],
    ],
    ORG,
  );
  fg.poly(
    [
      [32.8, 20.0],
      [35.0, 9.6],
      [27.8, 13.0],
      [26.8, 16.6],
    ],
    ORG,
  );
  fg.poly(
    [
      [15.2, 18.6],
      [13.8, 12.6],
      [18.2, 14.4],
    ],
    RED,
  );
  fg.poly(
    [
      [31.8, 18.6],
      [33.2, 12.6],
      [28.8, 14.4],
    ],
    RED,
  );

  // Joyful beaming Corgi head!
  fg.ellipse(23.5, 21.6, 9.8, 7.8, ORG);
  fg.poly(
    [
      [21.6, 14.8],
      [25.4, 14.8],
      [24.4, 20.2],
      [22.6, 20.2],
    ],
    WHT,
  );
  fg.ellipse(23.5, 24.4, 6.2, 3.7, WHT);
  fg.stamp(16.2, 17.8, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(26.0, 17.8, EYE_5X5, { '#': INK, W: WHT });
  fg.ellipse(15.6, 23.4, 1.9, 1.2, RED);
  fg.ellipse(31.4, 23.4, 1.9, 1.2, RED);
  fg.roundRect(21.9, 21.8, 3.2, 2.0, 0.9, INK);
  fg.set(22.5, 21.8, WHT);
  // Big happy open Corgi smile & pink-red tongue
  fg.arc(21.2, 24.6, 2.0, 1.2, 0.15, Math.PI - 0.1, INK);
  fg.arc(25.8, 24.6, 2.0, 1.2, 0.1, Math.PI - 0.15, INK);
  fg.roundRect(22.0, 25.4, 3.0, 2.6, 1.0, RED);
  fg.addOuterOutline(INK);

  // Glowing golden Cupid halo floating above the Corgi's head!
  const halo = new PixelCanvas();
  halo.arc(23.5, 6.6, 6.6, 2.0, 0, Math.PI * 2, GLD, 2.2);
  halo.addOuterOutline(INK);
  fg.blit(halo);

  // Cute Cupid arrow with crimson heart tip held diagonally across paws!
  const arrow = new PixelCanvas();
  arrow.line(13.5, 39.2, 32.8, 31.2, GLD, 2.4);
  // Feathers at bottom-left tail
  arrow.poly(
    [
      [12.5, 39.6],
      [10.2, 37.8],
      [13.4, 38.0],
    ],
    WHT,
  );
  arrow.poly(
    [
      [12.5, 39.6],
      [12.6, 42.2],
      [14.8, 40.2],
    ],
    WHT,
  );
  // Crimson heart arrowhead at upper-right
  drawHeart(arrow, 34.4, 30.8, 3.5, 3.2, RED);
  arrow.addOuterOutline(INK);
  fg.blit(arrow);

  // Little Corgi paws holding the arrow shaft
  const paws = new PixelCanvas();
  paws.ellipse(19.6, 36.2, 2.5, 2.0, WHT);
  paws.ellipse(27.2, 34.0, 2.5, 2.0, WHT);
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

export function buildLoveletterFrenchie(): StarterPixelArt {
  // 0: Twilight Violet, 1: Cream Fur, 2: Seal Crimson, 3: Sweet Pink, 4: Sparkle Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(124, 58, 237), // #7c3aed
    rgb(255, 251, 235), // #fffbeb
    rgb(225, 29, 72), // #e11d48
    rgb(244, 114, 182), // #f472b6
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const PRP = 0,
    CRM = 1,
    RED = 2,
    PNK = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PRP);
  // Shower of alternating red & pink hearts surrounding the Frenchie!
  bg.stamp(3, 5, HEART_SM, { '#': RED });
  bg.stamp(11, 3, HEART_SM, { '#': PNK });
  bg.stamp(32, 3, HEART_SM, { '#': PNK });
  bg.stamp(39, 5, HEART_SM, { '#': RED });
  bg.stamp(3, 18, HEART_SM, { '#': PNK });
  bg.stamp(40, 18, HEART_SM, { '#': PNK });
  bg.stamp(4, 28, SPARKLE_LG, { '#': GLD });
  bg.stamp(39, 28, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 37, HEART_SM, { '#': RED });
  bg.stamp(39, 37, HEART_SM, { '#': RED });
  bg.stamp(21, 3, SPARKLE_SM, { '#': GLD });
  bg.rect(0, 44, 48, 4, GLD);

  const fg = new PixelCanvas();
  // Happy cream French Bulldog body with cute pink Valentine neckerchief
  fg.ellipse(23.5, 36.2, 9.2, 8.2, CRM);
  fg.poly(
    [
      [15.6, 26.8],
      [31.4, 26.8],
      [23.5, 33.4],
    ],
    PNK,
  );

  // Tall bat-eared Frenchie ears with crimson inner ears
  fg.rotEllipse(13.0, 14.6, 4.2, 6.8, -0.24, CRM);
  fg.rotEllipse(34.0, 14.6, 4.2, 6.8, 0.24, CRM);
  fg.rotEllipse(13.4, 15.0, 2.0, 4.4, -0.24, RED);
  fg.rotEllipse(33.6, 15.0, 2.0, 4.4, 0.24, RED);

  // Round beaming Frenchie face
  fg.roundRect(13.5, 13.8, 20.0, 14.8, 6.6, CRM);
  fg.stamp(16.2, 17.6, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(26.0, 17.6, EYE_5X5, { '#': INK, W: CRM });
  fg.ellipse(15.2, 23.0, 2.0, 1.2, PNK);
  fg.ellipse(31.8, 23.0, 2.0, 1.2, PNK);
  fg.roundRect(21.9, 21.4, 3.2, 2.0, 0.9, INK);
  fg.set(22.5, 21.4, CRM);
  // Wide joyful smile & tiny red tongue
  fg.arc(21.1, 24.2, 2.0, 1.1, 0.15, Math.PI - 0.1, INK);
  fg.arc(25.9, 24.2, 2.0, 1.1, 0.1, Math.PI - 0.15, INK);
  fg.roundRect(22.1, 24.8, 2.8, 2.2, 0.9, RED);
  fg.addOuterOutline(INK);

  // Crisp wide cream love-letter envelope sealed with a bold crimson heart!
  const letter = new PixelCanvas();
  letter.roundRect(12.2, 30.2, 22.6, 13.0, 1.8, CRM);
  letter.addOuterOutline(INK);
  // Folded envelope V-flap lines
  letter.line(13.2, 31.2, 23.5, 37.6, INK, 1.3);
  letter.line(33.8, 31.2, 23.5, 37.6, INK, 1.3);
  // Bottom corner envelope creases
  letter.line(13.2, 42.2, 19.6, 37.2, INK, 1);
  letter.line(33.8, 42.2, 27.4, 37.2, INK, 1);
  // Plump crimson wax heart seal centered on the flap!
  drawHeart(letter, 23.5, 36.8, 3.6, 3.3, RED);
  letter.set(22.1, 35.6, CRM);
  fg.blit(letter);

  // Cute cream paws proudly gripping both sides of the love letter!
  const paws = new PixelCanvas();
  paws.ellipse(12.2, 36.2, 2.6, 2.2, CRM);
  paws.ellipse(34.8, 36.2, 2.6, 2.2, CRM);
  paws.addOuterOutline(INK);
  paws.line(11.6, 35.6, 12.8, 35.6, INK);
  paws.line(11.6, 37.0, 12.8, 37.0, INK);
  paws.line(34.2, 35.6, 35.4, 35.6, INK);
  paws.line(34.2, 37.0, 35.4, 37.0, INK);
  fg.blit(paws);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildChocoPug(): StarterPixelArt {
  // 0: Candy Mint, 1: Box Crimson, 2: Pug Tan, 3: Dark Chocolate, 4: Wrapper Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(45, 212, 191), // #2dd4bf
    rgb(225, 29, 72), // #e11d48
    rgb(234, 179, 128), // #eab380
    rgb(120, 53, 15), // #78350f
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const MNT = 0,
    RED = 1,
    TAN = 2,
    CHC = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(MNT);
  // Surrounding crimson hearts & golden sparkles
  bg.stamp(3, 5, HEART_SM, { '#': RED });
  bg.stamp(39, 5, HEART_SM, { '#': RED });
  bg.stamp(4, 16, SPARKLE_LG, { '#': GLD });
  bg.stamp(39, 16, SPARKLE_LG, { '#': GLD });
  bg.stamp(3, 27, HEART_SM, { '#': RED });
  bg.stamp(40, 27, HEART_SM, { '#': RED });
  bg.stamp(4, 37, SPARKLE_SM, { '#': GLD });
  bg.stamp(40, 37, HEART_SM, { '#': RED });
  // Rich dark chocolate bottom strip
  bg.rect(0, 44, 48, 4, CHC);

  const fg = new PixelCanvas();
  // Dark folded Pug ears flanking head
  fg.poly(
    [
      [13.4, 15.8],
      [9.2, 22.8],
      [13.4, 25.4],
      [16.0, 18.8],
    ],
    INK,
  );
  fg.poly(
    [
      [33.6, 15.8],
      [37.8, 22.8],
      [33.6, 25.4],
      [31.0, 18.8],
    ],
    INK,
  );

  // Beaming round tan Pug head peeking out of the heart-shaped chocolate box!
  fg.ellipse(23.5, 19.8, 9.8, 8.2, TAN);
  fg.ellipse(23.5, 23.0, 5.4, 3.3, INK);
  fg.line(21.2, 15.8, 25.8, 15.8, INK, 1);
  fg.stamp(16.0, 16.8, EYE_5X5, { '#': INK, W: GLD });
  fg.stamp(26.0, 16.8, EYE_5X5, { '#': INK, W: GLD });
  fg.ellipse(15.2, 22.0, 1.9, 1.1, RED);
  fg.ellipse(31.8, 22.0, 1.9, 1.1, RED);
  fg.roundRect(21.9, 20.6, 3.2, 1.9, 0.9, TAN);
  fg.set(22.5, 20.6, GLD);
  fg.arc(21.2, 23.2, 1.8, 1.0, 0.15, Math.PI - 0.1, TAN);
  fg.arc(25.8, 23.2, 1.8, 1.0, 0.1, Math.PI - 0.15, TAN);
  fg.roundRect(22.1, 23.8, 2.8, 2.6, 1.0, RED);
  fg.addOuterOutline(INK);

  // Cute festive red Valentine bow perched on top of the Pug's head!
  const bow = new PixelCanvas();
  bow.poly(
    [
      [18.0, 9.2],
      [23.2, 11.4],
      [18.0, 13.6],
    ],
    RED,
  );
  bow.poly(
    [
      [29.0, 9.2],
      [23.8, 11.4],
      [29.0, 13.6],
    ],
    RED,
  );
  bow.circle(23.5, 11.4, 2.0, GLD);
  bow.addOuterOutline(INK);
  fg.blit(bow);

  // Plump glossy dark-chocolate truffles peeking above the box rim on both sides!
  const truffles = new PixelCanvas();
  truffles.ellipse(14.0, 27.6, 3.8, 3.0, CHC);
  truffles.ellipse(33.0, 27.6, 3.8, 3.0, CHC);
  truffles.circle(13.0, 26.8, 1.0, GLD);
  truffles.circle(32.0, 26.8, 1.0, GLD);
  truffles.addOuterOutline(INK);
  fg.blit(truffles);

  // Big glossy crimson heart-shaped Valentine chocolate box trimmed in gold!
  const box = new PixelCanvas();
  drawHeart(box, 23.5, 35.6, 13.2, 9.6, GLD);
  drawHeart(box, 23.5, 35.8, 11.6, 8.2, RED);
  box.addOuterOutline(INK);
  // Subtle shiny heart gloss highlight on left lobe
  box.arc(17.5, 31.8, 2.2, 1.4, Math.PI, Math.PI * 1.65, GLD, 1.4);
  fg.blit(box);

  // Two cute tan Pug paws gripping the rim of the chocolate box!
  const paws = new PixelCanvas();
  paws.ellipse(18.0, 28.4, 2.9, 2.1, TAN);
  paws.ellipse(29.0, 28.4, 2.9, 2.1, TAN);
  paws.addOuterOutline(INK);
  paws.line(17.0, 29.0, 17.0, 30.0, INK);
  paws.line(19.0, 29.0, 19.0, 30.0, INK);
  paws.line(28.0, 29.0, 28.0, 30.0, INK);
  paws.line(30.0, 29.0, 30.0, 30.0, INK);
  fg.blit(paws);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildBalloonPoodle(): StarterPixelArt {
  // 0: Sky Blue, 1: Poodle White, 2: Balloon Red, 3: Balloon Pink, 4: Tag Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(37, 99, 235), // #2563eb
    rgb(248, 250, 252), // #f8fafc
    rgb(225, 29, 72), // #e11d48
    rgb(244, 114, 182), // #f472b6
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const BLU = 0,
    WHT = 1,
    RED = 2,
    PNK = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(BLU);
  // Extra floating hearts & golden sparkles framing the scene
  bg.stamp(21, 3, HEART_SM, { '#': PNK });
  bg.stamp(3, 21, HEART_SM, { '#': PNK });
  bg.stamp(40, 21, HEART_SM, { '#': RED });
  bg.stamp(4, 31, SPARKLE_LG, { '#': GLD });
  bg.stamp(39, 31, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 37, HEART_SM, { '#': RED });
  bg.stamp(39, 37, HEART_SM, { '#': PNK });
  bg.rect(0, 44, 48, 4, GLD);

  const fg = new PixelCanvas();
  // Curved balloon strings leading down to the Poodle's paws!
  fg.line(11.0, 17.5, 16.5, 34.5, INK, 1.3);
  fg.line(36.0, 17.5, 30.5, 34.5, INK, 1.3);

  // Two big glossy heart-shaped balloons floating above the Poodle!
  const bLeft = new PixelCanvas();
  drawHeart(bLeft, 10.6, 10.8, 6.2, 5.8, RED);
  bLeft.poly(
    [
      [9.6, 16.4],
      [11.6, 16.4],
      [10.6, 18.0],
    ],
    RED,
  );
  bLeft.addOuterOutline(INK);
  bLeft.arc(8.2, 8.8, 1.6, 1.2, Math.PI, Math.PI * 1.6, WHT, 1.3);
  fg.blit(bLeft);

  const bRight = new PixelCanvas();
  drawHeart(bRight, 36.4, 10.8, 6.2, 5.8, PNK);
  bRight.poly(
    [
      [35.4, 16.4],
      [37.4, 16.4],
      [36.4, 18.0],
    ],
    PNK,
  );
  bRight.addOuterOutline(INK);
  bRight.arc(34.0, 8.8, 1.6, 1.2, Math.PI, Math.PI * 1.6, WHT, 1.3);
  fg.blit(bRight);

  // Fluffy curly white Poodle sitting joyfully in the center!
  const pup = new PixelCanvas();
  // Fluffy cloud ears on both sides
  pup.circle(13.2, 24.4, 3.6, WHT);
  pup.circle(12.8, 28.8, 3.4, WHT);
  pup.circle(33.8, 24.4, 3.6, WHT);
  pup.circle(34.2, 28.8, 3.4, WHT);
  // Sitting fluffy body
  pup.ellipse(23.5, 36.6, 8.6, 7.6, WHT);
  pup.circle(16.8, 41.2, 3.2, WHT);
  pup.circle(30.2, 41.2, 3.2, WHT);
  // Curly cloud topknot puff on head
  pup.circle(19.0, 16.0, 3.4, WHT);
  pup.circle(23.5, 14.8, 4.0, WHT);
  pup.circle(28.0, 16.0, 3.4, WHT);
  pup.ellipse(23.5, 24.0, 9.2, 7.8, WHT);

  // Happy beaming Poodle face
  pup.stamp(16.6, 20.8, EYE_5X5, { '#': INK, W: WHT });
  pup.stamp(25.6, 20.8, EYE_5X5, { '#': INK, W: WHT });
  pup.ellipse(15.6, 26.2, 1.9, 1.1, PNK);
  pup.ellipse(31.4, 26.2, 1.9, 1.1, PNK);
  pup.roundRect(22.0, 24.6, 3.0, 1.9, 0.9, INK);
  pup.set(22.6, 24.6, WHT);
  pup.arc(21.4, 27.2, 1.8, 1.1, 0.15, Math.PI - 0.1, INK);
  pup.arc(25.6, 27.2, 1.8, 1.1, 0.1, Math.PI - 0.15, INK);
  pup.roundRect(22.2, 27.8, 2.6, 2.2, 0.9, RED);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Red Valentine collar with a shiny golden heart charm!
  const collar = new PixelCanvas();
  collar.arc(23.5, 29.2, 7.6, 2.8, 0.25, Math.PI - 0.25, RED, 2.6);
  drawHeart(collar, 23.5, 33.8, 2.8, 2.5, GLD);
  collar.addOuterOutline(INK);
  fg.blit(collar);

  // Cute white paws holding the balloon strings!
  const paws = new PixelCanvas();
  paws.ellipse(16.4, 34.8, 2.6, 2.1, WHT);
  paws.ellipse(30.6, 34.8, 2.6, 2.1, WHT);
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

export function buildHugShiba(): StarterPixelArt {
  // 0: Cozy Teal, 1: Shiba Orange, 2: Cream Mask, 3: Plush Crimson, 4: Pastel Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(15, 118, 110), // #0f766e
    rgb(234, 115, 36), // #ea7324
    rgb(255, 251, 235), // #fffbeb
    rgb(225, 29, 72), // #e11d48
    rgb(244, 114, 182), // #f472b6
    rgb(30, 27, 75), // #1e1b4b
  ];
  const TEL = 0,
    SHB = 1,
    CRM = 2,
    RED = 3,
    PNK = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(TEL);
  // Abundantly surrounded by crimson and pink floating hearts!
  bg.stamp(3, 5, HEART_SM, { '#': RED });
  bg.stamp(21, 3, HEART_SM, { '#': PNK });
  bg.stamp(39, 5, HEART_SM, { '#': RED });
  bg.stamp(4, 16, HEART_SM, { '#': PNK });
  bg.stamp(39, 16, HEART_SM, { '#': PNK });
  bg.stamp(3, 27, HEART_SM, { '#': RED });
  bg.stamp(40, 27, HEART_SM, { '#': RED });
  bg.stamp(4, 37, SPARKLE_SM, { '#': CRM });
  bg.stamp(39, 37, HEART_SM, { '#': PNK });
  bg.stamp(11, 4, SPARKLE_LG, { '#': CRM });
  bg.stamp(32, 4, SPARKLE_LG, { '#': CRM });
  bg.rect(0, 44, 48, 4, PNK);

  const fg = new PixelCanvas();
  // Cute Shiba Inu torso tucked right behind the plush heart pillow
  fg.ellipse(23.5, 35.6, 9.6, 8.6, SHB);

  // Perky triangular Shiba ears with cream inner triangles
  fg.poly(
    [
      [13.8, 19.6],
      [12.2, 9.8],
      [19.4, 13.0],
      [20.2, 16.4],
    ],
    SHB,
  );
  fg.poly(
    [
      [33.2, 19.6],
      [34.8, 9.8],
      [27.6, 13.0],
      [26.8, 16.4],
    ],
    SHB,
  );
  fg.poly(
    [
      [14.8, 18.2],
      [13.8, 12.8],
      [18.2, 14.4],
    ],
    CRM,
  );
  fg.poly(
    [
      [32.2, 18.2],
      [33.2, 12.8],
      [28.8, 14.4],
    ],
    CRM,
  );

  // Super happy round Shiba head with signature fluffy cream cheeks & eyebrows!
  fg.ellipse(23.5, 20.6, 10.6, 8.2, SHB);
  fg.ellipse(17.4, 24.4, 5.2, 4.0, CRM);
  fg.ellipse(29.6, 24.4, 5.2, 4.0, CRM);
  fg.ellipse(23.5, 24.8, 6.2, 3.8, CRM);
  // Signature tiny cream Shiba brow dots
  fg.circle(18.6, 15.6, 1.2, CRM);
  fg.circle(28.4, 15.6, 1.2, CRM);

  fg.stamp(16.2, 17.6, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(26.0, 17.6, EYE_5X5, { '#': INK, W: CRM });
  fg.ellipse(14.8, 22.8, 2.0, 1.2, PNK);
  fg.ellipse(32.2, 22.8, 2.0, 1.2, PNK);
  fg.roundRect(21.9, 21.8, 3.2, 2.0, 0.9, INK);
  fg.set(22.5, 21.8, CRM);
  // Big beaming Shiba grin & tiny crimson tongue
  fg.arc(21.1, 24.6, 2.0, 1.2, 0.15, Math.PI - 0.1, INK);
  fg.arc(25.9, 24.6, 2.0, 1.2, 0.1, Math.PI - 0.15, INK);
  fg.roundRect(22.1, 25.4, 2.8, 2.2, 0.9, RED);
  fg.addOuterOutline(INK);

  // Giant plump crimson plush heart pillow hugged tightly in front!
  const pillow = new PixelCanvas();
  drawHeart(pillow, 23.5, 35.8, 10.6, 9.0, RED);
  pillow.addOuterOutline(INK);
  // Cute curved cream shine highlight on upper-left plush lobe
  pillow.arc(18.4, 32.2, 2.4, 1.6, Math.PI, Math.PI * 1.65, CRM, 1.6);
  fg.blit(pillow);

  // Both warm orange Shiba paws with cream toes wrapping lovingly around the heart!
  const paws = new PixelCanvas();
  paws.rotEllipse(14.4, 34.8, 3.4, 2.3, 0.35, SHB);
  paws.rotEllipse(32.6, 34.8, 3.4, 2.3, -0.35, SHB);
  paws.circle(16.2, 35.6, 1.6, CRM);
  paws.circle(30.8, 35.6, 1.6, CRM);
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

export function buildBouquetGolden(): StarterPixelArt {
  // 0: Valentine Pink, 1: Golden Fur, 2: Cream Wrap, 3: Rose Crimson, 4: Leaf Green, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(236, 72, 153), // #ec4899
    rgb(245, 180, 48), // #f5b430
    rgb(255, 251, 235), // #fffbeb
    rgb(220, 38, 38), // #dc2626
    rgb(34, 197, 94), // #22c55e
    rgb(30, 27, 75), // #1e1b4b
  ];
  const PNK = 0,
    GLD = 1,
    CRM = 2,
    RED = 3,
    GRN = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PNK);
  // Floating crimson hearts & cream sparkles all around Sweetie Golden!
  bg.stamp(3, 5, HEART_SM, { '#': RED });
  bg.stamp(39, 5, HEART_SM, { '#': RED });
  bg.stamp(4, 16, SPARKLE_LG, { '#': CRM });
  bg.stamp(39, 16, SPARKLE_LG, { '#': CRM });
  bg.stamp(3, 27, HEART_SM, { '#': RED });
  bg.stamp(40, 27, HEART_SM, { '#': RED });
  bg.stamp(4, 37, HEART_SM, { '#': RED });
  bg.stamp(40, 37, SPARKLE_SM, { '#': CRM });
  bg.rect(0, 44, 48, 4, GRN);

  const fg = new PixelCanvas();
  // Cute headband with bouncy twin crimson heart boppers above the Golden's head!
  const boppers = new PixelCanvas();
  boppers.line(16.6, 14.0, 14.4, 8.6, INK, 1.5);
  boppers.line(26.4, 14.0, 28.6, 8.6, INK, 1.5);
  drawHeart(boppers, 14.0, 7.6, 3.0, 2.7, RED);
  drawHeart(boppers, 29.0, 7.6, 3.0, 2.7, RED);
  boppers.addOuterOutline(INK);
  boppers.set(12.8, 6.4, CRM);
  boppers.set(27.8, 6.4, CRM);
  fg.blit(boppers);

  // Sunny Golden Retriever body & floppy golden ears
  const pup = new PixelCanvas();
  pup.ellipse(21.5, 36.2, 9.0, 8.0, GLD);
  pup.ellipse(21.5, 37.8, 5.4, 6.0, CRM);
  pup.rotEllipse(10.0, 24.4, 4.0, 7.4, 0.25, GLD);
  pup.rotEllipse(33.0, 24.4, 4.0, 7.4, -0.25, GLD);
  pup.ellipse(21.5, 21.4, 9.4, 7.8, GLD);
  // Dark headband arc sitting across top of head
  pup.arc(21.5, 20.6, 8.8, 7.2, Math.PI * 1.15, Math.PI * 1.85, INK, 2.0);
  // Happy cream Golden muzzle & beaming grin
  pup.ellipse(21.5, 24.6, 6.0, 3.7, CRM);
  pup.stamp(14.6, 18.2, EYE_5X5, { '#': INK, W: CRM });
  pup.stamp(23.8, 18.2, EYE_5X5, { '#': INK, W: CRM });
  pup.ellipse(14.0, 23.8, 1.8, 1.1, RED);
  pup.ellipse(29.0, 23.8, 1.8, 1.1, RED);
  pup.roundRect(19.9, 22.2, 3.2, 2.0, 0.9, INK);
  pup.set(20.5, 22.2, CRM);
  pup.arc(19.3, 25.0, 1.9, 1.1, 0.15, Math.PI - 0.1, INK);
  pup.arc(23.7, 25.0, 1.9, 1.1, 0.1, Math.PI - 0.15, INK);
  pup.roundRect(20.1, 25.6, 2.8, 2.4, 1.0, RED);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Lush Valentine rose bouquet wrapped in crisp cream paper cone!
  const bouquet = new PixelCanvas();
  // Green rose leaves fanning behind the crimson roses
  bouquet.rotEllipse(30.4, 29.0, 2.2, 4.0, -0.7, GRN);
  bouquet.rotEllipse(38.6, 29.4, 2.2, 4.0, 0.7, GRN);
  bouquet.rotEllipse(34.6, 26.8, 2.2, 3.8, 0.0, GRN);
  // Three plump crimson Valentine roses
  bouquet.circle(31.8, 30.8, 3.0, RED);
  bouquet.circle(37.2, 31.2, 3.0, RED);
  bouquet.circle(34.6, 28.4, 3.2, RED);
  // Tiny spiral highlight dots inside the roses
  bouquet.set(31.0, 30.0, CRM);
  bouquet.set(36.4, 30.4, CRM);
  bouquet.set(33.8, 27.6, CRM);
  // Crisp cream paper cone wrap
  bouquet.poly(
    [
      [28.4, 32.8],
      [40.4, 32.8],
      [35.2, 43.2],
      [32.8, 43.2],
    ],
    CRM,
  );
  // Cute crimson ribbon tied around the paper bouquet cone!
  bouquet.rect(31.2, 37.8, 6.2, 2.0, RED);
  bouquet.addOuterOutline(INK);
  fg.blit(bouquet);

  // Golden paw happily hugging the rose bouquet!
  const paw = new PixelCanvas();
  paw.ellipse(29.8, 37.8, 2.8, 2.1, GLD);
  paw.addOuterOutline(INK);
  paw.line(29.0, 38.4, 29.0, 39.4, INK);
  paw.line(30.6, 38.4, 30.6, 39.4, INK);
  fg.blit(paw);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}
