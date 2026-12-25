import type { PaletteColor, PuppyUnit, SlotRect } from '../types';

export function drawRoundedRectPath(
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

export function drawCartoonPuppy(
  ctx: CanvasRenderingContext2D,
  slot: SlotRect,
  puppy: PuppyUnit,
  color: PaletteColor,
  timeMs: number,
  isQueueSlot: boolean,
  stalemateRatio: number,
): void {
  const t = timeMs / 1000;
  const cx = slot.centerX;
  const s = Math.min(slot.width, slot.height);

  // Expressive idle bob, lick recoil, stuck tremble, or victory hop
  let bobY = Math.sin(t * 3.8 + puppy.bouncePhase) * (isQueueSlot ? 1.8 : 2.1);
  let scaleX = 1;
  let scaleY = 1;
  let shakeX = 0;

  if (puppy.status === 'EATING') {
    const chomp = Math.sin(t * 28 + puppy.bouncePhase);
    scaleX = 1 + chomp * 0.05;
    scaleY = 1 - chomp * 0.05;
    bobY = -2;
  } else if (puppy.status === 'CELEBRATING') {
    const jump = Math.abs(Math.sin(t * 14 + puppy.bouncePhase));
    bobY = -jump * s * 0.22;
    const pop = Math.max(0.2, puppy.celebrateMs / 380);
    scaleX = 0.85 + 0.3 * pop;
    scaleY = 0.85 + 0.3 * pop;
  } else if (puppy.status === 'STUCK' && stalemateRatio > 0) {
    shakeX =
      Math.sin(t * 42 + puppy.bouncePhase) * (1.2 + stalemateRatio * 2.2);
  }

  ctx.save();
  ctx.translate(cx + shakeX, slot.centerY - s * 0.03 + bobY);
  ctx.scale(scaleX, scaleY);

  const headRx = s * 0.31;
  const headRy = s * 0.26;
  const strokeW = Math.max(1.6, s * 0.034);

  // Subtle shadow under puppy
  ctx.fillStyle = 'rgba(15, 12, 41, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.29, s * 0.28, s * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears (3 distinct cartoon breeds)
  ctx.fillStyle = color.darkHex;
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = strokeW;
  ctx.lineJoin = 'round';

  if (puppy.breed === 'pointy') {
    // Tall pointy corgi/shiba ears
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.27, -s * 0.08);
      ctx.quadraticCurveTo(
        dir * s * 0.33,
        -s * 0.42,
        dir * s * 0.16,
        -s * 0.39,
      );
      ctx.quadraticCurveTo(
        dir * s * 0.07,
        -s * 0.33,
        dir * s * 0.08,
        -s * 0.16,
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.23, -s * 0.12);
      ctx.quadraticCurveTo(
        dir * s * 0.26,
        -s * 0.33,
        dir * s * 0.16,
        -s * 0.32,
      );
      ctx.quadraticCurveTo(
        dir * s * 0.11,
        -s * 0.27,
        dir * s * 0.12,
        -s * 0.16,
      );
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color.darkHex;
    }
  } else if (puppy.breed === 'floppy') {
    // Long drooping spaniel ears
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(
        dir * s * 0.31,
        s * 0.02,
        s * 0.115,
        s * 0.23,
        dir * -0.28,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Bouncy curly poodle-puff ears
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(dir * s * 0.28, -s * 0.16, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dir * s * 0.32, s * 0.0, s * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Head silhouette
  ctx.fillStyle = color.hex;
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.02, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Top head highlight shine
  ctx.fillStyle = color.lightHex;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.ellipse(-s * 0.09, -s * 0.18, s * 0.11, s * 0.045, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Cream/light muzzle patch
  ctx.fillStyle = color.lightHex;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.09, s * 0.19, s * 0.125, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.175, s * 0.075, s * 0.055, s * 0.034, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.175, s * 0.075, s * 0.055, s * 0.034, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  const eyeY = -s * 0.045;
  const eyeOffsetX = s * 0.12;
  if (puppy.status === 'CELEBRATING') {
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = Math.max(1.8, s * 0.04);
    ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(
        dir * eyeOffsetX,
        eyeY + s * 0.02,
        s * 0.055,
        Math.PI * 1.15,
        Math.PI * 1.85,
      );
      ctx.stroke();
    }
  } else if (puppy.status === 'STUCK') {
    ctx.fillStyle = '#1e1b4b';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(dir * eyeOffsetX, eyeY, s * 0.048, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(
        dir * eyeOffsetX - s * 0.015,
        eyeY - s * 0.015,
        s * 0.016,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
    }
    // Worried brow strokes
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = Math.max(1.5, s * 0.028);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.17, eyeY - s * 0.07);
    ctx.lineTo(-s * 0.07, eyeY - s * 0.1);
    ctx.moveTo(s * 0.17, eyeY - s * 0.07);
    ctx.lineTo(s * 0.07, eyeY - s * 0.1);
    ctx.stroke();

    // Animated blue sweatdrop
    const dropY = -s * 0.22 + ((t * 18) % (s * 0.08));
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(s * 0.27, dropY - s * 0.07);
    ctx.quadraticCurveTo(
      s * 0.34,
      dropY + s * 0.02,
      s * 0.27,
      dropY + s * 0.05,
    );
    ctx.quadraticCurveTo(s * 0.2, dropY + s * 0.02, s * 0.27, dropY - s * 0.07);
    ctx.fill();
  } else {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(dir * eyeOffsetX, eyeY, s * 0.052, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(
        dir * eyeOffsetX - s * 0.016,
        eyeY - s * 0.018,
        s * 0.02,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  // Cute button nose
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.045, s * 0.052, s * 0.036, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  if (puppy.status === 'EATING') {
    ctx.fillStyle = '#881337';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.125, s * 0.072, s * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (puppy.status === 'STUCK') {
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = Math.max(1.5, s * 0.026);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, s * 0.165, s * 0.055, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#fb7185';
    drawRoundedRectPath(
      ctx,
      -s * 0.036,
      s * 0.1,
      s * 0.072,
      s * 0.072,
      s * 0.036,
    );
    ctx.fill();
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = Math.max(1.4, s * 0.024);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-s * 0.045, s * 0.095, s * 0.048, 0.25, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.045, s * 0.095, s * 0.048, Math.PI * 0.15, Math.PI - 0.25);
    ctx.stroke();
  }

  // Prominent collar tag / remaining capacity badge
  const badgeW = s * 0.62;
  const badgeH = s * 0.3;
  const badgeX = -badgeW / 2;
  const badgeY = s * 0.19;

  ctx.fillStyle = '#1e1b4b';
  drawRoundedRectPath(
    ctx,
    badgeX - 1.5,
    badgeY - 1.5,
    badgeW + 3,
    badgeH + 3,
    badgeH / 2 + 1.5,
  );
  ctx.fill();

  ctx.fillStyle = color.hex;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2);
  ctx.fill();

  ctx.fillStyle = color.textHex;
  ctx.font = `900 ${Math.round(Math.max(10, s * 0.22))}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label =
    puppy.status === 'CELEBRATING' ? '✓' : String(puppy.remainingCapacity);
  ctx.fillText(label, 0, badgeY + badgeH / 2 + 0.5);

  ctx.restore();
}
