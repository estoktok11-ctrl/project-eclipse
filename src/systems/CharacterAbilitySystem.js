/**
 * PROJECT ECLIPSE - Modular Unique Character Ability System
 * Setiap karakter playable memiliki 1 kemampuan khusus unik yang terisolasi per instance Player:
 * - Shadow Knight    : SHADOW PROTECTION (Perisai Bayangan) - Otomatis saat HP <= 30%, 15d durasi, 60d cooldown
 * - Arcane Mage      : ARCANE OVERLOAD (Luapan Arkana)      - Manual, +65% damage sihir, 10d durasi, 35d cooldown
 * - Inferno Blade    : INFERNO RAGE (Amarah Inferno)        - Manual, +60% damage pedang + efek api, 10d durasi, 40d cooldown
 * - Celestial Reaper : VOID ACCELERATION (Akselerasi Hampa) - Manual, +45% kecepatan gerak & +82% kecepatan serang, 8d durasi, 35d cooldown
 */
import Phaser from '../lib/phaser.js';
import { AudioSystem } from './AudioSystem.js';

export const CHARACTER_ABILITY_CONFIG = Object.freeze({
  shadow_knight: {
    id: 'shadow_protection',
    characterId: 'shadow_knight',
    name: 'Perisai Bayangan',
    englishName: 'Shadow Protection',
    triggerType: 'auto',
    hpThresholdRatio: 0.30,
    durationMs: 15000,
    cooldownMs: 60000,
    icon: 'ui_ability_shadow_protection',
    color: 0x38bdf8,
    colorHex: '#38bdf8',
    description: 'Aktif otomatis saat HP mencapai 30% atau kurang: perisai menahan seluruh serangan selama 15 detik.'
  },
  arcane_mage: {
    id: 'arcane_overload',
    characterId: 'arcane_mage',
    name: 'Luapan Arkana',
    englishName: 'Arcane Overload',
    triggerType: 'manual',
    durationMs: 10000,
    cooldownMs: 35000,
    magicDamageMultiplier: 1.65,
    icon: 'ui_ability_arcane_overload',
    color: 0xc084fc,
    colorHex: '#c084fc',
    description: 'Meningkatkan damage serangan sihir dan skill magis sebesar 65% selama 10 detik.'
  },
  inferno_blade: {
    id: 'inferno_rage',
    characterId: 'inferno_blade',
    name: 'Amarah Inferno',
    englishName: 'Inferno Rage',
    triggerType: 'manual',
    durationMs: 10000,
    cooldownMs: 40000,
    meleeDamageMultiplier: 1.60,
    icon: 'ui_ability_inferno_rage',
    color: 0xf97316,
    colorHex: '#fb923c',
    description: 'Meningkatkan damage tebasan pedang 60% dengan kobaran api membara selama 10 detik.'
  },
  celestial_reaper: {
    id: 'void_acceleration',
    characterId: 'celestial_reaper',
    name: 'Akselerasi Hampa',
    englishName: 'Void Acceleration',
    triggerType: 'manual',
    durationMs: 8000,
    cooldownMs: 35000,
    moveSpeedMultiplier: 1.45,
    attackCooldownMultiplier: 0.55,
    icon: 'ui_ability_void_acceleration',
    color: 0x00f0ff,
    colorHex: '#22d3ee',
    description: 'Meningkatkan kecepatan gerak (+45%) dan kecepatan serangan pedang secara drastis selama 8 detik.'
  }
});

export function getCharacterAbilityConfig(characterId) {
  return CHARACTER_ABILITY_CONFIG[characterId] || CHARACTER_ABILITY_CONFIG.shadow_knight;
}

export class CharacterAbilitySystem {
  constructor(scene, player, characterId) {
    this.scene = scene;
    this.player = player;
    this.characterId = characterId || (player ? player.characterId : 'shadow_knight');
    this.config = getCharacterAbilityConfig(this.characterId);

    this.isActive = false;
    this.activeEndTime = 0;
    this.cooldownEndTime = 0;
    this.activationCount = 0;

    // Visual aura / shield graphics milik instance ini saja
    this.auraGraphics = null;
    this._lastParticleTime = 0;
    this._justActivatedAt = 0;
  }

  getNow() {
    return (this.scene && this.scene.time) ? this.scene.time.now : 0;
  }

  isAutomatic() {
    return this.config.triggerType === 'auto';
  }

