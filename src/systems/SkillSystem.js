/**
 * PROJECT ECLIPSE - Modular Magic Skill System
 * Mengimplementasikan 4 skill sihir unik:
 * 1. BOLA API (Fireball)       [Hotkey: Q] - Proyektil api jarak jauh + jejak kobaran api
 * 2. TOMBAK ES (Ice Spear)     [Hotkey: E] - Proyektil kristal es + efek beku/slow 50% selama 3s
 * 3. SAMBARAN PETIR (Thunder)  [Hotkey: R] - Serangan area petir dari langit ke depan karakter
 * 4. LEDAKAN GERHANA (Eclipse) [Hotkey: F] - Ultimate AoE ledakan kosmik gelap di sekeliling pemain
 */
import Phaser from '../lib/phaser.js';
import { AudioSystem } from './AudioSystem.js';

export const SKILL_CONFIG = {
  fireball: {
    id: 'fireball',
    name: 'Bola Api',
    key: 'Q',
    damage: 45,
    cooldown: 2500, // 2.5 detik
    speed: 520, // Kecepatan tinggi untuk proyektil jarak jauh
    maxDistance: 820, // Jarak tempuh maksimum melintasi layar
    lifespan: 2200, // Batas waktu hidup proyektil (ms)
    icon: 'ui_skill_fireball',
    texture: 'projectile_player_fireball',
    description: 'Menembakkan bola api berdaya hancur tinggi ke arah hadap karakter.'
  },
  ice_spear: {
    id: 'ice_spear',
    name: 'Tombak Es',
    key: 'E',
    damage: 38,
    cooldown: 4000, // 4.0 detik
    speed: 480, // Kecepatan tinggi untuk proyektil jarak jauh
    maxDistance: 820, // Jarak tempuh maksimum melintasi layar
    lifespan: 2200, // Batas waktu hidup proyektil (ms)
    slowRatio: 0.5,
    slowDuration: 3000, // 3.0 detik
    icon: 'ui_skill_ice_spear',
    texture: 'projectile_player_ice_spear',
    description: 'Menembakkan tombak es kristal yang memperlambat musuh 50% selama 3 detik.'
  },
  thunder_strike: {
    id: 'thunder_strike',
    name: 'Sambaran Petir',
    key: 'R',
    damage: 60,
    cooldown: 6000, // 6.0 detik
    rangeX: 130, // Jarak pusat sambaran di depan pemain
    areaW: 130,
    areaH: 260,
    icon: 'ui_skill_thunder',
    description: 'Menyambar area di depan pemain dengan petir dari langit yang menghantam banyak musuh.'
  },
  eclipse_burst: {
    id: 'eclipse_burst',
    name: 'Ledakan Gerhana',
    key: 'F',
    damage: 110,
    cooldown: 12000, // 12.0 detik
    radius: 165, // Radius ledakan melingkar di sekeliling pemain
    icon: 'ui_skill_eclipse',
    description: 'Jurusan pamungkas ledakan energi kegelapan gerhana kosmik dengan daya hancur luar biasa.'
  }
};

/* =========================================================================
   PLAYER FIREBALL PROJECTILE
   ========================================================================= */
export class PlayerFireballProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir) {
    super(scene, x, y, 'projectile_player_fireball');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.direction = dir < 0 ? -1 : 1;
    this.damage = SKILL_CONFIG.fireball.damage;
    this.speed = SKILL_CONFIG.fireball.speed;
    this.maxDistance = SKILL_CONFIG.fireball.maxDistance;
    this.isPlayerMagic = true;
    this.skillId = 'fireball';
    this.startX = x;
    this.startY = y;
    this._hasHit = false;

