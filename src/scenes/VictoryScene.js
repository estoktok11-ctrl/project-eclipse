/**
 * PROJECT ECLIPSE - Victory Scene
 * Layar kemenangan level dan akhir game (tamat) dengan animasi bintang sekuensial,
 * partikel konfeti bercahaya, rincian skor, dan opsi lanjut level.
 * Tampilan dialog, border, dan tombol utama beradaptasi dinamis mengikuti tema level yang diselesaikan.
 * Seluruh tombol interaktif terhadap kursor mouse dengan efek hover animasi & audio klik.
 */
import Phaser from '../lib/phaser.js';
import { LEVEL_DATA, THEME_PALETTES } from '../config/constants.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SceneManager } from '../systems/SceneManager.js';

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super({ key: 'VictoryScene' });
  }

  init(data) {
    this.levelId = data.levelId || 1;
    this.score = data.score || 0;
    this.coins = data.coins || 0;
    this.levelBonus = data.levelBonus || 0;
    this.bossBonus = data.bossBonus || 0;
    this.totalBalance = typeof data.totalBalance === 'number' ? data.totalBalance : StorageSystem.getTotalCoins();
    this.stars = data.stars || 3;
    this.themeKey = data.themeKey || (LEVEL_DATA[this.levelId] ? LEVEL_DATA[this.levelId].theme : 'forest');
    this.palette = THEME_PALETTES[this.themeKey] || THEME_PALETTES.forest;
  }

  create() {
    const { width, height } = this.scale;
    const isGameCompleted = this.levelId >= 5;

    // Latar Belakang Kosmik
    this.add.image(width / 2, height / 2, 'bg_sanctuary_eclipse').setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.78);

    // Partikel Perayaan Konfeti Bertema
    this.createVictorySparks();

    // Box Utama Bertema Adaptif
    const boxW = isGameCompleted ? 540 : 500;
    const boxH = isGameCompleted ? 450 : 415;
    const box = this.add.graphics();
    box.fillStyle(0x0f172a, 0.96);
    box.fillRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
    box.lineStyle(2.5, this.palette.primary, 1);
    box.strokeRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);

    // Header Judul
    const titleText = isGameCompleted ? 'SELAMAT! ANDA TELAH MENAMATKAN' : 'MISI LEVEL BERHASIL!';
    this.add.text(width / 2, (height - boxH) / 2 + 36, titleText, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: isGameCompleted ? '19px' : '20px',
      fontWeight: 'bold',
      fill: isGameCompleted ? '#f59e0b' : this.palette.textColor,
      shadow: { offsetX: 0, offsetY: 2, color: this.palette.glowColor, blur: 10, fill: true }
    }).setOrigin(0.5);

    const subTitle = isGameCompleted ? 'PROJECT ECLIPSE - KRONIK PEDANG SURGAWI' : LEVEL_DATA[this.levelId].title;
    this.add.text(width / 2, (height - boxH) / 2 + 64, `${subTitle} - [${this.palette.name.toUpperCase()}]`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: 'bold',
      fill: '#f8fafc'
    }).setOrigin(0.5);

    // Ending Epilogue Text jika Game Selesai (Level 5 Selesai)
    let extraOffset = 0;
    if (isGameCompleted) {
      extraOffset = 30;
      this.add.text(width / 2, (height - boxH) / 2 + 88, 'KEGELAPAN GERHANA ABADI TELAH SIRNA DARI SEMESTA!\nKEDAMAIAN DAN CAHAYA BINTANG KEMBALI KE DUNIA.', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: '#38bdf8',
        align: 'center'
      }).setOrigin(0.5);
    }

    // Animasi Bintang Sekuensial (Drop Bounce)
    this.createAnimatedStars(width / 2, (height - boxH) / 2 + 115 + extraOffset);

    // Stats Grid Box
    const statBox = this.add.graphics();
    statBox.fillStyle(0x1e293b, 0.85);
    statBox.fillRoundedRect((width - 400) / 2, (height - boxH) / 2 + 150 + extraOffset, 400, 82, 10);
    statBox.lineStyle(1.5, this.palette.primary, 0.6);
    statBox.strokeRoundedRect((width - 400) / 2, (height - boxH) / 2 + 150 + extraOffset, 400, 82, 10);

    const bonusTotal = this.levelBonus + this.bossBonus;
    const coinDetail = bonusTotal > 0
      ? `Koin Misi: +${this.coins}  |  Bonus Perdana: +${bonusTotal}`
      : `Koin Misi: +${this.coins}  |  Total Saldo: ${this.totalBalance} Koin`;

    this.add.text(width / 2, (height - boxH) / 2 + 168 + extraOffset, coinDetail, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fill: '#fde047',
      fontWeight: '600'
    }).setOrigin(0.5);

    this.add.text(width / 2, (height - boxH) / 2 + 190 + extraOffset, `Saldo Koin Anda: ${this.totalBalance} Koin Emas`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fill: '#4ade80',
      fontWeight: 'bold'
    }).setOrigin(0.5);

    this.add.text(width / 2, (height - boxH) / 2 + 214 + extraOffset, `Skor Akhir Petualangan: ${this.score}`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '15px',
      fill: this.palette.textColor,
      fontWeight: 'bold'
    }).setOrigin(0.5);

    // Tombol Aksi
    const btnY = (height - boxH) / 2 + 258 + extraOffset;
    const spacing = 44;

    if (!isGameCompleted) {
      this.createBtn(width / 2, btnY, `LANJUT KE LEVEL ${this.levelId + 1}`, this.palette.primary, true, () => {
        SceneManager.transitionTo(this, 'GameScene', { levelId: this.levelId + 1 });
      });
    } else {
      this.createBtn(width / 2, btnY, 'MAIN ULANG DARI LEVEL 1', '#059669', true, () => {
        SceneManager.transitionTo(this, 'GameScene', { levelId: 1 });
      });
    }

    this.createBtn(width / 2, btnY + spacing, 'PILIH LEVEL LAIN', '#334155', false, () => {
      SceneManager.transitionTo(this, 'LevelSelectScene');
    });

    this.createBtn(width / 2, btnY + spacing * 2, 'MENU UTAMA', '#1e293b', false, () => {
      SceneManager.transitionTo(this, 'MenuScene');
    });
  }

  createAnimatedStars(centerX, centerY) {
    const starSpacing = 48;
    const startX = centerX - starSpacing;

    for (let i = 0; i < 3; i++) {
      const isEarned = i < this.stars;
      const x = startX + i * starSpacing;

      const star = this.add.image(x, centerY, isEarned ? 'ui_star_filled' : 'ui_star_empty')
        .setDisplaySize(42, 42)
        .setOrigin(0.5)
        .setScale(0);

      this.time.delayedCall(250 * (i + 1), () => {
        if (isEarned) AudioSystem.playCoin();
        this.tweens.add({
          targets: star,
          scaleX: 1,
          scaleY: 1,
          duration: 400,
          ease: 'Back.easeOut'
        });
      });
    }
  }

  createVictorySparks() {
    for (let i = 0; i < 35; i++) {
      const x = Phaser.Math.Between(40, this.scale.width - 40);
      const y = Phaser.Math.Between(20, this.scale.height - 20);
      const spark = this.add.circle(x, y, Phaser.Math.Between(2, 5), Phaser.Utils.Array.GetRandom([this.palette.primary, 0xfbbf24, 0x38bdf8, 0xa855f7]), 0.85);

      this.tweens.add({
        targets: spark,
        y: y - Phaser.Math.Between(40, 100),
        alpha: 0,
        duration: Phaser.Math.Between(1600, 3200),
        repeat: -1,
        delay: Phaser.Math.Between(0, 1200)
      });
    }
  }

  createBtn(x, y, text, bgColor, isPrimary, callback) {
    const btnW = 280;
    const btnH = 38;

    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    const hexColor = typeof bgColor === 'number' ? bgColor : Phaser.Display.Color.HexStringToColor(bgColor).color;
    bg.fillStyle(hexColor, 1);
    bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
    bg.lineStyle(1.5, isPrimary ? this.palette.accent : this.palette.border, 0.8);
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
      this.time.delayedCall(100, callback);
    });

    container.on('pointerup', () => {
      container.setScale(1.05);
    });

    return container;
  }
}
