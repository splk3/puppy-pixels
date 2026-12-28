import { getExposedColorIds } from '../engine/perimeter';
import { QUEUE_SLOT_COUNT, type PaletteColor, type PuppyUnit } from '../types';
import type { GameEngine } from '../engine/gameEngine';

interface QueueButtonState {
  label: string;
  disabled: boolean;
  ariaDisabled: boolean;
}

export interface AccessibilitySnapshot {
  description: string;
  announcement: string;
  announcementSignature: string;
  queueButtons: QueueButtonState[];
}

function colorName(color: PaletteColor): string {
  const red = color.r / 255;
  const green = color.g / 255;
  const blue = color.b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;

  let name: string;
  if (delta < 0.12) {
    name = lightness < 0.16 ? 'black' : lightness > 0.88 ? 'white' : 'gray';
  } else {
    let hue: number;
    if (max === red) {
      hue = ((green - blue) / delta) % 6;
    } else if (max === green) {
      hue = (blue - red) / delta + 2;
    } else {
      hue = (red - green) / delta + 4;
    }
    hue = (hue * 60 + 360) % 360;

    if (hue < 15 || hue >= 345) name = 'red';
    else if (hue < 45) name = 'orange';
    else if (hue < 70) name = 'yellow';
    else if (hue < 160) name = 'green';
    else if (hue < 195) name = 'cyan';
    else if (hue < 255) name = 'blue';
    else if (hue < 285) name = 'purple';
    else if (hue < 320) name = 'pink';
    else if (hue < 345) name = 'magenta';
    else name = 'red';
  }

  const hex = color.hex.toUpperCase();
  return `palette color ${color.id + 1}, ${name} (${hex})`;
}

function describePuppy(
  index: number,
  puppy: PuppyUnit | null,
  engine: GameEngine,
): string {
  if (!puppy) {
    return `Queue slot ${index + 1}: empty.`;
  }
  const color = colorName(engine.getColor(puppy.colorId));
  return `Queue slot ${index + 1}: ${color} puppy, ${puppy.remainingCapacity} of ${puppy.maxCapacity} capacity pixels remaining.`;
}

export function createAccessibilitySnapshot(
  engine: GameEngine,
): AccessibilitySnapshot {
  const queued = engine.queueSlots.map((puppy, index) =>
    describePuppy(index, puppy, engine),
  );
  const exposedColorIds = [...getExposedColorIds(engine.grid)].sort(
    (a, b) => a - b,
  );
  const exposedCounts = new Map<number, number>();
  for (const row of engine.grid) {
    for (const cell of row) {
      if (cell.active && cell.exposed && cell.colorId !== null) {
        exposedCounts.set(
          cell.colorId,
          (exposedCounts.get(cell.colorId) ?? 0) + 1,
        );
      }
    }
  }

  const exposed = exposedColorIds.map((id) => {
    const count = exposedCounts.get(id) ?? 0;
    const pixelText = count === 1 ? '1 pixel' : `${count} pixels`;
    return `${colorName(engine.getColor(id))}, ${pixelText}`;
  });
  const exposedText = exposed.length > 0 ? exposed.join('; ') : 'none';
  const levelName = engine.currentLevel?.name ?? 'No puzzle loaded';
  const state = engine.state.toLowerCase().replace('_', ' ');
  const description = `Puzzle: ${levelName}. Difficulty: ${engine.difficulty}. State: ${state}. Queue: ${queued.join(' ')} Exposed target colors: ${exposedText}.`;

  const queueButtons = engine.queueSlots.map((puppy, index) => ({
    label: describePuppy(index, puppy, engine),
    disabled: engine.state !== 'PLAYING' || puppy === null,
    ariaDisabled:
      engine.state === 'PLAYING' &&
      puppy !== null &&
      !engine.activeSlots.some((slot) => slot === null),
  }));

  const announcementSignature = [
    engine.state,
    engine.difficulty,
    engine.queueSlots
      .map((puppy) =>
        puppy
          ? `${puppy.id}:${puppy.colorId}:${puppy.remainingCapacity}:${puppy.maxCapacity}`
          : '-',
      )
      .join(','),
    exposedColorIds.join(','),
  ].join('|');
  const announcement = `${levelName}. Queue updated: ${queued.join(' ')} Exposed target colors: ${exposedText}.`;

  return { description, announcement, announcementSignature, queueButtons };
}

export class AccessibilityController {
  private readonly engine: GameEngine;
  private readonly description: HTMLElement;
  private readonly liveStatus: HTMLElement;
  private readonly queueButtons: HTMLButtonElement[];
  private lastAnnouncementSignature: string;
  private lastAnnouncementAt = 0;
  private pendingAnnouncement = '';
  private announcementTimer: number | null = null;

  constructor(engine: GameEngine) {
    this.engine = engine;
    this.description = this.mustGet('board-status-description');
    this.liveStatus = this.mustGet('board-status-announcements');
    this.queueButtons = Array.from({ length: QUEUE_SLOT_COUNT }, (_, index) =>
      this.mustGet<HTMLButtonElement>(`accessible-queue-${index}`),
    );

    this.queueButtons.forEach((button, index) => {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-disabled') !== 'true') {
          this.engine.deployQueuePuppy(index);
        }
      });
    });

    const initial = createAccessibilitySnapshot(this.engine);
    this.lastAnnouncementSignature = initial.announcementSignature;
    this.update();
  }

  update(): void {
    const snapshot = createAccessibilitySnapshot(this.engine);
    if (this.description.textContent !== snapshot.description) {
      this.description.textContent = snapshot.description;
    }

    snapshot.queueButtons.forEach((item, index) => {
      const button = this.queueButtons[index];
      if (button.textContent !== item.label) {
        button.textContent = item.label;
      }
      if (button.getAttribute('aria-label') !== item.label) {
        button.setAttribute('aria-label', item.label);
      }
      button.disabled = item.disabled;
      button.setAttribute('aria-disabled', String(item.ariaDisabled));
    });

    if (snapshot.announcementSignature !== this.lastAnnouncementSignature) {
      this.lastAnnouncementSignature = snapshot.announcementSignature;
      this.announce(snapshot.announcement);
    }
  }

  private announce(message: string): void {
    this.pendingAnnouncement = message;
    const intervalMs = 1200;
    const elapsed = Date.now() - this.lastAnnouncementAt;
    if (this.announcementTimer !== null) {
      return;
    }
    if (elapsed >= intervalMs) {
      this.publishAnnouncement();
      return;
    }
    this.announcementTimer = window.setTimeout(
      () => this.publishAnnouncement(),
      intervalMs - elapsed,
    );
  }

  private publishAnnouncement(): void {
    this.liveStatus.textContent = this.pendingAnnouncement;
    this.lastAnnouncementAt = Date.now();
    this.pendingAnnouncement = '';
    this.announcementTimer = null;
  }

  private mustGet<T extends HTMLElement = HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(`Missing required element #${id}`);
    }
    return element as T;
  }
}