  isManual() {
    return this.config.triggerType === 'manual';
  }

  isOnCooldown() {
    return this.getNow() < this.cooldownEndTime;
  }

  isReady() {
    if (!this.player || this.player.isDead) return false;
    return !this.isActive && !this.isOnCooldown();
  }

  /**
   * Apakah perisai pelindung Shadow Protection sedang aktif menahan serangan
   */
  isShieldActive() {
    this.syncExpiration();
    return this.isActive && this.config.id === 'shadow_protection';
  }

  /**
   * Pengali damage sihir (Arcane Overload aktif -> 1.65x, normal -> 1.0x)
   */
  getMagicDamageMultiplier() {
    this.syncExpiration();
    if (this.isActive && this.config.id === 'arcane_overload') {
      return this.config.magicDamageMultiplier || 1.65;
    }
    return 1.0;
  }

  /**
   * Pengali damage pedang melee (Inferno Rage aktif -> 1.60x, normal -> 1.0x)
   */
  getMeleeDamageMultiplier() {
    this.syncExpiration();
    if (this.isActive && this.config.id === 'inferno_rage') {
      return this.config.meleeDamageMultiplier || 1.60;
    }
    return 1.0;
  }

  /**
   * Apakah efek tebasan api Inferno Rage sedang aktif
   */
  hasFireSwordBuff() {
    this.syncExpiration();
    return this.isActive && this.config.id === 'inferno_rage';
  }

  /**
   * Pengali kecepatan gerak (Void Acceleration aktif -> 1.45x, normal -> 1.0x)
   */
  getMoveSpeedMultiplier() {
    this.syncExpiration();
    if (this.isActive && this.config.id === 'void_acceleration') {
      return this.config.moveSpeedMultiplier || 1.45;
    }
    return 1.0;
  }

  /**
   * Pengali jeda serang (Void Acceleration aktif -> 0.55x = lebih cepat, normal -> 1.0x)
   */
  getAttackCooldownMultiplier() {
    this.syncExpiration();
    if (this.isActive && this.config.id === 'void_acceleration') {
      return this.config.attackCooldownMultiplier || 0.55;
    }
    return 1.0;
  }

  /**
   * Aktivasi manual melalui tombol PC atau tombol sentuh Android.
   * Shadow Protection bersifat otomatis dan tidak dapat dipicu secara manual.
   */
  activateManual() {
    if (!this.isManual()) return false;
    if (!this.player || this.player.isDead) return false;
    if (this.scene && this.scene.scene && typeof this.scene.scene.isPaused === 'function' && this.scene.scene.isPaused()) {
      return false;
    }
    this.syncExpiration();
    if (this.isActive || this.isOnCooldown()) return false;
    return this._activate();
  }

  /**
   * Pemeriksaan pemicu otomatis (khusus Shadow Knight saat HP <= 30%).
   * Hanya aktif SATU KALI per siklus cooldown 60 detik.
   */
  checkAutoTriggers() {
    if (!this.isAutomatic()) return false;
    if (!this.player || this.player.isDead || this.player.hp <= 0) return false;
    this.syncExpiration();
    if (this.isActive || this.isOnCooldown()) return false;

    const maxHp = Math.max(1, this.player.maxHp || 100);
    const hpRatio = this.player.hp / maxHp;
    const threshold = this.config.hpThresholdRatio || 0.30;

    if (hpRatio <= threshold) {
      return this._activate();
    }
    return false;
  }

  _activate() {
    const now = this.getNow();
    this.isActive = true;
    this.activeEndTime = now + this.config.durationMs;
    this.cooldownEndTime = now + this.config.cooldownMs;
    this._justActivatedAt = now;
    this.activationCount++;

    // Efek suara & banner aktivasi
    if (AudioSystem.playSkillEclipse) {
      AudioSystem.playSkillEclipse();
    } else if (AudioSystem.playVictory) {
      AudioSystem.playVictory();
    } else if (AudioSystem.playAttack) {
      AudioSystem.playAttack();
    }

    this.spawnActivationBanner();
    this.spawnActivationBurst();
    this.ensureAuraGraphics();
    this.renderAuraVisuals();
    return true;
  }

  syncExpiration() {
    if (!this.isActive) return;
    const now = this.getNow();
    if (now >= this.activeEndTime) {
      this._expire();
    }
  }

