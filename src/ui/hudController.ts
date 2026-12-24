import type { GameEngine } from '../engine/gameEngine';
import {
  buildStarterLevel,
  buildUploadedImageLevel,
} from '../pipeline/imagePipeline';
import { STARTER_DEFINITIONS } from '../pipeline/starterArt';
import type { CanvasRenderer } from '../renderer/canvasRenderer';
import { hitTestQueueSlot } from '../renderer/layout';
import type { SoundEngine } from '../renderer/soundEngine';
import type { GameStats, LevelData, StarterId } from '../types';

function mustGet<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required element #${id}`);
  }
  return el as T;
}

export class HudController {
  private readonly engine: GameEngine;
  private readonly renderer: CanvasRenderer;
  private readonly sound: SoundEngine;
  private readonly canvas: HTMLCanvasElement;
  private readonly starterCache = new Map<StarterId, LevelData>();
  private lastStarterId: StarterId = 'sunny-corgi';
  private toastTimer: number | null = null;
  private dragDepth = 0;

  private readonly hudPixels = mustGet<HTMLElement>('hud-pixels');
  private readonly hudDeck = mustGet<HTMLElement>('hud-deck');
  private readonly btnMenu = mustGet<HTMLButtonElement>('btn-menu');
  private readonly btnUploadHud = mustGet<HTMLButtonElement>('btn-upload-hud');
  private readonly btnUploadMenu = mustGet<HTMLButtonElement>('btn-upload-menu');
  private readonly btnResumeMenu = mustGet<HTMLButtonElement>('btn-resume-menu');
  private readonly btnMute = mustGet<HTMLButtonElement>('btn-mute');
  private readonly fileInput = mustGet<HTMLInputElement>('file-input');
  private readonly starterGrid = mustGet<HTMLElement>('starter-grid');
  private readonly dropOverlay = mustGet<HTMLElement>('drop-overlay');
  private readonly toast = mustGet<HTMLElement>('toast');

  private readonly menuDialog = mustGet<HTMLDialogElement>('menu-dialog');
  private readonly winDialog = mustGet<HTMLDialogElement>('win-dialog');
  private readonly gameOverDialog = mustGet<HTMLDialogElement>('gameover-dialog');

  private readonly winSubtitle = mustGet<HTMLElement>('win-subtitle');
  private readonly winPixels = mustGet<HTMLElement>('win-pixels');
  private readonly winPuppies = mustGet<HTMLElement>('win-puppies');
  private readonly winTime = mustGet<HTMLElement>('win-time');
  private readonly btnWinNext = mustGet<HTMLButtonElement>('btn-win-next');
  private readonly btnWinReplay = mustGet<HTMLButtonElement>('btn-win-replay');
  private readonly btnWinMenu = mustGet<HTMLButtonElement>('btn-win-menu');

  private readonly gameOverProgress = mustGet<HTMLElement>('gameover-progress');
  private readonly gameOverBar = mustGet<HTMLElement>('gameover-bar');
  private readonly btnGameOverRetry = mustGet<HTMLButtonElement>('btn-gameover-retry');
  private readonly btnGameOverMenu = mustGet<HTMLButtonElement>('btn-gameover-menu');

  constructor(
    engine: GameEngine,
    renderer: CanvasRenderer,
    sound: SoundEngine,
    canvas: HTMLCanvasElement,
  ) {
    this.engine = engine;
    this.renderer = renderer;
    this.sound = sound;
    this.canvas = canvas;

    this.buildStarterCards();
    this.bindEvents();
    this.syncDialogs('MENU');
  }

  private getStarterLevel(id: StarterId): LevelData {
    let level = this.starterCache.get(id);
    if (!level) {
      level = buildStarterLevel(id);
      this.starterCache.set(id, level);
    }
    return level;
  }

  private buildStarterCards(): void {
    this.starterGrid.innerHTML = '';
    for (const def of STARTER_DEFINITIONS) {
      const level = this.getStarterLevel(def.id);

      const card = document.createElement('button');
      card.type = 'button';
      card.className =
        'group flex flex-col items-center gap-1.5 rounded-2xl border border-indigo-300/25 bg-slate-950/65 p-2 text-center transition hover:border-amber-300/70 hover:bg-indigo-900/60 active:scale-95';

      const img = document.createElement('img');
      img.src = level.sourcePreviewUrl;
      img.alt = def.name;
      img.className =
        'aspect-square w-full rounded-xl border border-white/15 object-contain [image-rendering:pixelated]';

      const nameEl = document.createElement('span');
      nameEl.textContent = def.shortLabel;
      nameEl.className = 'text-xs font-black text-white';

      const swatches = document.createElement('div');
      swatches.className = 'flex items-center justify-center gap-1';
      for (const pal of level.palette.slice(0, 6)) {
        const dot = document.createElement('span');
        dot.className = 'h-2.5 w-2.5 rounded-full border border-white/30';
        dot.style.backgroundColor = pal.hex;
        swatches.appendChild(dot);
      }

      card.append(img, nameEl, swatches);
      card.addEventListener('click', () => {
        this.sound.unlock();
        this.loadStarter(def.id);
      });
      this.starterGrid.appendChild(card);
    }
  }

