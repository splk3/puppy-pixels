import type { GameEngine } from '../engine/gameEngine';
import type { PwaInstallController, PwaUpdateController } from '../pwa';
import {
  getNextStarterAfterWin,
  getSeriesProgress,
  getStartersBySeries,
  loadCompletedStarters,
  loadDifficulty,
  saveCompletedStarters,
  saveDifficulty,
} from '../engine/progression';
import {
  buildStarterLevel,
  buildUploadedImageLevel,
} from '../pipeline/imagePipeline';
import {
  SERIES_DEFINITIONS,
  STARTER_DEFINITIONS,
} from '../pipeline/starterArt';
import type { CanvasRenderer } from '../renderer/canvasRenderer';
import { hitTestQueueSlot } from '../renderer/layout';
import type { SoundEngine } from '../renderer/soundEngine';
import {
  MAX_PALETTE_COLORS,
  type Difficulty,
  type GameStats,
  type LevelData,
  type StarterId,
  type StarterSeries,
} from '../types';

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
  private readonly pwaInstall: PwaInstallController;
  private readonly pwaUpdate: PwaUpdateController;
  private readonly starterCache = new Map<StarterId, LevelData>();
  private completedStarters: Set<StarterId>;
  private selectedSeries: StarterSeries = 'series-1';
  private prevGameState: GameStats['state'] = 'MENU';
  private lastStarterId: StarterId = 'sunny-corgi';
  private toastTimer: number | null = null;
  private activeToast: HTMLElement | null = null;
  private selectionGeneration = 0;
  private dragDepth = 0;
  private difficultyMenuOpen = false;

  private readonly hudDifficulty = mustGet<HTMLButtonElement>('hud-difficulty');
  private readonly hudDifficultyDot =
    mustGet<HTMLElement>('hud-difficulty-dot');
  private readonly hudDifficultyLabel = mustGet<HTMLElement>(
    'hud-difficulty-label',
  );
  private readonly difficultySelector = mustGet<HTMLElement>(
    'difficulty-selector',
  );
  private readonly btnDifficultySelect = mustGet<HTMLButtonElement>(
    'btn-difficulty-select',
  );
  private readonly difficultyCurrentLabel = mustGet<HTMLElement>(
    'difficulty-current-label',
  );
  private readonly difficultyChevron =
    mustGet<HTMLElement>('difficulty-chevron');
  private readonly difficultyMenu = mustGet<HTMLElement>('difficulty-menu');
  private readonly winDifficulty = mustGet<HTMLElement>('win-difficulty');
  private readonly gameOverDifficulty = mustGet<HTMLElement>(
    'gameover-difficulty',
  );
  private readonly hudPixels = mustGet<HTMLElement>('hud-pixels');
  private readonly hudDeck = mustGet<HTMLElement>('hud-deck');
  private readonly starterNav = mustGet<HTMLElement>('starter-nav');
  private readonly btnMenu = mustGet<HTMLButtonElement>('btn-menu');
  private readonly btnUploadHud = mustGet<HTMLButtonElement>('btn-upload-hud');
  private readonly btnUploadMenu =
    mustGet<HTMLButtonElement>('btn-upload-menu');
  private readonly btnResumeMenu =
    mustGet<HTMLButtonElement>('btn-resume-menu');
  private readonly btnInstallPwa =
    mustGet<HTMLButtonElement>('btn-install-pwa');
  private readonly btnUpdatePwa = mustGet<HTMLButtonElement>('btn-update-pwa');
  private readonly iosInstallHint = mustGet<HTMLElement>('ios-install-hint');
  private readonly btnMute = mustGet<HTMLButtonElement>('btn-mute');
  private readonly fileInput = mustGet<HTMLInputElement>('file-input');
  private readonly seriesTabs = mustGet<HTMLElement>('series-tabs');
  private readonly seriesHeading = mustGet<HTMLElement>('series-heading');
  private readonly starterGrid = mustGet<HTMLElement>('starter-grid');
  private readonly dropOverlay = mustGet<HTMLElement>('drop-overlay');
  private readonly toast = mustGet<HTMLElement>('toast');
  private readonly dialogToast = mustGet<HTMLElement>('dialog-toast');

  private readonly menuDialog = mustGet<HTMLDialogElement>('menu-dialog');
  private readonly winDialog = mustGet<HTMLDialogElement>('win-dialog');
  private readonly gameOverDialog =
    mustGet<HTMLDialogElement>('gameover-dialog');

  private readonly winSubtitle = mustGet<HTMLElement>('win-subtitle');
  private readonly winPixels = mustGet<HTMLElement>('win-pixels');
  private readonly winPuppies = mustGet<HTMLElement>('win-puppies');
  private readonly winTime = mustGet<HTMLElement>('win-time');
  private readonly btnWinNext = mustGet<HTMLButtonElement>('btn-win-next');
  private readonly btnWinReplay = mustGet<HTMLButtonElement>('btn-win-replay');
  private readonly btnWinMenu = mustGet<HTMLButtonElement>('btn-win-menu');

  private readonly gameOverProgress = mustGet<HTMLElement>('gameover-progress');
  private readonly gameOverBar = mustGet<HTMLElement>('gameover-bar');
  private readonly btnGameOverRetry =
    mustGet<HTMLButtonElement>('btn-gameover-retry');
  private readonly btnGameOverMenu =
    mustGet<HTMLButtonElement>('btn-gameover-menu');

  constructor(
    engine: GameEngine,
    renderer: CanvasRenderer,
    sound: SoundEngine,
    canvas: HTMLCanvasElement,
    pwaInstall: PwaInstallController,
    pwaUpdate: PwaUpdateController,
  ) {
    this.engine = engine;
    this.renderer = renderer;
    this.sound = sound;
    this.canvas = canvas;
    this.pwaInstall = pwaInstall;
    this.pwaUpdate = pwaUpdate;

    const initialDifficulty = loadDifficulty();
    this.engine.setDifficulty(initialDifficulty);
    this.completedStarters = loadCompletedStarters(
      undefined,
      this.engine.difficulty,
    );

    this.syncDifficultyUI();
    this.renderStarterNav();
    this.renderSeriesTabs();
    this.buildStarterCards();
    this.bindEvents();
    this.bindPwaInstall();
    this.bindPwaUpdate();
    this.syncDialogs('MENU');
  }

  private bindPwaInstall(): void {
    this.pwaInstall.subscribe((state) => {
      const showPromptBtn = state === 'prompt-available';
      this.btnInstallPwa.classList.toggle('hidden', !showPromptBtn);
      this.btnInstallPwa.classList.toggle('flex', showPromptBtn);

      const showIosHint = state === 'ios-instructions';
      this.iosInstallHint.classList.toggle('hidden', !showIosHint);
    });

    this.btnInstallPwa.addEventListener('click', () => {
      this.sound.unlock();
      void this.pwaInstall.triggerInstall().then((outcome) => {
        if (outcome === 'accepted') {
          this.showToast('Installing Puppy Pixels…');
        }
      });
    });
  }

  private bindPwaUpdate(): void {
    this.pwaUpdate.subscribe((available) => {
      this.btnUpdatePwa.classList.toggle('hidden', !available);
      this.btnUpdatePwa.classList.toggle('flex', available);
    });

    this.btnUpdatePwa.addEventListener('click', () => {
      this.sound.unlock();
      this.pwaUpdate.applyUpdate();
    });
  }

  private getStarterLevel(id: StarterId): LevelData {
    let level = this.starterCache.get(id);
    if (!level) {
      level = buildStarterLevel(id);
      this.starterCache.set(id, level);
    }
    return level;
  }

  private renderStarterNav(): void {
    this.starterNav.innerHTML = '';
    const activeSeries =
      SERIES_DEFINITIONS.find((s) => s.id === this.selectedSeries) ??
      SERIES_DEFINITIONS[0];

    // Compact series badge pill (opens menu to switch series)
    const seriesBtn = document.createElement('button');
    seriesBtn.type = 'button';
    seriesBtn.textContent = `${activeSeries.emoji} ${activeSeries.shortLabel}`;
    seriesBtn.title = `Switch series (current: ${activeSeries.label})`;
    seriesBtn.className =
      'h-9 shrink-0 rounded-xl border border-amber-300/45 bg-gradient-to-r from-amber-400/25 to-pink-400/25 px-2 text-[11px] font-black text-amber-100 transition active:scale-95';
    seriesBtn.addEventListener('click', () => {
      this.sound.unlock();
      this.engine.openMenu();
    });
    this.starterNav.appendChild(seriesBtn);

    // Quick-switch pills for the 6 puppies in the active series
    const defs = getStartersBySeries(this.selectedSeries);
    for (const def of defs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.starterBtn = def.id;
      const done = this.completedStarters.has(def.id);
      btn.textContent = done ? `${def.shortLabel} ✓` : def.shortLabel;
      btn.title = done
        ? `${def.name} (Solved!)`
        : `${def.name} — ${def.subtitle}`;
      btn.className = done
        ? 'h-9 shrink-0 rounded-xl border bg-slate-900/60 px-1.5 sm:px-2 text-[11px] sm:text-xs font-extrabold text-indigo-100 opacity-75 transition hover:opacity-100 active:scale-95'
        : 'h-9 shrink-0 rounded-xl border bg-slate-900/75 px-1.5 sm:px-2 text-[11px] sm:text-xs font-extrabold text-white transition active:scale-95';
      btn.style.borderColor = `${def.accentHex}88`;
      btn.addEventListener('click', () => {
        this.sound.unlock();
        this.loadStarter(def.id);
      });
      this.starterNav.appendChild(btn);
    }

    this.highlightActiveStarterButton();
  }

  private renderSeriesTabs(): void {
    const focusedSeries =
      this.seriesTabs.querySelector<HTMLButtonElement>(':focus')?.dataset
        .series;
    this.seriesTabs.innerHTML = '';

    for (const s of SERIES_DEFINITIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.series = s.id;
      btn.setAttribute('role', 'tab');
      const isSelected = s.id === this.selectedSeries;
      btn.setAttribute('aria-selected', String(isSelected));
      const progress = getSeriesProgress(s.id, this.completedStarters);
      const allSolved =
        progress.total > 0 && progress.completed === progress.total;
      btn.textContent = allSolved
        ? `${s.emoji} ${s.shortLabel} ✓`
        : `${s.emoji} ${s.shortLabel}`;
      btn.title = `${s.label} (${progress.completed}/${progress.total} solved)`;
      btn.className = isSelected
        ? 'rounded-xl bg-gradient-to-r from-amber-400/95 to-pink-400/95 px-2.5 py-1.5 text-[11px] font-black text-indigo-950 shadow-sm transition active:scale-95'
        : 'rounded-xl bg-indigo-950/60 px-2.5 py-1.5 text-[11px] font-bold text-indigo-200/85 transition hover:bg-indigo-800/60 hover:text-white active:scale-95';
      btn.addEventListener('click', () => {
        this.sound.unlock();
        this.selectedSeries = s.id;
        this.renderSeriesTabs();
        this.renderStarterNav();
        this.buildStarterCards();
      });
      this.seriesTabs.appendChild(btn);
      if (s.id === focusedSeries) {
        btn.focus();
      }
    }

    const activeDef =
      SERIES_DEFINITIONS.find((s) => s.id === this.selectedSeries) ??
      SERIES_DEFINITIONS[0];
    const activeProgress = getSeriesProgress(
      activeDef.id,
      this.completedStarters,
    );
    this.seriesHeading.textContent =
      activeProgress.completed > 0
        ? `${activeDef.emoji} ${activeDef.label} · ${activeProgress.completed}/${activeProgress.total} solved`
        : `${activeDef.emoji} ${activeDef.label}`;
  }

  private buildStarterCards(): void {
    this.starterGrid.innerHTML = '';
    const defs = getStartersBySeries(this.selectedSeries);

    for (const def of defs) {
      const level = this.getStarterLevel(def.id);
      const isDone = this.completedStarters.has(def.id);

      const card = document.createElement('button');
      card.type = 'button';
      card.dataset.solved = String(isDone);
      card.setAttribute(
        'aria-label',
        isDone ? `${def.name} — Solved` : def.name,
      );
      card.title = isDone
        ? `${def.name} (Solved!) — tap to replay`
        : `${def.name} — ${def.subtitle}`;
      card.className = isDone
        ? 'group relative flex flex-col items-center gap-1.5 rounded-2xl border border-emerald-400/55 bg-emerald-950/25 p-2 text-center opacity-80 transition hover:border-amber-300/80 hover:bg-indigo-900/60 hover:opacity-100 active:scale-95'
        : 'group relative flex flex-col items-center gap-1.5 rounded-2xl border border-indigo-300/25 bg-slate-950/65 p-2 text-center transition hover:border-amber-300/70 hover:bg-indigo-900/60 active:scale-95';

      const thumbWrap = document.createElement('div');
      thumbWrap.className =
        'relative aspect-square w-full overflow-hidden rounded-xl border border-white/15';

      const img = document.createElement('img');
      img.src = level.sourcePreviewUrl;
      img.alt = def.name;
      img.className = isDone
        ? 'h-full w-full object-contain brightness-70 saturate-75 transition group-hover:brightness-90 group-hover:saturate-100 [image-rendering:pixelated]'
        : 'h-full w-full object-contain [image-rendering:pixelated]';
      thumbWrap.appendChild(img);

      if (isDone) {
        const checkBadge = document.createElement('span');
        checkBadge.title = 'Solved!';
        checkBadge.setAttribute('aria-hidden', 'true');
        checkBadge.className =
          'absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md ring-2 ring-slate-950/75';
        checkBadge.innerHTML =
          '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>';
        thumbWrap.appendChild(checkBadge);
      }

      const nameEl = document.createElement('span');
      nameEl.textContent = def.shortLabel;
      nameEl.className = isDone
        ? 'text-xs font-black text-indigo-200/85'
        : 'text-xs font-black text-white';

      const swatches = document.createElement('div');
      swatches.className = isDone
        ? 'flex flex-wrap items-center justify-center gap-0.5 opacity-75'
        : 'flex flex-wrap items-center justify-center gap-0.5';
      for (const pal of level.palette.slice(0, MAX_PALETTE_COLORS)) {
        const dot = document.createElement('span');
        dot.className =
          'h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full border border-white/30';
        dot.style.backgroundColor = pal.hex;
        swatches.appendChild(dot);
      }

      card.append(thumbWrap, nameEl, swatches);
      card.addEventListener('click', () => {
        this.sound.unlock();
        this.loadStarter(def.id);
      });
      this.starterGrid.appendChild(card);
    }
  }

  private showToast(message: string): void {
    const toast = this.getOpenDialog() ? this.dialogToast : this.toast;
    if (this.activeToast && this.activeToast !== toast) {
      this.activeToast.style.opacity = '0';
      this.activeToast.textContent = '';
    }
    toast.textContent = message;
    toast.style.opacity = '1';
    this.activeToast = toast;
    this.syncToastLocation();
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      if (this.activeToast) {
        this.activeToast.style.opacity = '0';
        this.activeToast.textContent = '';
      }
      this.activeToast = null;
      this.toastTimer = null;
    }, 2800);
  }

  private getOpenDialog(): HTMLDialogElement | null {
    return (
      [this.menuDialog, this.winDialog, this.gameOverDialog].find(
        (dialog) => dialog.open,
      ) ?? null
    );
  }

  private syncToastLocation(): void {
    const openDialog = this.getOpenDialog();
    if (openDialog) {
      const dialogContent = openDialog.firstElementChild;
      if (dialogContent && !dialogContent.contains(this.dialogToast)) {
        dialogContent.prepend(this.dialogToast);
      }
    }

    const nextToast = openDialog ? this.dialogToast : this.toast;
    if (this.activeToast && this.activeToast !== nextToast) {
      nextToast.textContent = this.activeToast.textContent;
      nextToast.style.opacity = this.activeToast.style.opacity;
      this.activeToast.textContent = '';
      this.activeToast.style.opacity = '0';
      this.activeToast = nextToast;
    }
  }

  private setDifficultyMenuOpen(open: boolean, restoreFocus = false): void {
    this.difficultyMenuOpen = open;
    this.btnDifficultySelect.setAttribute('aria-expanded', String(open));
    this.difficultyMenu.classList.toggle('hidden', !open);
    this.difficultyMenu.classList.toggle('flex', open);
    this.difficultyChevron.classList.toggle('rotate-180', open);
    if (open) {
      this.difficultyMenu
        .querySelector<HTMLButtonElement>(
          '[role="option"][aria-selected="true"]',
        )
        ?.focus();
    } else if (restoreFocus) {
      this.btnDifficultySelect.focus();
    }
  }

  private selectDifficulty(next: Difficulty): void {
    this.sound.unlock();
    this.setDifficultyMenuOpen(false, true);
    if (this.engine.difficulty === next) {
      return;
    }
    saveDifficulty(next);
    this.engine.setDifficulty(next);
    this.completedStarters = loadCompletedStarters(undefined, next);
    this.syncDifficultyUI();
    this.renderSeriesTabs();
    this.renderStarterNav();
    this.buildStarterCards();
    this.btnResumeMenu.classList.toggle('hidden', !this.engine.canResumeGame());
    this.showToast(
      next === 'hard' ? 'Difficulty set to Hard' : 'Difficulty set to Normal',
    );
  }

  private syncDifficultyUI(): void {
    const isHard = this.engine.difficulty === 'hard';
    const label = isHard ? 'Hard' : 'Normal';

    // Top HUD compact badge
    this.hudDifficultyLabel.textContent = label;
    this.hudDifficulty.setAttribute(
      'aria-label',
      `Current difficulty: ${label}`,
    );
    this.hudDifficulty.className = isHard
      ? 'flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-pink-300/45 bg-pink-500/20 px-2.5 text-[11px] font-extrabold text-pink-100 shadow-sm transition hover:bg-pink-500/30 active:scale-95'
      : 'flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-indigo-300/25 bg-slate-950/70 px-2.5 text-[11px] font-extrabold text-indigo-100 shadow-sm transition hover:border-indigo-300/45 hover:bg-indigo-900/70 active:scale-95';
    this.hudDifficultyDot.className = isHard
      ? 'inline-block h-1.5 w-1.5 rounded-full bg-pink-400'
      : 'inline-block h-1.5 w-1.5 rounded-full bg-amber-300';

    // Main Menu compact pill trigger current label
    this.difficultyCurrentLabel.textContent = label;
    this.difficultyCurrentLabel.className = isHard
      ? 'font-black text-pink-300'
      : 'font-black text-amber-200';

    // Option rows inside dropdown
    this.difficultyMenu
      .querySelectorAll<HTMLButtonElement>('[data-difficulty-option]')
      .forEach((btn) => {
        const opt = btn.dataset.difficultyOption as Difficulty;
        const selected = opt === this.engine.difficulty;
        btn.setAttribute('aria-selected', String(selected));
        if (selected) {
          btn.className =
            opt === 'hard'
              ? 'flex w-full items-start justify-between gap-2 rounded-xl border border-pink-300/45 bg-gradient-to-r from-pink-500/20 to-rose-500/15 px-3 py-2 text-left text-white transition active:scale-[0.99]'
              : 'flex w-full items-start justify-between gap-2 rounded-xl border border-amber-300/40 bg-gradient-to-r from-amber-400/15 to-pink-400/15 px-3 py-2 text-left text-white transition active:scale-[0.99]';
        } else {
          btn.className =
            'flex w-full items-start justify-between gap-2 rounded-xl border border-transparent bg-indigo-950/60 px-3 py-2 text-left text-indigo-200/85 transition hover:bg-indigo-800/50 hover:text-white active:scale-[0.99]';
        }
        const check = btn.querySelector<HTMLElement>('[data-difficulty-check]');
        if (check) {
          check.classList.toggle('invisible', !selected);
        }
      });

    // Win & Game Over pills
    const modalPillClass = isHard
      ? 'mt-1.5 inline-flex items-center rounded-full border border-pink-300/40 bg-pink-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-pink-200'
      : 'mt-1.5 inline-flex items-center rounded-full border border-indigo-300/25 bg-slate-950/60 px-2.5 py-0.5 text-[11px] font-bold text-indigo-200';
    this.winDifficulty.textContent = `Difficulty: ${label}`;
    this.winDifficulty.className = modalPillClass;
    this.gameOverDifficulty.textContent = `Difficulty: ${label}`;
    this.gameOverDifficulty.className = modalPillClass;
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
    this.btnResumeMenu.classList.toggle('hidden', !this.engine.canResumeGame());

    if (state === 'MENU') {
      this.closeDialogIfOpen(this.winDialog);
      this.closeDialogIfOpen(this.gameOverDialog);
      this.syncDifficultyUI();
      this.renderSeriesTabs();
      this.buildStarterCards();
      this.openDialogIfClosed(this.menuDialog);
    } else if (state === 'WIN') {
      this.setDifficultyMenuOpen(false);
      this.closeDialogIfOpen(this.menuDialog);
      this.closeDialogIfOpen(this.gameOverDialog);
      this.syncDifficultyUI();
      const stats = this.engine.getStats();
      this.winPixels.textContent = String(stats.totalPixels);
      this.winPuppies.textContent = String(stats.puppiesDeployed);
      this.winTime.textContent = `${(stats.elapsedMs / 1000).toFixed(1)}s`;
      this.winSubtitle.textContent = `${stats.levelName} is spotless!`;
      const next = getNextStarterAfterWin(
        this.lastStarterId,
        this.completedStarters,
      );
      this.btnWinNext.textContent = `Next: ${next.name}`;
      this.openDialogIfClosed(this.winDialog);
    } else if (state === 'GAME_OVER') {
      this.setDifficultyMenuOpen(false);
      this.closeDialogIfOpen(this.menuDialog);
      this.closeDialogIfOpen(this.winDialog);
      this.syncDifficultyUI();
      const stats = this.engine.getStats();
      const pct =
        stats.totalPixels > 0
          ? Math.round((stats.eatenPixels / stats.totalPixels) * 100)
          : 0;
      this.gameOverProgress.textContent = `${pct}%`;
      this.gameOverBar.style.width = `${pct}%`;
      this.openDialogIfClosed(this.gameOverDialog);
    } else {
      this.setDifficultyMenuOpen(false);
      this.closeDialogIfOpen(this.menuDialog);
      this.closeDialogIfOpen(this.winDialog);
      this.closeDialogIfOpen(this.gameOverDialog);
    }

    this.syncToastLocation();
  }

  private highlightActiveStarterButton(): void {
    const activeStarterId = this.engine.currentLevel?.starterId ?? null;
    this.starterNav
      .querySelectorAll<HTMLButtonElement>('[data-starter-btn]')
      .forEach((btn) => {
        const isActive = btn.dataset.starterBtn === activeStarterId;
        btn.classList.toggle('ring-2', isActive);
        btn.classList.toggle('ring-white/80', isActive);
      });
  }

  private scrollStarterIntoView(id: StarterId): void {
    const button = [
      ...this.starterNav.querySelectorAll<HTMLButtonElement>(
        '[data-starter-btn]',
      ),
    ].find((candidate) => candidate.dataset.starterBtn === id);
    button?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  private recordStarterWin(starterId: StarterId): void {
    this.completedStarters.add(starterId);
    saveCompletedStarters(
      this.completedStarters,
      undefined,
      this.engine.difficulty,
    );
    this.renderStarterNav();
    this.renderSeriesTabs();
    this.buildStarterCards();
  }

  updateStats(stats: GameStats): void {
    this.hudPixels.textContent = String(stats.remainingPixels);
    this.hudDeck.textContent = String(stats.deckRemaining + stats.queueCount);

    if (stats.state === 'WIN' && this.prevGameState !== 'WIN') {
      const current = this.engine.currentLevel;
      if (current?.kind === 'starter' && current.starterId) {
        this.recordStarterWin(current.starterId);
      }
    }

    if (stats.state === 'MENU' && this.prevGameState !== 'MENU') {
      void this.pwaUpdate.checkForUpdate();
    }

    this.prevGameState = stats.state;
    this.highlightActiveStarterButton();
    this.syncDialogs(stats.state);
  }

  loadStarter(id: StarterId): void {
    this.selectionGeneration++;
    const def =
      STARTER_DEFINITIONS.find((d) => d.id === id) ?? STARTER_DEFINITIONS[0];
    const previousStarterId = this.engine.currentLevel?.starterId ?? null;
    this.lastStarterId = def.id;
    const seriesChanged = this.selectedSeries !== def.series;
    this.selectedSeries = def.series;
    if (seriesChanged) {
      this.renderSeriesTabs();
      this.renderStarterNav();
    }
    const level = this.getStarterLevel(def.id);
    this.engine.loadLevel(level);
    if (previousStarterId !== def.id) {
      this.scrollStarterIntoView(def.id);
    }
    this.showToast(`${level.name} — tap puppies below!`);
  }

  private loadNextStarter(): void {
    const nextDef = getNextStarterAfterWin(
      this.lastStarterId,
      this.completedStarters,
    );
    this.loadStarter(nextDef.id);
  }

  private async handleUploadedFile(file: File): Promise<void> {
    const generation = ++this.selectionGeneration;
    try {
      this.sound.unlock();
      this.showToast('Converting photo to 48×48 puppies…');
      const level = await buildUploadedImageLevel(file);
      if (generation !== this.selectionGeneration) {
        return;
      }
      this.engine.loadLevel(level);
      this.showToast(
        `${level.name}: ${level.palette.length} colors, ${level.totalActivePixels} px!`,
      );
    } catch (err) {
      if (generation !== this.selectionGeneration) {
        return;
      }
      const message =
        err instanceof Error ? err.message : 'Could not load that image.';
      this.showToast(message);
    }
  }

  private bindEvents(): void {
    // Top HUD controls
    this.hudDifficulty.addEventListener('click', () => {
      this.sound.unlock();
      this.engine.openMenu();
    });

    this.btnDifficultySelect.addEventListener('click', () => {
      this.sound.unlock();
      this.setDifficultyMenuOpen(
        !this.difficultyMenuOpen,
        this.difficultyMenuOpen,
      );
    });

    this.difficultyMenu
      .querySelectorAll<HTMLButtonElement>('[data-difficulty-option]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const opt = btn.dataset.difficultyOption;
          if (opt === 'normal' || opt === 'hard') {
            this.selectDifficulty(opt);
          }
        });
      });

    this.difficultyMenu.addEventListener('keydown', (event) => {
      const options = Array.from(
        this.difficultyMenu.querySelectorAll<HTMLButtonElement>(
          '[role="option"]',
        ),
      );
      const activeIndex = options.indexOf(
        document.activeElement as HTMLButtonElement,
      );
      if (activeIndex === -1) {
        return;
      }

      let nextIndex: number | null = null;
      switch (event.key) {
        case 'ArrowDown':
          nextIndex = (activeIndex + 1) % options.length;
          break;
        case 'ArrowUp':
          nextIndex = (activeIndex - 1 + options.length) % options.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = options.length - 1;
          break;
      }
      if (nextIndex !== null) {
        event.preventDefault();
        options[nextIndex]?.focus();
      }
    });

    this.difficultySelector.addEventListener('focusout', (event) => {
      if (
        this.difficultyMenuOpen &&
        (!(event.relatedTarget instanceof Node) ||
          !this.difficultySelector.contains(event.relatedTarget))
      ) {
        this.setDifficultyMenuOpen(false);
      }
    });

    this.menuDialog.addEventListener('click', (event) => {
      if (
        this.difficultyMenuOpen &&
        event.target instanceof Node &&
        !this.difficultySelector.contains(event.target)
      ) {
        this.setDifficultyMenuOpen(
          false,
          this.difficultyMenu.contains(document.activeElement),
        );
      }
    });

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
      this.btnMute.setAttribute(
        'aria-label',
        muted ? 'Unmute sound' : 'Mute sound',
      );
      this.btnMute.setAttribute('aria-pressed', String(muted));
      if (!muted) {
        this.sound.unlock();
      }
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
      event.preventDefault();
      if (this.difficultyMenuOpen) {
        this.setDifficultyMenuOpen(false, true);
        return;
      }
      if (this.engine.canResumeGame()) {
        this.engine.resumeGame();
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
    for (const dialog of [
      this.menuDialog,
      this.winDialog,
      this.gameOverDialog,
    ]) {
      dialog.addEventListener('close', () => {
        dialog.returnValue = '';
        if (dialog === this.menuDialog) {
          this.setDifficultyMenuOpen(false);
        }
      });
    }

    // Unified Canvas pointer handling for Queue Slot taps
    const toLocalCoords = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x:
          ((e.clientX - rect.left) / rect.width) *
          this.renderer.layout.canvasWidth,
        y:
          ((e.clientY - rect.top) / rect.height) *
          this.renderer.layout.canvasHeight,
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

    // Keyboard shortcuts (1-6 to deploy queue puppies on desktop)
    window.addEventListener('keydown', (e) => {
      if (
        this.engine.state !== 'PLAYING' ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      ) {
        return;
      }
      const idx = ['1', '2', '3', '4', '5', '6'].indexOf(e.key);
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