  _expire() {
    const wasShield = this.config.id === 'shadow_protection';
    this.isActive = false;
    this.activeEndTime = 0;

    if (this.auraGraphics) {
      this.auraGraphics.clear();
    }

    if (wasShield && this.player && this.player.active && !this.player.isDead) {
      this.spawnFloatingTag('PERISAI PUDAR', '#94a3b8');
    }
  }

  /**
   * Dipanggil saat Perisai Bayangan berhasil menahan damage musuh/bos/proyektil
   */
  onShieldBlockedDamage() {
    if (!this.isShieldActive() || !this.player) return;
    if (AudioSystem.playHitEnemy) AudioSystem.playHitEnemy();
    this.spawnFloatingTag('DITAHAN PERISAI!', '#38bdf8');

    if (this.scene && this.scene.add && typeof this.scene.add.circle === 'function') {
      const flash = this.scene.add.circle(this.player.x, this.player.y, 34, 0x38bdf8, 0.45);
      if (typeof flash.setDepth === 'function') flash.setDepth(68);
      if (this.scene.tweens) {
        this.scene.tweens.add({
          targets: flash,
          scaleX: 1.45,
          scaleY: 1.45,
          alpha: 0,
          duration: 220,
          onComplete: () => flash.destroy()
        });
      } else {
        flash.destroy();
      }
    }
  }

  update() {
    if (!this.player || !this.player.active || this.player.isDead) {
      if (this.auraGraphics) this.auraGraphics.clear();
      return;
    }

    this.syncExpiration();

    if (this.isAutomatic()) {
      this.checkAutoTriggers();
    }

    if (this.isActive) {
      this.renderAuraVisuals();
      this.spawnAmbientAuraParticles();
    } else if (this.auraGraphics) {
      this.auraGraphics.clear();
    }
  }

  ensureAuraGraphics() {
    if (!this.auraGraphics && this.scene && this.scene.add && typeof this.scene.add.graphics === 'function') {
      this.auraGraphics = this.scene.add.graphics();
      if (typeof this.auraGraphics.setDepth === 'function') {
        this.auraGraphics.setDepth(56);
      }
    }
  }

  renderAuraVisuals() {
    if (!this.isActive || !this.player) return;
    this.ensureAuraGraphics();
    if (!this.auraGraphics) return;

    const now = this.getNow();
    const g = this.auraGraphics;
    g.clear();

    const px = this.player.x;
    const py = this.player.y;
    const pulse = Math.sin(now * 0.008) * 3;

    if (this.config.id === 'shadow_protection') {
      // Kubah perisai bayangan biru-indigo bercahaya
      g.fillStyle(0x0284c7, 0.18);
      g.fillCircle(px, py, 33 + pulse * 0.6);
      g.lineStyle(3, 0x38bdf8, 0.92);
      g.strokeCircle(px, py, 33 + pulse * 0.6);
      g.lineStyle(1.5, 0xe0f2fe, 0.75);
      g.strokeCircle(px, py, 27 - pulse * 0.4);
    } else if (this.config.id === 'arcane_overload') {
      // Lingkaran aura sihir arkana ungu-cyan berdenyut
      g.fillStyle(0xa855f7, 0.16);
      g.fillCircle(px, py, 30 + pulse);
      g.lineStyle(2.5, 0xc084fc, 0.9);
      g.strokeCircle(px, py, 30 + pulse);
      g.lineStyle(1.5, 0x38bdf8, 0.8);
      g.strokeCircle(px, py, 22 - pulse * 0.5);
    } else if (this.config.id === 'inferno_rage') {
      // Aura kobaran api oranye-emas membara
      g.fillStyle(0xf97316, 0.18);
      g.fillCircle(px, py, 31 + pulse);
      g.lineStyle(2.8, 0xf97316, 0.92);
      g.strokeCircle(px, py, 31 + pulse);
      g.lineStyle(1.8, 0xfde047, 0.85);
      g.strokeCircle(px, py, 24 - pulse * 0.5);
    } else if (this.config.id === 'void_acceleration') {
      // Aura kecepatan kosmik cyan-putih elektrik
      g.fillStyle(0x00f0ff, 0.15);
      g.fillCircle(px, py, 29 + pulse);
      g.lineStyle(2.5, 0x00f0ff, 0.92);
      g.strokeCircle(px, py, 29 + pulse);
      g.lineStyle(1.5, 0xfacc15, 0.78);
      g.strokeCircle(px, py, 22 + pulse * 0.5);
    }
  }

