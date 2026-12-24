import type { StarterDefinition, StarterId } from '../types';

export const STARTER_CANVAS_SIZE = 384;

export const STARTER_DEFINITIONS: readonly StarterDefinition[] = [
  {
    id: 'sunny-corgi',
    name: 'Sunny Corgi',
    shortLabel: 'Sunny',
    subtitle: 'Pointy-eared grin',
    accentHex: '#f97316',
  },
  {
    id: 'berry-frenchie',
    name: 'Berry Frenchie',
    shortLabel: 'Berry',
    subtitle: 'Bat-eared sweetheart',
    accentHex: '#a855f7',
  },
  {
    id: 'minty-shiba',
    name: 'Minty Pup',
    shortLabel: 'Minty',
    subtitle: 'Floppy-eared buddy',
    accentHex: '#14b8a6',
  },
];

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? radius : radius * 0.34;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGlossyEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  pupilColor: string,
): void {
  ctx.fillStyle = pupilColor;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.32, y - r * 0.34, r * 0.38, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x + r * 0.28, y + r * 0.28, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSunnyCorgi(ctx: CanvasRenderingContext2D, s: number): void {
  // Playful sky-blue & teal radial background
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 0, s, s);

  ctx.fillStyle = '#0ea5e9';
  for (let i = 0; i < 8; i++) {
    const a1 = (i * Math.PI) / 4;
    const a2 = a1 + Math.PI / 8;
    ctx.beginPath();
    ctx.moveTo(s / 2, s * 0.56);
    ctx.arc(s / 2, s * 0.56, s * 0.9, a1, a2);
    ctx.closePath();
    ctx.fill();
  }

  // Cheerful stars
  drawSparkle(ctx, s * 0.15, s * 0.16, s * 0.055, '#fde047');
  drawSparkle(ctx, s * 0.86, s * 0.18, s * 0.048, '#fde047');
  drawSparkle(ctx, s * 0.88, s * 0.66, s * 0.04, '#fff7ed');

  // Chest / shoulders
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.92, s * 0.34, s * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.92, s * 0.2, s * 0.19, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tall pointy corgi ears
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(s * 0.19, s * 0.44);
  ctx.quadraticCurveTo(s * 0.13, s * 0.1, s * 0.29, s * 0.11);
  ctx.quadraticCurveTo(s * 0.4, s * 0.16, s * 0.4, s * 0.35);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(s * 0.81, s * 0.44);
  ctx.quadraticCurveTo(s * 0.87, s * 0.1, s * 0.71, s * 0.11);
  ctx.quadraticCurveTo(s * 0.6, s * 0.16, s * 0.6, s * 0.35);
  ctx.closePath();
  ctx.fill();

  // Inner ear coral-pink
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.moveTo(s * 0.23, s * 0.39);
  ctx.quadraticCurveTo(s * 0.19, s * 0.19, s * 0.29, s * 0.18);
  ctx.quadraticCurveTo(s * 0.35, s * 0.22, s * 0.36, s * 0.34);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(s * 0.77, s * 0.39);
  ctx.quadraticCurveTo(s * 0.81, s * 0.19, s * 0.71, s * 0.18);
  ctx.quadraticCurveTo(s * 0.65, s * 0.22, s * 0.64, s * 0.34);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.52, s * 0.32, s * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cream blaze & fluffy cheeks
  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.61, s * 0.26, s * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(s * 0.44, s * 0.52);
  ctx.quadraticCurveTo(s * 0.5, s * 0.28, s * 0.56, s * 0.52);
  ctx.closePath();
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = '#fb7185';
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  ctx.ellipse(s * 0.3, s * 0.58, s * 0.058, s * 0.04, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.7, s * 0.58, s * 0.058, s * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Expressive eyes
  drawGlossyEye(ctx, s * 0.36, s * 0.48, s * 0.052, '#1e1b4b');
  drawGlossyEye(ctx, s * 0.64, s * 0.48, s * 0.052, '#1e1b4b');

  // Nose
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.57, s * 0.058, s * 0.042, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.ellipse(s * 0.48, s * 0.556, s * 0.018, s * 0.01, 0, 0, Math.PI * 2);
  ctx.fill();

  // Big smile & tongue-out
  ctx.fillStyle = '#fb7185';
  drawRoundedRect(ctx, s * 0.455, s * 0.64, s * 0.09, s * 0.095, s * 0.045);
  ctx.fill();

  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = s * 0.022;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(s * 0.43, s * 0.62, s * 0.07, 0.2, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(s * 0.57, s * 0.62, s * 0.07, Math.PI * 0.15, Math.PI - 0.2);
  ctx.stroke();

  // Coral-red collar & gold tag
  ctx.fillStyle = '#ef4444';
  drawRoundedRect(ctx, s * 0.26, s * 0.74, s * 0.48, s * 0.085, s * 0.042);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.84, s * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = s * 0.014;
  ctx.stroke();
}

function drawBerryFrenchie(ctx: CanvasRenderingContext2D, s: number): void {
  // Playful warm berry-pink & soft peach background
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(0, 0, s, s);

  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(s * 0.18, s * 0.2, s * 0.16, 0, Math.PI * 2);
  ctx.arc(s * 0.84, s * 0.24, s * 0.13, 0, Math.PI * 2);
  ctx.arc(s * 0.14, s * 0.76, s * 0.14, 0, Math.PI * 2);
  ctx.arc(s * 0.87, s * 0.78, s * 0.17, 0, Math.PI * 2);
  ctx.fill();

  // Sunny dots
  drawSparkle(ctx, s * 0.82, s * 0.15, s * 0.05, '#facc15');
  drawSparkle(ctx, s * 0.15, s * 0.16, s * 0.045, '#fef3c7');

  // Body
  ctx.fillStyle = '#7e22ce';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.94, s * 0.34, s * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.93, s * 0.16, s * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wide rounded Frenchie bat ears
  ctx.fillStyle = '#7e22ce';
  ctx.beginPath();
  ctx.ellipse(s * 0.25, s * 0.28, s * 0.13, s * 0.21, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(s * 0.75, s * 0.28, s * 0.13, s * 0.21, 0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f9a8d4';
  ctx.beginPath();
  ctx.ellipse(s * 0.26, s * 0.29, s * 0.078, s * 0.135, -0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(s * 0.74, s * 0.29, s * 0.078, s * 0.135, 0.24, 0, Math.PI * 2);
  ctx.fill();

  // Square-cute Frenchie head
  ctx.fillStyle = '#9333ea';
  drawRoundedRect(ctx, s * 0.19, s * 0.29, s * 0.62, s * 0.49, s * 0.24);
  ctx.fill();

  // Cream muzzle mask
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.63, s * 0.24, s * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye patches
  ctx.fillStyle = '#581c87';
  ctx.beginPath();
  ctx.ellipse(s * 0.36, s * 0.48, s * 0.095, s * 0.088, -0.1, 0, Math.PI * 2);
  ctx.ellipse(s * 0.64, s * 0.48, s * 0.095, s * 0.088, 0.1, 0, Math.PI * 2);
  ctx.fill();

  drawGlossyEye(ctx, s * 0.36, s * 0.48, s * 0.056, '#1e1b4b');
  drawGlossyEye(ctx, s * 0.64, s * 0.48, s * 0.056, '#1e1b4b');

  // Rosy cheeks
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.ellipse(s * 0.28, s * 0.6, s * 0.052, s * 0.036, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.72, s * 0.6, s * 0.052, s * 0.036, 0, 0, Math.PI * 2);
  ctx.fill();

  // Nose & wide smile with happy tongue
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.56, s * 0.065, s * 0.044, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fb7185';
  drawRoundedRect(ctx, s * 0.45, s * 0.645, s * 0.1, s * 0.1, s * 0.05);
  ctx.fill();

  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = s * 0.022;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(s * 0.42, s * 0.625, s * 0.08, 0.25, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(s * 0.58, s * 0.625, s * 0.08, Math.PI * 0.15, Math.PI - 0.25);
  ctx.stroke();

  // Sunny yellow bandana collar
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(s * 0.24, s * 0.75);
  ctx.lineTo(s * 0.76, s * 0.75);
  ctx.lineTo(s * 0.5, s * 0.94);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#eab308';
  drawRoundedRect(ctx, s * 0.24, s * 0.73, s * 0.52, s * 0.075, s * 0.038);
  ctx.fill();
}

function drawMintyShiba(ctx: CanvasRenderingContext2D, s: number): void {
  // Fresh mint & sunshine background
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(0, 0, s, s);

  // Diagonal candy stripes
  ctx.fillStyle = '#14b8a6';
  for (let i = -2; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(i * s * 0.22, 0);
    ctx.lineTo(i * s * 0.22 + s * 0.1, 0);
    ctx.lineTo(i * s * 0.22 - s * 0.28 + s * 0.1, s);
    ctx.lineTo(i * s * 0.22 - s * 0.28, s);
    ctx.closePath();
    ctx.fill();
  }

  // Cheerful sun burst frame accents
  drawSparkle(ctx, s * 0.16, s * 0.18, s * 0.06, '#fef08a');
  drawSparkle(ctx, s * 0.85, s * 0.16, s * 0.05, '#fef08a');
  drawSparkle(ctx, s * 0.84, s * 0.82, s * 0.045, '#fffbeb');

  // Body
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.93, s * 0.33, s * 0.21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.93, s * 0.18, s * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Long floppy beagle/spaniel ears
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.ellipse(s * 0.18, s * 0.56, s * 0.13, s * 0.27, 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(s * 0.82, s * 0.56, s * 0.13, s * 0.27, -0.28, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.49, s * 0.3, s * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crown spot
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.28, s * 0.19, s * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cream eyebrows
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.ellipse(s * 0.37, s * 0.38, s * 0.06, s * 0.032, -0.25, 0, Math.PI * 2);
  ctx.ellipse(s * 0.63, s * 0.38, s * 0.06, s * 0.032, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Cream muzzle
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.62, s * 0.22, s * 0.145, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.ellipse(s * 0.3, s * 0.58, s * 0.055, s * 0.038, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.7, s * 0.58, s * 0.055, s * 0.038, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  drawGlossyEye(ctx, s * 0.37, s * 0.47, s * 0.052, '#1e1b4b');
  drawGlossyEye(ctx, s * 0.63, s * 0.47, s * 0.052, '#1e1b4b');

  // Nose
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.56, s * 0.058, s * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();

  // Playful side tongue-out smile
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.ellipse(s * 0.54, s * 0.69, s * 0.048, s * 0.065, 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = s * 0.022;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(s * 0.43, s * 0.62, s * 0.072, 0.2, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(s * 0.57, s * 0.62, s * 0.072, Math.PI * 0.15, Math.PI - 0.2);
  ctx.stroke();

  // Coral bow-tie collar
  ctx.fillStyle = '#fb7185';
  drawRoundedRect(ctx, s * 0.27, s * 0.74, s * 0.46, s * 0.08, s * 0.04);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.82, s * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = s * 0.014;
  ctx.stroke();
}

export function renderStarterToCanvas(id: StarterId): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = STARTER_CANVAS_SIZE;
  canvas.height = STARTER_CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D context for starter portrait.');
  }

  switch (id) {
    case 'sunny-corgi':
      drawSunnyCorgi(ctx, STARTER_CANVAS_SIZE);
      break;
    case 'berry-frenchie':
      drawBerryFrenchie(ctx, STARTER_CANVAS_SIZE);
      break;
    case 'minty-shiba':
      drawMintyShiba(ctx, STARTER_CANVAS_SIZE);
      break;
  }

  return canvas;
}
