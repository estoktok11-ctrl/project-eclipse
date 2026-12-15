/**
 * PROJECT ECLIPSE - Atmospheric Environment FX & Dynamic Lighting System
 * Menyediakan partikel lingkungan, sorot pencahayaan dinamis, dan efek suasana
 * khusus untuk masing-masing dari 5 level, dioptimalkan untuk 60 FPS di PC & Android.
 */
import Phaser from '../lib/phaser.js';
import { GAME_CONFIG } from '../config/constants.js';

export class EnvironmentFX {
  constructor(scene, themeKey = 'forest') {
    this.scene = scene;
    this.themeKey = themeKey;
    this.particles = [];
    this.lights = [];

    // Batasi jumlah partikel di perangkat mobile demi performa 60 FPS
    this.maxParticles = GAME_CONFIG.IS_MOBILE ? 14 : 26;

    this.createAtmosphericLighting();
    this.createAmbientParticles();
  }

  createAtmosphericLighting() {
    const { width, height } = this.scene.scale;

    if (this.themeKey === 'forest') {
      // Sorotan sinar bulan zamrud miring lembut di latar depan
      for (let i = 0; i < 3; i++) {
        const beam = this.scene.add.rectangle(180 + i * 310, height / 2, 70, height * 1.2, 0x6ee7b7, 0.055)
          .setAngle(-18)
          .setScrollFactor(0.18, 0.1)
          .setDepth(5);
        this.scene.tweens.add({
          targets: beam,
          alpha: 0.095,
          duration: 2400 + i * 500,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
        this.lights.push(beam);
      }
    } else if (this.themeKey === 'dungeon') {
      // Pendaran cahaya obor kuning-oranye lembut berdenyut
      for (let i = 0; i < 3; i++) {
        const glow = this.scene.add.circle(190 + i * 290, 210, 95, 0xf97316, 0.06)
          .setScrollFactor(0.28, 0.35)
          .setDepth(5);
        this.scene.tweens.add({
          targets: glow,
          alpha: 0.11,
          scaleX: 1.12,
          scaleY: 1.12,
          duration: 1100 + i * 260,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
        this.lights.push(glow);
      }
    } else if (this.themeKey === 'sanctuary') {
      // Aura gerhana ungu-crimson dari langit kuil
      const aura = this.scene.add.circle(width / 2, 130, 180, 0xc084fc, 0.08)
        .setScrollFactor(0.08, 0.1)
        .setDepth(5);
      this.scene.tweens.add({
        targets: aura,
        alpha: 0.14,
        scaleX: 1.15,
        scaleY: 1.15,
        duration: 2600,
        yoyo: true,
        repeat: -1
      });
      this.lights.push(aura);
    } else if (this.themeKey === 'volcano') {
      // Cahaya panas magma merah-oranye memantul dari bawah layar
      const heat = this.scene.add.rectangle(width / 2, height - 45, width, 110, 0xf97316, 0.09)
        .setScrollFactor(0)
        .setDepth(85);
      this.scene.tweens.add({
        targets: heat,
        alpha: 0.16,
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      this.lights.push(heat);
    } else if (this.themeKey === 'celestial') {
      // Pendaran aurora cyan-emas kosmik
      const aurora = this.scene.add.ellipse(width / 2, 110, width * 0.9, 130, 0x38bdf8, 0.07)
        .setScrollFactor(0.1, 0.1)
        .setDepth(5);
      this.scene.tweens.add({
        targets: aurora,
        alpha: 0.13,
        duration: 2800,
        yoyo: true,
        repeat: -1
      });
      this.lights.push(aurora);
    }
  }

  createAmbientParticles() {
    const { width, height } = this.scene.scale;
    const paletteMap = {
      forest: [0x6ee7b7, 0xfde047, 0x34d399],
      dungeon: [0xfb923c, 0x94a3b8, 0x38bdf8],
      sanctuary: [0xe879f9, 0xf43f5e, 0xa855f7],
      volcano: [0xf97316, 0xfde047, 0xef4444],
      celestial: [0x00f0ff, 0xfacc15, 0xc084fc]
    };
    const colors = paletteMap[this.themeKey] || paletteMap.forest;

    for (let i = 0; i < this.maxParticles; i++) {
      const px = Phaser.Math.Between(10, width - 10);
      const py = Phaser.Math.Between(20, height - 20);
      const radius = this.themeKey === 'volcano'
        ? Phaser.Math.Between(2, 4)
        : Phaser.Math.Between(1, 3);
      const color = colors[i % colors.length];

      const p = this.scene.add.circle(px, py, radius, color, Phaser.Math.FloatBetween(0.28, 0.78))
        .setScrollFactor(0.22 + (i % 3) * 0.12)
        .setDepth(this.themeKey === 'volcano' ? 86 : 6);

      const riseUp = (this.themeKey === 'volcano' || this.themeKey === 'sanctuary');
      const driftY = riseUp ? -Phaser.Math.Between(45, 110) : Phaser.Math.Between(-35, 35);
      const driftX = Phaser.Math.Between(-35, 35);

      this.scene.tweens.add({
        targets: p,
        x: px + driftX,
        y: py + driftY,
        alpha: 0.08,
        duration: Phaser.Math.Between(2200, 4400),
        yoyo: !riseUp,
        repeat: -1,
        ease: 'Sine.easeInOut',
        onRepeat: () => {
          if (riseUp && p.active) {
            p.x = Phaser.Math.Between(10, width - 10);
            p.y = height - Phaser.Math.Between(10, 40);
            p.alpha = Phaser.Math.FloatBetween(0.35, 0.85);
          }
        }
      });

      this.particles.push(p);
    }
  }

  destroy() {
    this.particles.forEach((p) => { if (p && p.active) p.destroy(); });
    this.lights.forEach((l) => { if (l && l.active) l.destroy(); });
    this.particles = [];
    this.lights = [];
  }
}
