/**
 * PROJECT ECLIPSE - Pause Menu Scene
 * Menu jeda permainan dengan opsi lanjutkan, restart, pilih level, atau ke menu utama.
 * Tampilan dialog, border, dan tombol beradaptasi dinamis mengikuti tema level aktif.
 * Seluruh tombol interaktif terhadap kursor mouse dengan penanganan transisi scene yang aman dan anti-macet.
 */
import Phaser from '../lib/phaser.js';
import { LEVEL_DATA, THEME_PALETTES } from '../config/constants.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { TouchLayoutEditor } from '../ui/TouchControls.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  init(data) {
    this.currentScene = data.currentScene || 'GameScene';
    this.levelId = data.levelId || 1;
    this.themeKey = data.themeKey || (LEVEL_DATA[this.levelId] ? LEVEL_DATA[this.levelId].theme : 'forest');
    this.palette = THEME_PALETTES[this.themeKey] || THEME_PALETTES.forest;
    this.isActionTaken = false;
  }

  create() {
    const { width, height } = this.scale;
    const levelInfo = LEVEL_DATA[this.levelId] || LEVEL_DATA[1];

    // Dim Background Overlay
    this.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.85);

    // Dialog Box dengan Tema Level
    const boxW = 420;
    const boxH = 460;
    const box = this.add.graphics();
    box.fillStyle(this.palette.bg, 0.96);
    box.fillRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
    box.lineStyle(2.5, this.palette.primary, 0.95);
    box.strokeRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);

    // Title & Info Bertema Level
    this.add.text(width / 2, (height - boxH) / 2 + 32, 'PERMAINAN DIJEDA', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '21px',
      fontWeight: 'bold',
      fill: '#ffffff',
      shadow: { offsetX: 0, offsetY: 2, color: this.palette.glowColor, blur: 12, fill: true }
    }).setOrigin(0.5);

    this.add.text(width / 2, (height - boxH) / 2 + 58, `${levelInfo.title} - [ TEMA: ${this.palette.name.toUpperCase()} ]`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: this.palette.textColor
    }).setOrigin(0.5);

    // Buttons
    const startY = (height - boxH) / 2 + 104;
    const spacing = 46;

    // 1. Tombol Lanjut: Lanjutkan Gameplay
    this.createBtn(width / 2, startY, 'LANJUTKAN BERMAIN', this.palette.primary, true, () => {
      this.resumeGame();
    });

    // 2. Toggle Cepat MODE KEBAL (Berlaku Langsung Saat Bermain!)
    const invBtnY = startY + spacing;
    const invBtn = this.add.container(width / 2, invBtnY);
    const invBg = this.add.graphics();
    const renderInv = (isOn) => {
      invBg.clear();
      invBg.fillStyle(isOn ? 0x15803d : 0x334155, 1);
      invBg.fillRoundedRect(-140, -20, 280, 40, 8);
      invBg.lineStyle(1.8, isOn ? 0xfacc15 : this.palette.border, 0.95);
      invBg.strokeRoundedRect(-140, -20, 280, 40, 8);
    };
    const isInv = StorageSystem.isInvincibilityEnabled();
    renderInv(isInv);
    const invLabel = this.add.text(0, 0, isInv ? 'MODE KEBAL: AKTIF (ON)' : 'MODE KEBAL: MATI (OFF)', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: 'bold',
      fill: isInv ? '#fde047' : '#ffffff'
    }).setOrigin(0.5);
    invBtn.add([invBg, invLabel]);
    invBtn.setSize(280, 40);
    invBtn.setInteractive({ useHandCursor: true });
    invBtn.on('pointerover', () => invBtn.setScale(1.05));
    invBtn.on('pointerout', () => invBtn.setScale(1.0));
    invBtn.on('pointerdown', () => {
      invBtn.setScale(0.95);
      const next = StorageSystem.toggleInvincibilityMode();
      renderInv(next);
      invLabel.setText(next ? 'MODE KEBAL: AKTIF (ON)' : 'MODE KEBAL: MATI (OFF)');
      invLabel.setFill(next ? '#fde047' : '#ffffff');
      AudioSystem.playClick();
      // Langsung sinkronkan indikator HUD di GameScene saat itu juga
      const gameScene = this.currentScene && this.scene.get ? this.scene.get(this.currentScene) : null;
      if (gameScene && gameScene.hud && typeof gameScene.hud.updateInvincibilityBadge === 'function') {
        gameScene.hud.updateInvincibilityBadge(next);
      }
    });
    invBtn.on('pointerup', () => invBtn.setScale(1.05));

    // 3. Tombol Custom Posisi & Ukuran Tombol Layar Sentuh (Drag & Drop)
    this.createBtn(width / 2, startY + spacing * 2, 'ATUR TOMBOL LAYAR (DRAG)', 0x0369a1, false, () => {
      if (this.touchEditor) return;
      this.touchEditor = new TouchLayoutEditor(
        this,
        () => {
          const gameScene = this.currentScene && this.scene.get ? this.scene.get(this.currentScene) : null;
          if (gameScene && gameScene.touchControls && typeof gameScene.touchControls.applySavedLayout === 'function') {
            gameScene.touchControls.applySavedLayout();
          }
        },
        () => {
          this.touchEditor = null;
        }
      );
    });

    // 4. Tombol Ulangi Level: Restart Level Aktif
    this.createBtn(width / 2, startY + spacing * 3, 'ULANGI LEVEL INI', 0x334155, false, () => {
      this.exitTo('GameScene', { levelId: this.levelId });
    });

    // 5. Tombol Pilih Level: Beralih ke Menu Pilih Level
    this.createBtn(width / 2, startY + spacing * 4, 'PILIH LEVEL', 0x334155, false, () => {
      this.exitTo('LevelSelectScene');
    });

    // 6. Tombol Menu Utama: Kembali ke Beranda Utama
    this.createBtn(width / 2, startY + spacing * 5, 'MENU UTAMA', 0x1e293b, false, () => {
      this.exitTo('MenuScene');
    });

    // Support ESC key to resume (beri jeda 150ms agar ESC pembuka tidak langsung menutup PauseScene)
    this.time.delayedCall(150, () => {
      if (this.input && this.input.keyboard) {
        this.input.keyboard.once('keydown-ESC', () => {
          if (this.touchEditor) {
            this.touchEditor.close();
          } else {
            this.resumeGame();
          }
        });
      }
    });
  }

  resumeGame() {
    if (this.isActionTaken) return;
    this.isActionTaken = true;
    this.scene.stop();
    if (this.currentScene && this.scene.get(this.currentScene)) {
      this.scene.resume(this.currentScene);
    }
  }

  exitTo(targetSceneKey, data = {}) {
    if (this.isActionTaken) return;
    this.isActionTaken = true;

    // Putar musik menu saat kembali ke menu utama atau layar pemilihan level
    if (targetSceneKey === 'MenuScene' || targetSceneKey === 'LevelSelectScene') {
      AudioSystem.playBgm('menu');
    }

    // Pastikan GameScene dihentikan bersih dari memori
    if (this.currentScene && this.scene.get(this.currentScene)) {
      this.scene.stop(this.currentScene);
    }

    // Jalankan scene tujuan (ini otomatis meng-shutdown PauseScene)
    this.scene.start(targetSceneKey, data);
  }

  createBtn(x, y, text, colorVal, isPrimary, callback) {
    const btnW = 280;
    const btnH = 40;

    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    const hexColor = typeof colorVal === 'number' ? colorVal : Phaser.Display.Color.HexStringToColor(colorVal).color;
    bg.fillStyle(hexColor, 1);
    bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
    bg.lineStyle(1.5, isPrimary ? this.palette.accent : this.palette.border, 0.85);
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

    // Interaktivitas Kursor Mouse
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
      this.time.delayedCall(80, callback);
    });

    container.on('pointerup', () => {
      container.setScale(1.05);
    });

    return container;
  }
}