  private showToast(message: string): void {
    this.toast.textContent = message;
    this.toast.style.opacity = '1';
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toast.style.opacity = '0';
      this.toastTimer = null;
    }, 2600);
  }

  private closeDialogIfOpen(dialog: HTMLDialogElement): void {
    if (dialog.open) {
      dialog.close();
      dialog.returnValue = '';
    }
  }

  private openDialogIfClosed(dialog: HTMLDialogElement): void {
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  private syncDialogs(state: GameStats['state']): void {
    this.btnResumeMenu.classList.toggle('hidden', !this.engine.hasActiveLevel());

    if (state === 'MENU') {
      this.closeDialogIfOpen(this.winDialog);
      this.closeDialogIfOpen(this.gameOverDialog);
      this.openDialogIfClosed(this.menuDialog);
    } else if (state === 'WIN') {
      this.closeDialogIfOpen(this.menuDialog);
      this.closeDialogIfOpen(this.gameOverDialog);
      const stats = this.engine.getStats();
      this.winSubtitle.textContent = `${stats.levelName} is spotless!`;
      this.winPixels.textContent = String(stats.totalPixels);
      this.winPuppies.textContent = String(stats.puppiesDeployed);
      this.winTime.textContent = `${(stats.elapsedMs / 1000).toFixed(1)}s`;
      this.openDialogIfClosed(this.winDialog);
    } else if (state === 'GAME_OVER') {
      this.closeDialogIfOpen(this.menuDialog);
      this.closeDialogIfOpen(this.winDialog);
      const stats = this.engine.getStats();
      const pct =
        stats.totalPixels > 0
          ? Math.round((stats.eatenPixels / stats.totalPixels) * 100)
          : 0;
      this.gameOverProgress.textContent = `${pct}%`;
      this.gameOverBar.style.width = `${pct}%`;
      this.openDialogIfClosed(this.gameOverDialog);
    } else {
      this.closeDialogIfOpen(this.menuDialog);
      this.closeDialogIfOpen(this.winDialog);
      this.closeDialogIfOpen(this.gameOverDialog);
    }
  }

  private highlightActiveStarterButton(): void {
    const activeStarterId = this.engine.currentLevel?.starterId ?? null;
    document.querySelectorAll<HTMLButtonElement>('[data-starter-btn]').forEach((btn) => {
      const isActive = btn.dataset.starterBtn === activeStarterId;
      btn.classList.toggle('ring-2', isActive);
      btn.classList.toggle('ring-white/80', isActive);
    });
  }

  updateStats(stats: GameStats): void {
    this.hudPixels.textContent = String(stats.remainingPixels);
    this.hudDeck.textContent = String(stats.deckRemaining + stats.queueCount);
    this.highlightActiveStarterButton();
    this.syncDialogs(stats.state);
  }

  loadStarter(id: StarterId): void {
    this.lastStarterId = id;
    const level = this.getStarterLevel(id);
    this.engine.loadLevel(level);
    this.showToast(`${level.name} — tap puppies below!`);
  }

  private loadNextStarter(): void {
    const idx = STARTER_DEFINITIONS.findIndex((d) => d.id === this.lastStarterId);
    const nextDef = STARTER_DEFINITIONS[(idx + 1) % STARTER_DEFINITIONS.length];
    this.loadStarter(nextDef.id);
  }

  private async handleUploadedFile(file: File): Promise<void> {
    try {
      this.sound.unlock();
      this.showToast('Converting photo to 48×48 puppies…');
      const level = await buildUploadedImageLevel(file);
      this.engine.loadLevel(level);
      this.showToast(
        `${level.name}: ${level.palette.length} colors, ${level.totalActivePixels} px!`,
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not load that image.';
      this.showToast(message);
    }
  }

  private bindEvents(): void {
    // Top HUD controls
    this.btnMenu.addEventListener('click', () => {
      this.sound.unlock();
      this.engine.openMenu();
    });

    this.btnResumeMenu.addEventListener('click', () => {
      this.sound.unlock();
      this.engine.resumeGame();
    });

    this.btnUploadHud.addEventListener('click', () => {
      this.sound.unlock();
      this.fileInput.click();
    });

    this.btnUploadMenu.addEventListener('click', () => {
      this.sound.unlock();
      this.fileInput.click();
    });

    this.fileInput.addEventListener('change', () => {
      const file = this.fileInput.files?.[0];
      if (file) {
        void this.handleUploadedFile(file);
      }
      this.fileInput.value = '';
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.btnMute.innerHTML = muted
        ? `<svg class="h-4 w-4 text-rose-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>`
        : `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9.5 9.5 0 0 1 0 13"/></svg>`;
      this.btnMute.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
      this.btnMute.setAttribute('aria-pressed', String(muted));
      if (!muted) {
        this.sound.unlock();
      }
    });

    document.querySelectorAll<HTMLButtonElement>('[data-starter-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.starterBtn as StarterId | undefined;
        if (id) {
          this.sound.unlock();
          this.loadStarter(id);
        }
      });
    });

    // Win & Game Over modal actions
    this.btnWinNext.addEventListener('click', () => {
      this.sound.unlock();
      this.loadNextStarter();
    });
    this.btnWinReplay.addEventListener('click', () => {
      this.sound.unlock();
      this.engine.retryCurrentLevel();
    });
    this.btnWinMenu.addEventListener('click', () => {
      this.sound.unlock();
      this.engine.openMenu();
    });
    this.btnGameOverRetry.addEventListener('click', () => {
      this.sound.unlock();
      this.engine.retryCurrentLevel();
    });
    this.btnGameOverMenu.addEventListener('click', () => {
      this.sound.unlock();
      this.engine.openMenu();
    });

    // Allow Escape / back gesture on MENU only if a level is active to resume
    this.menuDialog.addEventListener('cancel', (event) => {
      if (this.engine.hasActiveLevel()) {
        event.preventDefault();
        this.engine.resumeGame();
      } else {
        event.preventDefault();
      }
    });
    this.winDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.engine.openMenu();
    });
    this.gameOverDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.engine.openMenu();
    });

    // Reset returnValue on close per Modern Web Guidance
    for (const dialog of [this.menuDialog, this.winDialog, this.gameOverDialog]) {
      dialog.addEventListener('close', () => {
        dialog.returnValue = '';
      });
    }

    // Unified Canvas pointer handling for Queue Slot taps
    const toLocalCoords = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.sound.unlock();
      const { x, y } = toLocalCoords(e);
      const queueIdx = hitTestQueueSlot(this.renderer.layout, x, y);
      if (queueIdx !== null) {
        this.renderer.setPressedQueueSlot(queueIdx);
        this.engine.deployQueuePuppy(queueIdx);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const { x, y } = toLocalCoords(e);
      const queueIdx = hitTestQueueSlot(this.renderer.layout, x, y);
      this.renderer.setHoveredQueueSlot(queueIdx);
      this.canvas.style.cursor =
        queueIdx !== null &&
        this.engine.queueSlots[queueIdx] !== null &&
        this.engine.activeSlots.some((s) => s === null)
          ? 'pointer'
          : 'default';
    });

    const clearPress = () => {
      this.renderer.setPressedQueueSlot(null);
      this.renderer.setHoveredQueueSlot(null);
    };
    this.canvas.addEventListener('pointerup', clearPress);
    this.canvas.addEventListener('pointercancel', clearPress);
    this.canvas.addEventListener('pointerleave', clearPress);

    // Keyboard shortcuts (1-4 to deploy queue puppies on desktop)
    window.addEventListener('keydown', (e) => {
      if (this.engine.state !== 'PLAYING') {
        return;
      }
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1) {
        this.sound.unlock();
        this.engine.deployQueuePuppy(idx);
      }
    });

    // Window drag-and-drop image upload
    window.addEventListener('dragenter', (e) => {
      if (e.dataTransfer?.types.includes('Files')) {
        e.preventDefault();
        this.dragDepth++;
        this.dropOverlay.classList.remove('hidden');
        this.dropOverlay.classList.add('flex');
      }
    });
    window.addEventListener('dragover', (e) => {
      if (e.dataTransfer?.types.includes('Files')) {
        e.preventDefault();
      }
    });
    window.addEventListener('dragleave', () => {
      this.dragDepth = Math.max(0, this.dragDepth - 1);
      if (this.dragDepth === 0) {
        this.dropOverlay.classList.add('hidden');
        this.dropOverlay.classList.remove('flex');
      }
    });
    window.addEventListener('drop', (e) => {
      e.preventDefault();
      this.dragDepth = 0;
      this.dropOverlay.classList.add('hidden');
      this.dropOverlay.classList.remove('flex');
      const file = e.dataTransfer?.files?.[0];
      if (file) {
        void this.handleUploadedFile(file);
      }
    });
  }
}
