/**
 * PROJECT ECLIPSE - Game Over Scene
 * Layar kekalahan dengan ringkasan statistik dan opsi coba lagi.
 * Tampilan border, kartu statistik, dan aksen tombol beradaptasi dinamis mengikuti tema level saat ini.
 * Seluruh tombol interaktif terhadap kursor mouse dengan efek hover animasi & audio klik.
 */
import Phaser from '../lib/phaser.js';
import { LEVEL_DATA, THEME_PALETTES } from '../config/constants.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SceneManager } from '../systems/SceneManager.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.levelId = data.levelId || 1;
    this.score = data.score || 0;
    this.coins = data.coins || 0;
    this.themeKey = data.themeKey || (LEVEL_DATA[this.levelId] ? LEVEL_DATA[this.levelId].theme : 'forest');
    this.palette = THEME_PALETTES[this.themeKey] || THEME_PALETTES.forest;
  }

  create() {
    const { width, height } = this.scale;
    const levelInfo = LEVEL_DATA[this.levelId] || LEVEL_DATA[1];

    // Dark Vignette Overlay
    this.add.rectangle(width / 2, height / 2, width, height, 0x050106, 0.92);

    // Box Utama Bertema Adaptif
    const boxW = 460;
    const boxH = 380;
    const box = this.add.graphics();
    box.fillStyle(0x18080f, 0.96);
    box.fillRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
    box.lineStyle(2.5, this.palette.primary, 0.9);
    box.strokeRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);

    // Title
    this.add.text(width / 2, (height - boxH) / 2 + 45, 'TERELIMINASI', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '32px',
      fontWeight: '900',
      letterSpacing: 2,
      fill: '#ef4444',
      shadow: { offsetX: 0, offsetY: 3, color: '#991b1b', blur: 14, fill: true }
    }).setOrigin(0.5);

    const levelTitleClean = levelInfo.title.includes(': ') ? levelInfo.title.split(': ')[1] : levelInfo.title;
    this.add.text(width / 2, (height - boxH) / 2 + 82, `Ksatria gugur di ${levelTitleClean} - [${this.palette.name.toUpperCase()}]`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: '600',
      fill: this.palette.textColor
    }).setOrigin(0.5);

    // Stats Grid Box
    const statBox = this.add.graphics();
    statBox.fillStyle(0x270e17, 0.85);
    statBox.fillRoundedRect((width - 340) / 2, (height - boxH) / 2 + 115, 340, 52, 8);
    statBox.lineStyle(1.5, this.palette.border, 0.6);
    statBox.strokeRoundedRect((width - 340) / 2, (height - boxH) / 2 + 115, 340, 52, 8);

    this.add.text(width / 2, (height - boxH) / 2 + 141, `Koin: ${this.coins}   |   Skor: ${this.score}`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fontWeight: 'bold',
      fill: '#fde047'
    }).setOrigin(0.5);

    // Buttons
    const btnY = (height - boxH) / 2 + 200;
    const spacing = 50;

    this.createBtn(width / 2, btnY, 'COBA LAGI', '#dc2626', true, () => {
      SceneManager.transitionTo(this, 'GameScene', { levelId: this.levelId });
    });

    this.createBtn(width / 2, btnY + spacing, 'PILIH LEVEL', '#334155', false, () => {
      SceneManager.transitionTo(this, 'LevelSelectScene');
    });

    this.createBtn(width / 2, btnY + spacing * 2, 'MENU UTAMA', '#1e293b', false, () => {
      SceneManager.transitionTo(this, 'MenuScene');
    });
  }

  createBtn(x, y, text, bgColor, isPrimary, callback) {
    const btnW = 280;
    const btnH = 40;

    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(Phaser.Display.Color.HexStringToColor(bgColor).color, 1);
    bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
    bg.lineStyle(1.5, isPrimary ? 0xf87171 : this.palette.border, 0.8);
    bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);

    const label = this.add.text(0, 0, text, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);

    container.add([bg, label]);
    container.setSize(btnW, btnH);
    container.setInteractive({ useHandCursor: true });

    // Interaksi Kursor Mouse
    container.on('pointerover', () => {
      container.setScale(1.05);
      container.setAlpha(1.0);
    });

    container.on('pointerout', () => {
      container.setScale(1.0);
      container.setAlpha(0.95);
    });

    container.on('pointerdown', () => {
      container.setScale(0.95);
      AudioSystem.playClick();
      this.time.delayedCall(100, callback);
    });

    container.on('pointerup', () => {
      container.setScale(1.05);
    });

    return container;
  }
}