    // Konfigurasi fisika independen tanpa gravitasi
    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.immovable = true;
      this.body.setSize(26, 14);
      this.body.setOffset(4, 4);
      this.setVelocityX(this.direction * this.speed);
      this.setVelocityY(0);
    }
    this.setFlipX(this.direction < 0);
    this.setDepth(60);

    // Jejak partikel kobaran api hidup
    this.trailTimer = scene.time.addEvent({
      delay: 35,
      callback: () => this.spawnFireTrail(),
      loop: true
    });

    // Batas waktu hidup proyektil
    this.lifespanTimer = scene.time.delayedCall(SKILL_CONFIG.fireball.lifespan, () => {
      this.dissipate();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    // Pastikan gravitasi selalu nol dan kecepatan horizontal konstan independen
    if (this.body) {
      this.body.allowGravity = false;
      this.body.velocity.y = 0;
      this.body.velocity.x = this.direction * this.speed;
    }

    // Periksa jarak tempuh horizontal maksimum
    if (Math.abs(this.x - this.startX) >= this.maxDistance) {
      this.dissipate();
      return;
    }

    // Periksa batas dunia permainan
    if (this.scene && this.scene.physics && this.scene.physics.world && this.scene.physics.world.bounds) {
      const bounds = this.scene.physics.world.bounds;
      if (this.x < bounds.x - 40 || this.x > bounds.right + 40) {
        this.dissipate();
        return;
      }
    }
  }

  spawnFireTrail() {
    if (!this.active || !this.scene) return;
    const trailX = this.x - this.direction * 14;
    const trailY = this.y + Phaser.Math.Between(-2, 2);

    // Inti putih-kuning
    const core = this.scene.add.circle(
      trailX,
      trailY,
      Phaser.Math.Between(4, 6),
      0xfde047,
      0.9
    );
    core.setDepth(59);
    this.scene.tweens.add({
      targets: core,
      scaleX: 0.15,
      scaleY: 0.15,
      alpha: 0,
      duration: 220,
      onComplete: () => core.destroy()
    });

    // Kobaran oranye-merah
    const flame = this.scene.add.circle(
      trailX - this.direction * 4,
      trailY + Phaser.Math.Between(-3, 3),
      Phaser.Math.Between(5, 8),
      Phaser.Math.RND.pick([0xf97316, 0xef4444]),
      0.8
    );
    flame.setDepth(58);
    this.scene.tweens.add({
      targets: flame,
      scaleX: 0.1,
      scaleY: 0.1,
      alpha: 0,
      duration: 300,
      onComplete: () => flame.destroy()
    });
  }

  onHitEnemy(enemy) {
    if (!this.active || this._hasHit || !enemy || enemy.isDead) return;
    this._hasHit = true;
    
    // Beri damage ke musuh
    const bonus = (enemy.isBoss && enemy.bossState === 'VULNERABLE') ? 1.5 : 1;
    enemy.takeDamage(Math.round(this.damage * bonus), this.x);

    // Efek ledakan api saat mengenai sasaran
    this.createExplosionEffect(enemy.x, enemy.y);
    
    // Hancurkan proyektil
    this.dissipate();
  }

  onHitPlatform(platform) {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.createExplosionEffect(this.x, this.y);
    this.dissipate();
  }

  createExplosionEffect(x, y) {
    if (!this.scene) return;
    // Percikan partikel api menyebar
    for (let i = 0; i < 9; i++) {
      const angle = (Math.PI * 2 * i) / 9;
      const speed = Phaser.Math.Between(40, 110);
      const spark = this.scene.add.circle(
        x,
        y,
        Phaser.Math.Between(4, 8),
        Phaser.Math.RND.pick([0xf97316, 0xfde047, 0xef4444]),
        0.95
      );
      spark.setDepth(70);

      this.scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        scaleX: 0.1,
        scaleY: 0.1,
        alpha: 0,
        duration: 340,
        ease: 'Power2',
        onComplete: () => spark.destroy()
      });
    }

    // Cincin gelombang api
    const blast = this.scene.add.circle(x, y, 14, 0xf97316, 0.7);
    blast.setDepth(69);
    this.scene.tweens.add({
      targets: blast,
      scaleX: 2.2,
      scaleY: 2.2,
      alpha: 0,
      duration: 240,
      onComplete: () => blast.destroy()
    });
  }

  dissipate() {
    if (!this.active) return;
    if (this.trailTimer) {
      this.trailTimer.remove();
      this.trailTimer = null;
    }
    if (this.lifespanTimer) {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    this.destroy();
  }

  destroy(fromScene) {
    if (this.trailTimer) {
      this.trailTimer.remove();
      this.trailTimer = null;
    }
    if (this.lifespanTimer) {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

/* =========================================================================
   PLAYER ICE SPEAR PROJECTILE
   ========================================================================= */
export class PlayerIceSpearProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir) {
    super(scene, x, y, 'projectile_player_ice_spear');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.direction = dir < 0 ? -1 : 1;
    this.damage = SKILL_CONFIG.ice_spear.damage;
    this.speed = SKILL_CONFIG.ice_spear.speed;
    this.maxDistance = SKILL_CONFIG.ice_spear.maxDistance;
    this.slowRatio = SKILL_CONFIG.ice_spear.slowRatio;
    this.slowDuration = SKILL_CONFIG.ice_spear.slowDuration;
    this.isPlayerMagic = true;
    this.skillId = 'ice_spear';
    this.startX = x;
    this.startY = y;
    this._hasHit = false;

    // Konfigurasi fisika independen tanpa gravitasi
    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.immovable = true;
      this.body.setSize(30, 12);
      this.body.setOffset(4, 2);
      this.setVelocityX(this.direction * this.speed);
      this.setVelocityY(0);
    }
    this.setFlipX(this.direction < 0);
    this.setDepth(60);

    // Jejak kristal es berkilau
    this.trailTimer = scene.time.addEvent({
      delay: 35,
      callback: () => this.spawnIceTrail(),
      loop: true
    });

    this.lifespanTimer = scene.time.delayedCall(SKILL_CONFIG.ice_spear.lifespan, () => {
      this.dissipate();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    // Pastikan gravitasi selalu nol dan kecepatan horizontal konstan independen
    if (this.body) {
      this.body.allowGravity = false;
      this.body.velocity.y = 0;
      this.body.velocity.x = this.direction * this.speed;
    }

    // Periksa jarak tempuh horizontal maksimum
    if (Math.abs(this.x - this.startX) >= this.maxDistance) {
      this.dissipate();
      return;
    }

    // Periksa batas dunia
    if (this.scene && this.scene.physics && this.scene.physics.world && this.scene.physics.world.bounds) {
      const bounds = this.scene.physics.world.bounds;
      if (this.x < bounds.x - 40 || this.x > bounds.right + 40) {
        this.dissipate();
        return;
      }
    }
  }

  spawnIceTrail() {
    if (!this.active || !this.scene) return;
    const trailX = this.x - this.direction * 16;
    const trailY = this.y + Phaser.Math.Between(-2, 2);

    // Partikel kristal es berkilau
    const shard = this.scene.add.rectangle(
      trailX,
      trailY,
      Phaser.Math.Between(4, 6),
      Phaser.Math.Between(4, 6),
      Phaser.Math.RND.pick([0x38bdf8, 0xbae6fd, 0xffffff]),
      0.92
    );
    shard.setDepth(59);
    if (shard.setRotation) {
      shard.setRotation(Phaser.Math.Between(0, 3));
    }

    this.scene.tweens.add({
      targets: shard,
      scaleX: 0.1,
      scaleY: 0.1,
      alpha: 0,
      duration: 250,
      onComplete: () => shard.destroy()
    });

    // Pendaran embun es
    const frost = this.scene.add.circle(trailX, trailY, 5, 0x7dd3fc, 0.7);
    frost.setDepth(58);
    this.scene.tweens.add({
      targets: frost,
      scaleX: 0.2,
      scaleY: 0.2,
      alpha: 0,
      duration: 220,
      onComplete: () => frost.destroy()
    });
  }

  onHitEnemy(enemy) {
    if (!this.active || this._hasHit || !enemy || enemy.isDead) return;
    this._hasHit = true;

    const bonus = (enemy.isBoss && enemy.bossState === 'VULNERABLE') ? 1.5 : 1;
    enemy.takeDamage(Math.round(this.damage * bonus), this.x);

    // Terapkan efek Slow Status Effect (Memperlambat 50% selama 3s)
    if (typeof enemy.applySlow === 'function') {
      enemy.applySlow(this.slowRatio, this.slowDuration);
    }

    // Efek pecahan kristal es
    this.createIceShatterEffect(enemy.x, enemy.y);
    this.dissipate();
  }

  onHitPlatform(platform) {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.createIceShatterEffect(this.x, this.y);
    this.dissipate();
  }

  destroy(fromScene) {
    if (this.trailTimer) {
      this.trailTimer.remove();
      this.trailTimer = null;
    }
    if (this.lifespanTimer) {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }

  createIceShatterEffect(x, y) {
    if (!this.scene) return;
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10;
      const dist = Phaser.Math.Between(35, 95);
      const shard = this.scene.add.rectangle(
        x,
        y,
        Phaser.Math.Between(4, 7),
        Phaser.Math.Between(4, 7),
        Phaser.Math.RND.pick([0x38bdf8, 0x7dd3fc, 0xffffff]),
        0.95
      );
      shard.setDepth(70);
      shard.setRotation(angle);

      this.scene.tweens.add({
        targets: shard,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        rotation: angle + 2,
        scaleX: 0.1,
        scaleY: 0.1,
        alpha: 0,
        duration: 360,
        ease: 'Power2',
        onComplete: () => shard.destroy()
      });
    }

    // Flash lingkaran es
    const iceRing = this.scene.add.circle(x, y, 16, 0x38bdf8, 0.7);
    iceRing.setDepth(69);
    this.scene.tweens.add({
      targets: iceRing,
      scaleX: 2.3,
      scaleY: 2.3,
      alpha: 0,
      duration: 250,
      onComplete: () => iceRing.destroy()
    });
  }

  dissipate() {
    if (!this.active) return;
    if (this.trailTimer) {
      this.trailTimer.remove();
      this.trailTimer = null;
    }
    if (this.lifespanTimer) {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    this.destroy();
  }
}

/* =========================================================================
   PLAYER ARCANE BOLT PROJECTILE (Arcane Mage Basic Ranged Attack)
   ========================================================================= */
export class PlayerArcaneBoltProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir, damage = 32) {
    super(scene, x, y, 'projectile_arcane_bolt');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.direction = dir < 0 ? -1 : 1;
    this.damage = damage;
    this.speed = 500;
    this.maxDistance = 720;
    this.lifespan = 2000;
    this.isPlayerMagic = true;
    this.skillId = 'arcane_bolt';
    this.startX = x;
    this.startY = y;
    this._hasHit = false;
    this._animPhase = 0;

    // Fisika proyektil independen tanpa gravitasi
    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.immovable = true;
      this.body.setSize(24, 14);
      this.body.setOffset(4, 2);
      this.setVelocityX(this.direction * this.speed);
      this.setVelocityY(0);
    }
    this.setFlipX(this.direction < 0);
    this.setDepth(60);

    // Jejak partikel energi arkana berkilau
    this.trailTimer = scene.time.addEvent({
      delay: 38,
      callback: () => this.spawnArcaneTrail(),
      loop: true
    });

    // Batas waktu hidup proyektil
    this.lifespanTimer = scene.time.delayedCall(this.lifespan, () => {
      this.dissipate();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    // Jaga kecepatan horizontal konstan & gravitasi nol independen
    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.y = 0;
      this.body.velocity.x = this.direction * this.speed;
    }

    // Animasi denyut energi magis selama terbang
    this._animPhase += (delta || 16) * 0.02;
    const pulse = 1 + Math.sin(this._animPhase) * 0.12;
    this.setScale(pulse);

    // Hentikan bila mencapai jarak tempuh maksimum
    if (Math.abs(this.x - this.startX) >= this.maxDistance) {
      this.dissipate();
      return;
    }

    // Hentikan bila keluar batas dunia
    if (this.scene && this.scene.physics && this.scene.physics.world && this.scene.physics.world.bounds) {
      const bounds = this.scene.physics.world.bounds;
      if (this.x < bounds.x - 40 || this.x > bounds.right + 40) {
        this.dissipate();
      }
    }
  }

  spawnArcaneTrail() {
    if (!this.active || !this.scene) return;
    const tx = this.x - this.direction * 12 + Phaser.Math.Between(-2, 2);
    const ty = this.y + Phaser.Math.Between(-3, 3);
    const spark = this.scene.add.circle(
      tx,
      ty,
      Phaser.Math.Between(3, 5),
      Phaser.Math.RND.pick([0xc084fc, 0x38bdf8, 0xe879f9]),
      0.88
    );
    spark.setDepth(59);

    this.scene.tweens.add({
      targets: spark,
      scaleX: 0.1,
      scaleY: 0.1,
      alpha: 0,
      duration: 210,
      onComplete: () => spark.destroy()
    });
  }

  onHitEnemy(enemy) {
    if (!this.active || this._hasHit || !enemy || enemy.isDead) return;
    this._hasHit = true;

    const bonus = (enemy.isBoss && enemy.bossState === 'VULNERABLE') ? 1.5 : 1;
    enemy.takeDamage(Math.round(this.damage * bonus), this.x);

    this.createArcaneImpactEffect(enemy.x, enemy.y);
    this.dissipate();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.createArcaneImpactEffect(this.x, this.y);
    this.dissipate();
  }

  createArcaneImpactEffect(x, y) {
    if (!this.scene) return;
    const ring = this.scene.add.circle(x, y, 12, 0xa855f7, 0.78);
    ring.setDepth(69);
    this.scene.tweens.add({
      targets: ring,
      scaleX: 2.0,
      scaleY: 2.0,
      alpha: 0,
      duration: 210,
      onComplete: () => ring.destroy()
    });

    for (let i = 0; i < 7; i++) {
      const angle = (Math.PI * 2 * i) / 7;
      const dist = Phaser.Math.Between(24, 65);
      const p = this.scene.add.circle(
        x,
        y,
        Phaser.Math.Between(3, 5),
        Phaser.Math.RND.pick([0xc084fc, 0x38bdf8, 0xffffff]),
        0.95
      );
      p.setDepth(70);
      this.scene.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        scaleX: 0.1,
        scaleY: 0.1,
        alpha: 0,
        duration: 260,
        onComplete: () => p.destroy()
      });
    }
  }

  dissipate() {
    if (!this.active) return;
    if (this.trailTimer) {
      this.trailTimer.remove();
      this.trailTimer = null;
    }
    if (this.lifespanTimer) {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    this.destroy();
  }

  destroy(fromScene) {
    if (this.trailTimer) {
      this.trailTimer.remove();
      this.trailTimer = null;
    }
    if (this.lifespanTimer) {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

/* =========================================================================
   SKILL SYSTEM MANAGER
   ========================================================================= */
export class SkillSystem {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;

    // Catatan waktu kapan masing-masing skill selesai cooldown (timestamp ms)
    this.cooldowns = {
      fireball: 0,
      ice_spear: 0,
      thunder_strike: 0,
      eclipse_burst: 0
    };

    // Pastikan grup physics playerProjectiles ada di scene
    if (!scene.playerProjectiles) {
      scene.playerProjectiles = scene.physics.add.group();
    }
  }

  /**
   * Cek apakah skill siap digunakan (tidak sedang cooldown, pemain hidup, tidak dipause)
   */
  canCast(skillId) {
    if (!this.player || this.player.isDead) return false;
    if (this.scene.scene && this.scene.scene.isPaused && this.scene.scene.isPaused()) return false;
    const now = this.scene.time.now;
    return now >= (this.cooldowns[skillId] || 0);
  }

  /**
   * Dapatkan sisa waktu cooldown dalam detik (0 jika siap)
   */
  getRemainingSeconds(skillId) {
    const now = this.scene.time.now;
    const target = this.cooldowns[skillId] || 0;
    if (now >= target) return 0;
    return Math.max(0, (target - now) / 1000);
  }

  /**
   * Hitung cooldown efektif skill dengan memperhitungkan bonus karakter (misal: Arcane Mage)
   */
  getEffectiveCooldown(skillId) {
    const baseCd = SKILL_CONFIG[skillId] ? SKILL_CONFIG[skillId].cooldown : 1000;
    const mult = (this.player && typeof this.player.skillCooldownMultiplier === 'number')
      ? this.player.skillCooldownMultiplier
      : 1.0;
    return Math.max(400, Math.round(baseCd * mult));
  }

  /**
   * Hitung damage efektif sihir sesuai pengali kekuatan sihir karakter & buff Arcane Overload
   */
  getEffectiveDamage(baseDamage) {
    const baseMult = (this.player && typeof this.player.magicPowerMultiplier === 'number')
      ? this.player.magicPowerMultiplier
      : 1.0;
    const abilityMult = (this.player && this.player.abilitySystem && typeof this.player.abilitySystem.getMagicDamageMultiplier === 'function')
      ? this.player.abilitySystem.getMagicDamageMultiplier()
      : 1.0;
    return Math.max(1, Math.round(baseDamage * baseMult * abilityMult));
  }

  /**
   * Dapatkan rasio persentase cooldown 0.0 (siap) sampai 1.0 (baru saja dipakai)
   */
  getCooldownPercent(skillId) {
    const now = this.scene.time.now;
    const target = this.cooldowns[skillId] || 0;
    if (now >= target) return 0;
    const totalCd = this.getEffectiveCooldown(skillId);
    const remaining = target - now;
    return Math.min(1.0, Math.max(0, remaining / totalCd));
  }

  /**
   * Eksekusi pemanggilan skill sesuai id
   */
  castSkill(skillId) {
    if (!this.canCast(skillId)) return false;

    const config = SKILL_CONFIG[skillId];
    if (!config) return false;

    // Kunci cooldown segera (menggunakan cooldown efektif karakter)
    const now = this.scene.time.now;
    this.cooldowns[skillId] = now + this.getEffectiveCooldown(skillId);

    switch (skillId) {
      case 'fireball':
        this.executeFireball();
        break;
      case 'ice_spear':
        this.executeIceSpear();
        break;
      case 'thunder_strike':
        this.executeThunderStrike();
        break;
      case 'eclipse_burst':
        this.executeEclipseBurst();
        break;
    }

    return true;
  }

  /**
   * Dapatkan arah hadap karakter yang valid (-1 kiri, 1 kanan)
   * Berdasarkan arah hadap terakhir, bukan kecepatan gerak sesaat
   */
  getFacingDirection() {
    if (this.player) {
      if (typeof this.player.lastFacingDirection === 'number' && this.player.lastFacingDirection !== 0) {
        return this.player.lastFacingDirection < 0 ? -1 : 1;
      }
      if (typeof this.player.facingLeft === 'boolean') {
        return this.player.facingLeft ? -1 : 1;
      }
      if (typeof this.player.flipX === 'boolean') {
        return this.player.flipX ? -1 : 1;
      }
    }
    return 1;
  }

  /* ---------------------------------------------------------
     1. FIREBALL EXECUTION
     --------------------------------------------------------- */
  executeFireball() {
    const dir = this.getFacingDirection();
    const spawnX = this.player.x + dir * 30;
    const spawnY = this.player.y - 6;

    const fireball = new PlayerFireballProjectile(this.scene, spawnX, spawnY, dir);
    fireball.damage = this.getEffectiveDamage(SKILL_CONFIG.fireball.damage);
    this.scene.playerProjectiles.add(fireball);

    // Pastikan fisika proyektil tidak terganggu oleh pengaturan bawaan grup
    if (fireball.body) {
      fireball.body.setAllowGravity(false);
      if (fireball.body.gravity) fireball.body.gravity.y = 0;
      fireball.setVelocityX(dir * fireball.speed);
      fireball.setVelocityY(0);
    }

    // Audio SFX
    if (AudioSystem.playSkillFireball) {
      AudioSystem.playSkillFireball();
    } else {
      AudioSystem.playAttack();
    }

    // Efek lentera letupan di tangan karakter saat melepas bola api
    const flash = this.scene.add.circle(spawnX, spawnY, 13, 0xf97316, 0.9);
    flash.setDepth(65);
    this.scene.tweens.add({
      targets: flash,
      scaleX: 1.6,
      scaleY: 1.6,
      alpha: 0,
      duration: 150,
      onComplete: () => flash.destroy()
    });
  }

  /* ---------------------------------------------------------
     2. ICE SPEAR EXECUTION
     --------------------------------------------------------- */
  executeIceSpear() {
    const dir = this.getFacingDirection();
    const spawnX = this.player.x + dir * 32;
    const spawnY = this.player.y - 6;

    const spear = new PlayerIceSpearProjectile(this.scene, spawnX, spawnY, dir);
    spear.damage = this.getEffectiveDamage(SKILL_CONFIG.ice_spear.damage);
    this.scene.playerProjectiles.add(spear);

    // Pastikan fisika proyektil tidak terganggu oleh pengaturan bawaan grup
    if (spear.body) {
      spear.body.setAllowGravity(false);
      if (spear.body.gravity) spear.body.gravity.y = 0;
      spear.setVelocityX(dir * spear.speed);
      spear.setVelocityY(0);
    }

    // Audio SFX
    if (AudioSystem.playSkillIceSpear) {
      AudioSystem.playSkillIceSpear();
    } else {
      AudioSystem.playAttack();
    }

    // Efek kilau es di ujung tangan
    const frost = this.scene.add.circle(spawnX, spawnY, 12, 0x38bdf8, 0.9);
    frost.setDepth(65);
    this.scene.tweens.add({
      targets: frost,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 160,
      onComplete: () => frost.destroy()
    });
  }

  /* ---------------------------------------------------------
     3. THUNDER STRIKE EXECUTION (Area of Effect di Depan)
     --------------------------------------------------------- */
  executeThunderStrike() {
    const dir = this.getFacingDirection();
    const strikeX = this.player.x + dir * SKILL_CONFIG.thunder_strike.rangeX;
    const strikeY = this.player.y;

    // Audio SFX
    if (AudioSystem.playSkillThunder) {
      AudioSystem.playSkillThunder();
    }

    // Guncangan kamera dinamis
    this.scene.cameras.main.shake(160, 0.012);

    // Visual Petir: Kilatan petir vertikal dari atas ke bawah
    const lightning = this.scene.add.image(strikeX, strikeY - 60, 'effect_lightning_bolt');
    lightning.setDisplaySize(44, 280);
    lightning.setDepth(80);
    lightning.setAlpha(0.95);

    // Animasi kilat menyala-nyala
    this.scene.tweens.add({
      targets: lightning,
      alpha: 0,
      scaleX: 1.4,
      duration: 280,
      ease: 'Power3',
      onComplete: () => lightning.destroy()
    });

    // Cincin petir di tanah
    const groundPulse = this.scene.add.ellipse(strikeX, strikeY + 20, 90, 24, 0x67e8f9, 0.85);
    groundPulse.setDepth(79);
    this.scene.tweens.add({
      targets: groundPulse,
      scaleX: 1.8,
      scaleY: 1.8,
      alpha: 0,
      duration: 320,
      onComplete: () => groundPulse.destroy()
    });

    // Deteksi musuh dalam area sambaran petir
    const areaW = SKILL_CONFIG.thunder_strike.areaW;
    const areaH = SKILL_CONFIG.thunder_strike.areaH;
    const hitDamage = this.getEffectiveDamage(SKILL_CONFIG.thunder_strike.damage);

    if (this.scene.enemies) {
      this.scene.enemies.getChildren().forEach(enemy => {
        if (!enemy.active || enemy.isDead) return;

        const xDiff = Math.abs(enemy.x - strikeX);
        const yDiff = Math.abs(enemy.y - strikeY);

        if (xDiff <= areaW / 2 && yDiff <= areaH / 2) {
          const bonus = (enemy.isBoss && enemy.bossState === 'VULNERABLE') ? 1.5 : 1;
          enemy.takeDamage(Math.round(hitDamage * bonus), strikeX);

          // Efek loncatan listrik di badan musuh
          this.createElectricSparks(enemy.x, enemy.y);

          if (enemy === this.scene.boss && this.scene.hud) {
            this.scene.hud.updateBossHp(enemy.hp, enemy.maxHp);
          }
        }
      });
    }
  }

  createElectricSparks(x, y) {
    if (!this.scene) return;
    for (let i = 0; i < 7; i++) {
      const spark = this.scene.add.circle(
        x + Phaser.Math.Between(-16, 16),
        y + Phaser.Math.Between(-20, 20),
        Phaser.Math.Between(3, 5),
        0x00f0ff,
        1
      );
      spark.setDepth(85);
      this.scene.tweens.add({
        targets: spark,
        x: spark.x + Phaser.Math.Between(-20, 20),
        y: spark.y + Phaser.Math.Between(-20, 20),
        alpha: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        duration: 220,
        onComplete: () => spark.destroy()
      });
    }
  }

  /* ---------------------------------------------------------
     4. ECLIPSE BURST EXECUTION (Ultimate AoE Radial Explosion)
     --------------------------------------------------------- */
  executeEclipseBurst() {
    const burstX = this.player.x;
    const burstY = this.player.y;
    const radius = SKILL_CONFIG.eclipse_burst.radius;
    const hitDamage = this.getEffectiveDamage(SKILL_CONFIG.eclipse_burst.damage);

    // Audio SFX
    if (AudioSystem.playSkillEclipse) {
      AudioSystem.playSkillEclipse();
    }

    // Guncangan dahsyat kamera
    this.scene.cameras.main.shake(280, 0.022);

    // Visual Ledakan Gerhana: Sprite gerhana hitam kosmik
    const burstSprite = this.scene.add.image(burstX, burstY, 'effect_eclipse_burst');
    burstSprite.setDisplaySize(128, 128);
    burstSprite.setDepth(90);
    burstSprite.setAlpha(0.95);

    this.scene.tweens.add({
      targets: burstSprite,
      scaleX: 2.6,
      scaleY: 2.6,
      alpha: 0,
      duration: 480,
      ease: 'Cubic.easeOut',
      onComplete: () => burstSprite.destroy()
    });

    // Gelombang shockwave kosmik yang mengembang melingkar
    const shockwave = this.scene.add.circle(burstX, burstY, 20, 0xa855f7, 0.85);
    shockwave.setStrokeStyle(4, 0x38bdf8, 1);
    shockwave.setDepth(89);

    this.scene.tweens.add({
      targets: shockwave,
      radius: radius,
      alpha: 0,
      duration: 420,
      ease: 'Power2',
      onComplete: () => shockwave.destroy()
    });

    // Deteksi seluruh musuh di dalam radius lingkaran
    if (this.scene.enemies) {
      this.scene.enemies.getChildren().forEach(enemy => {
        if (!enemy.active || enemy.isDead) return;

        const dist = Phaser.Math.Distance.Between(burstX, burstY, enemy.x, enemy.y);
        if (dist <= radius) {
          const bonus = (enemy.isBoss && enemy.bossState === 'VULNERABLE') ? 1.5 : 1;
          enemy.takeDamage(Math.round(hitDamage * bonus), burstX);

          // Knockback menjauh dari ledakan
          if (enemy.body && !enemy.isBoss) {
            const angle = Phaser.Math.Angle.Between(burstX, burstY, enemy.x, enemy.y);
            enemy.setVelocity(Math.cos(angle) * 320, -220);
          }

          // Efek partikel kosmik pada musuh
          this.createCosmicParticles(enemy.x, enemy.y);

          if (enemy === this.scene.boss && this.scene.hud) {
            this.scene.hud.updateBossHp(enemy.hp, enemy.maxHp);
          }
        }
      });
    }
  }

  createCosmicParticles(x, y) {
    if (!this.scene) return;
    for (let i = 0; i < 9; i++) {
      const p = this.scene.add.circle(
        x,
        y,
        Phaser.Math.Between(4, 8),
        Phaser.Math.RND.pick([0xa855f7, 0x38bdf8, 0x00f0ff, 0xfde047]),
        1
      );
      p.setDepth(92);
      const angle = (Math.PI * 2 * i) / 9;
      const dist = Phaser.Math.Between(30, 80);

      this.scene.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        scaleX: 0.1,
        scaleY: 0.1,
        alpha: 0,
        duration: 380,
        onComplete: () => p.destroy()
      });
    }
  }
}