  spawnAmbientAuraParticles() {
    if (!this.scene || !this.scene.add || typeof this.scene.add.circle !== 'function') return;
    const now = this.getNow();
    if (now - this._lastParticleTime < 140) return;
    this._lastParticleTime = now;

    const px = this.player.x + Phaser.Math.Between(-18, 18);
    const py = this.player.y + Phaser.Math.Between(-16, 18);
    const color = this.config.color || 0x38bdf8;
    const p = this.scene.add.circle(px, py, Phaser.Math.Between(2, 4), color, 0.85);
    if (typeof p.setDepth === 'function') p.setDepth(58);

    if (this.scene.tweens) {
      const riseY = this.config.id === 'void_acceleration' ? py : py - 24;
      const driftX = this.config.id === 'void_acceleration'
        ? px - (this.player.facingLeft ? -22 : 22)
        : px + Phaser.Math.Between(-10, 10);
      this.scene.tweens.add({
        targets: p,
        x: driftX,
        y: riseY,
        alpha: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        duration: 280,
        onComplete: () => p.destroy()
      });
    } else {
      p.destroy();
    }
  }

  spawnActivationBurst() {
    if (!this.scene || !this.scene.add || typeof this.scene.add.circle !== 'function') return;
    const ring = this.scene.add.circle(this.player.x, this.player.y, 18, this.config.color, 0.7);
    if (typeof ring.setDepth === 'function') ring.setDepth(68);
    if (this.scene.tweens) {
      this.scene.tweens.add({
        targets: ring,
        scaleX: 2.8,
        scaleY: 2.8,
        alpha: 0,
        duration: 320,
        onComplete: () => ring.destroy()
      });
    } else {
      ring.destroy();
    }
  }

  spawnActivationBanner() {
    this.spawnFloatingTag(`${this.config.name.toUpperCase()} AKTIF!`, this.config.colorHex || '#38bdf8');
  }

  spawnFloatingTag(label, fillHex = '#38bdf8') {
    if (!this.scene || !this.scene.add || typeof this.scene.add.text !== 'function' || !this.player) return;
    const txt = this.scene.add.text(this.player.x, this.player.y - 38, label, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: fillHex,
      stroke: '#0f172a',
      strokeThickness: 3
    }).setOrigin(0.5);
    if (typeof txt.setDepth === 'function') txt.setDepth(90);

    if (this.scene.tweens) {
      this.scene.tweens.add({
        targets: txt,
        y: txt.y - 26,
        alpha: 0,
        duration: 750,
        ease: 'Sine.easeOut',
        onComplete: () => txt.destroy()
      });
    } else {
      txt.destroy();
    }
  }

  /**
   * Mengembalikan ringkasan status real-time untuk HUD & tombol sentuh Android
   */
  getStatus() {
    this.syncExpiration();
    const now = this.getNow();
    const activeRemainingMs = this.isActive ? Math.max(0, this.activeEndTime - now) : 0;
    const cooldownRemainingMs = Math.max(0, this.cooldownEndTime - now);
    const activeProgress = this.isActive && this.config.durationMs > 0
      ? Math.min(1, Math.max(0, activeRemainingMs / this.config.durationMs))
      : 0;
    const cooldownProgress = (!this.isActive && cooldownRemainingMs > 0 && this.config.cooldownMs > 0)
      ? Math.min(1, Math.max(0, cooldownRemainingMs / this.config.cooldownMs))
      : 0;

    return {
      id: this.config.id,
      characterId: this.characterId,
      name: this.config.name,
      englishName: this.config.englishName,
      triggerType: this.config.triggerType,
      icon: this.config.icon,
      color: this.config.color,
      colorHex: this.config.colorHex,
      isActive: this.isActive,
      isShieldActive: this.isShieldActive(),
      isReady: this.isReady(),
      justActivated: (now - this._justActivatedAt) < 420 && this._justActivatedAt > 0,
      activeRemainingMs,
      activeRemainingSec: activeRemainingMs / 1000,
      activeProgress,
      cooldownRemainingMs,
      cooldownRemainingSec: cooldownRemainingMs / 1000,
      cooldownProgress
    };
  }

  destroy() {
    this.isActive = false;
    this.activeEndTime = 0;
    if (this.auraGraphics) {
      this.auraGraphics.destroy();
      this.auraGraphics = null;
    }
  }
}
