/**
 * PROJECT ECLIPSE - Main Menu Scene
 * Tampilan judul sinematik bertema anime fantasy dengan partikel dan menu interaktif.
 */
import Phaser from '../lib/phaser.js';
import { GAME_CONFIG } from '../config/constants.js';
import { getCharacterConfig } from '../config/characterConfig.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SceneManager } from '../systems/SceneManager.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const { width, height } = this.scale;
    this._isTransitioning = false;

    // Putar musik tema menu & buka izin AudioContext pada interaksi pertama
    AudioSystem.playBgm('menu');
    const unlockAudioOnce = () => {
      AudioSystem.init();
      AudioSystem.playBgm('menu');
    };
    this.input.once('pointerdown', unlockAudioOnce);
    if (this.input.keyboard) {
      this.input.keyboard.once('keydown', unlockAudioOnce);
    }

    // 1. Latar Belakang Sinematik
    this.add.image(width / 2, height / 2, 'bg_sanctuary_eclipse').setDisplaySize(width, height);
    this.add.image(width / 2, height / 2, 'bg_sanctuary_islands').setDisplaySize(width, height).setAlpha(0.7);

    // 2. Partikel Ambien Gerhana (Floating cosmic embers)
    this.createEmbers();

    // 3. Judul Game Bergaya Anime
    const titleContainer = this.add.container(width / 2, 106);

    const glowCircle = this.add.circle(0, 0, 68, 0x8b5cf6, 0.2);
    this.tweens.add({
      targets: glowCircle,
      scaleX: 1.25,
      scaleY: 1.25,
      alpha: 0.35,
      yoyo: true,
      repeat: -1,
      duration: 2000,
      ease: 'Sine.easeInOut'
    });

    const titleText = this.add.text(0, -10, 'ECLIPSE', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '42px',
      fontWeight: '900',
      fill: '#ffffff',
      stroke: '#3b0764',
      strokeThickness: 8,
      shadow: { offsetX: 0, offsetY: 4, color: '#a855f7', blur: 15, fill: true }
    }).setOrigin(0.5);

    const subtitleText = this.add.text(0, 34, '- KRONIK PEDANG SURGAWI -', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: '700',
      letterSpacing: 4,
      fill: '#38bdf8'
    }).setOrigin(0.5);

    titleContainer.add([glowCircle, titleText, subtitleText]);

    // 3b. Panel Profil Karakter Aktif & Saldo Koin (Pojok Kanan Atas)
    const activeChar = getCharacterConfig(StorageSystem.getSelectedCharacter());
    const profileBadge = this.add.container(width - 122, 42);
    const pBg = this.add.graphics();
    pBg.fillStyle(0x0f172a, 0.92);
    pBg.fillRoundedRect(-104, -26, 208, 52, 10);
    pBg.lineStyle(1.8, activeChar.accentColor, 0.9);
    pBg.strokeRoundedRect(-104, -26, 208, 52, 10);

    const pPortrait = this.add.image(-76, 0, `portrait_${activeChar.id}`).setDisplaySize(38, 38);
    const pName = this.add.text(-50, -9, activeChar.name, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0, 0.5);

    const pCoinIcon = this.add.image(-44, 10, 'item_coin').setDisplaySize(14, 14);
    const pCoins = this.add.text(-32, 10, `${StorageSystem.getTotalCoins()} Koin`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fontWeight: 'bold',
      fill: '#fde047'
    }).setOrigin(0, 0.5);

    profileBadge.add([pBg, pPortrait, pName, pCoinIcon, pCoins]);
    profileBadge.setSize(208, 52);
    profileBadge.setInteractive({ useHandCursor: true });
    profileBadge.on('pointerover', () => profileBadge.setScale(1.04));
    profileBadge.on('pointerout', () => profileBadge.setScale(1.0));
    profileBadge.on('pointerdown', () => {
      AudioSystem.playClick();
      SceneManager.transitionTo(this, 'ShopScene');
    });

    // 4. Info Badge TKJ
    this.add.text(width / 2, height - 20, 'Proyek Akhir Kejuruan Teknik Komputer & Jaringan (TKJ) | HTML5 & Phaser 3', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fill: '#94a3b8'
    }).setOrigin(0.5);

    // 5. Menu Tombol Interaktif
    const startY = 202;
    const spacing = 54;

    this.createButton(width / 2, startY, 'MULAI PETUALANGAN', '#0284c7', () => {
      const unlocked = StorageSystem.getUnlockedLevel();
      SceneManager.transitionTo(this, 'GameScene', { levelId: unlocked });
    });

    this.createButton(width / 2, startY + spacing, 'TOKO KARAKTER', '#7e22ce', () => {
      SceneManager.transitionTo(this, 'ShopScene');
    });

    this.createButton(width / 2, startY + spacing * 2, 'PILIH LEVEL', '#475569', () => {
      SceneManager.transitionTo(this, 'LevelSelectScene');
    });

    this.createButton(width / 2, startY + spacing * 3, 'PENGATURAN & TOMBOL', '#475569', () => {
      SceneManager.transitionTo(this, 'SettingsScene');
    });

    this.createButton(width / 2, startY + spacing * 4, 'PANDUAN & KONTROL', '#334155', () => {
      this.showHelpModal();
    });
  }

  createEmbers() {
    for (let i = 0; i < 24; i++) {
      const x = Phaser.Math.Between(40, this.scale.width - 40);
      const y = Phaser.Math.Between(60, this.scale.height - 60);
      const ember = this.add.circle(x, y, Phaser.Math.Between(2, 4), 0xc084fc, Phaser.Math.FloatBetween(0.3, 0.8));

      this.tweens.add({
        targets: ember,
        y: y - Phaser.Math.Between(40, 90),
        x: x + Phaser.Math.Between(-30, 30),
        alpha: 0,
        duration: Phaser.Math.Between(2500, 4500),
        repeat: -1,
        yoyo: false,
        onRepeat: () => {
          ember.y = this.scale.height - 40;
          ember.x = Phaser.Math.Between(40, this.scale.width - 40);
          ember.alpha = Phaser.Math.FloatBetween(0.3, 0.8);
        }
      });
    }
  }

  createButton(x, y, text, bgColor, callback) {
    const btnWidth = 280;
    const btnHeight = 44;

    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(Phaser.Display.Color.HexStringToColor(bgColor).color, 0.9);
    bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
    bg.lineStyle(2, 0x38bdf8, 0.8);
    bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);

    const label = this.add.text(0, 0, text, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '15px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);

    container.add([bg, label]);
    container.setSize(btnWidth, btnHeight);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
      this.tweens.add({
        targets: container,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 120
      });
    });

    container.on('pointerout', () => {
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 120
      });
    });

    container.on('pointerdown', () => {
      AudioSystem.playClick();
      this.tweens.add({
        targets: container,
        scaleX: 0.96,
        scaleY: 0.96,
        duration: 60,
        yoyo: true,
        onComplete: callback
      });
    });

    return container;
  }

  showHelpModal() {
    AudioSystem.playClick();
    const { width, height } = this.scale;

    const modalContainer = this.add.container(0, 0);

    // Dim Background
    const dim = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.75);
    dim.setInteractive();

    // Modal Box
    const boxW = 540;
    const boxH = 380;
    const box = this.add.graphics();
    box.fillStyle(0x0f172a, 0.98);
    box.fillRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
    box.lineStyle(2, 0x38bdf8, 1);
    box.strokeRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);

    const helpTitle = this.add.text(width / 2, (height - boxH) / 2 + 35, 'PANDUAN KONTROL & MISI', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '20px',
      fontWeight: 'bold',
      fill: '#38bdf8'
    }).setOrigin(0.5);

    const kb = (StorageSystem && typeof StorageSystem.getKeybinds === 'function')
      ? StorageSystem.getKeybinds()
      : { left: 'A', right: 'D', jump: 'SPACE', attack: 'J', skill1: 'Q', skill2: 'E', skill3: 'R', skill4: 'F', ability: 'C', pause: 'P' };

    const helpContent = 
      "KONTROL KOMPUTER & MOUSE (BISA DIUBAH DI PENGATURAN & TOMBOL):\n" +
      `- [${kb.left}] / [${kb.right}] (atau Panah): Kiri / Kanan  |  [${kb.jump}]: Lompat / Lompat Ganda\n` +
      `- [${kb.attack}] atau Klik Kiri: Serangan Utama  |  [${kb.ability}]: Kemampuan Karakter  |  [${kb.pause}]/ESC: Jeda\n` +
      `- [${kb.skill1}] Bola Api  |  [${kb.skill2}] Tombak Es  |  [${kb.skill3}] Petir  |  [${kb.skill4}] Gerhana\n\n` +
      "KONTROL PONSEL (LAYAR SENTUH):\n" +
      "- Tombol Panah Kiri & Kanan di kiri layar, Lompat, Serang & 4 Skill Sihir di kanan layar\n\n" +
      "TOKO KARAKTER & MISI:\n" +
      "Kalahkan musuh & bos di 5 level untuk mengumpulkan koin emas, lalu buka dan pilih\n" +
      "4 karakter legendaris dengan statistik serta animasi unik di menu TOKO KARAKTER!";

    const helpText = this.add.text(width / 2, height / 2 + 5, helpContent, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      lineSpacing: 5,
      fill: '#e2e8f0',
      align: 'center'
    }).setOrigin(0.5);

    // Tombol Tutup
    const closeBtn = this.add.text(width / 2, (height + boxH) / 2 - 38, '[ TUTUP PANDUAN ]', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '15px',
      fontWeight: 'bold',
      fill: '#f43f5e'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    closeBtn.on('pointerover', () => {
      closeBtn.setScale(1.1);
      closeBtn.setFill('#fb7185');
    });
    closeBtn.on('pointerout', () => {
      closeBtn.setScale(1.0);
      closeBtn.setFill('#f43f5e');
    });

    closeBtn.on('pointerdown', () => {
      AudioSystem.playClick();
      modalContainer.destroy();
    });

    modalContainer.add([dim, box, helpTitle, helpText, closeBtn]);
  }
}
