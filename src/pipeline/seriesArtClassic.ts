import { GRID_SIZE } from '../types';
import type { RawRgb } from './quantizePixels';
import {
  BONE_SM,
  CLOUD_SM,
  DAISY,
  EYE_5X5,
  HEART_SM,
  MUSIC_NOTE,
  PAW_SM,
  PixelCanvas,
  SHURIKEN,
  SPARKLE_LG,
  SPARKLE_SM,
  STAR_X,
  ZZZ_SM,
  rgb,
  type StarterPixelArt,
} from './pixelCanvas';

export function buildSunnyCorgi(): StarterPixelArt {
  // 0: Sky Blue, 1: Corgi Orange, 2: Warm Cream, 3: Coral Rose, 4: Sunny Gold, 5: Deep Indigo
  const palette: readonly RawRgb[] = [
    rgb(56, 189, 248), // #38bdf8
    rgb(249, 115, 22), // #f97316
    rgb(255, 247, 237), // #fff7ed
    rgb(244, 63, 94), // #f43f5e
    rgb(253, 224, 71), // #fde047
    rgb(30, 27, 75), // #1e1b4b
  ];
  const SKY = 0;
  const ORG = 1;
  const CRM = 2;
  const CRL = 3;
  const GLD = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);

  // Corner golden sun peeking top-right with crisp short rays
  bg.circle(44, 3, 6.5, GLD);
  bg.rect(33, 2, 3, 1, GLD);
  bg.rect(36, 9, 2, 1, GLD);
  bg.rect(34, 11, 2, 1, GLD);
  bg.rect(43, 11, 1, 3, GLD);

  // Clouds, hearts, sparkles, and mini paws
  bg.stamp(2, 14, CLOUD_SM, { '#': CRM });
  bg.stamp(36, 30, CLOUD_SM, { '#': CRM });
  bg.stamp(2, 32, HEART_SM, { '#': CRL });
  bg.stamp(40, 17, HEART_SM, { '#': CRL });
  bg.stamp(3, 3, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 38, SPARKLE_LG, { '#': GLD });
  bg.stamp(11, 2, SPARKLE_SM, { '#': CRM });
  bg.stamp(4, 41, SPARKLE_SM, { '#': CRM });
  bg.stamp(1, 24, PAW_SM, { '#': ORG });
  bg.stamp(42, 24, PAW_SM, { '#': ORG });

  // Warm sunlit bottom strip
  bg.rect(0, 45, 48, 3, GLD);
  bg.rect(0, 46, 48, 2, ORG);

  const fg = new PixelCanvas();

  // Fluffy shoulders / chest
  fg.ellipse(23.5, 42.5, 13.5, 8.5, ORG);
  fg.ellipse(23.5, 42.5, 7.5, 8, CRM);

  // Tall pointy corgi ears
  fg.poly(
    [
      [10, 21],
      [7, 6],
      [13, 6],
      [19, 16],
    ],
    ORG,
  );
  fg.poly(
    [
      [37, 21],
      [40, 6],
      [34, 6],
      [28, 16],
    ],
    ORG,
  );
  // Inner coral ears
  fg.poly(
    [
      [11.5, 19],
      [9.5, 9.5],
      [13, 9.5],
      [16.5, 16.5],
    ],
    CRL,
  );
  fg.poly(
    [
      [35.5, 19],
      [37.5, 9.5],
      [34, 9.5],
      [30.5, 16.5],
    ],
    CRL,
  );
  // Cream ear fluff tufts
  fg.line(12, 18, 15, 17, CRM);
  fg.line(35, 18, 32, 17, CRM);

  // Corgi head with fluffy side cheeks
  fg.ellipse(23.5, 25, 14.5, 11.5, ORG);
  fg.ellipse(11.5, 28, 5, 4.5, CRM);
  fg.ellipse(35.5, 28, 5, 4.5, CRM);
  // Forehead blaze + cream muzzle
  fg.poly(
    [
      [23.5, 13.5],
      [19.5, 23],
      [27.5, 23],
    ],
    CRM,
  );
  fg.ellipse(23.5, 29.5, 10.5, 7, CRM);

  // Eyebrow tan/gold dots
  fg.rect(16, 18, 2, 1, GLD);
  fg.rect(29, 18, 2, 1, GLD);

  // Rosy coral cheeks
  fg.ellipse(13.5, 27.5, 2.2, 1.4, CRL);
  fg.ellipse(33.5, 27.5, 2.2, 1.4, CRL);

  // Glossy expressive eyes
  fg.stamp(14, 21, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(29, 21, EYE_5X5, { '#': INK, W: CRM });

  // Centered button nose with shine
  fg.roundRect(22, 26, 4, 3, 1.1, INK);
  fg.set(22, 26, CRM);

  // Happy smile + tongue out
  fg.line(23.5, 29, 23.5, 30, INK);
  fg.arc(20.5, 29.5, 3, 2.2, 0.25, Math.PI - 0.15, INK);
  fg.arc(26.5, 29.5, 3, 2.2, 0.15, Math.PI - 0.25, INK);
  fg.roundRect(22, 31, 4, 4, 1.4, CRL);
  fg.line(23.5, 31.5, 23.5, 33, INK);

  // Coral collar + golden bell tag
  fg.roundRect(13, 36, 22, 4, 1.5, CRL);
  fg.rect(13, 37, 22, 1, GLD);
  fg.circle(23.5, 41, 2.8, GLD);
  fg.ring(23.5, 41, 3.2, 2.3, INK);
  fg.set(22, 40, CRM);
  fg.set(23, 42, INK);
  fg.set(24, 42, INK);

  // Front paws resting on meadow edge
  fg.roundRect(12, 42, 6, 6, 2, CRM);
  fg.roundRect(29, 42, 6, 6, 2, CRM);
  fg.set(14, 45, INK);
  fg.set(16, 45, INK);
  fg.set(31, 45, INK);
  fg.set(33, 45, INK);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildBerryFrenchie(): StarterPixelArt {
  // 0: Berry Pink, 1: Royal Purple, 2: Deep Plum, 3: Vanilla Cream, 4: Sunny Gold, 5: Mint Leaf
  const palette: readonly RawRgb[] = [
    rgb(244, 114, 182), // #f472b6
    rgb(147, 51, 234), // #9333ea
    rgb(46, 16, 101), // #2e1065
    rgb(254, 243, 199), // #fef3c7
    rgb(250, 204, 21), // #facc15
    rgb(45, 212, 191), // #2dd4bf
  ];
  const PNK = 0;
  const PRP = 1;
  const PLM = 2;
  const CRM = 3;
  const GLD = 4;
  const MNT = 5;

  const bg = new PixelCanvas();
  bg.fill(PNK);

  // Clean sparkles, hearts, and diamond confetti (no chunky square blocks)
  bg.stamp(2, 2, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 2, SPARKLE_LG, { '#': GLD });
  bg.stamp(2, 12, HEART_SM, { '#': MNT });
  bg.stamp(41, 12, HEART_SM, { '#': MNT });
  bg.stamp(2, 22, SPARKLE_SM, { '#': CRM });
  bg.stamp(43, 22, SPARKLE_SM, { '#': CRM });
  bg.stamp(1, 31, SPARKLE_LG, { '#': GLD });
  bg.stamp(42, 31, SPARKLE_LG, { '#': GLD });
  bg.stamp(4, 39, SPARKLE_SM, { '#': CRM });
  bg.stamp(41, 39, SPARKLE_SM, { '#': CRM });
  bg.stamp(22, 2, SPARKLE_SM, { '#': CRM });
  bg.set(4, 27, MNT);
  bg.set(43, 27, MNT);
  bg.set(3, 42, MNT);
  bg.set(44, 42, MNT);

  // Mint berry border ribbon at bottom
  bg.rect(0, 44, 48, 4, MNT);
  for (let x = 2; x < 48; x += 6) {
    bg.set(x, 45, CRM);
    bg.set(x + 2, 46, GLD);
  }

  const fg = new PixelCanvas();

  // Body
  fg.ellipse(23.5, 43, 13, 8, PRP);
  fg.ellipse(23.5, 43, 6.5, 7, CRM);

  // Iconic rounded Frenchie bat ears
  fg.rotEllipse(12, 13.5, 5.5, 9, -0.22, PRP);
  fg.rotEllipse(35, 13.5, 5.5, 9, 0.22, PRP);
  // Inner pink ears
  fg.rotEllipse(12.5, 14.5, 3.3, 6.2, -0.2, PNK);
  fg.rotEllipse(34.5, 14.5, 3.3, 6.2, 0.2, PNK);
  // Cream ear inner highlights
  fg.line(11.5, 11, 11, 15, CRM);
  fg.line(35.5, 11, 36, 15, CRM);

  // Square-cute Frenchie head
  fg.roundRect(10, 15, 28, 22, 9, PRP);

  // Soft cute forehead wrinkles
  fg.line(21, 17, 26, 17, PLM);
  fg.line(22, 19, 25, 19, PLM);

  // Mint hair bow perched cleanly at base of right ear with crisp plum rim
  const bow = new PixelCanvas();
  bow.poly(
    [
      [29, 11],
      [34, 13.5],
      [29, 16.5],
    ],
    MNT,
  );
  bow.poly(
    [
      [39, 11],
      [34, 13.5],
      [39, 16.5],
    ],
    MNT,
  );
  bow.circle(34, 13.8, 1.5, GLD);
  bow.addOuterOutline(PLM);
  fg.blit(bow);

  // Cream muzzle mask
  fg.ellipse(23.5, 31, 10.5, 6.2, CRM);

  // Bright, joyful wide-eyed puppy eyes with dual highlights & mint twinkle
  const FR_EYE = ['.###.', '#W##.', '#####', '###M#', '.###.'];
  fg.stamp(14, 21, FR_EYE, { '#': PLM, W: CRM, M: MNT });
  fg.stamp(29, 21, FR_EYE, { '#': PLM, W: CRM, M: MNT });
  // Cute tiny cream eyebrow dots
  fg.rect(16, 18.5, 2, 1, CRM);
  fg.rect(29, 18.5, 2, 1, CRM);

  // Rosy blush cheeks
  fg.ellipse(13.5, 28.5, 2.2, 1.3, PNK);
  fg.ellipse(33.5, 28.5, 2.2, 1.3, PNK);

  // Wide heart-shaped Frenchie nose
  fg.roundRect(21.5, 27, 5, 3, 1.2, PLM);
  fg.set(22, 27, CRM);

  // Happy wide grin + pink tongue with crisp plum center line
  fg.line(23.5, 30, 23.5, 31.2, PLM);
  fg.arc(20, 30.5, 3.5, 2.4, 0.2, Math.PI - 0.1, PLM);
  fg.arc(27, 30.5, 3.5, 2.4, 0.1, Math.PI - 0.2, PLM);
  fg.roundRect(21.5, 32, 5, 4, 1.5, PNK);
  fg.line(23.5, 32.5, 23.5, 34, PLM);

  // Sunny yellow bandana collar with cream polka dots + mint charm
  fg.roundRect(12, 36, 24, 3.5, 1.5, MNT);
  fg.poly(
    [
      [12.5, 39],
      [34.5, 39],
      [23.5, 46.5],
    ],
    GLD,
  );
  fg.set(18, 41, CRM);
  fg.set(29, 41, CRM);
  fg.set(23.5, 43.5, CRM);
  fg.circle(23.5, 38.5, 1.9, MNT);
  fg.ring(23.5, 38.5, 2.3, 1.6, PLM);
  fg.set(23, 38, CRM);

  fg.addOuterOutline(PLM);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildMintyShiba(): StarterPixelArt {
  // 0: Fresh Mint, 1: Honey Amber, 2: Cocoa Brown, 3: Cream, 4: Coral Pink, 5: Deep Indigo
  const palette: readonly RawRgb[] = [
    rgb(20, 184, 166), // #14b8a6
    rgb(245, 158, 11), // #f59e0b
    rgb(146, 64, 14), // #92400e
    rgb(255, 251, 235), // #fffbeb
    rgb(251, 113, 133), // #fb7185
    rgb(30, 27, 75), // #1e1b4b
  ];
  const MNT = 0;
  const AMB = 1;
  const BRN = 2;
  const CRM = 3;
  const CRL = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(MNT);

  // Cute clean floating cream bones, hearts, sparkles, and mini paws
  bg.stamp(2, 3, BONE_SM, { '#': CRM });
  bg.stamp(39, 3, BONE_SM, { '#': CRM });
  bg.stamp(19, 2, SPARKLE_SM, { '#': CRM });
  bg.stamp(27, 2, SPARKLE_SM, { '#': AMB });
  bg.stamp(3, 13, HEART_SM, { '#': CRL });
  bg.stamp(40, 13, HEART_SM, { '#': CRL });
  bg.stamp(2, 23, SPARKLE_LG, { '#': CRM });
  bg.stamp(41, 23, SPARKLE_LG, { '#': CRM });
  bg.stamp(3, 33, SPARKLE_SM, { '#': AMB });
  bg.stamp(42, 33, SPARKLE_SM, { '#': AMB });
  bg.stamp(2, 39, PAW_SM, { '#': AMB });
  bg.stamp(41, 39, PAW_SM, { '#': AMB });

  // Bottom coral scalloped picnic trim
  bg.rect(0, 45, 48, 3, CRL);
  for (let x = 1; x < 48; x += 6) {
    bg.rect(x, 45, 2, 1, CRM);
    bg.set(x + 3, 46, AMB);
  }

  const fg = new PixelCanvas();

  // Body & cream chest
  fg.ellipse(23.5, 42.5, 13, 8, AMB);
  fg.ellipse(23.5, 42.5, 7, 7, CRM);

  // Long floppy beagle/spaniel ears
  fg.rotEllipse(10, 26.5, 5.5, 12.5, 0.24, BRN);
  fg.rotEllipse(37, 26.5, 5.5, 12.5, -0.24, BRN);
  // Subtle ear highlights
  fg.rotEllipse(9, 25, 1.8, 6.5, 0.24, AMB);
  fg.rotEllipse(38, 25, 1.8, 6.5, -0.24, AMB);

  // Head
  fg.ellipse(23.5, 23, 13.5, 12, AMB);

  // Cocoa crown cap patch & cute neat rounded hair tuft
  fg.ellipse(23.5, 13.5, 9, 4.5, BRN);
  fg.ellipse(22.5, 9.2, 2.2, 2.5, AMB);
  fg.ellipse(25.5, 10, 1.8, 2.0, AMB);

  // Expressive cream eyebrows
  fg.rotEllipse(17, 17.5, 2.8, 1.2, -0.22, CRM);
  fg.rotEllipse(30, 17.5, 2.8, 1.2, 0.22, CRM);

  // Soft cream muzzle + cheeks
  fg.ellipse(23.5, 29.5, 10, 6.5, CRM);
  fg.ellipse(14, 27.5, 2.2, 1.4, CRL);
  fg.ellipse(33, 27.5, 2.2, 1.4, CRL);

  // Big glossy eyes
  fg.stamp(14.5, 20.5, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(28.5, 20.5, EYE_5X5, { '#': INK, W: CRM });

  // Centered button nose
  fg.roundRect(22, 26, 4, 3, 1.1, INK);
  fg.set(22, 26, CRM);

  // Happy smile
  fg.line(23.5, 29, 23.5, 30.2, INK);
  fg.arc(20.5, 29.5, 3, 2.1, 0.25, Math.PI - 0.15, INK);
  fg.arc(26.5, 29.5, 3, 2.1, 0.15, Math.PI - 0.25, INK);

  // Coral collar & bow-tie with crisp dark outline separation
  const bowtie = new PixelCanvas();
  bowtie.roundRect(13, 35.5, 21, 3.5, 1.5, CRL);
  bowtie.poly(
    [
      [16.5, 36],
      [23.5, 38.5],
      [16.5, 42],
    ],
    CRL,
  );
  bowtie.poly(
    [
      [30.5, 36],
      [23.5, 38.5],
      [30.5, 42],
    ],
    CRL,
  );
  bowtie.circle(23.5, 39, 2.2, AMB);
  bowtie.set(22.5, 38, CRM);
  bowtie.addOuterOutline(INK);
  fg.blit(bowtie);

  // Playful side blep tongue drawn over collar with crisp outline
  const tongue = new PixelCanvas();
  tongue.rotEllipse(26, 33, 2.0, 2.7, 0.22, CRL);
  tongue.addOuterOutline(INK);
  // Trim top of tongue outline so it emerges naturally from mouth
  tongue.rect(24, 30, 5, 1, -1);
  fg.blit(tongue);
  fg.set(26, 31.5, INK);

  // Tiny cream paws
  fg.roundRect(13, 42, 6, 5, 2, CRM);
  fg.roundRect(28, 42, 6, 5, 2, CRM);
  fg.set(15, 45, BRN);
  fg.set(17, 45, BRN);
  fg.set(30, 45, BRN);
  fg.set(32, 45, BRN);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildAstroHusky(): StarterPixelArt {
  // 0: Cosmic Navy, 1: Nebula Violet, 2: Ice Blue, 3: Snow White, 4: Starlight Gold, 5: Rocket Coral
  const palette: readonly RawRgb[] = [
    rgb(23, 21, 59), // #17153b
    rgb(124, 58, 237), // #7c3aed
    rgb(56, 189, 248), // #38bdf8
    rgb(248, 250, 252), // #f8fafc
    rgb(250, 204, 21), // #facc15
    rgb(251, 113, 133), // #fb7185
  ];
  const NVY = 0;
  const VLT = 1;
  const ICE = 2;
  const WHT = 3;
  const GLD = 4;
  const CRL = 5;

  const bg = new PixelCanvas();
  bg.fill(NVY);

  // Subtle corner nebula glow wisps (kept well outside the helmet silhouette!)
  bg.rect(0, 43, 48, 5, VLT);
  bg.rotEllipse(3, 39, 5, 3, 0.35, VLT);
  bg.rotEllipse(44, 38, 6, 3, -0.35, VLT);
  bg.rect(0, 47, 48, 1, ICE);

  // Crisp ringed planet top-left (completely clear of helmet!)
  bg.line(1, 9, 12, 4, ICE, 1);
  bg.circle(6.5, 6.5, 3.2, GLD);
  bg.line(2, 8.5, 11, 4.5, ICE, 1);
  bg.set(5, 5, WHT);
  bg.set(8, 7, CRL);

  // Golden crescent moon top-right
  bg.circle(40.5, 7, 4.2, GLD);
  bg.circle(42.5, 5.8, 3.8, NVY);

  // Coral shooting comet tucked cleanly in right mid-sky
  bg.line(40, 29, 46, 24, CRL, 1);
  bg.line(41, 31, 46, 27, GLD, 1);
  bg.circle(40.5, 29.5, 1.4, WHT);

  // Twinkling stars framing the helmet cleanly
  bg.stamp(2, 18, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 15, SPARKLE_LG, { '#': WHT });
  bg.stamp(2, 29, STAR_X, { '#': WHT });
  bg.stamp(16, 1, SPARKLE_SM, { '#': GLD });
  bg.stamp(31, 1, SPARKLE_SM, { '#': ICE });
  bg.set(35, 10, GLD);
  bg.set(44, 21, GLD);
  bg.set(5, 35, ICE);
  bg.set(44, 34, WHT);
  bg.set(4, 44, GLD);
  bg.set(43, 44, WHT);

  const fg = new PixelCanvas();

  // Astronaut suit shoulders
  fg.roundRect(10, 37, 28, 11, 5, WHT);
  fg.rect(10, 42, 5, 6, VLT);
  fg.rect(33, 42, 5, 6, VLT);
  // Suit chest badge & control lights
  fg.roundRect(18, 41, 12, 6, 1.5, VLT);
  fg.stamp(19, 42, SPARKLE_SM, { '#': GLD });
  fg.rect(24, 43, 4, 1, ICE);
  fg.rect(24, 45, 2, 1, CRL);
  fg.rect(27, 45, 1, 1, GLD);

  // Glass space helmet outer shell
  fg.circle(23.5, 22, 15.8, ICE);
  // Inner deep space visor tint
  fg.circle(23.5, 22, 13.8, NVY);

  // Husky ears inside helmet
  fg.poly(
    [
      [13, 19.5],
      [13, 9.5],
      [19, 14.5],
    ],
    ICE,
  );
  fg.poly(
    [
      [34, 19.5],
      [34, 9.5],
      [28, 14.5],
    ],
    ICE,
  );
  fg.poly(
    [
      [14.5, 18],
      [14.5, 12],
      [17.5, 14.8],
    ],
    CRL,
  );
  fg.poly(
    [
      [32.5, 18],
      [32.5, 12],
      [29.5, 14.8],
    ],
    CRL,
  );

  // Husky round fluffy head
  fg.ellipse(23.5, 24.5, 11.8, 9.6, ICE);
  // Classic Siberian Husky white face mask
  fg.ellipse(18.5, 26, 5.8, 6.2, WHT);
  fg.ellipse(28.5, 26, 5.8, 6.2, WHT);
  fg.ellipse(23.5, 27.8, 8.2, 5.2, WHT);
  // Forehead white diamond stripe
  fg.poly(
    [
      [23.5, 16],
      [21.5, 21],
      [25.5, 21],
    ],
    WHT,
  );
  // Cute white eyebrow ticks
  fg.rect(17, 17, 2, 1, WHT);
  fg.rect(28, 17, 2, 1, WHT);

  // Rosy coral blush
  fg.ellipse(14.5, 26.8, 1.9, 1.1, CRL);
  fg.ellipse(32.5, 26.8, 1.9, 1.1, CRL);

  // Big glossy 5×5 husky eyes with ice-blue sparkle
  const HUSKY_EYE = ['.###.', '#W##.', '#####', '###I#', '.###.'];
  fg.stamp(15, 20, HUSKY_EYE, { '#': NVY, W: WHT, I: ICE });
  fg.stamp(27, 20, HUSKY_EYE, { '#': NVY, W: WHT, I: ICE });

  // Button nose & happy blep
  fg.roundRect(22, 25.5, 3.5, 2.5, 1, NVY);
  fg.set(22.5, 25.5, WHT);
  fg.arc(21, 28.5, 2.4, 1.8, 0.25, Math.PI - 0.1, NVY);
  fg.arc(26, 28.5, 2.4, 1.8, 0.1, Math.PI - 0.25, NVY);
  fg.roundRect(22.5, 29.5, 3, 2.5, 1, CRL);

  // Glossy curved helmet glass specular highlight (top-left)
  fg.arc(23.5, 22, 13.0, 13.0, Math.PI * 1.12, Math.PI * 1.38, WHT, 1);
  fg.set(12.5, 13, WHT);
  fg.set(11.5, 16, WHT);

  // Thick helmet rim collar ring in coral & gold rivets
  fg.roundRect(10.5, 34.5, 26, 4.5, 2, CRL);
  fg.rect(11.5, 35.5, 24, 1, GLD);
  fg.set(13, 37.5, NVY);
  fg.set(23.5, 37.5, NVY);
  fg.set(34, 37.5, NVY);

  // Crisp outer violet helmet rim stroke so it glows cleanly against navy space
  fg.addOuterOutline(VLT);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildBobaPoodle(): StarterPixelArt {
  // 0: Matcha Mint, 1: Cotton Pink, 2: Cream Milk, 3: Caramel Tea, 4: Berry Rose, 5: Boba Espresso
  const palette: readonly RawRgb[] = [
    rgb(110, 231, 183), // #6ee7b7
    rgb(244, 114, 182), // #f472b6
    rgb(255, 247, 237), // #fff7ed
    rgb(245, 158, 11), // #f59e0b
    rgb(225, 29, 72), // #e11d48
    rgb(41, 21, 40), // #291528
  ];
  const MNT = 0;
  const PNK = 1;
  const CRM = 2;
  const TEA = 3;
  const RSE = 4;
  const ESP = 5;

  const bg = new PixelCanvas();
  bg.fill(MNT);

  // Cute pastel cafe backdrop details (all well clear of bottom counter)
  bg.stamp(2, 4, CLOUD_SM, { '#': CRM });
  bg.stamp(2, 16, HEART_SM, { '#': RSE });
  bg.stamp(41, 13, HEART_SM, { '#': PNK });
  bg.stamp(41, 27, SPARKLE_LG, { '#': CRM });
  bg.stamp(2, 30, SPARKLE_LG, { '#': TEA });
  bg.stamp(40, 36, HEART_SM, { '#': RSE });
  bg.stamp(3, 39, SPARKLE_SM, { '#': CRM });
  bg.set(13, 3, CRM);
  bg.set(43, 4, CRM);
  bg.set(5, 12, TEA);
  bg.set(44, 21, TEA);

  // Soft cream cafe counter strip at bottom edge
  bg.rect(0, 44, 48, 4, CRM);
  bg.rect(0, 44, 48, 1, TEA);

  const fg = new PixelCanvas();

  // Giant striped boba straw sticking straight up-right behind cup lid
  const straw = new PixelCanvas();
  for (let i = 0; i < 18; i++) {
    const sx = 35 - i * 0.22;
    const sy = 4 + i;
    const color = Math.floor(i / 2) % 2 === 0 ? RSE : CRM;
    straw.roundRect(sx, sy, 4, 2, 0.4, color);
  }
  straw.rect(34.5, 3, 5, 1.5, RSE);
  straw.addOuterOutline(ESP);
  fg.blit(straw);

  // Fluffy cotton-pink scalloped cloud ears (drawn slightly higher so cup rim is crisp!)
  const leftEarPuffs: ReadonlyArray<readonly [number, number, number]> = [
    [11, 14, 3.8],
    [9.5, 18.5, 4.1],
    [11, 22.8, 3.7],
  ];
  const rightEarPuffs: ReadonlyArray<readonly [number, number, number]> = [
    [35, 14, 3.8],
    [36.5, 18.5, 4.1],
    [35, 22.8, 3.7],
  ];
  for (const [cx, cy, r] of leftEarPuffs) fg.circle(cx, cy, r, PNK);
  for (const [cx, cy, r] of rightEarPuffs) fg.circle(cx, cy, r, PNK);

  // Poodle head base
  fg.ellipse(23, 17, 9.8, 7.8, PNK);

  // Subtle 1px espresso ear-separation arcs so ears pop from round head
  fg.arc(13.5, 18, 1.2, 4.2, -0.7, 0.9, ESP);
  fg.arc(32.5, 18, 1.2, 4.2, Math.PI - 0.9, Math.PI + 0.7, ESP);

  // Curly scalloped top-knot fluff puff
  fg.circle(17.5, 8.8, 3.8, PNK);
  fg.circle(23, 7.2, 4.5, PNK);
  fg.circle(28.5, 8.8, 3.8, PNK);
  fg.set(22, 4.8, CRM);
  fg.set(23, 4.8, CRM);
  fg.set(24, 4.8, CRM);
  fg.set(17, 6.8, CRM);

  // Cute berry-rose hair bow with crisp espresso rim on left ear top
  const bow = new PixelCanvas();
  bow.poly(
    [
      [11, 7],
      [16, 9.5],
      [11, 12.5],
    ],
    RSE,
  );
  bow.poly(
    [
      [20, 7],
      [16, 9.5],
      [20, 12.5],
    ],
    RSE,
  );
  bow.circle(15.5, 9.8, 1.4, CRM);
  bow.addOuterOutline(ESP);
  fg.blit(bow);

  // Poodle cream muzzle
  fg.ellipse(23, 20.5, 5.8, 3.8, CRM);

  // Rosy berry cheeks
  fg.ellipse(15.2, 19.8, 1.7, 1.1, RSE);
  fg.ellipse(30.8, 19.8, 1.7, 1.1, RSE);

  // Big sparkling glossy 5×5 poodle eyes
  fg.stamp(15.5, 14, EYE_5X5, { '#': ESP, W: CRM });
  fg.stamp(25.5, 14, EYE_5X5, { '#': ESP, W: CRM });

  // Button nose & cute :3 smile
  fg.roundRect(21.5, 18.5, 3, 2, 0.8, ESP);
  fg.set(22, 18.5, CRM);
  fg.arc(21.2, 20.8, 1.7, 1.4, 0.15, Math.PI - 0.1, ESP);
  fg.arc(24.8, 20.8, 1.7, 1.4, 0.1, Math.PI - 0.15, ESP);
  fg.set(23, 22.2, RSE);

  // Caramel milk-tea boba cup trapezoid (wider & taller for clear pearls!)
  fg.poly(
    [
      [10, 27],
      [36, 27],
      [33.5, 45],
      [12.5, 45],
    ],
    TEA,
  );
  // Crisp glass highlight reflection on left side
  fg.line(13.5, 30, 14.5, 36.5, CRM, 1);

  // Cute berry-rose heart emblem centered on upper cup
  fg.stamp(20.5, 30.2, HEART_SM, { '#': RSE });

  // Glossy dark espresso tapioca boba pearls with clear caramel tea gaps between!
  const pearls: ReadonlyArray<readonly [number, number]> = [
    [16.2, 42.2],
    [23, 42.2],
    [29.8, 42.2],
    [19.5, 38.2],
    [26.5, 38.2],
  ];
  for (const [px, py] of pearls) {
    fg.circle(px, py, 2.0, ESP);
    fg.set(px - 0.8, py - 0.8, CRM);
  }

  // Crisp continuous cream milk-foam lid rim across top of cup
  fg.rect(9, 25, 28, 3, CRM);
  fg.line(9, 24.5, 36, 24.5, ESP);
  fg.line(9, 28, 36, 28, ESP);

  // Two adorable fluffy pink poodle paws peeking right over the cream lid!
  const paws = new PixelCanvas();
  paws.roundRect(14, 23, 5, 4, 1.8, PNK);
  paws.roundRect(27, 23, 5, 4, 1.8, PNK);
  paws.addOuterOutline(ESP);
  fg.blit(paws);
  fg.set(15, 25, CRM);
  fg.set(17, 25, CRM);
  fg.set(28, 25, CRM);
  fg.set(30, 25, CRM);

  fg.addOuterOutline(ESP);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildPiratePug(): StarterPixelArt {
  // 0: Ocean Sky, 1: Pug Fawn, 2: Pirate Crimson, 3: Treasure Gold, 4: Sail White, 5: Charcoal Ink
  const palette: readonly RawRgb[] = [
    rgb(14, 165, 233), // #0ea5e9
    rgb(245, 185, 113), // #f5b971
    rgb(239, 68, 68), // #ef4444
    rgb(250, 204, 21), // #facc15
    rgb(248, 250, 252), // #f8fafc
    rgb(30, 36, 51), // #1e2433
  ];
  const SKY = 0;
  const FWN = 1;
  const RED = 2;
  const GLD = 3;
  const WHT = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);

  // Radiant golden sun top-left with crisp short rays
  bg.circle(4, 4, 5.2, GLD);
  bg.rect(11, 2, 2, 1, GLD);
  bg.rect(10, 7, 2, 1, GLD);
  bg.rect(3, 11, 1, 2, GLD);

  // Puffy white sea clouds
  bg.stamp(35, 2, CLOUD_SM, { '#': WHT });
  bg.stamp(1, 20, CLOUD_SM, { '#': WHT });

  // Floating outlined treasure gold doubloons & sparkles
  const coinL = new PixelCanvas();
  coinL.circle(4, 34, 2.3, GLD);
  coinL.addOuterOutline(INK);
  bg.blit(coinL);
  bg.set(3, 33, WHT);

  const coinR = new PixelCanvas();
  coinR.circle(43.5, 22, 2.2, GLD);
  coinR.addOuterOutline(INK);
  bg.blit(coinR);
  bg.set(42.5, 21, WHT);

  bg.stamp(40, 31, SPARKLE_LG, { '#': GLD });
  bg.stamp(3, 15, SPARKLE_SM, { '#': WHT });

  // Clean ocean waves along bottom with crisp white foam caps & dark crest line
  bg.rect(0, 42, 48, 6, SKY);
  for (let x = 0; x < 48; x += 8) {
    bg.circle(x + 4, 44, 4.2, SKY);
    bg.arc(x + 4, 43.2, 4.0, 2.8, Math.PI * 1.1, Math.PI * 1.9, WHT, 1);
    bg.arc(x + 4, 44.5, 4.0, 2.5, Math.PI * 1.1, Math.PI * 1.9, INK, 1);
  }
  bg.rect(0, 46, 48, 2, INK);
  for (let x = 2; x < 48; x += 9) {
    bg.line(x, 46, x + 2, 46, WHT);
  }

  const fg = new PixelCanvas();

  // Pug chubby shoulders + crimson captain bandana
  fg.ellipse(23.5, 42.5, 13.5, 8, FWN);
  fg.roundRect(11.5, 36.5, 24, 4, 1.8, RED);
  fg.poly(
    [
      [12.5, 39],
      [34.5, 39],
      [23.5, 46.5],
    ],
    RED,
  );
  // Crisp white pirate bandana polka dots
  fg.set(17, 41, WHT);
  fg.set(29, 41, WHT);
  fg.set(23.5, 43.8, WHT);
  fg.set(19, 38, WHT);
  fg.set(28, 38, WHT);
  // Golden doubloon collar medallion
  fg.circle(23.5, 39.2, 2.4, GLD);
  fg.ring(23.5, 39.2, 2.8, 2.0, INK);
  fg.set(22.5, 38.2, WHT);

  // Cute folded dark pug ears (cleanly outside cheeks)
  fg.poly(
    [
      [10, 19],
      [5.5, 25],
      [9.5, 30.5],
      [13.5, 23],
    ],
    INK,
  );
  fg.poly(
    [
      [37, 19],
      [41.5, 25],
      [37.5, 30.5],
      [33.5, 23],
    ],
    INK,
  );

  // Bright, chubby fawn pug head
  fg.ellipse(23.5, 26, 13.2, 11.2, FWN);

  // Subtle cute forehead wrinkles (short & clean)
  fg.line(20, 18.5, 27, 18.5, INK);
  fg.line(21.5, 20.2, 25.5, 20.2, INK);

  // Velvety dark pug muzzle strictly around nose/chin
  fg.ellipse(23.5, 31.2, 6.2, 4.7, INK);

  // Rosy crimson cheeks on bright fawn fur
  fg.ellipse(12.5, 28.5, 1.8, 1.2, RED);
  fg.ellipse(34.5, 28.5, 1.8, 1.2, RED);

  // Left eye: big sparkling puppy eye sitting cleanly on bright fawn fur!
  fg.stamp(14, 21, EYE_5X5, { '#': INK, W: WHT });

  // Jaunty diagonal eyepatch strap cleanly from top-right hat brim down to patch
  fg.line(25, 17, 36.5, 24.5, INK, 1);

  // Right eye: crisp jaunty pirate eyepatch with bright specular dot
  fg.ellipse(30.5, 23.8, 3.8, 3.2, INK);
  fg.set(29, 22.5, WHT);
  fg.set(30, 22.5, WHT);

  // Button nose & happy grin + crimson tongue clearly separated
  fg.roundRect(22, 27, 3.6, 2.3, 0.9, FWN);
  fg.set(22.5, 27, WHT);
  fg.arc(21, 30.8, 2.5, 1.7, 0.25, Math.PI - 0.1, FWN);
  fg.arc(26, 30.8, 2.5, 1.7, 0.1, Math.PI - 0.25, FWN);
  fg.roundRect(21.5, 32.1, 4.2, 3.2, 1.2, RED);
  fg.line(21, 35.5, 26, 35.5, INK);
  fg.set(23.5, 33, INK);

  // Iconic Captain Tricorn Pirate Hat!
  fg.poly(
    [
      [11, 16],
      [14, 7],
      [23.5, 3.5],
      [33, 7],
      [36, 16],
    ],
    INK,
  );
  // Hat curved brim
  fg.poly(
    [
      [5, 15],
      [14, 17],
      [33, 17],
      [42, 15],
      [38, 12],
      [9, 12],
    ],
    INK,
  );
  // Crisp treasure-gold hat trim
  fg.line(6, 14.5, 13, 8, GLD, 1);
  fg.line(13, 8, 23.5, 4.5, GLD, 1);
  fg.line(23.5, 4.5, 34, 8, GLD, 1);
  fg.line(34, 8, 41, 14.5, GLD, 1);
  fg.line(7, 15.5, 40, 15.5, GLD, 1);

  // Crisp white pixel dog-bone emblem centered on hat!
  fg.stamp(20, 9.2, BONE_SM, { '#': WHT });

  // Red captain feather plume poking right side of hat
  fg.poly(
    [
      [36, 11],
      [43, 5],
      [44, 8],
      [39, 13],
    ],
    RED,
  );
  fg.set(42, 6, WHT);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildWizardDachshund(): StarterPixelArt {
  // 0: Magic Violet, 1: Caramel Gold, 2: Cream, 3: Mystic Rose, 4: Arcane Cyan, 5: Midnight Ink
  const palette: readonly RawRgb[] = [
    rgb(124, 58, 237), // #7c3aed
    rgb(245, 158, 11), // #f59e0b
    rgb(255, 251, 235), // #fffbeb
    rgb(251, 113, 133), // #fb7185
    rgb(45, 212, 191), // #2dd4bf
    rgb(23, 21, 59), // #17153b
  ];
  const VLT = 0;
  const GLD = 1;
  const CRM = 2;
  const RSE = 3;
  const CYN = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(VLT);

  // Subtle night floor shimmer (keep violet sky clear so wizard hat tip pops!)
  bg.rect(0, 44, 48, 4, INK);
  for (let x = 2; x < 48; x += 6) {
    bg.set(x, 45, CYN);
    bg.set(x + 2, 46, GLD);
  }

  // Arcane cyan sparkle arcs & stars
  bg.stamp(2, 6, SPARKLE_LG, { '#': GLD });
  bg.stamp(40, 5, SPARKLE_LG, { '#': CYN });
  bg.stamp(2, 22, SPARKLE_SM, { '#': CRM });
  bg.stamp(41, 16, STAR_X, { '#': GLD });
  bg.stamp(2, 34, SPARKLE_SM, { '#': CYN });
  bg.set(12, 3, CRM);
  bg.set(36, 3, GLD);
  bg.set(44, 21, CRM);
  bg.set(6, 14, CYN);

  // Floating magic wand cleanly in open right sky shooting sparkles
  bg.line(42, 39, 44, 27, GLD, 1);
  bg.stamp(42, 23, SPARKLE_LG, { '#': CRM });
  bg.set(44, 21, CYN);
  bg.set(40, 26, RSE);

  const fg = new PixelCanvas();

  // Flowing Mystic Rose wizard cape & gold clasp
  fg.poly(
    [
      [10, 47],
      [15, 36],
      [32, 36],
      [37, 47],
    ],
    RSE,
  );
  fg.ellipse(23.5, 43, 7, 6.5, CRM);
  fg.roundRect(13, 35.5, 21, 3.5, 1.4, CYN);
  fg.circle(23.5, 37.5, 2.3, GLD);
  fg.ring(23.5, 37.5, 2.7, 1.9, INK);
  fg.set(22.5, 36.5, CRM);

  // Long silky Dachshund floppy ears
  fg.rotEllipse(10.5, 29, 5, 10.5, 0.25, INK);
  fg.rotEllipse(36.5, 29, 5, 10.5, -0.25, INK);
  fg.rotEllipse(10.5, 28, 2.8, 7.2, 0.25, GLD);
  fg.rotEllipse(36.5, 28, 2.8, 7.2, -0.25, GLD);

  // Cute round Dachshund head
  fg.ellipse(23.5, 26, 12.2, 10.2, GLD);
  // Warm cream muzzle & expressive eyebrows
  fg.ellipse(23.5, 30.8, 8.8, 5.8, CRM);
  fg.rotEllipse(17.5, 20.5, 2.4, 1.1, -0.18, CRM);
  fg.rotEllipse(29.5, 20.5, 2.4, 1.1, 0.18, CRM);

  // Rosy cheeks
  fg.ellipse(14.5, 28.8, 1.9, 1.2, RSE);
  fg.ellipse(32.5, 28.8, 1.9, 1.2, RSE);

  // Big starry eyes
  fg.stamp(15, 22.5, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(27.5, 22.5, EYE_5X5, { '#': INK, W: CRM });
  fg.set(17.5, 25.5, CYN);
  fg.set(30, 25.5, CYN);

  // Button nose & happy smile + tongue
  fg.roundRect(22, 27.5, 3.8, 2.6, 1, INK);
  fg.set(22.5, 27.5, CRM);
  fg.arc(21, 30.8, 2.6, 1.9, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 30.8, 2.6, 1.9, 0.1, Math.PI - 0.25, INK);
  fg.roundRect(22, 32, 3.8, 3, 1.2, RSE);

  // Tall pointy starry wizard hat
  fg.poly(
    [
      [11, 18],
      [22, 2],
      [30, 4],
      [27, 9],
      [36, 18],
    ],
    INK,
  );
  // Floppy curved brim
  fg.ellipse(23.5, 17.5, 16, 3.5, INK);
  // Arcane cyan hat band + gold buckle
  fg.roundRect(12.5, 14.2, 22, 2.6, 1, CYN);
  fg.rect(21, 14, 5, 3, GLD);
  fg.set(23.5, 15.5, INK);
  // Glowing gold & cream stars on hat cone
  fg.stamp(19, 8, SPARKLE_SM, { '#': GLD });
  fg.set(26, 7, CRM);
  fg.set(16, 12, CRM);
  fg.set(29, 12, GLD);

  fg.addOuterOutline(INK);
  // Subtle cream outer halo on dark top/bottom edges so hat tip pops
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildChefSamoyed(): StarterPixelArt {
  // 0: Bakery Sky, 1: Cloud White, 2: Pastry Gold, 3: Strawberry Red, 4: Frosting Pink, 5: Espresso Ink
  const palette: readonly RawRgb[] = [
    rgb(56, 189, 248), // #38bdf8
    rgb(248, 250, 252), // #f8fafc
    rgb(245, 158, 11), // #f59e0b
    rgb(239, 68, 68), // #ef4444
    rgb(244, 114, 182), // #f472b6
    rgb(30, 27, 75), // #1e1b4b
  ];
  const SKY = 0;
  const WHT = 1;
  const GLD = 2;
  const RED = 3;
  const PNK = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);

  // Cute bakery sparkles & strawberry hearts
  bg.stamp(2, 4, SPARKLE_LG, { '#': WHT });
  bg.stamp(41, 4, SPARKLE_LG, { '#': GLD });
  bg.stamp(3, 17, HEART_SM, { '#': PNK });
  bg.stamp(40, 16, HEART_SM, { '#': RED });
  bg.stamp(2, 29, SPARKLE_SM, { '#': GLD });

  // Gingham cafe counter strip at bottom
  bg.rect(0, 42, 48, 6, WHT);
  for (let x = 0; x < 48; x += 6) {
    bg.rect(x, 42, 3, 3, RED);
    bg.rect(x + 3, 45, 3, 3, RED);
  }
  bg.rect(0, 41, 48, 1, GLD);

  // Cute frosted cupcake sitting on right side of counter
  const cup = new PixelCanvas();
  cup.poly(
    [
      [38, 37],
      [46, 37],
      [45, 42],
      [39, 42],
    ],
    GLD,
  );
  cup.ellipse(42, 35.5, 4.3, 3, PNK);
  cup.circle(42, 32.5, 1.4, RED);
  cup.set(41, 35, WHT);
  cup.set(43.5, 34.5, GLD);
  cup.addOuterOutline(INK);
  bg.blit(cup);

  const fg = new PixelCanvas();

  // Fluffy Samoyed body & golden chef apron bib
  fg.ellipse(21.5, 43, 13, 8, WHT);
  fg.roundRect(14, 38.5, 15, 7, 1.8, GLD);
  fg.rect(17, 40, 9, 1, WHT);

  // Triangular fluffy white Samoyed ears peeking under chef toque
  fg.poly(
    [
      [10, 22],
      [7, 12],
      [14, 15],
    ],
    WHT,
  );
  fg.poly(
    [
      [33, 22],
      [36, 12],
      [29, 15],
    ],
    WHT,
  );
  fg.poly(
    [
      [10.5, 20],
      [9, 14.5],
      [13, 16.5],
    ],
    PNK,
  );
  fg.poly(
    [
      [32.5, 20],
      [34, 14.5],
      [30, 16.5],
    ],
    PNK,
  );

  // Big cloud-fluffy Samoyed head!
  fg.circle(10.5, 26, 4.2, WHT);
  fg.circle(32.5, 26, 4.2, WHT);
  fg.ellipse(21.5, 26, 13, 10.5, WHT);

  // Rosy frosting-pink cheeks
  fg.ellipse(12.5, 28, 2.2, 1.4, PNK);
  fg.ellipse(30.5, 28, 2.2, 1.4, PNK);

  // Sweet smiling eyes
  fg.stamp(13.5, 21.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(25.5, 21.5, EYE_5X5, { '#': INK, W: WHT });

  // Button nose & iconic joyful "Sammy smile"
  fg.roundRect(20, 26.5, 3.8, 2.6, 1, INK);
  fg.set(20.5, 26.5, WHT);
  fg.arc(18.8, 29.8, 2.8, 2.1, 0.2, Math.PI - 0.1, INK);
  fg.arc(24.2, 29.8, 2.8, 2.1, 0.1, Math.PI - 0.2, INK);
  fg.roundRect(19.8, 30.8, 4, 3.2, 1.4, PNK);
  fg.set(21.5, 31.8, INK);

  // Strawberry-red chef neckerchief with golden knot button
  const scarf = new PixelCanvas();
  scarf.roundRect(12, 35, 19, 3.5, 1.5, RED);
  scarf.poly(
    [
      [18, 37],
      [25, 37],
      [23, 43],
      [19, 41],
    ],
    RED,
  );
  scarf.circle(21.5, 37, 2.0, GLD);
  scarf.set(21, 36.2, WHT);
  scarf.addOuterOutline(INK);
  fg.blit(scarf);

  // Tall puffy pleated Chef Toque hat!
  const toque = new PixelCanvas();
  toque.circle(15.5, 8.5, 4.5, WHT);
  toque.circle(21.5, 6.5, 5.2, WHT);
  toque.circle(27.5, 8.5, 4.5, WHT);
  toque.roundRect(12.5, 10.5, 18, 7.5, 1.5, WHT);
  // Subtle gold pleat lines & crimson hat band accent
  toque.line(18, 8.5, 18, 13.5, GLD);
  toque.line(25, 8.5, 25, 13.5, GLD);
  toque.rect(12.5, 15.2, 18, 2, RED);
  toque.rect(12.5, 17, 18, 1, GLD);
  toque.addOuterOutline(INK);
  fg.blit(toque);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildNinjaAkita(): StarterPixelArt {
  // 0: Bamboo Teal, 1: Akita Gold, 2: Cream White, 3: Ninja Crimson, 4: Sakura Pink, 5: Shadow Navy
  const palette: readonly RawRgb[] = [
    rgb(15, 118, 110), // #0f766e
    rgb(245, 158, 11), // #f59e0b
    rgb(255, 251, 235), // #fffbeb
    rgb(225, 29, 72), // #e11d48
    rgb(249, 168, 212), // #f9a8d4
    rgb(24, 24, 47), // #18182f
  ];
  const TEL = 0;
  const GLD = 1;
  const CRM = 2;
  const RED = 3;
  const PNK = 4;
  const NVY = 5;

  const bg = new PixelCanvas();
  bg.fill(TEL);

  // Glowing full moon in top-right sky
  bg.circle(39, 8.5, 6.2, CRM);
  bg.set(37, 7, PNK);
  bg.set(41, 10, GLD);

  // Subtle vertical bamboo stalks along far edges
  bg.rect(1, 0, 2, 48, NVY);
  bg.rect(45, 18, 2, 30, NVY);
  bg.rect(1, 14, 2, 1, TEL);
  bg.rect(1, 30, 2, 1, TEL);
  bg.rect(45, 32, 2, 1, TEL);

  // Spinning cream shuriken stars & floating sakura petals cleanly clear of pup
  bg.stamp(3, 2, SHURIKEN, { '#': CRM });
  bg.stamp(39, 29, SHURIKEN, { '#': CRM });
  bg.stamp(4, 34, SPARKLE_SM, { '#': PNK });
  bg.circle(5, 13, 1.3, PNK);
  bg.circle(5, 22, 1.3, PNK);
  bg.circle(42, 23, 1.3, PNK);
  bg.circle(38, 39, 1.4, PNK);

  // Dojo roof trim bar along bottom
  bg.rect(0, 44, 48, 4, NVY);
  bg.rect(0, 44, 48, 1, RED);

  const fg = new PixelCanvas();

  // Fluttering crimson headband ribbon tails behind head on right!
  fg.poly(
    [
      [33, 18],
      [43, 13],
      [41, 18],
      [34, 21],
    ],
    RED,
  );
  fg.poly(
    [
      [34, 20],
      [44, 20],
      [42, 24],
      [33, 22],
    ],
    RED,
  );

  // Dark ninja tunic shoulders with gold trim
  fg.ellipse(22.5, 43.5, 13.5, 8, NVY);
  fg.poly(
    [
      [17, 38],
      [22.5, 46],
      [28, 38],
    ],
    CRM,
  );
  fg.line(17, 38, 22.5, 46, GLD, 1);
  fg.line(28, 38, 22.5, 46, GLD, 1);

  // Pointy Akita ears
  fg.poly(
    [
      [10, 21],
      [8, 7],
      [14, 7],
      [18, 16],
    ],
    GLD,
  );
  fg.poly(
    [
      [35, 21],
      [37, 7],
      [31, 7],
      [27, 16],
    ],
    GLD,
  );
  fg.poly(
    [
      [11.5, 18.5],
      [10.5, 10],
      [13.5, 10],
      [16, 16],
    ],
    PNK,
  );
  fg.poly(
    [
      [33.5, 18.5],
      [34.5, 10],
      [31.5, 10],
      [29, 16],
    ],
    PNK,
  );

  // Cute round Akita head
  fg.ellipse(22.5, 25, 13.5, 11, GLD);
  // Classic white cream cheeks & forehead blaze
  fg.ellipse(22.5, 29.2, 10.5, 6.8, CRM);
  fg.ellipse(12, 28, 4.2, 3.8, CRM);
  fg.ellipse(33, 28, 4.2, 3.8, CRM);

  // Determined yet adorable starry ninja eyes
  fg.stamp(13.5, 21.5, EYE_5X5, { '#': NVY, W: CRM });
  fg.stamp(26.5, 21.5, EYE_5X5, { '#': NVY, W: CRM });
  // Rosy blush
  fg.ellipse(12.5, 27.5, 2.0, 1.2, PNK);
  fg.ellipse(32.5, 27.5, 2.0, 1.2, PNK);

  // Button nose & playful grin
  fg.roundRect(20.5, 26.2, 4, 2.6, 1, NVY);
  fg.set(21, 26.2, CRM);
  fg.arc(19.5, 29.5, 2.6, 1.9, 0.25, Math.PI - 0.1, NVY);
  fg.arc(25.5, 29.5, 2.6, 1.9, 0.1, Math.PI - 0.25, NVY);
  fg.roundRect(21, 30.8, 3.6, 2.8, 1.2, RED);

  // Iconic crimson ninja headband + silver/cream metal plate!
  fg.roundRect(9.5, 15.2, 26, 4.2, 1.2, RED);
  fg.roundRect(17.5, 14.5, 10, 5.2, 1, CRM);
  fg.set(19, 16, NVY);
  fg.set(26, 16, NVY);
  fg.set(19, 18.2, NVY);
  fg.set(26, 18.2, NVY);
  // Mini red emblem dot on headband plate
  fg.rect(22, 16.5, 1, 1.5, RED);

  // Cozy crimson ninja scarf wrapping neck
  fg.roundRect(11.5, 34.5, 22, 4.8, 2, RED);
  fg.line(13, 36.8, 32, 36.8, GLD);

  fg.addOuterOutline(NVY);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildBeeChihuahua(): StarterPixelArt {
  // 0: Meadow Green, 1: Honey Yellow, 2: Sky-Wing Blue, 3: Biscuit Cream, 4: Blossom Pink, 5: Bumble Ink
  const palette: readonly RawRgb[] = [
    rgb(34, 197, 94), // #22c55e
    rgb(250, 204, 21), // #facc15
    rgb(56, 189, 248), // #38bdf8
    rgb(254, 243, 199), // #fef3c7
    rgb(251, 113, 133), // #fb7185
    rgb(28, 25, 23), // #1c1917
  ];
  const GRN = 0;
  const YLW = 1;
  const BLU = 2;
  const CRM = 3;
  const PNK = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(GRN);

  // Blooming spring daisies around the sunny meadow
  bg.stamp(2, 4, DAISY, { '#': CRM, C: PNK, Y: YLW });
  bg.stamp(40, 5, DAISY, { '#': CRM, C: PNK, Y: YLW });
  bg.stamp(2, 36, DAISY, { '#': PNK, C: CRM, Y: YLW });
  bg.stamp(40, 35, DAISY, { '#': CRM, C: PNK, Y: YLW });
  bg.stamp(41, 17, SPARKLE_SM, { '#': YLW });
  bg.stamp(3, 19, SPARKLE_SM, { '#': CRM });
  bg.set(14, 3, CRM);
  bg.set(34, 3, YLW);

  // Bottom honey-flower garden border
  bg.rect(0, 44, 48, 4, INK);
  bg.rect(0, 44, 48, 2, YLW);
  for (let x = 2; x < 48; x += 8) {
    bg.rect(x, 45, 2, 1, PNK);
  }

  const fg = new PixelCanvas();

  // Sparkling translucent sky-blue bumblebee wings peeking out both sides!
  fg.rotEllipse(8.5, 34, 6.2, 4.2, -0.42, BLU);
  fg.rotEllipse(38.5, 34, 6.2, 4.2, 0.42, BLU);
  fg.set(6, 32, CRM);
  fg.set(40, 32, CRM);

  // Plump yellow-and-black striped bumblebee hoodie body
  fg.ellipse(23.5, 42, 12.5, 8, YLW);
  fg.rect(12, 39, 23, 2.2, INK);
  fg.rect(13, 43.2, 21, 2.2, INK);

  // Bouncy bumblebee bobble antennae on top of hoodie!
  fg.line(18.5, 11, 15.5, 4.5, INK, 1);
  fg.line(28.5, 11, 31.5, 4.5, INK, 1);
  fg.circle(15, 4.2, 2.2, YLW);
  fg.circle(32, 4.2, 2.2, YLW);
  fg.set(14, 3.2, CRM);
  fg.set(31, 3.2, CRM);

  // Huge adorable Chihuahua ears sticking out sides of hoodie!
  fg.poly(
    [
      [11, 22],
      [4, 10],
      [11, 11],
      [17, 16],
    ],
    YLW,
  );
  fg.poly(
    [
      [36, 22],
      [43, 10],
      [36, 11],
      [30, 16],
    ],
    YLW,
  );
  fg.poly(
    [
      [11.5, 20],
      [7, 12.5],
      [11, 13],
      [15, 17],
    ],
    PNK,
  );
  fg.poly(
    [
      [35.5, 20],
      [40, 12.5],
      [36, 13],
      [32, 17],
    ],
    PNK,
  );

  // Yellow hoodie rim around biscuit-cream Chihuahua head
  fg.ellipse(23.5, 24.5, 13.5, 11.8, YLW);
  fg.ellipse(23.5, 25.5, 10.8, 9.5, CRM);
  // Cute stripe on top of bee hood
  fg.rect(17, 13.5, 13, 2.2, INK);

  // Big glossy sweet Chihuahua eyes
  fg.stamp(15, 21.5, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(27.5, 21.5, EYE_5X5, { '#': INK, W: CRM });

  // Rosy blossom-pink cheeks
  fg.ellipse(15.5, 28, 2.1, 1.3, PNK);
  fg.ellipse(31.5, 28, 2.1, 1.3, PNK);

  // Tiny button nose & joyful smile + pink tongue
  fg.roundRect(22, 26.2, 3.4, 2.3, 0.9, INK);
  fg.set(22.5, 26.2, CRM);
  fg.arc(21, 29.2, 2.5, 1.8, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 29.2, 2.5, 1.8, 0.1, Math.PI - 0.25, INK);
  fg.roundRect(22, 30.2, 3.6, 2.8, 1.2, PNK);

  // Cute pink collar ribbon + sky-blue honey charm
  fg.roundRect(14, 34.5, 19, 3, 1.2, PNK);
  fg.circle(23.5, 36.2, 2.0, BLU);
  fg.set(23, 35.5, CRM);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildRoyalCavalier(): StarterPixelArt {
  // 0: Royal Indigo, 1: Chestnut Coat, 2: Ermine White, 3: Crown Gold, 4: Velvet Crimson, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(67, 56, 202), // #4338ca
    rgb(180, 83, 9), // #b45309
    rgb(248, 250, 252), // #f8fafc
    rgb(250, 204, 21), // #facc15
    rgb(225, 29, 72), // #e11d48
    rgb(23, 21, 59), // #17153b
  ];
  const IND = 0;
  const CHN = 1;
  const WHT = 2;
  const GLD = 3;
  const RED = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(IND);

  // Palace banner accents, sparkles, and royal hearts
  bg.rect(0, 0, 48, 3, GLD);
  bg.rect(0, 45, 48, 3, RED);
  for (let x = 3; x < 48; x += 6) {
    bg.set(x, 46, GLD);
  }
  bg.stamp(2, 6, SPARKLE_LG, { '#': GLD });
  bg.stamp(41, 6, SPARKLE_LG, { '#': GLD });
  bg.stamp(1, 14, HEART_SM, { '#': RED });
  bg.stamp(42, 14, HEART_SM, { '#': RED });
  bg.stamp(2, 33, SPARKLE_SM, { '#': WHT });
  bg.stamp(43, 33, SPARKLE_SM, { '#': WHT });
  bg.set(11, 5, WHT);
  bg.set(36, 5, WHT);

  const fg = new PixelCanvas();

  // Velvet crimson royal cape with spotted ermine white trim!
  fg.poly(
    [
      [9, 47],
      [13, 35],
      [34, 35],
      [38, 47],
    ],
    RED,
  );
  fg.roundRect(10.5, 34.5, 26, 4.8, 2, WHT);
  // Classic ermine spots on white fur trim
  for (const sx of [14, 19, 28, 33]) {
    fg.rect(sx, 36.5, 1, 1.5, INK);
  }
  // Golden royal clasp medallion
  fg.circle(23.5, 37.2, 2.6, GLD);
  fg.ring(23.5, 37.2, 3.0, 2.1, INK);
  fg.set(22.5, 36.2, WHT);
  fg.set(23.5, 37.5, RED);

  // Silky wavy chestnut Cavalier Spaniel ears
  fg.rotEllipse(10, 28, 5.4, 12, 0.22, CHN);
  fg.rotEllipse(37, 28, 5.4, 12, -0.22, CHN);
  fg.circle(7.5, 35, 3.2, CHN);
  fg.circle(39.5, 35, 3.2, CHN);
  // Soft gold shimmer waves on ears
  fg.line(9.5, 22, 8.5, 30, GLD);
  fg.line(37.5, 22, 38.5, 30, GLD);

  // Cavalier head with classic chestnut crown & white blaze
  fg.ellipse(23.5, 25, 12.6, 10.6, WHT);
  fg.ellipse(15.5, 20.5, 6.2, 6, CHN);
  fg.ellipse(31.5, 20.5, 6.2, 6, CHN);
  // Soft white forehead diamond ("Blenheim spot" vibe!)
  fg.poly(
    [
      [23.5, 15.5],
      [20, 23],
      [27, 23],
    ],
    WHT,
  );
  fg.circle(23.5, 17, 1.4, CHN);

  // Big dreamy expressive puppy eyes
  fg.stamp(14.8, 21.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(27.8, 21.5, EYE_5X5, { '#': INK, W: WHT });

  // Rosy crimson blush cheeks
  fg.ellipse(13.5, 28, 2.0, 1.3, RED);
  fg.ellipse(33.5, 28, 2.0, 1.3, RED);

  // Button nose & gentle royal smile
  fg.roundRect(21.8, 26.8, 3.8, 2.5, 1, INK);
  fg.set(22.2, 26.8, WHT);
  fg.arc(20.8, 29.8, 2.5, 1.8, 0.25, Math.PI - 0.1, INK);
  fg.arc(26.2, 29.8, 2.5, 1.8, 0.1, Math.PI - 0.25, INK);
  fg.roundRect(22, 30.8, 3.4, 2.6, 1.2, RED);

  // Jeweled golden crown perched majestically atop head!
  const crown = new PixelCanvas();
  crown.poly(
    [
      [14, 15.5],
      [13, 6],
      [19, 10.5],
      [23.5, 4],
      [28, 10.5],
      [34, 6],
      [33, 15.5],
    ],
    GLD,
  );
  crown.rect(14, 13.2, 19, 2.5, RED);
  // Crown jewels & pearls on tips
  crown.circle(23.5, 14.2, 1.3, WHT);
  crown.set(17.5, 14.2, GLD);
  crown.set(29.5, 14.2, GLD);
  crown.set(13, 5.5, WHT);
  crown.set(23.5, 3.5, RED);
  crown.set(34, 5.5, WHT);
  crown.addOuterOutline(INK);
  fg.blit(crown);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildDjDalmatian(): StarterPixelArt {
  // 0: Synth Purple, 1: Snow White, 2: Neon Cyan, 3: Hot Magenta, 4: Beat Gold, 5: Spot Ink
  const palette: readonly RawRgb[] = [
    rgb(109, 40, 217), // #6d28d9
    rgb(248, 250, 252), // #f8fafc
    rgb(34, 211, 238), // #22d3ee
    rgb(236, 72, 153), // #ec4899
    rgb(250, 204, 21), // #facc15
    rgb(20, 18, 41), // #141229
  ];
  const PRP = 0;
  const WHT = 1;
  const CYN = 2;
  const MAG = 3;
  const GLD = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(PRP);

  // Retro neon equalizer bars along the bottom party floor!
  bg.rect(0, 44, 48, 4, INK);
  const eqColors = [CYN, MAG, GLD, CYN, MAG, GLD, CYN, MAG];
  const eqHeights = [7, 11, 5, 13, 8, 12, 6, 9];
  for (let i = 0; i < 8; i++) {
    const bx = i * 6 + 1;
    const bh = eqHeights[i];
    if (i === 0 || i === 7) {
      bg.rect(bx, 44 - bh, 4, bh, eqColors[i]);
    } else {
      bg.rect(bx, 44 - Math.min(4, bh), 4, Math.min(4, bh), eqColors[i]);
    }
  }

  // Floating golden music notes & neon disco sparkles
  bg.stamp(2, 5, MUSIC_NOTE, { '#': GLD });
  bg.stamp(40, 4, MUSIC_NOTE, { '#': CYN });
  bg.stamp(2, 20, SPARKLE_LG, { '#': MAG });
  bg.stamp(41, 21, SPARKLE_LG, { '#': GLD });
  bg.set(13, 3, WHT);
  bg.set(35, 3, WHT);
  bg.set(5, 31, CYN);
  bg.set(43, 31, MAG);

  const fg = new PixelCanvas();

  // Shoulders with clean rounded Dalmatian spots & gold DJ chain medallion!
  fg.ellipse(23.5, 42.5, 13, 8, WHT);
  fg.rect(15, 41, 3, 2, INK);
  fg.rect(29, 41, 2, 2, INK);
  fg.rect(19, 44, 2, 2, INK);
  // Gold DJ chain
  fg.arc(23.5, 35.5, 8.5, 5.2, 0.25, Math.PI - 0.25, GLD, 2);
  fg.circle(23.5, 41, 2.5, GLD);
  fg.ring(23.5, 41, 2.9, 2.1, INK);
  fg.set(22.5, 40, WHT);

  // Floppy Dalmatian ears
  fg.rotEllipse(11, 26, 4.8, 10, 0.25, INK);
  fg.rotEllipse(36, 26, 4.8, 10, -0.25, INK);
  fg.circle(10.5, 23, 1.6, WHT);

  // Round bright snow-white Dalmatian head with crisp spots
  fg.ellipse(23.5, 25, 12.8, 11.2, WHT);
  // Clean solid Dalmatian spots (well clear of eyes!)
  fg.roundRect(14, 15.5, 5, 3, 1, INK);
  fg.roundRect(28, 16, 4, 2.5, 0.8, INK);
  fg.rect(31.5, 20.5, 2, 2, INK);

  // Chunky neon cyan & hot-magenta DJ headphones!
  const phones = new PixelCanvas();
  // Headband arc over top of head
  phones.arc(23.5, 22.5, 14.5, 13.5, Math.PI * 1.06, Math.PI * 1.94, CYN, 3);
  phones.arc(23.5, 22.5, 15.2, 14.2, Math.PI * 1.3, Math.PI * 1.7, MAG, 1);
  // Big round glowing earcups
  phones.roundRect(6.5, 20, 6.2, 10.5, 2.5, MAG);
  phones.roundRect(34.3, 20, 6.2, 10.5, 2.5, MAG);
  phones.rect(8, 22.5, 3, 5.5, CYN);
  phones.rect(36, 22.5, 3, 5.5, CYN);
  phones.set(8.5, 23, WHT);
  phones.set(36.5, 23, WHT);
  phones.addOuterOutline(INK);
  fg.blit(phones);

  // Happy energetic eyes
  fg.stamp(15.2, 21.8, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(27.4, 21.8, EYE_5X5, { '#': INK, W: WHT });

  // Rosy magenta cheeks
  fg.ellipse(14.8, 28.2, 2.0, 1.2, MAG);
  fg.ellipse(32.2, 28.2, 2.0, 1.2, MAG);

  // Button nose & big party grin!
  fg.roundRect(21.8, 26.8, 3.8, 2.5, 1, INK);
  fg.set(22.2, 26.8, WHT);
  fg.arc(20.8, 29.8, 2.6, 1.9, 0.2, Math.PI - 0.1, INK);
  fg.arc(26.2, 29.8, 2.6, 1.9, 0.1, Math.PI - 0.2, INK);
  fg.roundRect(21.8, 31, 4, 3.2, 1.3, MAG);
  fg.set(23.5, 32, INK);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

// ============================================================================
// SERIES 3 — Surprise Set (6 Puppies)
// ============================================================================

export function buildSurferGolden(): StarterPixelArt {
  // 0: Ocean Teal, 1: Golden Coat, 2: Surf White, 3: Coral Sunset, 4: Sunny Yellow, 5: Deep Navy
  const palette: readonly RawRgb[] = [
    rgb(14, 165, 233), // #0ea5e9
    rgb(245, 158, 11), // #f59e0b
    rgb(248, 250, 252), // #f8fafc
    rgb(244, 63, 94), // #f43f5e
    rgb(253, 224, 71), // #fde047
    rgb(23, 21, 59), // #17153b
  ];
  const SKY = 0;
  const GLD = 1;
  const WHT = 2;
  const CRL = 3;
  const YLW = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);

  // Bright beach sun top-left & fluffy clouds
  bg.circle(5, 5, 5.5, YLW);
  bg.rect(12, 3, 2, 1, YLW);
  bg.rect(10, 9, 2, 1, YLW);
  bg.rect(4, 12, 1, 2, YLW);
  bg.stamp(35, 3, CLOUD_SM, { '#': WHT });
  bg.stamp(39, 13, SPARKLE_SM, { '#': YLW });
  bg.stamp(2, 19, SPARKLE_SM, { '#': WHT });

  // Curling ocean wave crests along bottom
  bg.rect(0, 39, 48, 9, INK);
  for (let x = 0; x < 48; x += 8) {
    bg.circle(x + 4, 41, 4, SKY);
    bg.arc(x + 4, 39.8, 3.8, 2.5, Math.PI * 1.1, Math.PI * 1.9, WHT, 1);
  }
  bg.rect(0, 44, 48, 4, SKY);
  for (let x = 2; x < 48; x += 9) {
    bg.line(x, 45, x + 3, 45, WHT);
  }

  const fg = new PixelCanvas();

  // Tilted coral-and-yellow striped surfboard beneath paws
  fg.rotEllipse(24, 41, 17, 4.2, -0.08, CRL);
  fg.line(10, 42, 38, 39.5, YLW, 2);
  fg.set(24, 41, WHT);

  // Golden Retriever shoulders
  fg.ellipse(23.5, 35.5, 10.5, 6.2, GLD);
  fg.ellipse(23.5, 36.5, 5.5, 4.5, WHT);

  // Floppy golden ears fluttering slightly in sea breeze
  fg.rotEllipse(10.5, 22, 4.8, 9.5, 0.35, GLD);
  fg.rotEllipse(36.5, 22, 4.8, 9.5, -0.35, GLD);

  // Happy golden head
  fg.ellipse(23.5, 21.5, 11.8, 9.8, GLD);
  fg.ellipse(23.5, 26.2, 8.2, 5.2, WHT);

  // Cool coral-rimmed dark sunglasses!
  fg.roundRect(12.5, 17, 9.5, 6, 1.8, INK);
  fg.roundRect(25, 17, 9.5, 6, 1.8, INK);
  fg.rect(22, 19, 3, 1.5, INK);
  fg.rect(12.5, 16.5, 9.5, 1.2, CRL);
  fg.rect(25, 16.5, 9.5, 1.2, CRL);
  // Crisp sun glare reflections on lenses
  fg.line(14, 18.5, 16, 21, WHT);
  fg.line(26.5, 18.5, 28.5, 21, WHT);

  // Nose & joyful beach grin
  fg.roundRect(22, 24, 3.8, 2.5, 1, INK);
  fg.set(22.5, 24, WHT);
  fg.arc(21, 27, 2.6, 1.8, 0.25, Math.PI - 0.1, INK);
  fg.arc(26, 27, 2.6, 1.8, 0.1, Math.PI - 0.25, INK);
  fg.roundRect(22, 28, 3.6, 3, 1.2, CRL);

  // Little surfboard paws gripping board
  fg.roundRect(14, 38, 5, 4, 1.5, WHT);
  fg.roundRect(28, 36.5, 5, 4, 1.5, WHT);
  fg.set(16, 40, INK);
  fg.set(30, 38.5, INK);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildDetectiveBloodhound(): StarterPixelArt {
  // 0: Sage Fog, 1: Hound Tan, 2: Cream, 3: Trench Gold, 4: Lens Cyan, 5: Ink Brown
  const palette: readonly RawRgb[] = [
    rgb(16, 185, 129), // #10b981
    rgb(180, 83, 9), // #b45309
    rgb(255, 251, 235), // #fffbeb
    rgb(250, 204, 21), // #facc15
    rgb(56, 189, 248), // #38bdf8
    rgb(30, 27, 45), // #1e1b2d
  ];
  const FOG = 0;
  const TAN = 1;
  const CRM = 2;
  const GLD = 3;
  const CYN = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(FOG);

  // Mystery paw clues & sparkles around foggy street
  bg.stamp(2, 4, PAW_SM, { '#': CRM });
  bg.stamp(41, 4, PAW_SM, { '#': CRM });
  bg.stamp(2, 20, SPARKLE_SM, { '#': GLD });
  bg.stamp(41, 16, SPARKLE_LG, { '#': GLD });
  bg.stamp(3, 33, PAW_SM, { '#': INK });
  bg.rect(0, 44, 48, 4, INK);
  bg.rect(0, 44, 48, 1, GLD);

  const fg = new PixelCanvas();

  // Cozy golden detective trench coat collar & bowtie
  fg.poly(
    [
      [10, 47],
      [14, 35],
      [33, 35],
      [37, 47],
    ],
    GLD,
  );
  fg.poly(
    [
      [15, 35],
      [23.5, 44],
      [32, 35],
    ],
    CRM,
  );
  fg.poly(
    [
      [19, 36],
      [23.5, 38],
      [19, 41],
    ],
    INK,
  );
  fg.poly(
    [
      [28, 36],
      [23.5, 38],
      [28, 41],
    ],
    INK,
  );
  fg.circle(23.5, 38.5, 1.5, TAN);

  // Iconic long droopy Bloodhound ears
  fg.rotEllipse(10, 28, 5, 11.5, 0.18, TAN);
  fg.rotEllipse(37, 28, 5, 11.5, -0.18, TAN);
  fg.rotEllipse(10, 28, 2.5, 7, 0.18, INK);
  fg.rotEllipse(37, 28, 2.5, 7, -0.18, INK);

  // Round hound head + wrinkled forehead + cream muzzle
  fg.ellipse(23.5, 25, 12.2, 10.5, TAN);
  fg.ellipse(23.5, 29.8, 8.8, 5.8, CRM);
  fg.ellipse(14.5, 28, 2, 1.3, GLD);
  fg.ellipse(32.5, 28, 2, 1.3, GLD);

  // Curious bright detective eyes
  fg.stamp(15, 21.5, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(27.5, 21.5, EYE_5X5, { '#': INK, W: CRM });

  // Button nose & gentle smile
  fg.roundRect(21.8, 26.8, 3.8, 2.5, 1, INK);
  fg.set(22.2, 26.8, CRM);
  fg.arc(20.8, 29.8, 2.5, 1.8, 0.25, Math.PI - 0.1, INK);
  fg.arc(26.2, 29.8, 2.5, 1.8, 0.1, Math.PI - 0.25, INK);

  // Classic deerstalker detective cap (golden & ink checks!)
  const hat = new PixelCanvas();
  hat.ellipse(23.5, 14.5, 12.5, 6.5, GLD);
  for (let x = 14; x < 34; x += 4) {
    hat.rect(x, 11, 2, 2, INK);
    hat.rect(x + 2, 13, 2, 2, INK);
  }
  hat.ellipse(23.5, 17, 15, 2.8, TAN);
  hat.circle(23.5, 7.5, 1.8, INK);
  hat.addOuterOutline(INK);
  fg.blit(hat);

  // Oversized glowing magnifying glass held on right!
  const mag = new PixelCanvas();
  mag.line(39, 34, 44, 43, TAN, 3);
  mag.circle(36.5, 31, 5.2, CYN);
  mag.ring(36.5, 31, 5.8, 4.1, GLD);
  mag.set(34.5, 29, CRM);
  mag.set(35.5, 28, CRM);
  mag.addOuterOutline(INK);
  fg.blit(mag);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildGardenerBichon(): StarterPixelArt {
  // 0: Sky Blue, 1: Bichon White, 2: Leaf Green, 3: Straw Gold, 4: Tulip Pink, 5: Soil Ink
  const palette: readonly RawRgb[] = [
    rgb(125, 211, 252), // #7dd3fc
    rgb(255, 251, 235), // #fffbeb
    rgb(34, 197, 94), // #22c55e
    rgb(245, 158, 11), // #f59e0b
    rgb(244, 114, 182), // #f472b6
    rgb(41, 28, 28), // #291c1c
  ];
  const SKY = 0;
  const WHT = 1;
  const GRN = 2;
  const GLD = 3;
  const PNK = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);

  // Clouds, sparkles, and sunny meadow floor
  bg.stamp(2, 4, CLOUD_SM, { '#': WHT });
  bg.stamp(40, 15, SPARKLE_SM, { '#': GLD });
  bg.stamp(2, 22, SPARKLE_SM, { '#': WHT });
  bg.rect(0, 40, 48, 8, GRN);
  for (let x = 2; x < 48; x += 8) {
    bg.stamp(x, 42, SPARKLE_SM, { '#': PNK });
  }

  // Cute blooming pink tulip flower beside pup
  bg.rect(41, 31, 2, 10, GRN);
  bg.poly(
    [
      [39, 34],
      [41, 36],
      [39, 37],
    ],
    GRN,
  );
  bg.poly(
    [
      [38.5, 28],
      [42, 24],
      [45.5, 28],
      [44, 32],
      [40, 32],
    ],
    PNK,
  );
  bg.set(41, 28, WHT);

  const fg = new PixelCanvas();

  // Overalls & green gardening apron
  fg.ellipse(21.5, 42, 12.5, 8, WHT);
  fg.roundRect(14, 36, 15, 9, 2, GRN);
  fg.circle(17, 38, 1.4, GLD);
  fg.circle(26, 38, 1.4, GLD);

  // Super round fluffy cloud-puff Bichon head!
  const puffs: ReadonlyArray<readonly [number, number, number]> = [
    [10, 25, 5],
    [33, 25, 5],
    [12, 19, 4.5],
    [31, 19, 4.5],
    [13, 30, 4.5],
    [30, 30, 4.5],
  ];
  for (const [px, py, pr] of puffs) fg.circle(px, py, pr, WHT);
  fg.ellipse(21.5, 24.5, 11.5, 9.8, WHT);

  // Rosy cheeks & sweet glossy eyes
  fg.ellipse(13.5, 27, 2.1, 1.3, PNK);
  fg.ellipse(29.5, 27, 2.1, 1.3, PNK);
  fg.stamp(14, 21.5, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(25, 21.5, EYE_5X5, { '#': INK, W: WHT });

  // Nose & happy smile
  fg.roundRect(20, 26, 3.6, 2.4, 0.9, INK);
  fg.set(20.5, 26, WHT);
  fg.arc(19, 29, 2.5, 1.8, 0.25, Math.PI - 0.1, INK);
  fg.arc(24, 29, 2.5, 1.8, 0.1, Math.PI - 0.25, INK);
  fg.roundRect(20, 30, 3.4, 2.6, 1.1, PNK);

  // Sunny woven straw sunhat with pink ribbon & daisy!
  const hat = new PixelCanvas();
  hat.ellipse(21.5, 14, 10, 6.2, GLD);
  hat.ellipse(21.5, 16.5, 16, 3.2, GLD);
  hat.rect(12, 13.5, 19, 2.2, PNK);
  hat.stamp(25, 11.5, DAISY, { '#': WHT, C: WHT, Y: GLD });
  hat.addOuterOutline(INK);
  fg.blit(hat);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildPainterBeagle(): StarterPixelArt {
  // 0: Cream Canvas, 1: Beagle Amber, 2: Cocoa Ear, 3: Beret Crimson, 4: Paint Blue, 5: Ink Navy
  const palette: readonly RawRgb[] = [
    rgb(254, 243, 199), // #fef3c7
    rgb(245, 158, 11), // #f59e0b
    rgb(146, 64, 14), // #92400e
    rgb(225, 29, 72), // #e11d48
    rgb(14, 165, 233), // #0ea5e9
    rgb(23, 21, 59), // #17153b
  ];
  const CRM = 0;
  const AMB = 1;
  const BRN = 2;
  const RED = 3;
  const BLU = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(CRM);

  // Playful colorful paint splashes around studio canvas!
  bg.circle(5, 6, 3.2, BLU);
  bg.set(9, 4, BLU);
  bg.circle(42, 8, 3.0, RED);
  bg.set(38, 11, RED);
  bg.circle(4, 29, 2.5, RED);
  bg.circle(43, 24, 2.5, AMB);
  bg.stamp(3, 16, SPARKLE_SM, { '#': AMB });
  bg.rect(0, 44, 48, 4, BLU);
  bg.rect(0, 44, 48, 1, RED);

  const fg = new PixelCanvas();

  // Artist smock & crimson bowtie
  fg.ellipse(22.5, 43, 12.5, 8, BLU);
  fg.ellipse(22.5, 42, 6, 5.5, CRM);

  // Floppy cocoa beagle ears
  fg.rotEllipse(10, 27, 5, 10.5, 0.22, BRN);
  fg.rotEllipse(35, 27, 5, 10.5, -0.22, BRN);

  // Head & cream muzzle
  fg.ellipse(22.5, 24.5, 12, 10, AMB);
  fg.ellipse(22.5, 29.5, 8.6, 5.8, CRM);
  fg.ellipse(13.8, 27.5, 2, 1.3, RED);
  fg.ellipse(31.2, 27.5, 2, 1.3, RED);

  // Bright happy eyes
  fg.stamp(14.2, 21, EYE_5X5, { '#': INK, W: CRM });
  fg.stamp(26.2, 21, EYE_5X5, { '#': INK, W: CRM });

  // Button nose & smile
  fg.roundRect(20.8, 26.2, 3.6, 2.5, 1, INK);
  fg.set(21.2, 26.2, CRM);
  fg.arc(19.8, 29.2, 2.5, 1.8, 0.25, Math.PI - 0.1, INK);
  fg.arc(25.2, 29.2, 2.5, 1.8, 0.1, Math.PI - 0.25, INK);
  fg.roundRect(21, 30.2, 3.5, 2.6, 1.1, RED);

  // Jaunty tilted crimson French beret!
  const beret = new PixelCanvas();
  beret.rotEllipse(22.5, 12.5, 13.5, 5.8, -0.14, RED);
  beret.rect(21.5, 5.5, 2, 3, INK);
  beret.line(14, 10.5, 23, 9, CRM);
  beret.addOuterOutline(INK);
  fg.blit(beret);

  // Cute wooden artist palette with colorful paint dabs on right!
  const pal = new PixelCanvas();
  pal.rotEllipse(37.5, 37.5, 6.8, 5.2, -0.25, AMB);
  pal.circle(35, 35.5, 1.2, RED);
  pal.circle(39, 34.5, 1.2, BLU);
  pal.circle(41, 37.5, 1.2, CRM);
  pal.circle(36, 39.5, 1.2, BRN);
  pal.addOuterOutline(INK);
  fg.blit(pal);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildSkaterBullterrier(): StarterPixelArt {
  // 0: Sunset Coral, 1: Snow White, 2: Neon Teal, 3: Skate Gold, 4: Rad Purple, 5: Asphalt Ink
  const palette: readonly RawRgb[] = [
    rgb(251, 113, 133), // #fb7185
    rgb(248, 250, 252), // #f8fafc
    rgb(45, 212, 191), // #2dd4bf
    rgb(250, 204, 21), // #facc15
    rgb(124, 58, 237), // #7c3aed
    rgb(24, 24, 47), // #18182f
  ];
  const CRL = 0;
  const WHT = 1;
  const TEL = 2;
  const GLD = 3;
  const PRP = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(CRL);

  // Diagonal radical skatepark stripes & lightning sparkles
  bg.rect(0, 39, 48, 9, INK);
  bg.rect(0, 39, 48, 2, TEL);
  for (let x = 2; x < 48; x += 8) {
    bg.rect(x, 43, 4, 1, GLD);
  }
  bg.stamp(2, 4, SPARKLE_LG, { '#': GLD });
  bg.stamp(40, 6, STAR_X, { '#': WHT });
  bg.stamp(3, 21, SPARKLE_SM, { '#': TEL });
  bg.stamp(41, 22, SPARKLE_SM, { '#': GLD });

  const fg = new PixelCanvas();

  // Radical purple-and-gold skateboard deck + teal wheels!
  fg.roundRect(7, 36.5, 34, 4.2, 2, PRP);
  fg.rect(10, 38, 28, 1.2, GLD);
  fg.circle(13.5, 42, 2.5, TEL);
  fg.circle(34.5, 42, 2.5, TEL);
  fg.set(13.5, 42, WHT);
  fg.set(34.5, 42, WHT);

  // Cool white hoodie shoulders
  fg.ellipse(23.5, 33, 10.5, 6.2, PRP);
  fg.rect(18, 31, 11, 5, TEL);

  // Pointy ears poking around backwards snapback
  fg.poly(
    [
      [12, 18],
      [9, 6],
      [15, 7],
      [18, 15],
    ],
    WHT,
  );
  fg.poly(
    [
      [35, 18],
      [38, 6],
      [32, 7],
      [29, 15],
    ],
    WHT,
  );

  // Cute round skater pup head with classic purple eye-patch spot
  fg.ellipse(23.5, 22.5, 11.8, 9.8, WHT);
  fg.ellipse(16.5, 20.5, 4.8, 4.2, PRP);

  // Confident glossy eyes & cheeky grin
  fg.stamp(14.5, 19, EYE_5X5, { '#': INK, W: WHT });
  fg.stamp(27.5, 19, EYE_5X5, { '#': INK, W: WHT });
  fg.ellipse(13.5, 25.5, 1.8, 1.1, CRL);
  fg.ellipse(33.5, 25.5, 1.8, 1.1, CRL);
  fg.roundRect(21.5, 24.5, 4, 2.6, 1, INK);
  fg.set(22, 24.5, WHT);
  fg.arc(21, 27.5, 2.5, 1.7, 0.2, Math.PI - 0.1, INK);
  fg.arc(26, 27.5, 2.5, 1.7, 0.1, Math.PI - 0.2, INK);
  fg.roundRect(22, 28.5, 3.6, 2.4, 1, CRL);

  // Backwards neon-teal snapback cap with yellow brim tab!
  const cap = new PixelCanvas();
  cap.ellipse(23.5, 12.5, 11, 5.8, TEL);
  cap.roundRect(26, 12.5, 13, 3.2, 1.4, GLD);
  cap.rect(14, 13, 18, 2, PRP);
  cap.addOuterOutline(INK);
  fg.blit(cap);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}

export function buildSleepyLab(): StarterPixelArt {
  // 0: Night Indigo, 1: Honey Lab, 2: Pillow White, 3: Star Gold, 4: Pajama Rose, 5: Deep Ink
  const palette: readonly RawRgb[] = [
    rgb(67, 56, 202), // #4338ca
    rgb(245, 185, 113), // #f5b971
    rgb(248, 250, 252), // #f8fafc
    rgb(250, 204, 21), // #facc15
    rgb(244, 114, 182), // #f472b6
    rgb(23, 21, 59), // #17153b
  ];
  const SKY = 0;
  const LAB = 1;
  const WHT = 2;
  const GLD = 3;
  const PNK = 4;
  const INK = 5;

  const bg = new PixelCanvas();
  bg.fill(SKY);

  // Crescent moon, twinkling stars, and floating Zzzs!
  bg.circle(40, 7.5, 5, GLD);
  bg.circle(42.2, 6, 4.4, SKY);
  bg.stamp(2, 4, SPARKLE_LG, { '#': GLD });
  bg.stamp(3, 15, ZZZ_SM, { '#': WHT });
  bg.stamp(8, 10, ZZZ_SM, { '#': GLD });
  bg.stamp(41, 20, SPARKLE_SM, { '#': WHT });
  bg.set(18, 3, GLD);
  bg.set(30, 4, WHT);

  const fg = new PixelCanvas();

  // Giant fluffy cloud pillow underneath cozy pup!
  fg.roundRect(4, 34, 40, 12, 5, WHT);
  fg.circle(8, 36, 4, WHT);
  fg.circle(40, 36, 4, WHT);
  fg.line(9, 43, 39, 43, PNK);

  // Cozy pink polka-dot blanket tucked up to chin
  fg.roundRect(9, 36, 30, 11, 4, PNK);
  for (const [bx, by] of [
    [15, 40],
    [23, 42],
    [31, 40],
    [19, 44],
    [28, 44],
  ]) {
    fg.circle(bx, by, 1.4, WHT);
  }

  // Floppy sleeping Lab ears
  fg.rotEllipse(10.5, 29, 5, 9, 0.3, LAB);
  fg.rotEllipse(36.5, 29, 5, 9, -0.3, LAB);

  // Sweet sleepy Lab head resting on pillow
  fg.ellipse(23.5, 27, 12.2, 9.8, LAB);
  fg.ellipse(23.5, 31, 7.5, 4.8, WHT);

  // Peaceful closed smiling eyes `u  u`
  fg.arc(16.8, 25.5, 2.8, 2.0, 0.15, Math.PI - 0.15, INK, 2);
  fg.arc(30.2, 25.5, 2.8, 2.0, 0.15, Math.PI - 0.15, INK, 2);
  fg.ellipse(13.5, 28.5, 2, 1.3, PNK);
  fg.ellipse(33.5, 28.5, 2, 1.3, PNK);

  // Cute nose & content little sleep smile
  fg.roundRect(22, 28.5, 3.6, 2.4, 1, INK);
  fg.set(22.5, 28.5, WHT);
  fg.arc(21.5, 31.5, 2.0, 1.4, 0.25, Math.PI - 0.1, INK);
  fg.arc(25.5, 31.5, 2.0, 1.4, 0.1, Math.PI - 0.25, INK);

  // Drooping starry pink nightcap with golden pom-pom!
  const cap = new PixelCanvas();
  cap.poly(
    [
      [12, 20],
      [23, 7],
      [34, 12],
      [39, 20],
      [34, 21],
      [31, 16],
      [34, 20],
    ],
    PNK,
  );
  cap.roundRect(12, 18.5, 23, 3, 1.4, WHT);
  cap.circle(39, 20.5, 2.6, GLD);
  cap.stamp(22, 11, SPARKLE_SM, { '#': GLD });
  cap.addOuterOutline(INK);
  fg.blit(cap);

  fg.addOuterOutline(INK);
  bg.blit(fg);

  return {
    width: GRID_SIZE,
    height: GRID_SIZE,
    palette,
    rgba: bg.toRgba(palette),
  };
}
