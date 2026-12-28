import { GRID_SIZE } from '../types';
import {
  DAISY,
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
// EASTER PUPPIES (6 festive spring puppies dressed up for Easter!)
// ============================================================================

export function buildBunnyCorgi(): StarterPixelArt {
  // 0: Spring Sky, 1: Bunny White, 2: Corgi Orange, 3: Blossom Pink, 4: Meadow Green, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(14, 165, 233), // #0ea5e9
    rgb(255, 251, 235), // #fffbeb
    rgb(249, 115, 22), // #f97316
    rgb(244, 114, 182), // #f472b6
    rgb(34, 197, 94), // #22c55e
    rgb(30, 27, 75), // #1e1b4b
  ];
  const SKY = 0,
    WHT = 1,
    ORG = 2,
    PNK = 3,
    GRN = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);
  bg.stamp(3, 5, SPARKLE_LG, { '#': WHT });
  bg.stamp(39, 5, HEART_SM, { '#': PNK });
  bg.stamp(4, 21, HEART_SM, { '#': PNK });
  bg.stamp(40, 20, SPARKLE_LG, { '#': WHT });
  bg.stamp(4, 34, SPARKLE_SM, { '#': WHT });
  bg.stamp(40, 34, SPARKLE_SM, { '#': WHT });
  // Lush spring meadow strip at bottom
  bg.rect(0, 44, 48, 4, GRN);
  // Tiny grass tufts rising onto meadow edge (kept inside x = 3..44)
  bg.line(7, 43, 6, 41, GRN, 1);
  bg.line(8, 43, 9, 41, GRN, 1);
  bg.line(40, 43, 39, 41, GRN, 1);
  bg.line(41, 43, 42, 41, GRN, 1);

  const fg = new PixelCanvas();
  // Fluffy cotton bunny tail peeking out on left hip!
  fg.circle(11.8, 37.5, 4.2, WHT);
  fg.circle(10.8, 36.2, 2.2, WHT);

  // Plump white bunny onesie body
  fg.ellipse(23.0, 36.2, 9.8, 8.4, WHT);
  // Subtle cream bunny foot pads peeking at bottom
  fg.ellipse(17.5, 42.5, 3.6, 2.4, WHT);
  fg.ellipse(27.5, 42.5, 3.6, 2.4, WHT);

  // Tall perky white left bunny ear
  fg.rotEllipse(17.0, 9.2, 3.2, 7.6, -0.14, WHT);
  fg.rotEllipse(17.1, 9.4, 1.5, 4.9, -0.14, PNK);

  // Playful slightly bent right bunny ear for extra charm!
  fg.rotEllipse(28.4, 10.2, 3.2, 6.4, 0.24, WHT);
  fg.rotEllipse(28.3, 10.4, 1.5, 4.0, 0.24, PNK);
  fg.rotEllipse(33.2, 7.8, 4.4, 2.5, -0.45, WHT);
  fg.rotEllipse(33.0, 8.0, 2.5, 1.2, -0.45, PNK);

  // Round fluffy white bunny hood
  fg.ellipse(23.0, 21.0, 10.8, 9.2, WHT);

  // Warm orange Corgi face peeking out of the bunny hood opening!
  fg.ellipse(23.0, 21.6, 8.6, 7.0, ORG);
  // Classic Corgi white snout & forehead blaze
  fg.poly(
    [
      [21.4, 15.2],
      [24.6, 15.2],
      [23.8, 20.4],
      [22.2, 20.4],
    ],
    WHT,
  );
  fg.ellipse(23.0, 24.4, 5.6, 3.5, WHT);
  fg.stamp(16.0, 18.0, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(25.2, 18.0, EYE_5X5, { '#': INK, W: WHT });
  fg.ellipse(15.6, 23.4, 1.7, 1.1, PNK);
  fg.ellipse(30.4, 23.4, 1.7, 1.1, PNK);
  fg.roundRect(21.4, 22.0, 3.2, 2.0, 0.9, INK);
  fg.set(22.0, 22.0, WHT);
  fg.arc(20.9, 24.6, 1.8, 1.1, 0.15, Math.PI - 0.1, INK);
  fg.arc(25.1, 24.6, 1.8, 1.1, 0.1, Math.PI - 0.15, INK);
  fg.roundRect(21.7, 25.2, 2.6, 2.2, 0.9, PNK);

  fg.addOuterOutline(INK);

  // Cute pink Easter bunny bow tie right under the chin!
  const bow = new PixelCanvas();
  bow.poly(
    [
      [18.0, 28.8],
      [22.8, 30.8],
      [18.0, 32.8],
    ],
    PNK,
  );
  bow.poly(
    [
      [28.0, 28.8],
      [23.2, 30.8],
      [28.0, 32.8],
    ],
    PNK,
  );
  bow.circle(23.0, 30.8, 1.9, PNK);
  bow.addOuterOutline(INK);
  fg.blit(bow);

  // Bright crunchy orange carrot hugged across lower-right chest!
  const carrot = new PixelCanvas();
  // Leafy green carrot frond crown
  carrot.rotEllipse(34.5, 29.2, 1.8, 3.8, -0.55, GRN);
  carrot.rotEllipse(37.4, 30.8, 1.8, 3.8, 0.2, GRN);
  carrot.rotEllipse(38.2, 33.4, 1.7, 3.4, 0.85, GRN);
  // Plump tapered orange carrot body
  carrot.poly(
    [
      [31.8, 30.0],
      [36.4, 34.4],
      [25.6, 41.2],
      [24.0, 39.6],
    ],
    ORG,
  );
  carrot.addOuterOutline(INK);
  // Crisp carrot crease lines
  carrot.line(29.8, 34.2, 32.0, 36.2, INK, 1);
  carrot.line(26.8, 37.2, 28.5, 38.8, INK, 1);
  fg.blit(carrot);

  // Cute white & orange bunny/Corgi paws gripping the carrot
  const paws = new PixelCanvas();
  paws.ellipse(24.0, 35.8, 2.8, 2.1, WHT);
  paws.ellipse(31.8, 38.4, 2.7, 2.1, ORG);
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

export function buildEggPug(): StarterPixelArt {
  // 0: Spring Mint, 1: Egg Lavender, 2: Sunshine Yellow, 3: Berry Pink, 4: Pug Tan, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(45, 212, 191), // #2dd4bf
    rgb(147, 51, 234), // #9333ea
    rgb(250, 204, 21), // #facc15
    rgb(244, 63, 94), // #f43f5e
    rgb(234, 179, 128), // #eab380
    rgb(30, 27, 75), // #1e1b4b
  ];
  const MNT = 0,
    PRP = 1,
    YEL = 2,
    PNK = 3,
    TAN = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(MNT);
  bg.stamp(3, 5, SPARKLE_LG, { '#': YEL });
  bg.stamp(39, 5, HEART_SM, { '#': PNK });
  bg.stamp(4, 20, HEART_SM, { '#': PNK });
  bg.stamp(40, 20, SPARKLE_LG, { '#': YEL });
  bg.stamp(4, 34, SPARKLE_SM, { '#': YEL });
  bg.stamp(39, 34, HEART_SM, { '#': PNK });
  bg.rect(0, 44, 48, 4, PRP);

  const fg = new PixelCanvas();
  // Dark folded Pug ears flanking head
  fg.poly(
    [
      [13.5, 16.5],
      [9.5, 23.5],
      [13.5, 26.2],
      [16.0, 19.5],
    ],
    INK,
  );
  fg.poly(
    [
      [33.5, 16.5],
      [37.5, 23.5],
      [33.5, 26.2],
      [31.0, 19.5],
    ],
    INK,
  );

  // Cute round tan Pug head peeking out of the cracked Easter egg!
  fg.ellipse(23.5, 20.6, 9.8, 8.2, TAN);
  // Classic dark Pug muzzle mask & forehead wrinkles
  fg.ellipse(23.5, 23.8, 5.4, 3.3, INK);
  fg.line(21.2, 16.6, 25.8, 16.6, INK, 1);
  fg.stamp(16.0, 17.6, EYE_5X5, { '#': INK, W: YEL });
  fg.stamp(26.0, 17.6, EYE_5X5, { '#': INK, W: YEL });
  fg.ellipse(15.2, 22.8, 1.8, 1.1, PNK);
  fg.ellipse(31.8, 22.8, 1.8, 1.1, PNK);
  fg.roundRect(21.9, 21.4, 3.2, 1.9, 0.9, TAN);
  fg.set(22.5, 21.4, YEL);
  fg.arc(21.3, 24.0, 1.7, 1.0, 0.15, Math.PI - 0.1, TAN);
  fg.arc(25.7, 24.0, 1.7, 1.0, 0.1, Math.PI - 0.15, TAN);
  fg.roundRect(22.1, 24.6, 2.8, 2.6, 1.0, PNK);
  fg.addOuterOutline(INK);

  // Tilted cracked painted Easter egg shell cap worn as a cute hat!
  const cap = new PixelCanvas();
  cap.poly(
    [
      [13.5, 13.8],
      [15.8, 7.6],
      [19.8, 4.4],
      [25.2, 4.4],
      [29.8, 7.4],
      [32.6, 12.6],
      [28.5, 10.6],
      [25.2, 13.2],
      [21.6, 10.4],
      [17.8, 13.4],
    ],
    PRP,
  );
  // Bright yellow curved stripe & berry pink dots on cap
  cap.line(15.4, 9.2, 30.8, 8.2, YEL, 2.2);
  cap.circle(20.6, 6.4, 1.5, PNK);
  cap.circle(26.2, 6.2, 1.5, PNK);
  cap.addOuterOutline(INK);
  fg.blit(cap);

  // Giant plump painted lavender Easter egg costume body with zigzag crack rim!
  const egg = new PixelCanvas();
  egg.ellipse(23.5, 35.6, 11.4, 9.2, PRP);
  egg.poly(
    [
      [12.2, 28.0],
      [16.0, 25.0],
      [19.8, 28.2],
      [23.5, 25.0],
      [27.2, 28.2],
      [31.0, 25.0],
      [34.8, 28.0],
      [34.8, 33.0],
      [12.2, 33.0],
    ],
    PRP,
  );
  // Bold sunshine-yellow zigzag decorative stripe painted right across the belly!
  for (let i = 0; i < 4; i++) {
    const x0 = 12.5 + i * 5.5;
    egg.line(x0, 35.5, x0 + 2.75, 32.0, YEL, 2.6);
    egg.line(x0 + 2.75, 32.0, x0 + 5.5, 35.5, YEL, 2.6);
  }
  // Cheerful berry-pink polka dots above and below the zigzag stripe
  egg.circle(16.8, 39.8, 2.0, PNK);
  egg.circle(23.5, 40.6, 2.2, PNK);
  egg.circle(30.2, 39.8, 2.0, PNK);
  egg.circle(19.6, 30.0, 1.7, PNK);
  egg.circle(27.4, 30.0, 1.7, PNK);
  egg.addOuterOutline(INK);
  fg.blit(egg);

  // Two cute tan Pug paws gripping the cracked Easter egg rim!
  const paws = new PixelCanvas();
  paws.ellipse(15.2, 26.8, 3.0, 2.2, TAN);
  paws.ellipse(31.8, 26.8, 3.0, 2.2, TAN);
  paws.addOuterOutline(INK);
  paws.line(14.2, 27.4, 14.2, 28.4, INK);
  paws.line(16.2, 27.4, 16.2, 28.4, INK);
  paws.line(30.8, 27.4, 30.8, 28.4, INK);
  paws.line(32.8, 27.4, 32.8, 28.4, INK);
  fg.blit(paws);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildChickPoodle(): StarterPixelArt {
  // 0: Easter Lilac, 1: Chick Yellow, 2: Eggshell White, 3: Apricot Orange, 4: Spring Green, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(124, 58, 237), // #7c3aed
    rgb(250, 204, 21), // #facc15
    rgb(255, 251, 235), // #fffbeb
    rgb(234, 88, 12), // #ea580c
    rgb(34, 197, 94), // #22c55e
    rgb(30, 27, 75), // #1e1b4b
  ];
  const LIL = 0,
    YEL = 1,
    WHT = 2,
    ORG = 3,
    GRN = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(LIL);
  bg.stamp(3, 5, SPARKLE_LG, { '#': YEL });
  bg.stamp(39, 5, SPARKLE_LG, { '#': WHT });
  bg.stamp(4, 20, SPARKLE_SM, { '#': WHT });
  bg.stamp(40, 20, SPARKLE_SM, { '#': YEL });
  bg.stamp(4, 34, SPARKLE_SM, { '#': YEL });
  bg.stamp(39, 34, SPARKLE_LG, { '#': WHT });
  // Spring grass strip & leafy nest sprigs around base
  bg.rect(0, 44, 48, 4, GRN);
  bg.poly(
    [
      [10, 44],
      [7, 38],
      [14, 41],
    ],
    GRN,
  );
  bg.poly(
    [
      [38, 44],
      [41, 38],
      [34, 41],
    ],
    GRN,
  );

  const fg = new PixelCanvas();
  // Cute 3-feather baby-chick crest tuft at the crown!
  fg.rotEllipse(20.4, 7.6, 1.9, 3.8, -0.45, YEL);
  fg.ellipse(23.5, 6.2, 2.0, 4.0, YEL);
  fg.rotEllipse(26.6, 7.6, 1.9, 3.8, 0.45, YEL);

  // Tiny flapping yellow chick wings on left and right sides!
  fg.rotEllipse(10.8, 28.0, 4.2, 2.8, -0.45, YEL);
  fg.rotEllipse(36.2, 28.0, 4.2, 2.8, 0.45, YEL);

  // Round fluffy yellow baby-chick costume hood & torso
  fg.ellipse(23.5, 20.4, 11.0, 10.6, YEL);
  fg.ellipse(23.5, 29.0, 9.8, 6.5, YEL);

  // Sweet apricot-orange Poodle face peeking out inside the chick hood!
  fg.circle(15.2, 23.0, 3.4, ORG);
  fg.circle(31.8, 23.0, 3.4, ORG);
  fg.ellipse(23.5, 21.8, 8.2, 6.8, ORG);
  // Fluffy white poodle muzzle puff & bright smile
  fg.ellipse(23.5, 24.8, 5.2, 3.2, WHT);
  fg.stamp(16.8, 18.6, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(25.6, 18.6, EYE_5X5, { '#': INK, W: WHT });
  fg.roundRect(22.0, 22.8, 3.0, 1.9, 0.9, INK);
  fg.set(22.6, 22.8, WHT);
  fg.arc(21.4, 25.2, 1.7, 1.0, 0.15, Math.PI - 0.1, INK);
  fg.arc(25.6, 25.2, 1.7, 1.0, 0.1, Math.PI - 0.15, INK);
  fg.set(23.5, 26.2, ORG);

  // Cute triangular orange chick beak perched on the top forehead of the hood!
  const beak = new PixelCanvas();
  beak.poly(
    [
      [20.2, 12.2],
      [26.8, 12.2],
      [23.5, 16.0],
    ],
    ORG,
  );
  beak.addOuterOutline(INK);
  fg.blit(beak);

  fg.addOuterOutline(INK);

  // Crisp white zigzag-cracked eggshell cup holding our hatching chick-poodle!
  const shell = new PixelCanvas();
  shell.ellipse(23.5, 36.8, 11.8, 7.8, WHT);
  shell.poly(
    [
      [11.8, 31.8],
      [15.4, 28.0],
      [19.2, 32.2],
      [23.5, 27.6],
      [27.8, 32.2],
      [31.6, 28.0],
      [35.2, 31.8],
      [35.2, 38.0],
      [11.8, 38.0],
    ],
    WHT,
  );
  shell.addOuterOutline(INK);
  // Subtle zigzag shell highlight ticks
  shell.line(15.2, 37.0, 17.6, 39.2, YEL, 1.4);
  shell.line(30.4, 36.2, 32.4, 38.2, YEL, 1.4);
  fg.blit(shell);

  // Tiny green grass blades peeking in front of the eggshell base
  fg.line(15, 44, 13, 40, GRN, 2);
  fg.line(32, 44, 34, 40, GRN, 2);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildBasketFrenchie(): StarterPixelArt {
  // 0: Easter Pink, 1: Cream Fur, 2: Wicker Amber, 3: Grass Green, 4: Sky Blue, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(236, 72, 153), // #ec4899
    rgb(255, 251, 235), // #fffbeb
    rgb(180, 83, 9), // #b45309
    rgb(34, 197, 94), // #22c55e
    rgb(56, 189, 248), // #38bdf8
    rgb(30, 27, 75), // #1e1b4b
  ];
  const PNK = 0,
    CRM = 1,
    WKR = 2,
    GRN = 3,
    SKY = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PNK);
  bg.stamp(3, 5, SPARKLE_LG, { '#': CRM });
  bg.stamp(39, 5, SPARKLE_LG, { '#': SKY });
  bg.stamp(4, 21, SPARKLE_SM, { '#': SKY });
  bg.stamp(40, 21, SPARKLE_SM, { '#': CRM });
  bg.stamp(4, 34, SPARKLE_SM, { '#': CRM });
  bg.stamp(39, 34, SPARKLE_LG, { '#': SKY });
  bg.rect(0, 44, 48, 4, GRN);

  const fg = new PixelCanvas();
  // Tall arched woven wicker Easter basket handle curving overhead!
  const handle = new PixelCanvas();
  handle.arc(23.5, 27.5, 16.2, 22.0, Math.PI, Math.PI * 2, WKR, 3.6);
  handle.addOuterOutline(INK);
  fg.blit(handle);

  // Adorable cream French Bulldog with big bat ears peeking out of the basket
  const pup = new PixelCanvas();
  pup.rotEllipse(13.2, 17.6, 4.0, 6.2, -0.24, CRM);
  pup.rotEllipse(33.8, 17.6, 4.0, 6.2, 0.24, CRM);
  pup.rotEllipse(13.6, 17.8, 1.9, 3.9, -0.24, PNK);
  pup.rotEllipse(33.4, 17.8, 1.9, 3.9, 0.24, PNK);
  pup.roundRect(14.0, 15.8, 19.0, 14.0, 6.2, CRM);
  pup.stamp(16.4, 19.6, EYE_5X5, { '#': INK, W: CRM });
  pup.stamp(26.0, 19.6, EYE_5X5, { '#': INK, W: CRM });
  pup.ellipse(15.4, 24.8, 1.8, 1.1, PNK);
  pup.ellipse(31.6, 24.8, 1.8, 1.1, PNK);
  pup.roundRect(21.9, 23.2, 3.2, 2.0, 0.9, INK);
  pup.set(22.5, 23.2, CRM);
  pup.arc(21.3, 25.8, 1.7, 1.0, 0.15, Math.PI - 0.1, INK);
  pup.arc(25.7, 25.8, 1.7, 1.0, 0.1, Math.PI - 0.15, INK);
  pup.addOuterOutline(INK);
  fg.blit(pup);

  // Cute sky-blue Easter ribbon bow perched right between the bat ears!
  const bow = new PixelCanvas();
  bow.poly(
    [
      [18.2, 12.6],
      [23.2, 15.0],
      [18.2, 17.4],
    ],
    SKY,
  );
  bow.poly(
    [
      [28.8, 12.6],
      [23.8, 15.0],
      [28.8, 17.4],
    ],
    SKY,
  );
  bow.circle(23.5, 15.0, 1.9, SKY);
  bow.addOuterOutline(INK);
  fg.blit(bow);

  // Colorful painted Easter eggs nestled on top of the shredded grass!
  const eggs = new PixelCanvas();
  // Left sky-blue egg with cream stripe
  eggs.rotEllipse(13.2, 29.0, 3.5, 4.6, -0.35, SKY);
  eggs.line(10.5, 29.8, 15.8, 28.0, CRM, 1.6);
  // Center-right cream egg with sky polka dots
  eggs.rotEllipse(33.8, 29.0, 3.5, 4.6, 0.35, SKY);
  eggs.circle(33.2, 27.8, 1.1, CRM);
  eggs.circle(34.8, 30.0, 1.1, CRM);
  // Extra cute painted cream egg peeking inside right rim
  eggs.rotEllipse(28.4, 29.2, 2.8, 3.6, 0.1, CRM);
  eggs.line(26.4, 29.2, 30.4, 29.2, SKY, 1.4);
  eggs.addOuterOutline(INK);
  fg.blit(eggs);

  // Fluffy shredded green Easter grass spilling over the basket rim
  const grass = new PixelCanvas();
  for (let x = 11; x <= 36; x += 3) {
    grass.circle(x, 31.2 + (x % 2), 2.8, GRN);
  }
  grass.rect(10, 30.6, 27, 2.8, GRN);
  grass.addOuterOutline(INK);
  fg.blit(grass);

  // Sturdy woven amber wicker basket body
  const basket = new PixelCanvas();
  basket.poly(
    [
      [9.5, 31.8],
      [37.5, 31.8],
      [34.2, 44.2],
      [12.8, 44.2],
    ],
    WKR,
  );
  // Thick rolled basket rim
  basket.roundRect(8.5, 30.6, 30.0, 3.4, 1.6, WKR);
  basket.addOuterOutline(INK);
  // Crisp crisscross wicker weave lines
  basket.line(10.5, 36.6, 36.2, 36.6, INK, 1);
  basket.line(11.6, 40.4, 35.1, 40.4, INK, 1);
  for (let x = 15; x <= 32; x += 4.2) {
    basket.line(x, 34.0, x + (x < 23 ? 1.2 : -1.2), 43.4, INK, 1);
  }
  fg.blit(basket);

  // Two cream Frenchie paws gripping the front basket rim!
  const paws = new PixelCanvas();
  paws.ellipse(18.2, 31.4, 2.8, 2.1, CRM);
  paws.ellipse(28.8, 31.4, 2.8, 2.1, CRM);
  paws.addOuterOutline(INK);
  paws.line(17.2, 32.0, 17.2, 33.0, INK);
  paws.line(19.2, 32.0, 19.2, 33.0, INK);
  paws.line(27.8, 32.0, 27.8, 33.0, INK);
  paws.line(29.8, 32.0, 29.8, 33.0, INK);
  fg.blit(paws);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildLambSamoyed(): StarterPixelArt {
  // 0: Spring Blue, 1: Wool White, 2: Meadow Green, 3: Ribbon Pink, 4: Bell Gold, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(37, 99, 235), // #2563eb
    rgb(248, 250, 252), // #f8fafc
    rgb(34, 197, 94), // #22c55e
    rgb(244, 114, 182), // #f472b6
    rgb(250, 204, 21), // #facc15
    rgb(30, 27, 75), // #1e1b4b
  ];
  const BLU = 0,
    WHT = 1,
    GRN = 2,
    PNK = 3,
    GLD = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(BLU);
  bg.stamp(3, 5, SPARKLE_LG, { '#': GLD });
  bg.stamp(39, 5, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 20, SPARKLE_SM, { '#': WHT });
  bg.stamp(40, 19, SPARKLE_SM, { '#': WHT });

  // Rolling lush spring meadow hills across the bottom!
  bg.ellipse(12, 46, 20, 10, GRN);
  bg.ellipse(38, 46, 18, 9, GRN);
  bg.rect(0, 42, 48, 6, GRN);
  // Cheerful spring daisies sprinkled across the meadow
  bg.stamp(4, 38, DAISY, { '#': WHT, C: WHT, Y: GLD });
  bg.stamp(39, 39, DAISY, { '#': WHT, C: WHT, Y: GLD });

  const fg = new PixelCanvas();
  // Cute droopy white-and-pink spring lamb ears on left & right sides!
  fg.rotEllipse(10.8, 19.6, 5.2, 2.7, -0.35, WHT);
  fg.rotEllipse(10.8, 19.9, 3.3, 1.3, -0.35, PNK);
  fg.rotEllipse(36.2, 19.6, 5.2, 2.7, 0.35, WHT);
  fg.rotEllipse(36.2, 19.9, 3.3, 1.3, 0.35, PNK);

  // Scalloped cloud-like fluffy wooly lamb costume body
  fg.circle(15.2, 33.0, 4.4, WHT);
  fg.circle(31.8, 33.0, 4.4, WHT);
  fg.circle(15.6, 39.2, 4.2, WHT);
  fg.circle(31.4, 39.2, 4.2, WHT);
  fg.ellipse(23.5, 35.8, 9.6, 8.2, WHT);

  // Cloud-puff wooly lamb hood crown!
  fg.circle(17.5, 11.6, 3.8, WHT);
  fg.circle(23.5, 10.2, 4.4, WHT);
  fg.circle(29.5, 11.6, 3.8, WHT);
  fg.circle(14.0, 16.0, 3.6, WHT);
  fg.circle(33.0, 16.0, 3.6, WHT);
  fg.ellipse(23.5, 20.4, 10.2, 8.8, WHT);

  // Joyful Samoyed face peeking out inside the wooly lamb hood
  fg.stamp(16.4, 17.8, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(25.6, 17.8, EYE_5X5, { '#': INK, W: WHT });
  fg.ellipse(15.4, 23.0, 2.0, 1.2, PNK);
  fg.ellipse(31.6, 23.0, 2.0, 1.2, PNK);
  fg.roundRect(21.9, 21.6, 3.2, 2.0, 0.9, INK);
  fg.set(22.5, 21.6, WHT);
  fg.arc(21.2, 24.4, 2.0, 1.2, 0.15, Math.PI - 0.1, INK);
  fg.arc(25.8, 24.4, 2.0, 1.2, 0.1, Math.PI - 0.15, INK);
  fg.roundRect(22.1, 25.0, 2.8, 2.2, 0.9, PNK);

  // Cute tiny dark lamb-costume hooves resting in front
  fg.roundRect(17.0, 41.2, 4.4, 3.4, 1.2, INK);
  fg.roundRect(25.6, 41.2, 4.4, 3.4, 1.2, INK);
  fg.line(19.2, 42.6, 19.2, 44.4, WHT, 1);
  fg.line(27.8, 42.6, 27.8, 44.4, WHT, 1);

  fg.addOuterOutline(INK);

  // Pink spring neck ribbon collar + shiny gold lamb bell!
  const collar = new PixelCanvas();
  collar.arc(23.5, 26.8, 8.2, 3.4, 0.25, Math.PI - 0.25, PNK, 2.8);
  collar.circle(23.5, 31.8, 2.8, GLD);
  collar.addOuterOutline(INK);
  collar.set(22.6, 30.8, WHT);
  collar.set(23.5, 33.0, INK);
  fg.blit(collar);

  // Two cute painted Easter eggs nestled beside the lamb in the meadow!
  const eggs = new PixelCanvas();
  // Left pink Easter egg with gold stripe
  eggs.rotEllipse(8.2, 39.2, 3.5, 4.6, -0.25, PNK);
  eggs.line(5.2, 39.8, 11.2, 38.6, GLD, 1.8);
  // Right gold Easter egg with pink polka dots
  eggs.rotEllipse(38.8, 39.2, 3.5, 4.6, 0.25, GLD);
  eggs.circle(37.6, 37.8, 1.2, PNK);
  eggs.circle(40.0, 40.2, 1.2, PNK);
  eggs.addOuterOutline(INK);
  fg.blit(eggs);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildBonnetBeagle(): StarterPixelArt {
  // 0: Garden Teal, 1: Bonnet Gold, 2: Beagle Brown, 3: Cream Fur, 4: Rose Pink, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(15, 118, 110), // #0f766e
    rgb(250, 204, 21), // #facc15
    rgb(161, 78, 28), // #a14e1c
    rgb(255, 251, 235), // #fffbeb
    rgb(244, 63, 94), // #f43f5e
    rgb(30, 27, 75), // #1e1b4b
  ];
  const TEL = 0,
    GLD = 1,
    BRN = 2,
    CRM = 3,
    PNK = 4,
    INK = 5;

  const bg = new PixelCanvas();
  bg.fill(TEL);
  bg.stamp(3, 5, SPARKLE_LG, { '#': GLD });
  bg.stamp(39, 5, HEART_SM, { '#': PNK });
  bg.stamp(4, 21, HEART_SM, { '#': PNK });
  bg.stamp(40, 20, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 34, SPARKLE_SM, { '#': GLD });
  bg.stamp(39, 34, SPARKLE_SM, { '#': CRM });
  bg.rect(0, 44, 48, 4, GLD);

  const fg = new PixelCanvas();
  // Cute Beagle body with cream chest & tummy
  fg.ellipse(21.5, 36.2, 8.8, 8.0, BRN);
  fg.ellipse(21.5, 37.8, 5.4, 6.2, CRM);

  // Sweet Beagle head & long floppy chestnut-brown ears!
  fg.rotEllipse(9.6, 25.0, 4.2, 8.2, 0.25, BRN);
  fg.rotEllipse(33.4, 25.0, 4.2, 8.2, -0.25, BRN);
  fg.ellipse(21.5, 21.8, 9.4, 7.8, BRN);
  // Classic Beagle cream face blaze & soft muzzle
  fg.poly(
    [
      [19.2, 14.8],
      [23.8, 14.8],
      [23.0, 21.2],
      [20.0, 21.2],
    ],
    CRM,
  );
  fg.ellipse(21.5, 25.0, 6.4, 3.8, CRM);
  fg.stamp(14.6, 18.6, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(23.8, 18.6, EYE_5X5, { '#': INK, W: CRM });
  fg.ellipse(14.0, 24.0, 1.7, 1.0, PNK);
  fg.ellipse(29.0, 24.0, 1.7, 1.0, PNK);
  fg.roundRect(19.9, 22.6, 3.2, 2.0, 0.9, INK);
  fg.set(20.5, 22.6, CRM);
  fg.arc(19.3, 25.4, 1.8, 1.1, 0.15, Math.PI - 0.1, INK);
  fg.arc(23.7, 25.4, 1.8, 1.1, 0.1, Math.PI - 0.15, INK);
  fg.roundRect(20.1, 26.0, 2.8, 2.2, 0.9, PNK);
  fg.addOuterOutline(INK);

  // Wide golden straw Easter Parade Bonnet with rose-pink ribbon & spring daisies!
  const hat = new PixelCanvas();
  hat.ellipse(21.5, 14.8, 14.2, 3.2, GLD);
  hat.roundRect(12.2, 6.6, 18.6, 8.2, 3.8, GLD);
  // Crisp rose-pink ribbon band around bonnet crown
  hat.rect(12.4, 11.4, 18.2, 2.6, PNK);
  hat.addOuterOutline(INK);
  // Subtle straw weave dashes across the brim
  hat.line(10.0, 15.6, 13.0, 15.6, INK, 1);
  hat.line(30.0, 15.6, 33.0, 15.6, INK, 1);
  // Two blooming spring daisies perched on the bonnet ribbon!
  hat.stamp(13.8, 8.2, DAISY, { '#': CRM, C: CRM, Y: PNK });
  hat.stamp(24.8, 8.0, DAISY, { '#': CRM, C: CRM, Y: GLD });
  fg.blit(hat);

  // Adorable chocolate Easter bunny treat hugged on the lower-right side!
  const choco = new PixelCanvas();
  // Tall chocolate bunny ears
  choco.rotEllipse(34.0, 25.0, 1.8, 4.6, -0.15, BRN);
  choco.rotEllipse(37.8, 25.0, 1.8, 4.6, 0.15, BRN);
  // Chocolate bunny head & plump seated body
  choco.circle(35.9, 31.2, 4.0, BRN);
  choco.ellipse(35.9, 38.4, 4.6, 5.2, BRN);
  choco.addOuterOutline(INK);
  // Sweet cream chocolate highlight & tiny face dot
  choco.set(34.4, 30.2, CRM);
  choco.set(37.4, 30.2, INK);
  choco.set(35.9, 31.8, INK);
  // Festive rose-pink ribbon bow tied around the chocolate bunny's neck!
  choco.poly(
    [
      [32.6, 33.8],
      [35.7, 35.2],
      [32.6, 36.6],
    ],
    PNK,
  );
  choco.poly(
    [
      [39.2, 33.8],
      [36.1, 35.2],
      [39.2, 36.6],
    ],
    PNK,
  );
  choco.circle(35.9, 35.2, 1.3, PNK);
  fg.blit(choco);

  // Beagle cream paw happily hugging the chocolate bunny!
  const paw = new PixelCanvas();
  paw.ellipse(30.6, 37.8, 2.8, 2.1, CRM);
  paw.addOuterOutline(INK);
  paw.line(29.8, 38.4, 29.8, 39.4, INK);
  paw.line(31.4, 38.4, 31.4, 39.4, INK);
  fg.blit(paw);

  bg.blit(fg);
  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}
