/**
 * PROJECT ECLIPSE - Interactive World Objects
 * Koin, Health Potion, Checkpoint Monolith, Spikes, dan Goal Portal.
 */
import Phaser from '../lib/phaser.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class Coin extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'item_coin');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setAllowGravity(false);
    const isHD = this.width >= 40;
    if (isHD) {
      this.setScale(0.5);
      this.body.setCircle(20, 4, 4);
    } else {
      this.body.setCircle(10, 2, 2);
    }

    // Animasi mengambang / bobbing
    scene.tweens.add({
      targets: this,
      y: y - 6,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  collect(player) {
    if (this._collected || !this.active) return;
    this._collected = true;

    AudioSystem.playCoin();
    this.scene.addCoins(5);
    this.scene.addScore(100);

    // Efek partikel gemerlap
    for (let i = 0; i < 6; i++) {
      const spark = this.scene.add.image(this.x, this.y, 'particle_spark');
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(15, 35);
      this.scene.tweens.add({
        targets: spark,
        x: this.x + Math.cos(angle) * dist,
        y: this.y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 300,
        onComplete: () => spark.destroy()
      });
    }

    this.destroy();
  }
}

export class Potion extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'item_potion');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    const isHD = this.width >= 40;
    if (isHD) {
      this.setScale(0.5);
      this.body.setSize(36, 44);
    } else {
      this.body.setSize(18, 22);
    }

    const baseScale = this.scaleX || 1;
    scene.tweens.add({
      targets: this,
      scaleX: baseScale * 1.15,
      scaleY: baseScale * 1.15,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  collect(player) {
    if (!this.active) return;
    if (player.hp < player.maxHp) {
      player.heal(35);
    } else {
      if (this.scene && this.scene.addScore) {
        this.scene.addScore(50);
      }
      AudioSystem.playCoin();
    }
    this.destroy();
  }
}

export class Checkpoint extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'checkpoint_off');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(30, 56);
    this.isActivated = false;
  }

  activate(player) {
    if (this.isActivated) return;
    this.isActivated = true;
    this.setTexture('checkpoint_on');
    player.setCheckpoint(this.x, this.y);
    AudioSystem.playCheckpoint();

    // Notifikasi teks mengambang
    const notify = this.scene.add.text(this.x, this.y - 45, 'TITIK SIMPAN AKTIF!', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: 'bold',
      fill: '#38bdf8',
      stroke: '#0f172a',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: notify,
      y: notify.y - 25,
      alpha: 0,
      duration: 1200,
      onComplete: () => notify.destroy()
    });
  }
}

export class GoalPortal extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'goal_portal');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    const isHD = this.width >= 90;
    if (isHD) {
      this.setScale(0.5);
      this.body.setSize(88, 140);
    } else {
      this.body.setSize(44, 70);
    }

    // Glowing aura pulsing
    scene.tweens.add({
      targets: this,
      alpha: 0.85,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }
}
