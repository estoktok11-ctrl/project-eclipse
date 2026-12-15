/**
 * PROJECT ECLIPSE - Main Game Entry Point
 * Inisialisasi Phaser 3 Game Instance dengan sistem skala responsif (PC & HP).
 */
import Phaser from './lib/phaser.js';
import { GAME_CONFIG } from './config/constants.js';
import { BootScene } from './scenes/BootScene.js';
import { PreloadScene } from './scenes/PreloadScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { ShopScene } from './scenes/ShopScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { GameScene } from './scenes/GameScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { VictoryScene } from './scenes/VictoryScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_CONFIG.WIDTH,
  height: GAME_CONFIG.HEIGHT,
  pixelArt: false,
  antialias: true,
  roundPixels: false,
  render: {
    pixelArt: false,
    antialias: true,
    antialiasGL: true,
    roundPixels: false,
    powerPreference: 'high-performance'
  },
  backgroundColor: '#030712',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_CONFIG.WIDTH,
    height: GAME_CONFIG.HEIGHT
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: GAME_CONFIG.GRAVITY },
      debug: false
    }
  },
  input: {
    activePointers: 3
  },
  scene: [
    BootScene,
    PreloadScene,
    MenuScene,
    ShopScene,
    LevelSelectScene,
    SettingsScene,
    GameScene,
    PauseScene,
    GameOverScene,
    VictoryScene
  ]
};

function initGame() {
  const PhaserLib = (typeof window !== 'undefined' && window.Phaser) 
    ? window.Phaser 
    : (typeof globalThis !== 'undefined' && globalThis.Phaser ? globalThis.Phaser : null);

  if (PhaserLib) {
    if (!window.game) {
      window.game = new PhaserLib.Game(config);

      // Auto-refresh scale saat window/viewport di-resize atau orientasi HP berganti
      const refreshScale = () => {
        if (window.game && window.game.scale) {
          window.game.scale.refresh();
        }
      };

      window.addEventListener('resize', refreshScale);
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', refreshScale);
      }

      window.addEventListener('orientationchange', () => {
        setTimeout(refreshScale, 200);
        setTimeout(refreshScale, 500);
      });
    }
  } else {
    console.log('[Project Eclipse] Menunggu library Phaser siap...');
    setTimeout(initGame, 120);
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
