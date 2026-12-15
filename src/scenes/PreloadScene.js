/**
 * PROJECT ECLIPSE - Preload & Loading Screen Scene
 * Layar pemuatan (loading screen) bergaya anime dengan indikator progres visual,
 * teks status dinamis, tips bermain, dan inisialisasi AudioContext.
 */
import Phaser from '../lib/phaser.js';
import { AssetGenerator } from '../systems/AssetGenerator.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
    this.loadingProgress = 0;
    this.targetProgress = 0;
  }

  create() {
    const { width, height } = this.scale;

    // 1. Latar Belakang Cosmic Loading
    this.createBackground(width, height);

    // 2. Judul & Branding
    const title = this.add.text(width / 2, height * 0.28, 'PROJECT ECLIPSE', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '36px',
      fontWeight: '900',
      fill: '#ffffff',
      stroke: '#3b0764',
      strokeThickness: 6,
      shadow: { offsetX: 0, offsetY: 4, color: '#8b5cf6', blur: 16, fill: true }
    }).setOrigin(0.5);

    const sub = this.add.text(width / 2, height * 0.28 + 36, 'MEMUAT ASET & SISTEM DUNIA FANTASI...', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      letterSpacing: 2,
      fill: '#38bdf8'
    }).setOrigin(0.5);

    // 3. Loading Bar Container & Graphics
    const barW = Math.min(460, width * 0.7);
    const barH = 18;
    const barX = (width - barW) / 2;
    const barY = height * 0.55;

    // Frame Luar
    const barFrame = this.add.graphics();
    barFrame.fillStyle(0x0f172a, 0.9);
    barFrame.fillRoundedRect(barX - 4, barY - 4, barW + 8, barH + 8, 8);
    barFrame.lineStyle(2, 0x38bdf8, 0.8);
    barFrame.strokeRoundedRect(barX - 4, barY - 4, barW + 8, barH + 8, 8);

    // Isi Bar Progres
    this.barFill = this.add.graphics();

    // Persentase Text
    this.percentText = this.add.text(width / 2, barY + barH + 16, '0%', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fontWeight: 'bold',
      fill: '#e2e8f0'
    }).setOrigin(0.5);

    // Status Message Text
    this.statusText = this.add.text(width / 2, barY - 18, 'Menginisialisasi sistem grafis...', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fill: '#94a3b8'
    }).setOrigin(0.5);

    // 4. Tips Gameplay Animasi
    this.createGameplayTips(width, height);

    // 5. Jalankan Pemuatan Aset & Simulasi Progres Halus
    this.startAssetLoading(barX, barY, barW, barH);
  }

  createBackground(width, height) {
    // Gradien Gelap Kosmik
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x060814, 0x060814, 0x180b2b, 0x180b2b, 1);
    bg.fillRect(0, 0, width, height);

    // Floating Embers di latar loading
    for (let i = 0; i < 20; i++) {
      const x = Phaser.Math.Between(30, width - 30);
      const y = Phaser.Math.Between(30, height - 30);
      const dot = this.add.circle(x, y, Phaser.Math.Between(2, 4), 0xa855f7, Phaser.Math.FloatBetween(0.2, 0.6));
      this.tweens.add({
        targets: dot,
        y: y - Phaser.Math.Between(20, 60),
        alpha: 0,
        duration: Phaser.Math.Between(2000, 4000),
        repeat: -1,
        yoyo: true
      });
    }
  }

  createGameplayTips(width, height) {
    const tips = [
      'PETUNJUK: Tekan [SPASI] di udara untuk melakukan Lompat Ganda!',
      'PETUNJUK: Serang musuh menggunakan tombol [J] atau tombol sentuh [SERANG]!',
      'PETUNJUK: Ambil Ramuan Merah untuk memulihkan +35 Darah (HP) ksatria Anda!',
      'PETUNJUK: Sentuh Tugu Monolit untuk mengaktifkan Titik Simpan!',
      'PETUNJUK: Kalahkan musuh untuk mengumpulkan koin dan skor tertinggi!'
    ];

    let tipIndex = 0;
    const tipText = this.add.text(width / 2, height * 0.84, tips[0], {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fill: '#cbd5e1',
      align: 'center'
    }).setOrigin(0.5);

    // Rotasi tips setiap 2.5 detik
    this.time.addEvent({
      delay: 2500,
      loop: true,
      callback: () => {
        tipIndex = (tipIndex + 1) % tips.length;
        this.tweens.add({
          targets: tipText,
          alpha: 0,
          duration: 200,
          onComplete: () => {
            tipText.setText(tips[tipIndex]);
            this.tweens.add({
              targets: tipText,
              alpha: 1,
              duration: 200
            });
          }
        });
      }
    });

    // Info TKJ
    this.add.text(width / 2, height - 20, 'Tugas Akhir Kejuruan TKJ - Project Eclipse Petualangan 2D', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fill: '#64748b'
    }).setOrigin(0.5);
  }

  startAssetLoading(barX, barY, barW, barH) {
    const steps = [
      { pct: 0.25, msg: 'Membuat tekstur ksatria dan animasi karakter...' },
      { pct: 0.50, msg: 'Menghasilkan grafis musuh dan ubin lantai level...' },
      { pct: 0.75, msg: 'Menginisialisasi sistem efek suara dan musik...' },
      { pct: 0.90, msg: 'Menyiapkan modul kontrol dan penyimpanan data...' },
      { pct: 1.00, msg: 'Selesai! Bersiap memasuki dunia Eclipse...' }
    ];

    let currentStep = 0;

    const interval = this.time.addEvent({
      delay: 260,
      repeat: steps.length - 1,
      callback: () => {
        const step = steps[currentStep];
        this.targetProgress = step.pct;
        this.statusText.setText(step.msg);

        // Pada step 25%, buat aset kanvas
        if (currentStep === 1) {
          AssetGenerator.generateAll(this);
        }

        currentStep++;

        if (currentStep >= steps.length) {
          this.time.delayedCall(450, () => {
            this.showStartButton();
          });
        }
      }
    });
  }

  update(time, delta) {
    // Animasi pengisian bar yang halus (lerp)
    if (this.loadingProgress < this.targetProgress) {
      this.loadingProgress = Math.min(this.targetProgress, this.loadingProgress + 0.04);
      this.renderBar();
    }
  }

  renderBar() {
    const { width, height } = this.scale;
    const barW = Math.min(460, width * 0.7);
    const barH = 18;
    const barX = (width - barW) / 2;
    const barY = height * 0.55;

    this.barFill.clear();

    const currentW = Math.max(0, barW * this.loadingProgress);

    // Gradien Cyan ke Ungu
    this.barFill.fillStyle(0x0284c7, 1);
    this.barFill.fillRoundedRect(barX, barY, currentW, barH, 4);

    if (currentW > 10) {
      this.barFill.fillStyle(0x38bdf8, 1);
      this.barFill.fillRect(barX + currentW - 8, barY + 2, 6, barH - 4);
    }

    const pctNumber = Math.round(this.loadingProgress * 100);
    this.percentText.setText(`${pctNumber}%`);
  }

  showStartButton() {
    const { width, height } = this.scale;

    // Hapus status & bar
    this.statusText.setVisible(false);
    this.percentText.setVisible(false);

    // Tombol Interaktif "MASUK KE PERMAINAN"
    // Membuka izin AudioContext secara resmi via user gesture
    const startBtn = this.add.container(width / 2, height * 0.56);

    const btnW = 280;
    const btnH = 46;
    const bg = this.add.graphics();
    bg.fillStyle(0x0284c7, 1);
    bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
    bg.lineStyle(2, 0x38bdf8, 1);
    bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);

    const label = this.add.text(0, 0, 'KLIK ATAU SENTUH UNTUK MASUK', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);

    startBtn.add([bg, label]);
    startBtn.setSize(btnW, btnH);
    startBtn.setInteractive({ useHandCursor: true });

    // Efek Pulsing / Bernapas
    this.tweens.add({
      targets: startBtn,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const proceedToMenu = () => {
      // Inisialisasi Audio Engine saat klik
      AudioSystem.init();
      AudioSystem.playClick();

      // Kamera Fade Out halus ke Menu
      this.cameras.main.fade(300, 3, 7, 18);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('MenuScene');
      });
    };

    startBtn.once('pointerdown', proceedToMenu);
    this.input.keyboard.once('keydown-SPACE', proceedToMenu);
    this.input.keyboard.once('keydown-ENTER', proceedToMenu);
  }
}
