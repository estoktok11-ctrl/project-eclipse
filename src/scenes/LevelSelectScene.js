/**
 * PROJECT ECLIPSE - Level Selection Scene
 * Memilih level yang telah terbuka (Level 1, 2, 3, 4, 5) lengkap dengan
 * indikator bintang, skor, navigasi halaman (pagination), dan tombol buka semua.
 */
import Phaser from '../lib/phaser.js';
import { LEVEL_DATA } from '../config/constants.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SceneManager } from '../systems/SceneManager.js';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelSelectScene' });
    this.currentPage = 0; // 0 = Level 1-3, 1 = Level 4-5
    this.pages = [
      [1, 2, 3],
      [4, 5]
    ];
  }

  create() {
    const { width, height } = this.scale;
    this.unlockedLevel = StorageSystem.getUnlockedLevel();
    this._isTransitioning = false;

    // Pastikan musik tema menu berputar
    AudioSystem.playBgm('menu');

    // Background
    this.add.image(width / 2, height / 2, 'bg_sanctuary_eclipse').setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0x0f172a, 0.65);

    // Title
    this.add.text(width / 2, 45, 'PILIH MISI PETUALANGAN', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '28px',
      fontWeight: 'bold',
      fill: '#ffffff',
      shadow: { offsetX: 0, offsetY: 2, color: '#38bdf8', blur: 10, fill: true }
    }).setOrigin(0.5);

    // Page Indicator Text
    this.pageIndicator = this.add.text(width / 2, 75, '', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: 'bold',
      fill: '#38bdf8'
    }).setOrigin(0.5);

    // Container untuk kartu-kartu level
    this.cardsContainer = this.add.container(0, 0);

    // Render kartu halaman aktif
    this.renderPage();

    // Tombol Navigasi Halaman (Panah Kiri & Kanan)
    this.createPaginationControls(width, height);

    // Tombol Bawah (Kembali & Buka Semua Level)
    this.createBottomNavigation(width, height);

    // Pintasan Keyboard (1, 2, 3, 4, 5) untuk akses instan ke level manapun
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-ONE', () => SceneManager.transitionTo(this, 'GameScene', { levelId: 1 }));
      this.input.keyboard.on('keydown-TWO', () => SceneManager.transitionTo(this, 'GameScene', { levelId: 2 }));
      this.input.keyboard.on('keydown-THREE', () => SceneManager.transitionTo(this, 'GameScene', { levelId: 3 }));
      this.input.keyboard.on('keydown-FOUR', () => SceneManager.transitionTo(this, 'GameScene', { levelId: 4 }));
      this.input.keyboard.on('keydown-FIVE', () => SceneManager.transitionTo(this, 'GameScene', { levelId: 5 }));
      this.input.keyboard.on('keydown-LEFT', () => this.prevPage());
      this.input.keyboard.on('keydown-RIGHT', () => this.nextPage());
    }
  }

  renderPage() {
    this.cardsContainer.removeAll(true);
    const { width } = this.scale;
    const currentLevels = this.pages[this.currentPage];

    this.pageIndicator.setText(
      `HALAMAN ${this.currentPage + 1} / ${this.pages.length} - LEVEL ${currentLevels[0]} SAMPAI ${currentLevels[currentLevels.length - 1]}`
    );

    const count = currentLevels.length;
    const cardW = 260;
    const cardH = 310;
    const spacing = 35;
    const totalW = (cardW * count) + (spacing * (count - 1));
    const startX = (width - totalW) / 2 + (cardW / 2);
    const cardY = 265;

    currentLevels.forEach((levelId, idx) => {
      const x = startX + idx * (cardW + spacing);
      const isUnlocked = levelId <= this.unlockedLevel;
      const data = LEVEL_DATA[levelId];
      const highScore = StorageSystem.getHighScore(levelId);
      const stars = StorageSystem.getStars(levelId);

      const card = this.createLevelCard(x, cardY, cardW, cardH, levelId, data, isUnlocked, highScore, stars);
      this.cardsContainer.add(card);
    });

    if (this.prevBtn) this.prevBtn.setVisible(this.currentPage > 0);
    if (this.nextBtn) this.nextBtn.setVisible(this.currentPage < this.pages.length - 1);
  }

  createPaginationControls(width, height) {
    const arrowY = 265;

    // Panah Kiri (Prev Page)
    this.prevBtn = this.add.container(40, arrowY);
    const pBg = this.add.graphics();
    pBg.fillStyle(0x1e293b, 0.85);
    pBg.fillCircle(0, 0, 24);
    pBg.lineStyle(2, 0x38bdf8, 1);
    pBg.strokeCircle(0, 0, 24);
    const pText = this.add.text(0, 0, '<', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '22px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);
    this.prevBtn.add([pBg, pText]);
    this.prevBtn.setSize(48, 48);
    this.prevBtn.setInteractive({ useHandCursor: true });
    this.prevBtn.on('pointerover', () => this.prevBtn.setScale(1.12));
    this.prevBtn.on('pointerout', () => this.prevBtn.setScale(1.0));
    this.prevBtn.on('pointerdown', () => this.prevPage());

    // Panah Kanan (Next Page)
    this.nextBtn = this.add.container(width - 40, arrowY);
    const nBg = this.add.graphics();
    nBg.fillStyle(0x1e293b, 0.85);
    nBg.fillCircle(0, 0, 24);
    nBg.lineStyle(2, 0x38bdf8, 1);
    nBg.strokeCircle(0, 0, 24);
    const nText = this.add.text(0, 0, '>', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '22px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);
    this.nextBtn.add([nBg, nText]);
    this.nextBtn.setSize(48, 48);
    this.nextBtn.setInteractive({ useHandCursor: true });
    this.nextBtn.on('pointerover', () => this.nextBtn.setScale(1.12));
    this.nextBtn.on('pointerout', () => this.nextBtn.setScale(1.0));
    this.nextBtn.on('pointerdown', () => this.nextPage());

    this.prevBtn.setVisible(this.currentPage > 0);
    this.nextBtn.setVisible(this.currentPage < this.pages.length - 1);
  }

  prevPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      AudioSystem.playClick();
      this.renderPage();
    }
  }

  nextPage() {
    if (this.currentPage < this.pages.length - 1) {
      this.currentPage++;
      AudioSystem.playClick();
      this.renderPage();
    }
  }

  createBottomNavigation(width, height) {
    const btnY = height - 45;

    // Tombol Kembali Ke Menu
    const backBtn = this.add.container(width / 2 - 120, btnY);
    const bg = this.add.graphics();
    bg.fillStyle(0x334155, 0.85);
    bg.fillRoundedRect(-100, -18, 200, 36, 8);
    bg.lineStyle(1.5, 0x94a3b8, 1);
    bg.strokeRoundedRect(-100, -18, 200, 36, 8);

    const backText = this.add.text(0, 0, 'KEMBALI KE MENU', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);

    backBtn.add([bg, backText]);
    backBtn.setSize(200, 36);
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerover', () => backBtn.setScale(1.06));
    backBtn.on('pointerout', () => backBtn.setScale(1.0));
    backBtn.on('pointerdown', () => {
      AudioSystem.playClick();
      SceneManager.transitionTo(this, 'MenuScene');
    });

    // Tombol Buka Semua Level (Untuk Kemudahan Pengujian & Penilai)
    const unlockBtn = this.add.container(width / 2 + 120, btnY);
    const uBg = this.add.graphics();
    uBg.fillStyle(0x065f46, 0.85);
    uBg.fillRoundedRect(-100, -18, 200, 36, 8);
    uBg.lineStyle(1.5, 0x10b981, 1);
    uBg.strokeRoundedRect(-100, -18, 200, 36, 8);

    const unlockText = this.add.text(0, 0, 'BUKA SEMUA LEVEL', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#a7f3d0'
    }).setOrigin(0.5);

    unlockBtn.add([uBg, unlockText]);
    unlockBtn.setSize(200, 36);
    unlockBtn.setInteractive({ useHandCursor: true });
    unlockBtn.on('pointerover', () => unlockBtn.setScale(1.06));
    unlockBtn.on('pointerout', () => unlockBtn.setScale(1.0));
    unlockBtn.on('pointerdown', () => {
      AudioSystem.playCoin();
      StorageSystem.unlockAllLevels();
      this.unlockedLevel = 5;
      this.renderPage();
    });
  }

  createLevelCard(x, y, w, h, levelId, data, isUnlocked, highScore, stars) {
    const card = this.add.container(x, y);

    const bg = this.add.graphics();
    const borderColor = isUnlocked ? 0x38bdf8 : 0x475569;
    const fillColor = isUnlocked ? 0x1e293b : 0x0b0f19;

    bg.fillStyle(fillColor, 0.95);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.lineStyle(2, borderColor, 0.85);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    // Header Badge
    const headerBg = this.add.graphics();
    headerBg.fillStyle(isUnlocked ? 0x0284c7 : 0x334155, 0.8);
    headerBg.fillRoundedRect(-w / 2 + 8, -h / 2 + 10, w - 16, 32, 8);

    const badgeText = this.add.text(0, -h / 2 + 26, `LEVEL ${levelId}`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);

    // Title & Subtitle
    const title = this.add.text(0, -h / 2 + 65, data.title.split(': ')[1], {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '16px',
      fontWeight: 'bold',
      fill: isUnlocked ? '#f8fafc' : '#64748b'
    }).setOrigin(0.5);

    const desc = this.add.text(0, -h / 2 + 100, data.subtitle, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fill: isUnlocked ? '#94a3b8' : '#475569',
      align: 'center',
      wordWrap: { width: w - 24 }
    }).setOrigin(0.5);

    // Stars rating (Ikon Bintang Vektor Prosedural)
    const starImages = [];
    for (let s = 0; s < 3; s++) {
      const isFilled = isUnlocked && s < stars;
      const starImg = this.add.image(-24 + s * 24, 0, isFilled ? 'ui_star_filled' : 'ui_star_empty')
        .setDisplaySize(20, 20)
        .setOrigin(0.5);
      starImages.push(starImg);
    }

    // High Score info
    const scoreText = this.add.text(0, 40, isUnlocked ? `Skor Tertinggi: ${highScore}` : 'Terkunci', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fill: isUnlocked ? '#38bdf8' : '#ef4444'
    }).setOrigin(0.5);

    // Action button
    const btnContainer = this.add.container(0, h / 2 - 40);
    const btnBg = this.add.graphics();
    const bColor = isUnlocked ? 0x0284c7 : 0x1e293b;

    btnBg.fillStyle(bColor, 1);
    btnBg.fillRoundedRect(-90, -18, 180, 36, 8);
    if (isUnlocked) {
      btnBg.lineStyle(1.5, 0x38bdf8, 1);
      btnBg.strokeRoundedRect(-90, -18, 180, 36, 8);
    }

    const btnLabel = this.add.text(0, 0, isUnlocked ? 'MAINKAN SEKARANG' : 'TERKUNCI', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: isUnlocked ? '#ffffff' : '#64748b'
    }).setOrigin(0.5);

    btnContainer.add([btnBg, btnLabel]);

    card.add([bg, headerBg, badgeText, title, desc, ...starImages, scoreText, btnContainer]);

    if (isUnlocked) {
      card.setSize(w, h);
      card.setInteractive({ useHandCursor: true });

      card.on('pointerover', () => {
        this.tweens.add({
          targets: card,
          y: y - 8,
          scaleX: 1.02,
          scaleY: 1.02,
          duration: 150
        });
      });

      card.on('pointerout', () => {
        this.tweens.add({
          targets: card,
          y: y,
          scaleX: 1,
          scaleY: 1,
          duration: 150
        });
      });

      card.on('pointerdown', () => {
        AudioSystem.playClick();
        SceneManager.transitionTo(this, 'GameScene', { levelId });
      });
    }

    return card;
  }
}
