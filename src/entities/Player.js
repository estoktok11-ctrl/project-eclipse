/**
 * PROJECT ECLIPSE - Player Entity
 * Karakter ksatria pedang anime dengan sistem:
 * - Movement (Walk/Run dengan peredaman halus)
 * - Jump, Double Jump, Coyote Time, & Jump Buffering
 * - Sword Attack dengan busur tebasan visual & hitbox dinamis
 * - Sistem HP, Damage, Invincibility Frames (i-frames), dan Knockback
 * - Collision & Checkpoint Respawn
 */
import Phaser from '../lib/phaser.js';
import { PLAYER_STATS } from '../config/constants.js';
import { getCharacterConfig, DEFAULT_CHARACTER_ID } from '../config/characterConfig.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SkillSystem, PlayerArcaneBoltProjectile } from '../systems/SkillSystem.js';
import { CharacterAbilitySystem } from '../systems/CharacterAbilitySystem.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, characterId = null) {
    const resolvedCharId = characterId || StorageSystem.getSelectedCharacter() || DEFAULT_CHARACTER_ID;
    const charConfig = getCharacterConfig(resolvedCharId);
    const charStats = charConfig.stats || {};
    const initialTex = `char_${charConfig.id}_idle_0`;
    const textureKey = (scene.textures && scene.textures.exists && scene.textures.exists(initialTex))
      ? initialTex
      : 'player_idle_0';

    super(scene, x, y, textureKey);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Identitas & Konfigurasi Karakter Terpilih
    this.characterId = charConfig.id;
    this.characterConfig = charConfig;
    this.animPrefix = `char-${charConfig.id}`;
    this.attackType = charConfig.attackType || 'sword';
    this.slashColor = charConfig.slashColor || 0x38bdf8;

    // Konfigurasi skala HD 2x & physics hitbox yang presisi dengan proporsi karakter
    const isHDTex = this.width >= 90;
    this.hdScale = isHDTex ? 2 : 1;
    if (isHDTex) {
      this.setScale(0.5);
    }
    this.body.setSize(22 * this.hdScale, 42 * this.hdScale);
    this.body.setOffset(13 * this.hdScale, 10 * this.hdScale);
    this.body.setCollideWorldBounds(true);
    this.setOrigin(0.5, 0.5);

    // Statistik Individual Karakter
    this.maxHp = charStats.maxHp || PLAYER_STATS.MAX_HP;
    this.hp = this.maxHp;
    this.attackDamage = charStats.attackDamage || PLAYER_STATS.ATTACK_DAMAGE || 35;
    this.defense = charStats.defense || 0;
    this.moveSpeed = charStats.moveSpeed || PLAYER_STATS.MOVE_SPEED;
    this.jumpForce = charStats.jumpForce || PLAYER_STATS.JUMP_FORCE;
    this.doubleJumpForce = charStats.doubleJumpForce || PLAYER_STATS.DOUBLE_JUMP_FORCE;
    this.attackCooldownMs = charStats.attackCooldownMs || PLAYER_STATS.ATTACK_COOLDOWN_MS;
    this.attackRange = charStats.attackRange || PLAYER_STATS.ATTACK_RANGE;
    this.skillCooldownMultiplier = charStats.skillCooldownMultiplier || 1.0;
    this.magicPowerMultiplier = charStats.magicPowerMultiplier || 1.0;

    // State Flags
    this.isAttacking = false;
    this.isHurt = false;
    this.isDead = false;
    this.canDoubleJump = false;
    this.facingLeft = false;
    this.lastFacingDirection = 1; // 1: kanan, -1: kiri
    this.lastAttackTime = 0;
    this.checkpoint = { x, y };

    // Responsive Platformer Feel: Coyote Time & Jump Buffer
    this.coyoteCounter = 0;
    this.jumpBufferCounter = 0;

    // Attack Hitbox Sensor (ukuran menyesuaikan jangkauan senjata karakter)
    this.attackHitbox = scene.add.zone(x, y, this.attackRange, 40);
    this.attackHitbox.setVisible(false);
    scene.physics.add.existing(this.attackHitbox);
    this.attackHitbox.body.setAllowGravity(false);
    this.attackHitbox.body.enable = false;

    // Inisialisasi Modular Magic Skill System (Q: Bola Api, E: Tombak Es, R: Petir, F: Gerhana)
    this.skillSystem = new SkillSystem(scene, this);

    // Inisialisasi Modular Character Ability System (Kemampuan Khusus Unik per Karakter)
    this.abilitySystem = new CharacterAbilitySystem(scene, this, charConfig.id);
    this._lastInvincibleFeedbackTime = -9999;
    this._shieldAbsorbUntil = 0;

    // Jalankan animasi idle karakter terpilih
    this.playCharAnim('idle');
  }

  isInvincibleModeActive() {
    return !!(StorageSystem && typeof StorageSystem.isInvincibilityEnabled === 'function' && StorageSystem.isInvincibilityEnabled());
  }

  getEffectiveAttackDamage() {
    const base = this.attackDamage || PLAYER_STATS.ATTACK_DAMAGE || 35;
    const mult = (this.abilitySystem && typeof this.abilitySystem.getMeleeDamageMultiplier === 'function')
      ? this.abilitySystem.getMeleeDamageMultiplier()
      : 1.0;
    return Math.max(1, Math.round(base * mult));
  }

  getEffectiveMagicAttackDamage() {
    const base = this.attackDamage || PLAYER_STATS.ATTACK_DAMAGE || 35;
    const mult = (this.abilitySystem && typeof this.abilitySystem.getMagicDamageMultiplier === 'function')
      ? this.abilitySystem.getMagicDamageMultiplier()
      : 1.0;
    return Math.max(1, Math.round(base * mult));
  }

  getEffectiveMoveSpeed() {
    const base = this.moveSpeed || PLAYER_STATS.MOVE_SPEED;
    const mult = (this.abilitySystem && typeof this.abilitySystem.getMoveSpeedMultiplier === 'function')
      ? this.abilitySystem.getMoveSpeedMultiplier()
      : 1.0;
    return Math.round(base * mult);
  }

  getEffectiveAttackCooldown() {
    const base = this.attackCooldownMs || PLAYER_STATS.ATTACK_COOLDOWN_MS;
    const mult = (this.abilitySystem && typeof this.abilitySystem.getAttackCooldownMultiplier === 'function')
      ? this.abilitySystem.getAttackCooldownMultiplier()
      : 1.0;
    return Math.max(90, Math.round(base * mult));
  }

  activateCharacterAbility() {
    if (!this.abilitySystem || this.isDead) return false;
    return this.abilitySystem.activateManual();
  }

  /**
   * Putar animasi sesuai karakter yang dipilih (fallback ke animasi default bila perlu)
   */
  playCharAnim(stateName, ignoreIfPlaying = false) {
    const specificKey = `${this.animPrefix}-${stateName}`;
    const fallbackKey = `player-${stateName}`;
    if (this.scene && this.scene.anims && typeof this.scene.anims.exists === 'function') {
      if (this.scene.anims.exists(specificKey)) {
        this.play(specificKey, ignoreIfPlaying);
        return specificKey;
      }
    }
    this.play(fallbackKey, ignoreIfPlaying);
    return specificKey;
  }

  update(inputs) {
    if (this.isDead) return;

    // Perbarui arah hadap terakhir (last valid facing direction) secara independen dari kecepatan gerak
    if (inputs.left && !inputs.right) {
      this.facingLeft = true;
      this.lastFacingDirection = -1;
      this.setFlipX(true);
    } else if (inputs.right && !inputs.left) {
      this.facingLeft = false;
      this.lastFacingDirection = 1;
      this.setFlipX(false);
    }

    // Update posisi attack sensor hitbox
    const halfRange = Math.round((this.attackRange || PLAYER_STATS.ATTACK_RANGE) * 0.48);
    const offsetX = this.facingLeft ? -halfRange : halfRange;
    this.attackHitbox.setPosition(this.x + offsetX, this.y);

    // Update kemampuan khusus karakter (perisai, aura, durasi, & pemicu otomatis)
    if (this.abilitySystem) {
      this.abilitySystem.update();
    }

    // Jika sedang dalam knockback hurt, batasi durasinya agar pemain tidak macet
    if (this.isHurt) {
      if (!this._hurtStartTime) this._hurtStartTime = this.scene.time.now;
      if (this.scene.time.now - this._hurtStartTime > 450) {
        this.isHurt = false;
        this._hurtStartTime = 0;
      } else {
        return;
      }
    } else {
      this._hurtStartTime = 0;
    }

    const onGround = this.body.blocked.down || this.body.touching.down;

    // --- Coyote Time Logic ---
    if (onGround) {
      this.coyoteCounter = 8; // 8 frame toleransi setelah meninggalkan pijakan
      this.canDoubleJump = true;
    } else {
      if (this.coyoteCounter > 0) this.coyoteCounter--;
    }

    // --- Jump Buffering Logic ---
    if (inputs.jumpJustPressed) {
      this.jumpBufferCounter = 8; // 8 frame toleransi sebelum menyentuh tanah
    } else {
      if (this.jumpBufferCounter > 0) this.jumpBufferCounter--;
    }

    // --- 1. Serangan Utama Karakter (Attack) ---
    const triggerAttack = inputs.attackJustPressed || inputs.attack;
    if (triggerAttack && !this.isAttacking) {
      const now = this.scene.time.now;
      if (now - this.lastAttackTime >= this.getEffectiveAttackCooldown()) {
        this.executeAttack(now);
      }
    }

    // --- 1.0 Aktivasi Kemampuan Khusus Karakter (Manual: Arcane Mage, Inferno Blade, Celestial Reaper) ---
    if (inputs.abilityJustPressed && !this.isDead) {
      this.activateCharacterAbility();
    }

    // --- 1.1 Pemanggilan Skill Sihir (Magic Skills) ---
    if (this.skillSystem && !this.isDead) {
      if (inputs.skill1JustPressed) {
        this.castSkill('fireball');
      } else if (inputs.skill2JustPressed) {
        this.castSkill('ice_spear');
      } else if (inputs.skill3JustPressed) {
        this.castSkill('thunder_strike');
      } else if (inputs.skill4JustPressed) {
        this.castSkill('eclipse_burst');
      }
    }

    // --- 2. Pergerakan Horizontal ---
    const speed = this.getEffectiveMoveSpeed();
    const isRangedCaster = this.attackType === 'magic';
    if (!this.isAttacking || isRangedCaster) {
      if (inputs.left) {
        this.setVelocityX(-speed);
        this.facingLeft = true;
        this.lastFacingDirection = -1;
        this.setFlipX(true);
        if (onGround && !this.isAttacking) this.playCharAnim('run', true);
      } else if (inputs.right) {
        this.setVelocityX(speed);
        this.facingLeft = false;
        this.lastFacingDirection = 1;
        this.setFlipX(false);
        if (onGround && !this.isAttacking) this.playCharAnim('run', true);
      } else {
        this.setVelocityX(0);
        if (onGround && !this.isAttacking) this.playCharAnim('idle', true);
      }
    } else {
      // Sedikit perlambatan momentum saat menebas di tanah
      if (onGround) {
        this.setVelocityX(this.body.velocity.x * 0.82);
      }
    }

    // --- 3. Lompat & Double Jump ---
    if (this.jumpBufferCounter > 0) {
      if (this.coyoteCounter > 0) {
        // Lompatan Utama (dari tanah atau tepian)
        this.setVelocityY(this.jumpForce || PLAYER_STATS.JUMP_FORCE);
        this.coyoteCounter = 0;
        this.jumpBufferCounter = 0;
        AudioSystem.playJump();
        this.createJumpDust();
      } else if (this.canDoubleJump) {
        // Double Jump di udara
        this.setVelocityY(this.doubleJumpForce || PLAYER_STATS.DOUBLE_JUMP_FORCE);
        this.canDoubleJump = false;
        this.jumpBufferCounter = 0;
        AudioSystem.playDoubleJump();
        this.createDoubleJumpEffect();
      }
    }

    // --- 4. Animasi Udara (Jump & Fall) ---
    if (!onGround && !this.isAttacking) {
      if (this.body.velocity.y < -20) {
        this.playCharAnim('jump', true);
      } else if (this.body.velocity.y > 20) {
        this.playCharAnim('fall', true);
      }
    }
  }

  executeAttack(now) {
    this.isAttacking = true;
    this.lastAttackTime = now;
    this.playCharAnim('attack');

    // Serangan Dasar Jarak Jauh untuk Arcane Mage (Tembakan Proyektil Sihir dari Tongkat)
    if (this.attackType === 'magic') {
      if (this.attackHitbox && this.attackHitbox.body) {
        this.attackHitbox.body.enable = false;
      }
      this.fireArcaneBasicBolt();

      const finishCast = () => {
        if (!this.active || this.isDead) return;
        this.isAttacking = false;
        const onGround = this.body && (this.body.blocked.down || this.body.touching.down);
        this.playCharAnim(onGround ? 'idle' : 'fall', true);
      };

      this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, finishCast);
      this.scene.time.delayedCall(220, () => {
        if (this.isAttacking && !this.isDead) {
          finishCast();
        }
      });
      return;
    }

    AudioSystem.playAttack();

    // Aktifkan sensor attack hitbox sesaat (Serangan Pedang Melee)
    this.attackHitbox.body.enable = true;

    // Buat efek gelombang tebasan sesuai karakter
    this.createSlashWave();

    const baseWindow = this.characterId === 'celestial_reaper' ? 140 : 170;
    const speedMult = (this.abilitySystem && typeof this.abilitySystem.getAttackCooldownMultiplier === 'function')
      ? this.abilitySystem.getAttackCooldownMultiplier()
      : 1.0;
    const activeWindow = Math.max(85, Math.round(baseWindow * speedMult));
    this.scene.time.delayedCall(activeWindow, () => {
      if (this.attackHitbox && this.attackHitbox.body) {
        this.attackHitbox.body.enable = false;
      }
    });

    const finishAttack = () => {
      if (!this.active || this.isDead || !this.isAttacking) return;
      this.isAttacking = false;
      const onGround = this.body && (this.body.blocked.down || this.body.touching.down);
      this.playCharAnim(onGround ? 'idle' : 'fall', true);
    };

    this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, finishAttack);
    // Failsafe durasi serangan agar kecepatan serang Celestial Reaper terasa lebih cepat & anti-macet
    this.scene.time.delayedCall(Math.max(120, Math.round(activeWindow * 1.15)), finishAttack);
  }

  /**
   * Menembakkan proyektil sihir dasar jarak jauh dari ujung tongkat Arcane Mage
   * Menggunakan arah hadap terakhir yang valid (bukan kecepatan gerak sesaat)
   */
  fireArcaneBasicBolt() {
    const dir = (typeof this.lastFacingDirection === 'number' && this.lastFacingDirection !== 0)
      ? (this.lastFacingDirection < 0 ? -1 : 1)
      : (this.facingLeft ? -1 : 1);

    const spawnX = this.x + dir * 28;
    const spawnY = this.y - 6;

    if (!this.scene.playerProjectiles) {
      this.scene.playerProjectiles = this.scene.physics.add.group({ allowGravity: false });
    }

    const boltDamage = this.getEffectiveMagicAttackDamage();
    const bolt = new PlayerArcaneBoltProjectile(this.scene, spawnX, spawnY, dir, boltDamage);
    this.scene.playerProjectiles.add(bolt);

    // Pastikan fisika proyektil tetap independen tanpa gravitasi setelah masuk grup
    if (bolt.body) {
      bolt.body.setAllowGravity(false);
      if (bolt.body.gravity) bolt.body.gravity.y = 0;
      bolt.setVelocityX(dir * bolt.speed);
      bolt.setVelocityY(0);
    }

    if (AudioSystem.playArcaneBolt) {
      AudioSystem.playArcaneBolt();
    } else {
      AudioSystem.playAttack();
    }

    // Kilatan lingkaran sihir di ujung tongkat saat menembak
    const muzzle = this.scene.add.circle(spawnX, spawnY, 10, 0xc084fc, 0.88);
    muzzle.setDepth(65);
    this.scene.tweens.add({
      targets: muzzle,
      scaleX: 1.8,
      scaleY: 1.8,
      alpha: 0,
      duration: 150,
      onComplete: () => muzzle.destroy()
    });

    return bolt;
  }

  castSkill(skillId) {
    if (!this.skillSystem || this.isDead) return false;
    const success = this.skillSystem.castSkill(skillId);
    if (success) {
      this.createCastGlow();
    }
    return success;
  }

  createCastGlow() {
    if (!this.scene) return;
    const ring = this.scene.add.circle(this.x, this.y, 16, 0x38bdf8, 0.75);
    ring.setDepth(62);
    this.scene.tweens.add({
      targets: ring,
      scaleX: 2.2,
      scaleY: 2.2,
      alpha: 0,
      duration: 260,
      onComplete: () => ring.destroy()
    });
  }

  createSlashWave() {
    const dir = this.facingLeft ? -1 : 1;
    const waveX = this.x + dir * (this.attackType === 'magic' ? 38 : 26);
    const waveY = this.y - 2;

    if (this.attackType === 'magic') {
      // Efek ledakan cincin sihir arkana ungu-biru untuk Arcane Mage
      const orb = this.scene.add.circle(waveX, waveY, 16, 0xa855f7, 0.72);
      this.scene.tweens.add({
        targets: orb,
        x: waveX + dir * 24,
        scaleX: 1.9,
        scaleY: 1.9,
        alpha: 0,
        duration: 210,
        onComplete: () => orb.destroy()
      });

      const ring = this.scene.add.circle(waveX, waveY, 10, 0x38bdf8, 0.85);
      this.scene.tweens.add({
        targets: ring,
        x: waveX + dir * 28,
        scaleX: 1.4,
        scaleY: 1.4,
        alpha: 0,
        duration: 180,
        onComplete: () => ring.destroy()
      });
      return;
    }

    const isInfernoRage = !!(this.abilitySystem && this.abilitySystem.hasFireSwordBuff());
    const arc = this.scene.add.graphics();
    const thickness = isInfernoRage ? 7 : (this.attackType === 'fire_sword' ? 5 : 3);
    const radius = isInfernoRage ? 34 : (this.attackType === 'fire_sword' ? 28 : (this.attackType === 'cosmic_sword' ? 26 : 22));
    arc.lineStyle(thickness, isInfernoRage ? 0xff4500 : (this.slashColor || 0x38bdf8), 0.95);
    arc.beginPath();
    const startAngle = this.facingLeft ? Math.PI * 0.7 : -Math.PI * 0.7;
    const endAngle = this.facingLeft ? -Math.PI * 0.7 : Math.PI * 0.7;
    arc.arc(0, 0, radius, startAngle, endAngle, this.facingLeft);
    arc.strokePath();

    if (this.attackType === 'fire_sword' || this.attackType === 'cosmic_sword' || isInfernoRage) {
      const innerColor = (this.attackType === 'fire_sword' || isInfernoRage) ? 0xfef08a : 0xfacc15;
      arc.lineStyle(isInfernoRage ? 3 : 2, innerColor, 0.98);
      arc.beginPath();
      arc.arc(0, 0, radius - 5, startAngle, endAngle, this.facingLeft);
      arc.strokePath();
    }

    arc.setPosition(waveX, waveY);

    this.scene.tweens.add({
      targets: arc,
      scaleX: isInfernoRage ? 1.65 : 1.45,
      scaleY: isInfernoRage ? 1.65 : 1.45,
      alpha: 0,
      duration: 190,
      onComplete: () => arc.destroy()
    });

    // Efek kobaran api tambahan saat Inferno Rage aktif
    if (isInfernoRage && this.scene && this.scene.add && typeof this.scene.add.circle === 'function') {
      for (let i = 0; i < 6; i++) {
        const flame = this.scene.add.circle(
          waveX + dir * Phaser.Math.Between(0, 20),
          waveY + Phaser.Math.Between(-14, 14),
          Phaser.Math.Between(4, 7),
          i % 2 === 0 ? 0xf97316 : 0xfde047,
          0.9
        );
        if (typeof flame.setDepth === 'function') flame.setDepth(64);
        this.scene.tweens.add({
          targets: flame,
          x: flame.x + dir * Phaser.Math.Between(16, 36),
          y: flame.y - Phaser.Math.Between(8, 22),
          scaleX: 0.15,
          scaleY: 0.15,
          alpha: 0,
          duration: 240,
          onComplete: () => flame.destroy()
        });
      }
    }
  }

  createHitSparks(x, y) {
    const isInfernoRage = !!(this.abilitySystem && this.abilitySystem.hasFireSwordBuff());
    for (let i = 0; i < 7; i++) {
      const spark = this.scene.add.image(x, y, 'particle_spark');
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(15, 35);

      this.scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        scale: 0.2,
        alpha: 0,
        duration: 250,
        onComplete: () => spark.destroy()
      });
    }

    if (isInfernoRage && this.scene && this.scene.add && typeof this.scene.add.circle === 'function') {
      const burst = this.scene.add.circle(x, y, 16, 0xf97316, 0.85);
      if (typeof burst.setDepth === 'function') burst.setDepth(68);
      this.scene.tweens.add({
        targets: burst,
        scaleX: 2.1,
        scaleY: 2.1,
        alpha: 0,
        duration: 220,
        onComplete: () => burst.destroy()
      });
    }
  }

  /**
   * Sistem Prioritas Damage & Kemampuan Karakter:
   * 1. Cek Mode Kebal (Invincibility Mode) -> Jika AKTIF, blokir total semua damage & kematian.
   * 2. Cek Perisai Aktif (Shadow Protection) -> Jika AKTIF, serap damage tanpa mengurangi HP.
   * 3. Terapkan damage HP normal dengan mitigasi defense.
   * 4. Cek kematian (HP <= 0) atau picu otomatis kemampuan karakter (HP <= 30% Shadow Knight).
   */
  takeDamage(amount, sourceX) {
    if (this.isHurt || this.isDead) {
      return { blocked: true, reason: 'invulnerable_state', damage: 0 };
    }

    const now = (this.scene && this.scene.time) ? this.scene.time.now : 0;

    // PRIORITAS 1: MODE KEBAL (INVINCIBILITY MODE)
    if (this.isInvincibleModeActive()) {
      if (now - this._lastInvincibleFeedbackTime >= 500) {
        this._lastInvincibleFeedbackTime = now;
        this.spawnBlockedFeedback('KEBAL!', '#fde047');
      }
      return { blocked: true, reason: 'invincibility_mode', damage: 0 };
    }

    // PRIORITAS 2: PERISAI AKTIF (SHADOW PROTECTION SHIELD)
    if (this.abilitySystem && this.abilitySystem.isShieldActive()) {
      if (now >= this._shieldAbsorbUntil) {
        this._shieldAbsorbUntil = now + 320;
        this.abilitySystem.onShieldBlockedDamage();
      }
      return { blocked: true, reason: 'shield', damage: 0 };
    }

    // PRIORITAS 3: DAMAGE HP NORMAL (dengan mitigasi pertahanan karakter)
    const defRatio = Math.min(0.5, Math.max(0, this.defense || 0));
    const finalDamage = Math.max(1, Math.round(amount * (1 - defRatio)));

    this.hp = Math.max(0, this.hp - finalDamage);
    this.isHurt = true;
    this.isAttacking = false;
    if (this.attackHitbox && this.attackHitbox.body) {
      this.attackHitbox.body.enable = false;
    }

    AudioSystem.playHitPlayer();

    // Floating Damage Number Merah pada Player
    this.spawnHurtNumber(finalDamage);

    // Kamera bergetar & kilatan merah
    this.scene.cameras.main.shake(180, 0.015);
    this.scene.cameras.main.flash(120, 255, 60, 60, 0.4);

    // Knockback menjauh dari sumber serangan
    const dir = this.x < sourceX ? -1 : 1;
    this.setVelocity(dir * PLAYER_STATS.KNOCKBACK_X, PLAYER_STATS.KNOCKBACK_Y);
    this.playCharAnim('hurt');

    // Animasi Blink Invincibility Frames (i-frames)
    this.scene.tweens.add({
      targets: this,
      alpha: 0.35,
      duration: 90,
      yoyo: true,
      repeat: 6,
      onComplete: () => {
        this.alpha = 1;
      }
    });

    // PRIORITAS 4: KEMATIAN ATAU PEMICU OTOMATIS KEMAMPUAN KARAKTER
    if (this.hp <= 0) {
      this.die();
    } else {
      if (this.abilitySystem) {
        this.abilitySystem.checkAutoTriggers();
      }
      this.scene.time.delayedCall(450, () => {
        this.isHurt = false;
      });
    }

    return { blocked: false, reason: 'applied', damage: finalDamage };
  }

  spawnBlockedFeedback(label, colorHex = '#fde047') {
    if (!this.scene || !this.scene.add || typeof this.scene.add.text !== 'function') return;
    const txt = this.scene.add.text(this.x, this.y - 30, label, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: colorHex,
      stroke: '#0f172a',
      strokeThickness: 3
    }).setOrigin(0.5);
    if (typeof txt.setDepth === 'function') txt.setDepth(85);
    if (this.scene.tweens) {
      this.scene.tweens.add({
        targets: txt,
        y: txt.y - 22,
        alpha: 0,
        duration: 500,
        onComplete: () => txt.destroy()
      });
    } else {
      txt.destroy();
    }
  }

  spawnHurtNumber(amount) {
    if (!this.scene) return;
    const txt = this.scene.add.text(
      this.x + Phaser.Math.Between(-6, 6),
      this.y - 25,
      `-${amount}`,
      {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '15px',
        fontWeight: '900',
        fill: '#ef4444',
        stroke: '#450a0a',
        strokeThickness: 3
      }
    ).setOrigin(0.5);

    this.scene.tweens.add({
      targets: txt,
      y: txt.y - 28,
      alpha: 0,
      duration: 600,
      ease: 'Sine.easeOut',
      onComplete: () => txt.destroy()
    });
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    AudioSystem.playPotion();

    // Partikel Hijau Pemulihan
    for (let i = 0; i < 8; i++) {
      const p = this.scene.add.circle(this.x + Phaser.Math.Between(-14, 14), this.y + 12, 3, 0x10b981);
      this.scene.tweens.add({
        targets: p,
        y: this.y - 28,
        alpha: 0,
        duration: 550,
        onComplete: () => p.destroy()
      });
    }
  }

  setCheckpoint(x, y) {
    this.checkpoint = { x, y };
  }

  respawnAtCheckpoint() {
    this.takeDamage(20, this.x);
    this.setVelocity(0, 0);
    this.setPosition(this.checkpoint.x, this.checkpoint.y - 20);
  }

  die() {
    // Perlindungan mutlak: pemain tidak pernah masuk status mati saat Mode Kebal aktif
    if (this.isInvincibleModeActive()) {
      this.hp = Math.max(1, this.hp);
      return;
    }
    this.isDead = true;
    this.setVelocity(0, 0);
    this.body.enable = false;
    if (this.attackHitbox && this.attackHitbox.body) {
      this.attackHitbox.body.enable = false;
    }
    if (this.abilitySystem) {
      this.abilitySystem.destroy();
    }
    this.playCharAnim('death');
    AudioSystem.playGameOver();

    this.scene.time.delayedCall(1200, () => {
      this.scene.handleGameOver();
    });
  }

  createJumpDust() {
    for (let i = 0; i < 4; i++) {
      const p = this.scene.add.circle(this.x + (i - 1.5) * 6, this.y + 20, 3.5, 0xe2e8f0, 0.7);
      this.scene.tweens.add({
        targets: p,
        scaleX: 0.2,
        scaleY: 0.2,
        alpha: 0,
        duration: 320,
        onComplete: () => p.destroy()
      });
    }
  }

  createDoubleJumpEffect() {
    const ring = this.scene.add.circle(this.x, this.y + 16, 12, 0x38bdf8, 0.65);
    this.scene.tweens.add({
      targets: ring,
      scaleX: 2.2,
      scaleY: 0.7,
      alpha: 0,
      duration: 280,
      onComplete: () => ring.destroy()
    });
  }

  destroy(fromScene) {
    if (this.abilitySystem) {
      this.abilitySystem.destroy();
      this.abilitySystem = null;
    }
    if (this.attackHitbox) {
      this.attackHitbox.destroy();
    }
    super.destroy(fromScene);
  }
}
