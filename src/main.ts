import { GameEngine } from './engine/gameEngine';
import { PwaInstallController, registerServiceWorker } from './pwa';
import { CanvasRenderer } from './renderer/canvasRenderer';
import { SoundEngine } from './renderer/soundEngine';
import './style.css';
import { AccessibilityController } from './ui/accessibilityController';
import { HudController } from './ui/hudController';

function bootstrap(): void {
  registerServiceWorker();

  const canvas = document.getElementById('game-canvas');
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error('Could not find #game-canvas element.');
  }

  const sound = new SoundEngine();
  const pwaInstall = new PwaInstallController();
  let hud: HudController | null = null;
  let accessibility: AccessibilityController | null = null;

  const engine = new GameEngine({
    onStateChange: (stats) => {
      hud?.updateStats(stats);
      accessibility?.update();
    },
    onDeploy: () => sound.playDeploy(),
    onLickPop: () => sound.playLickPop(),
    onCelebrate: () => sound.playCelebrate(),
    onWin: () => sound.playWin(),
    onGameOver: () => sound.playGameOver(),
  });

  const renderer = new CanvasRenderer(canvas, engine);
  accessibility = new AccessibilityController(engine);
  hud = new HudController(engine, renderer, sound, canvas, pwaInstall);

  renderer.start();
}

bootstrap();
