import { GameEngine } from './engine/gameEngine';
import { CanvasRenderer } from './renderer/canvasRenderer';
import { SoundEngine } from './renderer/soundEngine';
import './style.css';
import { HudController } from './ui/hudController';

function bootstrap(): void {
  const canvas = document.getElementById('game-canvas');
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error('Could not find #game-canvas element.');
  }

  const sound = new SoundEngine();
  let hud: HudController | null = null;

  const engine = new GameEngine({
    onStateChange: (stats) => hud?.updateStats(stats),
    onDeploy: () => sound.playDeploy(),
    onLickPop: () => sound.playLickPop(),
    onCelebrate: () => sound.playCelebrate(),
    onWin: () => sound.playWin(),
    onGameOver: () => sound.playGameOver(),
  });

  const renderer = new CanvasRenderer(canvas, engine);
  hud = new HudController(engine, renderer, sound, canvas);

  renderer.start();
}

bootstrap();
