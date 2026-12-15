/**
 * PROJECT ECLIPSE - Comprehensive Enemy & Boss AI System
 * Mengimplementasikan arsitektur Finite State Machine (FSM):
 * IDLE -> PATROL -> CHASE -> ATTACK -> HURT -> DEATH.
 * Setiap level memiliki musuh unik dengan desain visual, animasi, statistik, dan perilaku AI yang berbeda.
 */
import Phaser from '../lib/phaser.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AI_STATES, ENEMY_CONFIG } from '../config/enemyConfig.js';

/* =========================================================================
   BASE ENEMY CLASS (FSM STATE MACHINE & CORE MECHANICS)
   ========================================================================= */
export class BaseEnemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, textureKey, configKey) {
    super(scene, x, y, textureKey);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.config = ENEMY_CONFIG[configKey] || {};
    this.maxHp = this.config.maxHp || 40;
    this.hp = this.maxHp;
    this.damage = this.config.damage || 15;
    this.moveSpeed = this.config.moveSpeed || 60;
    this.chaseSpeed = this.config.chaseSpeed || Math.round(this.moveSpeed * 1.4);
    this.attackRange = this.config.attackRange || 50;
    this.attackCooldown = this.config.attackCooldown || 1500;
    this.detectionRange = this.config.detectionRange || 280;
    this.scoreValue = this.config.scoreValue || 200;
    this.enemyName = this.config.name || 'Musuh';

    this.state = AI_STATES.PATROL;
    this.isDead = false;
    this.isHurt = false;
    this.facingLeft = true;
    this.lastAttackTime = -99999;
    this.stateTimer = scene.time.now;
    this.invincibleUntil = 0;

    this.patrolStartX = x - 110;
    this.patrolEndX = x + 110;

    // Deteksi otomatis tekstur HD 2x supersampled untuk proporsi & hitbox presisi
    const expectedW = this.config.width || 40;
    const isHDTex = this.width >= expectedW * 1.75;
    this.hdScale = isHDTex ? 2 : 1;
    if (isHDTex) {
      this.setScale(0.5);
    }

    if (this.config.hitboxW && this.config.hitboxH) {
      this.body.setSize(this.config.hitboxW * this.hdScale, this.config.hitboxH * this.hdScale);
    }
    this.setCollideWorldBounds(true);

    // Mini HP Bar Graphics
    this.hpBar = scene.add.graphics();
    this.updateHpBar();
  }

  changeState(newState, player, dist) {
    if (this.state === newState || this.isDead) return;
    this.state = newState;
    this.stateTimer = this.scene.time.now;
    this.onEnterState(newState, player, dist);
  }

  onEnterState(state, player, dist) {
    const targetPlayer = player || this._lastPlayer;
    const targetDist = typeof dist === 'number' ? dist : this._lastDist;
    if (state === AI_STATES.ATTACK && typeof this.handleAttack === 'function') {
      this.handleAttack(targetPlayer, targetDist);
    }
  }

  updateHpBar() {
    if (!this.active || this.isDead || !this.hpBar) {
      if (this.hpBar) this.hpBar.clear();
      return;
    }
    this.hpBar.clear();
    const dispW = this.displayWidth || (this.width / (this.hdScale || 1));
    const dispH = this.displayHeight || (this.height / (this.hdScale || 1));
    const w = Math.min(48, Math.max(30, dispW));
    const h = 4;
    const x = this.x - w / 2;
    const y = this.y - dispH / 2 - 8;

    // Background Bar
    this.hpBar.fillStyle(0x0f172a, 0.75);
    this.hpBar.fillRect(x - 1, y - 1, w + 2, h + 2);

    // Fill Bar
    const pct = Math.max(0, this.hp / this.maxHp);
    const color = pct > 0.5 ? 0x22c55e : (pct > 0.25 ? 0xf59e0b : 0xef4444);
    this.hpBar.fillStyle(color, 1);
    this.hpBar.fillRect(x, y, w * pct, h);
  }

  takeDamage(amount, sourceX) {
    if (this.isDead || this.isHurt || this.scene.time.now < this.invincibleUntil) return;

    // Sistem pertahanan khusus perisai tank (misal: Cursed Knight)
    let actualAmount = amount;
    if (this.isBlocking) {
      const hitFromFront = (this.facingLeft && sourceX < this.x) || (!this.facingLeft && sourceX > this.x);
      if (hitFromFront) {
        actualAmount = Math.max(1, Math.round(amount * (this.config.blockDefenseMultiplier || 0.2)));
        this.spawnBlockSparks();
      }
    }

    this.hp -= actualAmount;
    this.isHurt = true;
    this.invincibleUntil = this.scene.time.now + 220;
    AudioSystem.playHitEnemy();

    // Floating Damage Number
    this.spawnDamageNumber(actualAmount);

    // Red tint flash
    this.setTint(0xff0000);
    this.scene.time.delayedCall(140, () => {
      if (this.active && !this.isDead) {
        if (this.isSlowed) {
          this.setTint(0x38bdf8);
        } else {
          this.clearTint();
        }
        this.isHurt = false;
      }
    });

    this.updateHpBar();

    if (this.hp <= 0) {
      this.die();
    } else {
      this.changeState(AI_STATES.HURT);
    }
  }

  /**
   * Terapkan efek status perlambatan (Slow Status Effect)
   * Mengurangi moveSpeed dan chaseSpeed sesuai rasio (contoh: 0.5 = 50%) selama durationMs
   */
  applySlow(slowRatio = 0.5, durationMs = 3000) {
    if (this.isDead || !this.active) return;

    if (!this.isSlowed) {
      this._originalMoveSpeed = this.moveSpeed;
      this._originalChaseSpeed = this.chaseSpeed;
    }

    this.isSlowed = true;
    const effectiveRatio = this.isBoss ? Math.max(0.7, slowRatio) : slowRatio;
    this.moveSpeed = Math.round(this._originalMoveSpeed * effectiveRatio);
    this.chaseSpeed = Math.round(this._originalChaseSpeed * effectiveRatio);

    this.setTint(0x38bdf8);
    this.spawnStatusText('DIBEKUKAN!', '#38bdf8');
    this.spawnIceParticles();

    if (this._slowTimer) {
      this._slowTimer.remove();
    }

    this._slowTimer = this.scene.time.delayedCall(durationMs, () => {
      if (this.active && !this.isDead) {
        this.clearSlow();
      }
    });
  }

  clearSlow() {
    this.isSlowed = false;
    if (this._originalMoveSpeed !== undefined) {
      this.moveSpeed = this._originalMoveSpeed;
      this.chaseSpeed = this._originalChaseSpeed;
    }
    this.clearTint();
    if (this._slowTimer) {
      this._slowTimer.remove();
      this._slowTimer = null;
    }
  }

  spawnStatusText(text, color = '#38bdf8') {
    if (!this.scene) return;
    const statusText = this.scene.add.text(
      this.x,
      this.y - 34,
      text,
      {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: color,
        stroke: '#0f172a',
        strokeThickness: 3
      }
    ).setOrigin(0.5);

    this.scene.tweens.add({
      targets: statusText,
      y: statusText.y - 20,
      alpha: 0,
      duration: 600,
      ease: 'Power2',
      onComplete: () => statusText.destroy()
    });
  }

  spawnIceParticles() {
    if (!this.scene) return;
    for (let i = 0; i < 6; i++) {
      const p = this.scene.add.rectangle(
        this.x + Phaser.Math.Between(-14, 14),
        this.y + Phaser.Math.Between(-16, 16),
        4,
        4,
        0x7dd3fc,
        0.9
      );
      this.scene.tweens.add({
        targets: p,
        y: p.y - 15,
        alpha: 0,
        rotation: 1.5,
        duration: 400,
        onComplete: () => p.destroy()
      });
    }
  }

  spawnDamageNumber(amount) {
    if (!this.scene) return;
    const dmgText = this.scene.add.text(
      this.x + Phaser.Math.Between(-8, 8),
      this.y - 20,
      `-${amount}`,
      {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '15px',
        fontWeight: '900',
        fill: '#fbbf24',
        stroke: '#0f172a',
        strokeThickness: 3
      }
    ).setOrigin(0.5);

    this.scene.tweens.add({
      targets: dmgText,
      y: dmgText.y - 26,
      scaleX: 1.1,
      scaleY: 1.1,
      alpha: 0,
      duration: 550,
      ease: 'Power2',
      onComplete: () => dmgText.destroy()
    });
  }

  spawnBlockSparks() {
    if (!this.scene) return;
    const blockText = this.scene.add.text(this.x, this.y - 30, 'DITAHAN!', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fontWeight: 'bold',
      fill: '#38bdf8',
      stroke: '#0f172a',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: blockText,
      y: blockText.y - 20,
      alpha: 0,
      duration: 500,
      onComplete: () => blockText.destroy()
    });
  }

  die() {
    if (this.isDead) return;
    this.isDead = true;
    this.changeState(AI_STATES.DEATH);

    if (this.hpBar) this.hpBar.clear();
    if (AudioSystem.playEnemyDeath) AudioSystem.playEnemyDeath();
    else if (AudioSystem.playHitEnemy) AudioSystem.playHitEnemy();

    // Matikan fisika
    if (this.body) {
      this.body.stop();
      this.body.checkCollision.none = true;
    }

    // Beri skor ke pemain
    if (this.scene.addScore) {
      this.scene.addScore(this.scoreValue);
    }

    // Drop Koin / Ramuan Darah (Musuh biasa memberi hadiah koin terjamin tanpa duplikasi)
    if (!this.isBoss && this.scene.addCoins) {
      const coinDrop = Math.max(10, Math.round((this.scoreValue || 150) / 15));
      this.scene.addCoins(coinDrop);
    }
    if (this.scene.spawnPotion && Math.random() < 0.22) {
      this.scene.spawnPotion(this.x, this.y - 10);
    }

    // Animasi kematian memudar & mengecil halus (relatif terhadap skala HD)
    const curSX = this.scaleX || 1;
    const curSY = this.scaleY || 1;
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: curSX * 0.78,
      scaleY: curSY * 0.78,
      duration: 400,
      ease: 'Power2',
      onComplete: () => {
        this.destroy();
      }
    });
  }

  update(player) {
    if (!this.active || this.isDead || !player || !player.active) {
      if (this.hpBar) this.hpBar.clear();
      return;
    }

    this.updateHpBar();

    // Cegah musuh memasuki/jatuh ke area terlarang (seperti api ungu Level 3) tanpa membuat musuh kebal damage
    if (!this.isBoss) {
      this.enforceForbiddenZoneBoundary();
    }

    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    const now = this.scene.time.now;
    this._lastPlayer = player;
    this._lastDist = dist;

    switch (this.state) {
      case AI_STATES.IDLE:
        this.setVelocityX(0);
        if (now - this.stateTimer > 1000) {
          this.changeState(AI_STATES.PATROL);
        }
        if (dist <= this.detectionRange) {
          this.changeState(AI_STATES.CHASE);
        }
        break;

      case AI_STATES.PATROL:
        this.handlePatrol(player, dist);
        break;

      case AI_STATES.CHASE:
        this.handleChase(player, dist);
        break;

      case AI_STATES.ATTACK:
        // Sedang mengeksekusi animasi dan serangan
        break;

      case AI_STATES.HURT:
        if (now - this.stateTimer > 280) {
          this.changeState(AI_STATES.CHASE);
        }
        break;
    }
  }

  getForbiddenHazardZones() {
    return (this.scene && Array.isArray(this.scene.forbiddenHazardZones))
      ? this.scene.forbiddenHazardZones
      : [];
  }

  isAerialEnemy() {
    return !!(this.config && (this.config.isFlying || this.config.type === 'ranged_magic'));
  }

  findForbiddenZoneAt(x, y = null, margin = 32) {
    const zones = this.getForbiddenHazardZones();
    const aerial = this.isAerialEnemy();
    for (const z of zones) {
      if (x >= z.start - margin && x <= z.end + margin) {
        if (!aerial || y === null || y >= (z.minY || 0)) {
          return z;
        }
      }
    }
    return null;
  }

  wouldEnterForbiddenZone(dir, lookAhead = 36) {
    if (!dir) return false;
    const nextX = this.x + (dir < 0 ? -lookAhead : lookAhead);
    return !!this.findForbiddenZoneAt(nextX, this.y, 26);
  }

  clampSafeFromForbiddenZones(targetX, fallbackX = this.x, margin = 36) {
    const zone = this.findForbiddenZoneAt(targetX, null, margin);
    if (!zone) return targetX;
    const leftSafe = zone.start - margin;
    const rightSafe = zone.end + margin;
    return Math.abs(fallbackX - leftSafe) <= Math.abs(fallbackX - rightSafe) ? leftSafe : rightSafe;
  }

  getSafeMaxYAt(x, defaultMaxY) {
    const zones = this.getForbiddenHazardZones();
    let maxY = defaultMaxY;
    for (const z of zones) {
      if (x >= z.start - 34 && x <= z.end + 34) {
        const ceiling = typeof z.safeCeilingY === 'number'
          ? z.safeCeilingY
          : ((typeof z.minY === 'number' ? z.minY : defaultMaxY) - 55);
        maxY = Math.min(maxY, ceiling);
      }
    }
    return maxY;
  }

  enforceForbiddenZoneBoundary() {
    const zones = this.getForbiddenHazardZones();
    if (zones.length === 0) return;

    const aerial = this.isAerialEnemy();
    for (const z of zones) {
      if (aerial) {
        // Musuh terbang/melayang (Fire Drake, Star Wisp, Eclipse Mage) tetap di atas ketinggian aman hazard
        if (this.x >= z.start - 34 && this.x <= z.end + 34) {
          const safeCeilingY = typeof z.safeCeilingY === 'number'
            ? z.safeCeilingY
            : ((z.minY || 700) - 55);
          if (this.hoverY !== undefined && this.hoverY > safeCeilingY) {
            this.hoverY = safeCeilingY;
          }
          if (this.baseY !== undefined && this.baseY > safeCeilingY) {
            this.baseY = safeCeilingY;
          }
          if (this.y > safeCeilingY) {
            this.y = safeCeilingY;
            if (this.body && this.body.velocity.y > 0) this.setVelocityY(0);
            if (typeof this._currentVy === 'number' && this._currentVy > 0) this._currentVy = 0;
          }
        }
      } else {
        // Musuh darat: dilarang masuk/jatuh ke lubang berbahaya & berhenti rapi pada batas aman
        const margin = 36;
        if (this.x >= z.start - margin && this.x <= z.end + margin) {
          const leftSafe = z.start - margin - 2;
          const rightSafe = z.end + margin + 2;
          const goLeft = Math.abs(this.x - leftSafe) <= Math.abs(this.x - rightSafe);
          this.x = goLeft ? leftSafe : rightSafe;
          if (this.body) {
            if ((goLeft && this.body.velocity.x > 0) || (!goLeft && this.body.velocity.x < 0)) {
              this.setVelocityX(0);
            }
          }
        }
      }
    }
  }

  handlePatrol(player, dist) {
    if (dist <= this.detectionRange) {
      this.changeState(AI_STATES.CHASE);
      return;
    }

    if (this.facingLeft) {
      if (this.wouldEnterForbiddenZone(-1, 34)) {
        this.facingLeft = false;
        this.setVelocityX(0);
        this.changeState(AI_STATES.IDLE);
        return;
      }
      this.setVelocityX(-this.moveSpeed);
      this.setFlipX(true);
      if (this.x <= this.patrolStartX || (this.body && this.body.blocked.left)) {
        this.facingLeft = false;
        this.changeState(AI_STATES.IDLE);
      }
    } else {
      if (this.wouldEnterForbiddenZone(1, 34)) {
        this.facingLeft = true;
        this.setVelocityX(0);
        this.changeState(AI_STATES.IDLE);
        return;
      }
      this.setVelocityX(this.moveSpeed);
      this.setFlipX(false);
      if (this.x >= this.patrolEndX || (this.body && this.body.blocked.right)) {
        this.facingLeft = true;
        this.changeState(AI_STATES.IDLE);
      }
    }
  }

  handleChase(player, dist) {
    if (dist > this.detectionRange * 1.6) {
      this.changeState(AI_STATES.PATROL);
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    // Berhenti di tepi aman bila di depan terdapat area terlarang (api ungu), namun AI & serangan tetap aktif
    if (this.wouldEnterForbiddenZone(dir, 36)) {
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * this.chaseSpeed);
    }

    const now = this.scene.time.now;
    if (dist <= this.attackRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK);
    }
  }

  handleAttack(player, dist) {
    this.setVelocityX(0);
    const now = this.scene.time.now;
    this.lastAttackTime = now;

    // Default melee attack strike: lunge forward brief moment
    const dir = player.x < this.x ? -1 : 1;
    this.setVelocityX(dir * (this.chaseSpeed * 1.2));
    this.executeMeleeStrike(player, 25, 140);

    this.scene.time.delayedCall(280, () => {
      if (this.active && !this.isDead) {
        this.setVelocityX(0);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }

  executeMeleeStrike(player, reachBonus = 25, windupMs = 150) {
    if (!this.active || this.isDead || !player || !player.active) return;

    AudioSystem.playAttack();

    this.scene.time.delayedCall(windupMs, () => {
      if (!this.active || this.isDead || !player || !player.active) return;
      if (!this.isBoss && this.state !== AI_STATES.ATTACK) return;

      const currentDist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
      const isFacingPlayer = (this.facingLeft && player.x <= this.x + 25) || (!this.facingLeft && player.x >= this.x - 25);
      const maxReach = this.attackRange + reachBonus;

      // Hit check: baik melalui jarak langsung maupun box overlap horizontal & vertikal (mendukung serangan lompat)
      const xDist = Math.abs(this.x - player.x);
      const yDist = Math.abs(this.y - player.y);
      const inReach = (currentDist <= maxReach) || (xDist <= maxReach && yDist <= 110);

      if (inReach && isFacingPlayer) {
        if (!player.isHurt && !player.isDead) {
          player.takeDamage(this.damage, this.x);
          if (this.scene && this.scene.hud) {
            this.scene.hud.updateHp(player.hp, player.maxHp);
          }
          this.createAttackSlashEffect(player.x, player.y);
        }
      }
    });
  }

  createAttackSlashEffect(x, y) {
    if (!this.scene) return;
    const slash = this.scene.add.graphics();
    slash.lineStyle(2.5, 0xef4444, 0.9);
    slash.beginPath();
    const startAngle = this.facingLeft ? Math.PI * 0.6 : -Math.PI * 0.6;
    const endAngle = this.facingLeft ? -Math.PI * 0.6 : Math.PI * 0.6;
    slash.arc(x, y, 18, startAngle, endAngle, this.facingLeft);
    slash.strokePath();

    this.scene.tweens.add({
      targets: slash,
      alpha: 0,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 160,
      onComplete: () => slash.destroy()
    });
  }

  destroy(fromScene) {
    if (this._slowTimer) {
      this._slowTimer.remove();
      this._slowTimer = null;
    }
    if (this.hpBar) {
      this.hpBar.destroy();
      this.hpBar = null;
    }
    super.destroy(fromScene);
  }
}

/* =========================================================================
   BASE BOSS CLASS (MULTI-PATTERN, SYNCHRONIZED HITBOX, ARENA BANNER, VULNERABLE PHASE)
   ========================================================================= */
export class BaseBoss extends BaseEnemy {
  constructor(scene, x, y, textureKey, configKey) {
    super(scene, x, y, textureKey, configKey);
    this.isBoss = true;
    this.bossState = 'ACTIVE';
    this.bossPatternIndex = 0;
    this.hasTriggeredIntro = false;
    this.isActiveInArena = false;
    this.arenaMinX = 0;
    this.arenaMaxX = 999999;
    this.comboCounter = 0;
    this.vulnerableText = null;

    this.bossName = this.config.name || 'BOS PENJAGA';
    this.idleAnimKey = null;
    this.attackAnimKey = null;

    // Status serangan tersinkronisasi & proteksi agar tidak pernah macet / multi-hit
    this.isAttacking = false;
    this.attackStartTime = 0;
    this.maxAttackDurationMs = 1800;
    this._attackHitRegistered = false;
    this._currentAttackDamage = this.damage;
    this._hitboxOffsetX = 0;
    this._hitboxOffsetY = 0;
    this._hitboxWidth = 80;
    this._hitboxHeight = 70;
    this._hitboxActiveUntil = 0;
    this._bossPhaseTint = null;
    this._attackTimers = [];

    // Sensor hitbox serangan melee/slam/area khusus bos (nonaktif di luar jendela serangan)
    if (scene.add && typeof scene.add.zone === 'function') {
      this.bossAttackHitbox = scene.add.zone(x, y, 80, 70);
      if (typeof this.bossAttackHitbox.setVisible === 'function') {
        this.bossAttackHitbox.setVisible(false);
      }
      if (scene.physics && scene.physics.add && typeof scene.physics.add.existing === 'function') {
        scene.physics.add.existing(this.bossAttackHitbox);
      }
      if (this.bossAttackHitbox.body) {
        this.bossAttackHitbox.body.setAllowGravity(false);
        this.bossAttackHitbox.body.enable = false;
      }
    } else {
      this.bossAttackHitbox = {
        x,
        y,
        width: 80,
        height: 70,
        active: true,
        body: {
          enable: false,
          width: 80,
          height: 70,
          setSize(w, h) { this.width = w; this.height = h; },
          setAllowGravity() {}
        },
        setPosition(nx, ny) { this.x = nx; this.y = ny; },
        setSize(w, h) { this.width = w; this.height = h; },
        destroy() { this.active = false; this.body.enable = false; }
      };
    }
  }

  scheduleBossTimer(delayMs, callback) {
    if (!this.scene || !this.scene.time) return null;
    const t = this.scene.time.delayedCall(delayMs, () => {
      if (!this.active || this.isDead) return;
      callback();
    });
    this._attackTimers.push(t);
    return t;
  }

  clearAttackTimers() {
    if (!this._attackTimers) return;
    for (const t of this._attackTimers) {
      if (t && typeof t.remove === 'function') {
        t.remove();
      }
    }
    this._attackTimers = [];
  }

  restoreBossTint() {
    if (!this.active || this.isDead) return;
    if (this.bossState === 'VULNERABLE') {
      this.setTint(0xfacc15);
    } else if (this.isSlowed) {
      this.setTint(0x38bdf8);
    } else if (this._bossPhaseTint) {
      this.setTint(this._bossPhaseTint);
    } else {
      this.clearTint();
    }
  }

  beginBossAttack(animKey = null, watchdogMs = 1800) {
    const now = this.scene.time.now;
    this.isAttacking = true;
    this.attackStartTime = now;
    this.maxAttackDurationMs = watchdogMs;
    this.lastAttackTime = now;
    this.state = AI_STATES.ATTACK;
    this.stateTimer = now;
    this._attackHitRegistered = false;
    this.deactivateBossHitbox();
    const key = animKey || this.attackAnimKey;
    if (key) {
      this.play(key, true);
    }
  }

  endBossAttack(idleAnimKey = null, enterVulnerable = false, vulnMs = 3800, vulnLabel = 'LEMAS! SERANG SEKARANG!') {
    this.deactivateBossHitbox();
    this.isAttacking = false;
    this.attackStartTime = 0;
    if (this.active && !this.isDead) {
      this.setAlpha(1);
      this.setVisible(true);
      this.setVelocityX(0);
      const key = idleAnimKey || this.idleAnimKey;
      if (key) {
        this.play(key, true);
      }
      if (enterVulnerable) {
        this.setVulnerable(vulnMs, vulnLabel);
      } else {
        this.state = AI_STATES.CHASE;
        this.stateTimer = this.scene.time.now;
      }
    }
  }

  activateBossHitbox(offsetX, offsetY, width, height, durationMs = 220, damage = null, fxColor = 0xf97316) {
    if (!this.active || this.isDead || !this.bossAttackHitbox) return;
    const now = this.scene.time.now;
    this._hitboxOffsetX = offsetX;
    this._hitboxOffsetY = offsetY;
    this._hitboxWidth = width;
    this._hitboxHeight = height;
    this._currentAttackDamage = Math.max(1, Math.round(damage !== null ? damage : this.damage));
    this._attackHitRegistered = false;
    this._hitboxActiveUntil = now + durationMs;

    const hx = this.x + offsetX;
    const hy = this.y + offsetY;
    if (typeof this.bossAttackHitbox.setPosition === 'function') {
      this.bossAttackHitbox.setPosition(hx, hy);
    } else {
      this.bossAttackHitbox.x = hx;
      this.bossAttackHitbox.y = hy;
    }
    if (typeof this.bossAttackHitbox.setSize === 'function') {
      this.bossAttackHitbox.setSize(width, height);
    }
    if (this.bossAttackHitbox.body) {
      if (typeof this.bossAttackHitbox.body.setSize === 'function') {
        this.bossAttackHitbox.body.setSize(width, height);
      }
      this.bossAttackHitbox.body.enable = true;
    }

    // Efek visual serangan tersinkronisasi tepat di posisi hitbox aktif
    this.spawnBossStrikeVisual(hx, hy, width, height, fxColor, durationMs);

    // Segera cek tabrakan pada frame aktivasi terhadap pemain terakhir
    if (this._lastPlayer && this._lastPlayer.active) {
      this.checkBossHitboxOverlap(this._lastPlayer);
    }

    // Matikan hitbox tepat ketika jendela serangan berakhir (tidak pernah aktif permanen)
    this.scheduleBossTimer(durationMs, () => {
      this.deactivateBossHitbox();
    });
  }

  deactivateBossHitbox() {
    this._hitboxActiveUntil = 0;
    if (this.bossAttackHitbox && this.bossAttackHitbox.body) {
      this.bossAttackHitbox.body.enable = false;
    }
  }

  syncBossHitboxPosition(player) {
    if (!this.bossAttackHitbox || !this.bossAttackHitbox.body || !this.bossAttackHitbox.body.enable) return;
    const now = this.scene.time.now;
    if (this._hitboxActiveUntil > 0 && now >= this._hitboxActiveUntil) {
      this.deactivateBossHitbox();
      return;
    }
    const hx = this.x + this._hitboxOffsetX;
    const hy = this.y + this._hitboxOffsetY;
    if (typeof this.bossAttackHitbox.setPosition === 'function') {
      this.bossAttackHitbox.setPosition(hx, hy);
    } else {
      this.bossAttackHitbox.x = hx;
      this.bossAttackHitbox.y = hy;
    }
    if (player && player.active) {
      this.checkBossHitboxOverlap(player);
    }
  }

  checkBossHitboxOverlap(player) {
    if (!this.active || this.isDead || !player || !player.active || player.isDead) return false;
    if (!this.bossAttackHitbox || !this.bossAttackHitbox.body || !this.bossAttackHitbox.body.enable) return false;
    if (this._attackHitRegistered) return false;

    const hx = this.bossAttackHitbox.x;
    const hy = this.bossAttackHitbox.y;
    const halfW = (this._hitboxWidth || 80) * 0.5 + 14;
    const halfH = (this._hitboxHeight || 70) * 0.5 + 22;

    if (Math.abs(player.x - hx) <= halfW && Math.abs(player.y - hy) <= halfH) {
      return this.onBossHitboxHitPlayer(player);
    }
    return false;
  }

  onBossHitboxHitPlayer(player) {
    if (!this.active || this.isDead || !player || !player.active || player.isDead) return false;
    if (!this.bossAttackHitbox || !this.bossAttackHitbox.body || !this.bossAttackHitbox.body.enable) return false;
    if (this._attackHitRegistered || player.isHurt) return false;

    this._attackHitRegistered = true;
    const dmg = Math.max(1, Math.round(this._currentAttackDamage || this.damage));
    player.takeDamage(dmg, this.x);
    if (this.scene && this.scene.hud) {
      this.scene.hud.updateHp(player.hp, player.maxHp);
    }
    this.createAttackSlashEffect(player.x, player.y);
    return true;
  }

  spawnBossStrikeVisual(x, y, width, height, color = 0xf97316, durationMs = 220) {
    if (!this.scene || !this.scene.add || typeof this.scene.add.graphics !== 'function') return;
    const fx = this.scene.add.graphics();
    if (typeof fx.setDepth === 'function') fx.setDepth(62);
    fx.fillStyle(color, 0.24);
    fx.fillRoundedRect(x - width / 2, y - height / 2, width, height, 10);
    fx.lineStyle(2.5, color, 0.85);
    fx.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 10);

    if (this.scene.tweens) {
      this.scene.tweens.add({
        targets: fx,
        alpha: 0,
        duration: Math.max(140, durationMs),
        onComplete: () => fx.destroy()
      });
    } else {
      fx.destroy();
    }
  }

  /**
   * Mendaftarkan proyektil bos ke grup physics dan mengunci ulang gravitasi/kecepatan
   * agar `scene.projectiles.add()` tidak menimpa pengaturan allowGravity=false.
   */
  spawnBossProjectile(proj, preserveGravity = false) {
    if (!proj || !this.scene) return proj;
    if (this.scene.projectiles) {
      this.scene.projectiles.add(proj);
    }
    if (!preserveGravity && proj.body) {
      proj.body.setAllowGravity(false);
      if (proj.body.gravity) proj.body.gravity.y = 0;
      if (typeof proj.vx === 'number' && typeof proj.vy === 'number') {
        proj.setVelocity(proj.vx, proj.vy);
      }
    }
    return proj;
  }

  getGroundY() {
    if (this.body && typeof this.body.bottom === 'number' && Number.isFinite(this.body.bottom) && this.body.bottom > this.y) {
      return this.body.bottom;
    }
    const halfH = (this.config && this.config.height ? this.config.height : 100) * 0.5;
    return this.y + halfH;
  }

  enforceAttackWatchdog() {
    if (!this.isAttacking || !this.scene || !this.scene.time) return;
    const now = this.scene.time.now;
    if (this.attackStartTime > 0 && (now - this.attackStartTime > this.maxAttackDurationMs)) {
      this.endBossAttack(this.idleAnimKey, false);
    }
  }

  showBossIntro(title, strokeColor = '#38bdf8') {
    if (this.hasTriggeredIntro || !this.scene) return;
    this.hasTriggeredIntro = true;

    if (this.scene.hud) {
      this.scene.hud.setBossName(this.bossName);
      this.scene.hud.showBossBar(true);
      this.scene.hud.updateBossHp(this.hp, this.maxHp);
    }

    const banner = this.scene.add.text(
      this.scene.cameras.main.centerX,
      120,
      title,
      {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '18px',
        fontWeight: 'bold',
        fill: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 4
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(200);

    this.scene.cameras.main.shake(260, 0.012);
    AudioSystem.playHitPlayer();

    this.scene.tweens.add({
      targets: banner,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 350,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        this.scene.tweens.add({
          targets: banner,
          alpha: 0,
          y: banner.y - 20,
          duration: 400,
          onComplete: () => banner.destroy()
        });
      }
    });
  }

  setVulnerable(durationMs = 4000, label = 'LEMAS! SERANG SEKARANG!') {
    this.deactivateBossHitbox();
    this.isAttacking = false;
    this.bossState = 'VULNERABLE';
    this.state = AI_STATES.IDLE;
    this.setVelocityX(0);

    // Indikasi Visual Warna Emas / Terbuka
    this.setTint(0xfacc15);

    if (!this.vulnerableText && this.scene) {
      this.vulnerableText = this.scene.add.text(this.x, this.y - 48, label, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '13px',
        fontWeight: 'bold',
        fill: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 3
      }).setOrigin(0.5);

      this.scene.tweens.add({
        targets: this.vulnerableText,
        y: this.y - 56,
        duration: 450,
        yoyo: true,
        repeat: -1
      });
    }

    this.scheduleBossTimer(durationMs, () => {
      if (this.active && !this.isDead) {
        this.bossState = 'ACTIVE';
        this.state = AI_STATES.CHASE;
        this.lastAttackTime = this.scene.time.now - 800;
        this.restoreBossTint();
        if (this.vulnerableText) {
          this.vulnerableText.destroy();
          this.vulnerableText = null;
        }
      }
    });
  }

  takeDamage(amount, sourceX) {
    if (this.isDead || this.isHurt || this.scene.time.now < this.invincibleUntil) return;

    const actualAmount = Math.max(1, Math.round(amount));
    this.hp -= actualAmount;
    this.isHurt = true;
    this.invincibleUntil = this.scene.time.now + 220;
    AudioSystem.playHitEnemy();

    this.spawnDamageNumber(actualAmount);
    this.setTint(0xff0000);

    this.scene.time.delayedCall(140, () => {
      if (this.active && !this.isDead) {
        this.isHurt = false;
        this.restoreBossTint();
      }
    });

    this.updateHpBar();
    if (this.scene && this.scene.hud) {
      this.scene.hud.updateBossHp(this.hp, this.maxHp);
    }

    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    if (this.isDead) return;
    this.isAttacking = false;
    this.deactivateBossHitbox();
    this.clearAttackTimers();
    if (this.vulnerableText) {
      this.vulnerableText.destroy();
      this.vulnerableText = null;
    }
    if (this.scene && this.scene.hud) {
      this.scene.hud.showBossBar(false);
    }
    if (this.scene && typeof this.scene.onBossDefeated === 'function') {
      this.scene.onBossDefeated(this);
    }
    super.die();
  }

  destroy(fromScene) {
    this.deactivateBossHitbox();
    this.clearAttackTimers();
    if (this.bossAttackHitbox && typeof this.bossAttackHitbox.destroy === 'function') {
      this.bossAttackHitbox.destroy();
      this.bossAttackHitbox = null;
    }
    super.destroy(fromScene);
  }
}

/* =========================================================================
   LEVEL 1: FOREST RUINS - ENEMIES & ANCIENT TREANT BOSS
   ========================================================================= */

// 1. Forest Slime: Jumping Melee
export class ForestSlimeEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_slime_0', 'forest_slime');
    this.play('slime-bounce', true);
    this.jumpTimer = scene.time.now;
  }

  handlePatrol(player, dist) {
    super.handlePatrol(player, dist);
    const now = this.scene.time.now;
    if (this.body.blocked.down && now - this.jumpTimer > this.config.jumpIntervalMs) {
      this.jumpTimer = now;
      const dir = this.facingLeft ? -1 : 1;
      this.setVelocityX(dir * this.moveSpeed);
      this.setVelocityY(this.config.jumpForce);
    }
  }

  handleChase(player, dist) {
    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    const now = this.scene.time.now;
    if (this.body.blocked.down && now - this.jumpTimer > 800) {
      this.jumpTimer = now;
      this.setVelocityX(dir * this.chaseSpeed);
      this.setVelocityY(this.config.jumpForce);
    }

    if (dist <= this.attackRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK);
    }
  }

  handleAttack(player, dist) {
    const now = this.scene.time.now;
    this.lastAttackTime = now;
    this.play('slime-attack', true);
    const dir = player.x < this.x ? -1 : 1;

    // High velocity leap attack
    this.setVelocityX(dir * (this.chaseSpeed * 1.5));
    this.setVelocityY(this.config.jumpForce * 1.15);

    this.executeMeleeStrike(player, 35, 200);

    this.scene.time.delayedCall(500, () => {
      if (this.active && !this.isDead) {
        this.play('slime-bounce', true);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 2. Goblin Archer: Ranged Projectile
export class GoblinArcherEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_goblin_0', 'goblin_archer');
    this.play('goblin-idle', true);
    this._isShooting = false;
    this._moveIntent = 'HOLD';
  }

  changeState(newState, player, dist) {
    if (newState === AI_STATES.HURT || newState === AI_STATES.DEATH) {
      this._isShooting = false;
    }
    super.changeState(newState, player, dist);
  }

  handlePatrol(player, dist) {
    this.play('goblin-idle', true);
    super.handlePatrol(player, dist);
  }

  handleChase(player, dist) {
    if (!player || !player.active) return;

    // Kembalikan ke patroli jika pemain keluar jauh dari jarak deteksi
    if (dist > this.detectionRange * 1.45) {
      this._moveIntent = 'HOLD';
      this.play('goblin-idle', true);
      this.changeState(AI_STATES.PATROL);
      return;
    }

    const dx = player.x - this.x;
    if (Math.abs(dx) > 10) {
      this.facingLeft = dx < 0;
      this.setFlipX(this.facingLeft);
    }
    const dir = this.facingLeft ? -1 : 1;

    // Jaga jarak panahan optimal dengan hysteresis (cegah getaran/bolak-balik)
    const retreatStart = this.config.retreatRange || 90;
    const retreatStop = retreatStart + 35;
    const approachStart = this.attackRange;
    const approachStop = Math.max(retreatStop + 20, this.attackRange - 40);

    if (dist < retreatStart) {
      this._moveIntent = 'RETREAT';
    } else if (dist > approachStart) {
      this._moveIntent = 'APPROACH';
    } else if (this._moveIntent === 'RETREAT' && dist >= retreatStop) {
      this._moveIntent = 'HOLD';
    } else if (this._moveIntent === 'APPROACH' && dist <= approachStop) {
      this._moveIntent = 'HOLD';
    }

    if (this._moveIntent === 'RETREAT') {
      const retreatDir = -dir;
      const blockedWall = (retreatDir < 0 && this.body && this.body.blocked.left) ||
                          (retreatDir > 0 && this.body && this.body.blocked.right);
      const outOfPatrol = (retreatDir < 0 && this.x <= this.patrolStartX - 30) ||
                          (retreatDir > 0 && this.x >= this.patrolEndX + 30);
      if (blockedWall || outOfPatrol) {
        this.setVelocityX(0);
        this._moveIntent = 'HOLD';
      } else {
        this.setVelocityX(retreatDir * this.moveSpeed);
      }
    } else if (this._moveIntent === 'APPROACH') {
      const blockedWall = (dir < 0 && this.body && this.body.blocked.left) ||
                          (dir > 0 && this.body && this.body.blocked.right);
      if (blockedWall) {
        this.setVelocityX(0);
        this._moveIntent = 'HOLD';
      } else {
        this.setVelocityX(dir * this.moveSpeed);
      }
    } else {
      this.setVelocityX(0);
    }

    // Masuk ke status serang jika dalam jangkauan & cooldown selesai
    const now = this.scene.time.now;
    if (dist <= this.attackRange && !this._isShooting && (now - this.lastAttackTime >= this.attackCooldown)) {
      this.changeState(AI_STATES.ATTACK, player, dist);
    }
  }

  handleAttack(player, dist) {
    if (this._isShooting || this.isDead) return;
    this._isShooting = true;
    this.setVelocityX(0);

    const target = player || this._lastPlayer;
    const now = this.scene.time.now;
    this.lastAttackTime = now;

    if (target) {
      const dx = target.x - this.x;
      if (Math.abs(dx) > 4) {
        this.facingLeft = dx < 0;
        this.setFlipX(this.facingLeft);
      }
    }

    // Pose menarik busur anak panah
    this.play('goblin-attack', true);

    this.scene.time.delayedCall(260, () => {
      if (!this.active || this.isDead || this.state !== AI_STATES.ATTACK) {
        this._isShooting = false;
        return;
      }

      const activeTarget = (target && target.active) ? target : this._lastPlayer;
      const dir = (activeTarget && activeTarget.x < this.x) ? -1 : (this.facingLeft ? -1 : 1);
      this.facingLeft = dir < 0;
      this.setFlipX(this.facingLeft);

      // Spawn anak panah bersih di depan busur (tidak di dalam tubuh goblin)
      const spawnX = this.x + (dir * 24);
      const spawnY = this.y - 6;
      const arrowSpeed = this.config.projectileSpeed || 300;
      const arrow = new LeafArrowProjectile(
        this.scene,
        spawnX,
        spawnY,
        dir,
        this.config.damage,
        activeTarget,
        arrowSpeed
      );

      if (this.scene.projectiles) {
        this.scene.projectiles.add(arrow);
      }
      // Kunci ulang fisika bebas gravitasi agar grup tidak menimpa gravitasi panah
      if (arrow.body) {
        arrow.body.setAllowGravity(false);
        if (arrow.body.gravity) arrow.body.gravity.y = 0;
        arrow.setVelocity(arrow.vx, arrow.vy);
      }

      AudioSystem.playAttack();

      this.scene.time.delayedCall(260, () => {
        this._isShooting = false;
        if (this.active && !this.isDead && this.state === AI_STATES.ATTACK) {
          this.play('goblin-idle', true);
          this.changeState(AI_STATES.CHASE);
        }
      });
    });
  }
}

// 3. Shadow Wolf: Fast Melee
export class ShadowWolfEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_wolf_0', 'shadow_wolf');
    this.play('wolf-walk', true);
  }

  handleChase(player, dist) {
    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);
    this.setVelocityX(dir * this.chaseSpeed);

    const now = this.scene.time.now;
    if (dist <= this.attackRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK);
    }
  }

  handleAttack(player, dist) {
    const now = this.scene.time.now;
    this.lastAttackTime = now;
    this.play('wolf-attack', true);
    const dir = player.x < this.x ? -1 : 1;

    // Fast lunging bite
    this.setVelocityX(dir * (this.chaseSpeed * 1.3));
    this.setVelocityY(-150);

    this.executeMeleeStrike(player, 30, 130);

    this.scene.time.delayedCall(320, () => {
      if (this.active && !this.isDead) {
        this.play('wolf-walk', true);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 4. Ancient Treant: Boss Level 1 (Multi-Pattern Nature Colossus)
export class AncientTreantBoss extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_treant_0', 'ancient_treant');
    this.idleAnimKey = 'treant-idle';
    this.attackAnimKey = 'treant-attack';
    this.play('treant-idle', true);
    this.arenaMinX = 4220;
    this.arenaMaxX = 4760;
    this.arenaFloorY = 680;
    this.attackCooldown = 2600;
    this.sporeCooldownMs = this.config.sporeCooldownMs || 4500;
    this.lastRainAttackTime = -99999;
  }

  update(player) {
    if (!this.active || this.isDead || !player || !player.active) {
      if (this.hpBar) this.hpBar.clear();
      this.deactivateBossHitbox();
      return;
    }

    this._lastPlayer = player;
    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    const now = this.scene.time.now;

    if (!this.isActiveInArena) {
      this.setVelocity(0, 0);
      if (player.x >= 4150 || dist <= 480) {
        this.isActiveInArena = true;
        this.lastAttackTime = now - 1600;
        this.state = AI_STATES.CHASE;
        this.showBossIntro('PERTARUNGAN BOS: POHON PURBA KUNO!', '#22c55e');
      } else {
        return;
      }
    }

    // Selalu kunci posisi boss berada di atas platform arena
    this.x = Phaser.Math.Clamp(this.x, this.arenaMinX + 45, this.arenaMaxX - 45);
    const maxSafeY = this.arenaFloorY - 44;
    if (this.y > maxSafeY) {
      this.y = maxSafeY;
      if (this.body && this.body.velocity.y > 0) this.setVelocityY(0);
    }
    this.updateHpBar();

    if (this.vulnerableText) {
      this.vulnerableText.setPosition(this.x, this.y - 52);
    }

    // Sinkronkan posisi hitbox serangan aktif & jalankan failsafe
    this.syncBossHitboxPosition(player);
    this.enforceAttackWatchdog();

    if (this.bossState === 'VULNERABLE') {
      this.setVelocityX(0);
      return;
    }

    // Jangan menimpa gerakan/arah selama bos mengeksekusi serangan
    if (this.isAttacking) {
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    if (now - this.lastAttackTime >= this.attackCooldown) {
      this.executePattern(player);
    } else {
      this.state = AI_STATES.CHASE;
      if (dist > 120) {
        this.setVelocityX(dir * this.moveSpeed);
      } else {
        this.setVelocityX(0);
      }
    }
  }

  spawnRainWarningTelegraph(targetX, floorY, leadTimeMs = 320) {
    if (!this.scene || !this.scene.add || typeof this.scene.add.graphics !== 'function') return;
    const warn = this.scene.add.graphics();
    if (typeof warn.setDepth === 'function') warn.setDepth(56);
    warn.fillStyle(0x4ade80, 0.25);
    warn.fillRoundedRect(targetX - 18, floorY - 8, 36, 10, 4);
    warn.lineStyle(2, 0xfde047, 0.9);
    warn.strokeRoundedRect(targetX - 18, floorY - 8, 36, 10, 4);

    if (this.scene.tweens) {
      this.scene.tweens.add({
        targets: warn,
        alpha: 0.15,
        duration: Math.max(120, Math.round(leadTimeMs / 2)),
        yoyo: true,
        repeat: 1,
        onComplete: () => warn.destroy()
      });
    } else {
      this.scheduleBossTimer(leadTimeMs, () => warn.destroy());
    }
  }

  executePattern(player) {
    if (this.isAttacking || this.isDead || !player || !player.active) return;
    const now = this.scene.time.now;
    this.beginBossAttack('treant-attack', 2200);
    this.comboCounter++;
    this.setVelocityX(0);

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    let pattern = this.comboCounter % 3;
    // Pastikan serangan hujan spora menghormati cooldown khususnya (tidak spam beruntun)
    if (pattern === 1 && (now - this.lastRainAttackTime < this.sporeCooldownMs)) {
      pattern = 0;
    }

    if (pattern === 0) {
      // Pola 1: Root Spikes Slam (Hentakan Tanah + Duri Akar di Permukaan Lantai)
      this.scene.cameras.main.shake(200, 0.008);
      AudioSystem.playAttack();

      // Hitbox area hentakan tanah di sekitar bos tepat saat hentakan
      this.scheduleBossTimer(180, () => {
        this.activateBossHitbox(0, 22, 150, 60, 220, this.damage, 0x22c55e);
      });

      const floorY = this.arenaFloorY - 16;
      for (let i = -1; i <= 1; i++) {
        const spikeX = Phaser.Math.Clamp(player.x + (i * 68), this.arenaMinX + 35, this.arenaMaxX - 35);
        this.scheduleBossTimer(200 + (Math.abs(i) * 120), () => {
          const spike = new RootSpikeHazard(this.scene, spikeX, floorY, this.damage);
          this.spawnBossProjectile(spike, false);
        });
      }

      this.scheduleBossTimer(650, () => {
        this.endBossAttack('treant-idle', false);
      });

    } else if (pattern === 1) {
      // Pola 2: Hujan Spora Beracun (Targeted Spore Rain dengan Telegraph & Celah Menghindar)
      this.lastRainAttackTime = now;
      this.scene.cameras.main.shake(180, 0.007);
      AudioSystem.playAttack();

      const minDropX = this.arenaMinX + 45;
      const maxDropX = this.arenaMaxX - 45;
      const floorY = this.arenaFloorY;
      const spawnY = Math.max(56, floorY - 340);

      // Pilih 4 titik jatuh berjarak lega (92px antar spora) di sekitar posisi pemain agar ada ruang menghindar
      const anchorX = Phaser.Math.Clamp(player.x, minDropX + 95, maxDropX - 95);
      const offsets = [-138, -46, 46, 138];

      offsets.forEach((offset, idx) => {
        const targetX = Phaser.Math.Clamp(anchorX + offset, minDropX, maxDropX);
        const telegraphDelay = 120 + idx * 180;

        // 1. Tampilkan tanda bahaya di lantai lebih dulu agar pemain sempat menghindar
        this.scheduleBossTimer(telegraphDelay, () => {
          this.spawnRainWarningTelegraph(targetX, floorY, 300);
        });

        // 2. Jatuhkan proyektil hujan spora dari atas langit arena secara akurat menuju targetX
        this.scheduleBossTimer(telegraphDelay + 240, () => {
          const spore = new SporeBombProjectile(
            this.scene,
            targetX,
            spawnY,
            0,
            this.damage,
            null,
            { isRain: true, fallSpeed: 245, minHitY: floorY - 22, arenaMinX: minDropX, arenaMaxX: maxDropX }
          );
          this.spawnBossProjectile(spore, false);
        });
      });

      this.scheduleBossTimer(1250, () => {
        this.endBossAttack('treant-idle', false);
      });

    } else {
      // Pola 3: Heavy Branch Cleave -> Masuk Fase Rentan
      this.setVelocityX(dir * 135);
      AudioSystem.playAttack();

      this.scheduleBossTimer(200, () => {
        this.activateBossHitbox(dir * 52, 0, 98, 76, 220, this.damage, 0x4ade80);
      });

      this.scheduleBossTimer(480, () => {
        this.endBossAttack('treant-idle', true, this.config.vulnerableDurationMs || 4000, 'LEMAS! SERANG SEKARANG!');
      });
    }
  }
}

/* =========================================================================
   LEVEL 2: FORGOTTEN DUNGEON - ENEMIES & CURSED GOLEM BOSS
   ========================================================================= */

// 5. Skeleton Warrior: Sword Melee
export class SkeletonWarriorEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_skeleton_0', 'skeleton_warrior');
    this.play('skeleton-walk', true);
  }

  handleAttack(player, dist) {
    this.setVelocityX(0);
    this.lastAttackTime = this.scene.time.now;
    this.play('skeleton-attack', true);

    const dir = player.x < this.x ? -1 : 1;
    this.setVelocityX(dir * (this.chaseSpeed * 1.3));

    this.executeMeleeStrike(player, 30, 140);

    this.scene.time.delayedCall(320, () => {
      if (this.active && !this.isDead) {
        this.play('skeleton-walk', true);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 6. Phantom Wraith: Flying Aerial
export class PhantomWraithEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_wraith_fly_0', 'phantom_wraith');
    this.play('wraith-fly', true);
    this.body.setAllowGravity(false);
    this.baseY = y;
  }

  handlePatrol(player, dist) {
    if (dist <= this.detectionRange) {
      this.changeState(AI_STATES.CHASE);
      return;
    }

    const t = this.scene.time.now * 0.003;
    this.setVelocityY(Math.cos(t) * 25);

    if (this.facingLeft) {
      this.setVelocityX(-this.moveSpeed);
      this.setFlipX(true);
      if (this.x <= this.patrolStartX || (this.body && this.body.blocked.left)) this.facingLeft = false;
    } else {
      this.setVelocityX(this.moveSpeed);
      this.setFlipX(false);
      if (this.x >= this.patrolEndX || (this.body && this.body.blocked.right)) this.facingLeft = true;
    }
  }

  handleChase(player, dist) {
    const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
    this.setVelocityX(Math.cos(angle) * this.chaseSpeed);
    this.setVelocityY(Math.sin(angle) * this.chaseSpeed);

    this.facingLeft = player.x < this.x;
    this.setFlipX(this.facingLeft);

    const now = this.scene.time.now;
    if (dist <= this.attackRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK);
    }
  }

  handleAttack(player, dist) {
    this.lastAttackTime = this.scene.time.now;
    this.play('wraith-attack', true);
    const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);

    this.setVelocityX(Math.cos(angle) * (this.chaseSpeed * 1.5));
    this.setVelocityY(Math.sin(angle) * (this.chaseSpeed * 1.5));

    this.executeMeleeStrike(player, 35, 140);

    this.scene.time.delayedCall(360, () => {
      if (this.active && !this.isDead) {
        this.play('wraith-fly', true);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 7. Cursed Knight: Defensive Tank
export class CursedKnightEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_cursed_knight_0', 'cursed_knight');
    this.isBlocking = true;
    this.play('knight-walk', true);
  }

  handleChase(player, dist) {
    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);
    this.setVelocityX(dir * this.chaseSpeed);

    this.isBlocking = true;

    const now = this.scene.time.now;
    if (dist <= this.attackRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK);
    }
  }

  handleAttack(player, dist) {
    this.setVelocityX(0);
    this.lastAttackTime = this.scene.time.now;
    this.isBlocking = false;
    this.play('knight-attack', true);

    const dir = player.x < this.x ? -1 : 1;
    this.setVelocityX(dir * (this.chaseSpeed * 1.4));
    this.executeMeleeStrike(player, 35, 160);

    this.scene.time.delayedCall(360, () => {
      if (this.active && !this.isDead) {
        this.play('knight-walk', true);
        this.isBlocking = true;
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 8. Cursed Golem: Boss Level 2 (Area Attack Stone Titan)
export class CursedGolemBoss extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_golem_0', 'cursed_golem');
    this.idleAnimKey = 'golem-idle';
    this.attackAnimKey = 'golem-attack';
    this.play('golem-idle', true);
    this.arenaMinX = 4540;
    this.arenaMaxX = 5160;
    this.attackCooldown = 2800;
  }

  update(player) {
    if (!this.active || this.isDead || !player || !player.active) {
      if (this.hpBar) this.hpBar.clear();
      this.deactivateBossHitbox();
      return;
    }

    this._lastPlayer = player;
    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    const now = this.scene.time.now;

    if (!this.isActiveInArena) {
      this.setVelocity(0, 0);
      if (player.x >= 4480 || dist <= 480) {
        this.isActiveInArena = true;
        this.lastAttackTime = now - 1700;
        this.state = AI_STATES.CHASE;
        this.showBossIntro('PERTARUNGAN BOS: GOLEM KUTUKAN LABIRIN!', '#c084fc');
      } else {
        return;
      }
    }

    // Selalu kunci posisi boss berada di atas platform arena
    this.x = Phaser.Math.Clamp(this.x, this.arenaMinX + 45, this.arenaMaxX - 45);
    this.updateHpBar();

    if (this.vulnerableText) {
      this.vulnerableText.setPosition(this.x, this.y - 52);
    }

    this.syncBossHitboxPosition(player);
    this.enforceAttackWatchdog();

    if (this.bossState === 'VULNERABLE') {
      this.setVelocityX(0);
      return;
    }

    if (this.isAttacking) {
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    if (now - this.lastAttackTime >= this.attackCooldown) {
      this.executePattern(player);
    } else {
      this.state = AI_STATES.CHASE;
      if (dist > 140) {
        this.setVelocityX(dir * this.moveSpeed);
      } else {
        this.setVelocityX(0);
      }
    }
  }

  executePattern(player) {
    if (this.isAttacking || this.isDead || !player || !player.active) return;
    this.beginBossAttack('golem-attack', 1800);
    this.comboCounter++;
    this.setVelocityX(0);

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    const pattern = this.comboCounter % 3;

    if (pattern === 0) {
      // Pola 1: Seismic Shockwave (Hentakan Gempa Area + Gelombang Kejut 2 Arah)
      this.setVelocityY(-185);

      this.scheduleBossTimer(300, () => {
        this.scene.cameras.main.shake(250, 0.012);
        AudioSystem.playHitPlayer();

        // Hitbox area hentakan tanah di sekitar Golem
        this.activateBossHitbox(0, 22, 170, 64, 220, this.damage, 0xc084fc);

        // Kirim 2 Shockwave merambat di lantai ke kiri dan kanan (bebas gravitasi & tidak terhapus lantai)
        const waveY = this.getGroundY() - 16;
        const waveL = new ShockwaveProjectile(this.scene, this.x - 28, waveY, -1, this.damage);
        const waveR = new ShockwaveProjectile(this.scene, this.x + 28, waveY, 1, this.damage);
        this.spawnBossProjectile(waveL, false);
        this.spawnBossProjectile(waveR, false);

        this.scheduleBossTimer(380, () => {
          this.endBossAttack('golem-idle', false);
        });
      });

    } else if (pattern === 1) {
      // Pola 2: Falling Dungeon Debris (Runtuhan Batu Langit-langit)
      this.scene.cameras.main.shake(200, 0.008);
      AudioSystem.playAttack();

      for (let i = 0; i < 4; i++) {
        this.scheduleBossTimer(140 + i * 200, () => {
          const activeTarget = (player && player.active) ? player : this._lastPlayer;
          const targetX = activeTarget ? activeTarget.x : this.x;
          const dropX = Phaser.Math.Clamp(targetX + Phaser.Math.Between(-120, 120), this.arenaMinX + 30, this.arenaMaxX - 30);
          const dropY = this.y - 300;
          const rock = new RockDebrisProjectile(this.scene, dropX, dropY, this.damage);
          this.spawnBossProjectile(rock, true);
        });
      }

      this.scheduleBossTimer(820, () => {
        this.endBossAttack('golem-idle', false);
      });

    } else {
      // Pola 3: Heavy Runic Slam -> Masuk Fase Rentan
      this.setVelocityX(dir * 140);
      AudioSystem.playAttack();

      this.scheduleBossTimer(220, () => {
        this.activateBossHitbox(dir * 55, 4, 104, 78, 220, this.damage, 0xa855f7);
      });

      this.scheduleBossTimer(480, () => {
        this.endBossAttack('golem-idle', true, this.config.vulnerableDurationMs || 4000, 'RETAK! SERANG SEKARANG!');
      });
    }
  }
}

/* =========================================================================
   LEVEL 3: ECLIPSE SANCTUARY - ENEMIES & ECLIPSE GUARDIAN FINAL BOSS
   ========================================================================= */

// 9. Void Stalker: Fast Assassin
export class VoidStalkerEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_void_stalker_0', 'void_stalker');
    this.play('stalker-walk', true);
    this.lastTeleportTime = -99999;
  }

  handleChase(player, dist) {
    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    if (this.wouldEnterForbiddenZone(dir, 38)) {
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * this.chaseSpeed);
    }

    const now = this.scene.time.now;
    // Shadow Blink: Teleport instan ke belakang pemain (hanya ke titik aman di luar api ungu!)
    if (dist <= this.config.teleportDistance && now - this.lastTeleportTime > this.config.teleportCooldownMs) {
      const behindOffset = player.flipX ? 60 : -60;
      const desiredX = player.x + behindOffset;
      if (!this.findForbiddenZoneAt(desiredX, null, 34)) {
        this.lastTeleportTime = now;
        this.teleportBehind(player);
        return;
      }
    }

    if (dist <= this.attackRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK);
    }
  }

  teleportBehind(player) {
    this.setVelocityX(0);
    this.setAlpha(0.2);

    this.scene.time.delayedCall(160, () => {
      if (this.active && !this.isDead) {
        const behindOffset = player.flipX ? 60 : -60;
        const safeX = this.clampSafeFromForbiddenZones(player.x + behindOffset, this.x, 38);
        this.x = safeX;
        this.y = Math.min(player.y, 730);
        this.facingLeft = player.x < this.x;
        this.setFlipX(this.facingLeft);
        this.setAlpha(1);
        AudioSystem.playAttack();
        this.changeState(AI_STATES.ATTACK);
      }
    });
  }

  handleAttack(player, dist) {
    this.lastAttackTime = this.scene.time.now;
    this.play('stalker-attack', true);

    const dir = player.x < this.x ? -1 : 1;
    if (this.wouldEnterForbiddenZone(dir, 42)) {
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * (this.chaseSpeed * 1.4));
    }

    this.executeMeleeStrike(player, 35, 120);

    this.scene.time.delayedCall(280, () => {
      if (this.active && !this.isDead) {
        this.play('stalker-walk', true);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 10. Eclipse Mage: Ranged Magic (Smooth Floating Positioning & Hysteresis AI)
export class EclipseMageEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_eclipse_mage_0', 'eclipse_mage');
    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
    }
    this.play('mage-float', true);
    this.baseY = y;
    this.hoverY = y;
    this._moveIntent = 'HOLD';
    this._isCasting = false;
  }

  changeState(newState, player, dist) {
    if (newState === AI_STATES.HURT || newState === AI_STATES.DEATH) {
      this._isCasting = false;
    }
    if (newState === AI_STATES.PATROL || newState === AI_STATES.IDLE) {
      this._moveIntent = 'HOLD';
      if (this.active && !this.isDead) {
        this.play('mage-float', true);
      }
    }
    super.changeState(newState, player, dist);
  }

  update(player) {
    if (!this.active || this.isDead) {
      if (this.hpBar) this.hpBar.clear();
      return;
    }

    // Kunci gravitasi selalu nonaktif setiap frame (mencegah grup enemies mengaktifkan gravitasi ulang)
    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;

      // Sesuaikan ketinggian melayang bila menyentuh langit-langit atau platform bawah
      if (this.body.blocked.down) {
        this.hoverY = Math.min(this.hoverY, this.y - 24);
      } else if (this.body.blocked.up) {
        this.hoverY = Math.max(this.hoverY, this.y + 20);
      }

      // Gerakan melayang vertikal halus berbasis velocity (tidak melawan collider fisika)
      const t = this.scene.time.now * 0.0028;
      const targetY = this.hoverY + Math.sin(t) * 12;
      const vy = Phaser.Math.Clamp((targetY - this.y) * 4, -85, 85);
      this.setVelocityY(vy);
    }

    super.update(player);
  }

  handlePatrol(player, dist) {
    if (dist <= this.detectionRange) {
      this.changeState(AI_STATES.CHASE);
      return;
    }

    this.play('mage-float', true);

    if (this.facingLeft) {
      this.setVelocityX(-this.moveSpeed);
      this.setFlipX(true);
      if (this.x <= this.patrolStartX || (this.body && this.body.blocked.left)) {
        this.facingLeft = false;
        this.setVelocityX(0);
        this.changeState(AI_STATES.IDLE);
      }
    } else {
      this.setVelocityX(this.moveSpeed);
      this.setFlipX(false);
      if (this.x >= this.patrolEndX || (this.body && this.body.blocked.right)) {
        this.facingLeft = true;
        this.setVelocityX(0);
        this.changeState(AI_STATES.IDLE);
      }
    }
  }

  handleChase(player, dist) {
    if (!player || !player.active) return;

    // Kembalikan ke patroli jika pemain menjauh melampaui batas deteksi
    if (dist > this.detectionRange * 1.45) {
      this._moveIntent = 'HOLD';
      this.patrolStartX = Math.max(80, this.x - 110);
      this.patrolEndX = this.x + 110;
      this.setVelocityX(0);
      this.changeState(AI_STATES.PATROL);
      return;
    }

    // Deadzone horizontal 12px mencegah flip arah bergetar saat pemain tepat di atas/bawah
    const dx = player.x - this.x;
    if (Math.abs(dx) > 12) {
      this.facingLeft = dx < 0;
      this.setFlipX(this.facingLeft);
    }
    const dir = this.facingLeft ? -1 : 1;

    // Hysteresis jarak tempur: mendekat saat jauh, berhenti di jarak ideal, mundur saat terlalu dekat
    const retreatStart = Math.max(115, this.config.retreatRange || 115);
    const retreatStop = retreatStart + 50; // 165px
    const approachStart = Math.min(265, this.attackRange - 15);
    const approachStop = Math.max(retreatStop + 25, approachStart - 45); // 220px

    if (dist < retreatStart) {
      this._moveIntent = 'RETREAT';
    } else if (dist > approachStart) {
      this._moveIntent = 'APPROACH';
    } else if (this._moveIntent === 'RETREAT' && dist >= retreatStop) {
      this._moveIntent = 'HOLD';
    } else if (this._moveIntent === 'APPROACH' && dist <= approachStop) {
      this._moveIntent = 'HOLD';
    }

    if (this._moveIntent === 'RETREAT') {
      const retreatDir = -dir;
      const blockedWall = (retreatDir < 0 && this.body && this.body.blocked.left) ||
                          (retreatDir > 0 && this.body && this.body.blocked.right);
      if (blockedWall) {
        // Jangan macet mendorong dinding; berhenti di posisi aman dan tetap siap menyerang
        this.setVelocityX(0);
        this._moveIntent = 'HOLD';
      } else {
        this.setVelocityX(retreatDir * this.moveSpeed);
      }
    } else if (this._moveIntent === 'APPROACH') {
      const blockedWall = (dir < 0 && this.body && this.body.blocked.left) ||
                          (dir > 0 && this.body && this.body.blocked.right);
      if (blockedWall) {
        this.setVelocityX(0);
        this._moveIntent = 'HOLD';
      } else {
        this.setVelocityX(dir * this.chaseSpeed);
      }
    } else {
      this.setVelocityX(0);
    }

    this.play('mage-float', true);

    const now = this.scene.time.now;
    if (dist <= this.attackRange && !this._isCasting && (now - this.lastAttackTime >= this.attackCooldown)) {
      this.changeState(AI_STATES.ATTACK, player, dist);
    }
  }

  handleAttack(player, dist) {
    if (this._isCasting || this.isDead) return;
    this._isCasting = true;
    this.setVelocityX(0);
    this.lastAttackTime = this.scene.time.now;

    const target = player || this._lastPlayer;
    if (target) {
      const dx = target.x - this.x;
      if (Math.abs(dx) > 6) {
        this.facingLeft = dx < 0;
        this.setFlipX(this.facingLeft);
      }
    }

    this.play('mage-attack', true);

    this.scene.time.delayedCall(260, () => {
      if (!this.active || this.isDead || this.state !== AI_STATES.ATTACK) {
        this._isCasting = false;
        return;
      }

      const activeTarget = (target && target.active) ? target : this._lastPlayer;
      const dir = this.facingLeft ? -1 : 1;
      const spawnX = this.x + dir * 20;
      const spawnY = this.y - 10;
      const orbSpeed = this.config.projectileSpeed || 235;
      const orb = new EclipseOrbProjectile(this.scene, spawnX, spawnY, activeTarget, this.config.damage, orbSpeed);
      if (this.scene.projectiles) {
        this.scene.projectiles.add(orb);
      }
      // Pastikan proyektil sihir tetap bebas gravitasi setelah masuk grup
      if (orb.body) {
        orb.body.setAllowGravity(false);
        if (orb.body.gravity) orb.body.gravity.y = 0;
        orb.setVelocity(orb.vx, orb.vy);
      }
      AudioSystem.playAttack();

      this.scene.time.delayedCall(280, () => {
        this._isCasting = false;
        if (this.active && !this.isDead && this.state === AI_STATES.ATTACK) {
          this.play('mage-float', true);
          this.changeState(AI_STATES.CHASE);
        }
      });
    });
  }
}

// 11. Abyss Knight: Elite Melee
export class AbyssKnightEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_abyss_knight_0', 'abyss_knight');
    this.play('abyss-walk', true);
  }

  handleAttack(player, dist) {
    this.setVelocityX(0);
    this.lastAttackTime = this.scene.time.now;
    const dir = player.x < this.x ? -1 : 1;

    // 2-Hit Cross Slash Combo (tetap berhenti di tepi aman bila di depan ada api ungu)
    this.play('abyss-attack', true);
    if (this.wouldEnterForbiddenZone(dir, 44)) {
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * (this.chaseSpeed * 1.3));
    }
    this.executeMeleeStrike(player, 35, 140);

    this.scene.time.delayedCall(220, () => {
      if (this.active && !this.isDead) {
        if (this.wouldEnterForbiddenZone(dir, 44)) {
          this.setVelocityX(0);
        } else {
          this.setVelocityX(dir * (this.chaseSpeed * 1.5));
        }
        this.executeMeleeStrike(player, 35, 140);

        this.scene.time.delayedCall(280, () => {
          if (this.active && !this.isDead) {
            this.play('abyss-walk', true);
            this.changeState(AI_STATES.CHASE);
          }
        });
      }
    });
  }
}

// 12. Eclipse Guardian: Final Boss of Sanctuary (Multi-Phase)
export class EclipseGuardianBoss extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_eclipse_guardian_0', 'eclipse_guardian');
    this.idleAnimKey = 'guardian-idle';
    this.attackAnimKey = 'guardian-attack';
    this.play('guardian-idle', true);
    this.phase = 1;
    this.arenaMinX = 3740;
    this.arenaMaxX = 5320;
    this.arenaFloorY = 760;
    this.attackCooldown = 2600;
  }

  enforceArenaIntegrity() {
    if (!this.active || this.isDead) return;
    // Pastikan bos tidak pernah menghilang, tak terlihat, atau nonaktif sebelum HP <= 0
    if (!this.visible) this.setVisible(true);
    if (!this.isAttacking && this.alpha < 1) this.setAlpha(1);
    if (this.body && !this.body.enable) this.body.enable = true;

    // Kunci posisi X & Y tetap di dalam arena pertarungan (cegah tembus lantai / keluar map)
    this.x = Phaser.Math.Clamp(this.x, this.arenaMinX + 55, this.arenaMaxX - 55);
    const maxSafeY = this.arenaFloorY - 49;
    if (!Number.isFinite(this.y) || this.y > maxSafeY) {
      this.y = maxSafeY;
      if (this.body && this.body.velocity.y > 0) this.setVelocityY(0);
    } else if (this.y < 90) {
      this.y = 90;
      if (this.body && this.body.velocity.y < 0) this.setVelocityY(0);
    }
  }

  update(player) {
    if (!this.active || this.isDead || !player || !player.active) {
      if (this.hpBar) this.hpBar.clear();
      this.deactivateBossHitbox();
      return;
    }

    this._lastPlayer = player;
    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    const now = this.scene.time.now;

    if (!this.isActiveInArena) {
      this.setVelocity(0, 0);
      this.enforceArenaIntegrity();
      if (player.x >= 3700 || dist <= 500) {
        this.isActiveInArena = true;
        this.lastAttackTime = now - 1600;
        this.state = AI_STATES.CHASE;
        this.showBossIntro('BOS TERAKHIR: PENJAGA GERHANA ABADI!', '#38bdf8');
      } else {
        return;
      }
    }

    // Jaga integritas posisi, visibilitas, body & health bar setiap frame
    this.enforceArenaIntegrity();
    this.updateHpBar();
    if (this.scene && this.scene.hud) {
      this.scene.hud.showBossBar(true);
      this.scene.hud.updateBossHp(this.hp, this.maxHp);
    }

    if (this.vulnerableText) {
      this.vulnerableText.setPosition(this.x, this.y - 58);
    }

    // Update Fase Berdasarkan Persentase HP (tanpa memutus keberadaan / visibilitas bos)
    const hpRatio = this.hp / this.maxHp;
    if (hpRatio <= 0.3 && this.phase !== 3) {
      this.phase = 3;
      this.moveSpeed = 65;
      this._bossPhaseTint = 0xf43f5e; // Enraged Red-Purple Aura
      this.setAlpha(1);
      this.setVisible(true);
      this.restoreBossTint();
    } else if (hpRatio <= 0.65 && this.phase === 1) {
      this.phase = 2;
      this._bossPhaseTint = 0xa855f7;
      this.setAlpha(1);
      this.setVisible(true);
      this.restoreBossTint();
    }

    this.syncBossHitboxPosition(player);
    this.enforceAttackWatchdog();

    if (this.bossState === 'VULNERABLE') {
      this.setVelocityX(0);
      return;
    }

    if (this.isAttacking) {
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    const cooldown = this.phase === 3 ? 1800 : 2600;

    if (now - this.lastAttackTime >= cooldown) {
      this.executePattern(player);
    } else {
      this.state = AI_STATES.CHASE;
      if (dist > 140) {
        this.setVelocityX(dir * this.moveSpeed);
      } else {
        this.setVelocityX(0);
      }
    }
  }

  executePattern(player) {
    if (this.isAttacking || this.isDead || !player || !player.active) return;
    this.beginBossAttack('guardian-attack', 1900);
    this.comboCounter++;
    this.setVelocityX(0);

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    if (this.phase === 1) {
      // Fase 1: Celestial Dash Strike
      this.setVelocityX(dir * 230);
      AudioSystem.playAttack();

      this.scheduleBossTimer(160, () => {
        this.activateBossHitbox(dir * 54, 0, 102, 78, 240, this.damage, 0x38bdf8);
      });

      this.scheduleBossTimer(460, () => {
        this.endBossAttack(
          'guardian-idle',
          this.comboCounter % 3 === 0,
          this.config.vulnerableDurationMs || 4000,
          'INTI KOSMIK TERBUKA! SERANG!'
        );
      });

    } else if (this.phase === 2) {
      // Fase 2: Void Barrage Rain & Orbital Orb
      this.scene.cameras.main.shake(200, 0.008);
      AudioSystem.playAttack();

      for (let i = 0; i < 4; i++) {
        this.scheduleBossTimer(120 + i * 180, () => {
          const activeTarget = (player && player.active) ? player : this._lastPlayer;
          const targetX = activeTarget ? activeTarget.x : this.x;
          const dropX = Phaser.Math.Clamp(targetX + Phaser.Math.Between(-140, 140), this.arenaMinX + 40, this.arenaMaxX - 40);
          const dropY = Math.max(60, this.arenaFloorY - 340);
          const comet = new VoidBarrageProjectile(this.scene, dropX, dropY, this.damage);
          this.spawnBossProjectile(comet, true);
        });
      }

      // Tambahan bola energi terarah ke pemain
      this.scheduleBossTimer(260, () => {
        const activeTarget = (player && player.active) ? player : this._lastPlayer;
        const orb = new EclipseOrbProjectile(this.scene, this.x + dir * 28, this.y - 12, activeTarget, Math.round(this.damage * 0.85), 255);
        this.spawnBossProjectile(orb, false);
      });

      this.scheduleBossTimer(780, () => {
        this.endBossAttack(
          'guardian-idle',
          this.comboCounter % 3 === 0,
          this.config.vulnerableDurationMs || 4000,
          'INTI KOSMIK TERBUKA! SERANG!'
        );
      });

    } else {
      // Fase 3 (Enraged Berserk): Safe Blink Behind + Annihilation Strike + Aimed Void Wave
      this.setAlpha(0.35);
      this.scheduleBossTimer(160, () => {
        const activeTarget = (player && player.active) ? player : this._lastPlayer;
        if (!activeTarget) {
          this.setAlpha(1);
          this.setVisible(true);
          this.endBossAttack('guardian-idle', false);
          return;
        }
        const behindOffset = activeTarget.flipX ? 68 : -68;
        this.x = Phaser.Math.Clamp(activeTarget.x + behindOffset, this.arenaMinX + 55, this.arenaMaxX - 55);
        // KRITIS: Selalu jaga kaki bos di atas lantai arena agar tidak pernah tembus lantai & menghilang!
        const safeFloorTopY = this.arenaFloorY - 52;
        this.y = Phaser.Math.Clamp(Math.min(activeTarget.y - 26, safeFloorTopY), 120, safeFloorTopY);
        this.setVelocity(0, 0);

        // Hitung ulang arah serang SETELAH berpindah ke belakang pemain!
        const strikeDir = activeTarget.x < this.x ? -1 : 1;
        this.facingLeft = strikeDir < 0;
        this.setFlipX(this.facingLeft);
        this.setAlpha(1);
        this.setVisible(true);
        this.play('guardian-attack', true);
        AudioSystem.playAttack();

        this.activateBossHitbox(strikeDir * 56, 0, 108, 82, 230, Math.round(this.damage * 1.1), 0xf43f5e);

        // Gelombang energi melaju ke arah pemain di permukaan lantai arena
        const waveY = this.arenaFloorY - 16;
        const wave = new ShockwaveProjectile(this.scene, this.x + strikeDir * 24, waveY, strikeDir, this.damage);
        this.spawnBossProjectile(wave, false);

        this.scheduleBossTimer(400, () => {
          this.setAlpha(1);
          this.setVisible(true);
          this.endBossAttack(
            'guardian-idle',
            this.comboCounter % 2 === 0,
            3500,
            'INTI KOSMIK TERBUKA! SERANG!'
          );
        });
      });
    }
  }
}

/* =========================================================================
   LEVEL 4: VOLCANIC ABYSS ENEMIES & BOSS
   ========================================================================= */

// 1. Magma Slime: Jumping Melee & Leaves Lava Puddle
export class MagmaSlimeEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_magma_slime_0', 'magma_slime');
    this.play('magma-slime-bounce', true);
    this.lastJumpTime = scene.time.now;
  }

  handlePatrol(player, dist) {
    super.handlePatrol(player, dist);
    const now = this.scene.time.now;
    const dir = this.facingLeft ? -1 : 1;
    // Jangan melompat ke arah lubang lava berbahaya saat patroli
    if (this.wouldEnterForbiddenZone(dir, 56)) {
      this.facingLeft = !this.facingLeft;
      this.setFlipX(this.facingLeft);
      this.setVelocityX(0);
      return;
    }
    if (this.body && this.body.blocked.down && now - this.lastJumpTime > this.config.jumpIntervalMs) {
      this.lastJumpTime = now;
      this.setVelocityX(dir * this.moveSpeed);
      this.setVelocityY(this.config.jumpForce);
    }
  }

  handleChase(player, dist) {
    if (dist > this.detectionRange * 1.6) {
      this.changeState(AI_STATES.PATROL);
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    const now = this.scene.time.now;
    const hazardAhead = this.wouldEnterForbiddenZone(dir, 60);

    if (hazardAhead) {
      // Berhenti stabil sebelum batas lubang lava (tidak melompat masuk & tidak bolak-balik)
      this.setVelocityX(0);
    } else if (this.body && this.body.blocked.down && now - this.lastJumpTime > 750) {
      // Slime melompat mengejar pemain dengan jeda 750ms saat jalur aman
      this.lastJumpTime = now;
      this.setVelocityX(dir * this.chaseSpeed);
      this.setVelocityY(this.config.jumpForce);
    }

    if (dist <= this.attackRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK, player, dist);
    }
  }

  spawnLavaPuddle() {
    if (!this.scene) return;
    const puddle = new LavaPuddleHazard(this.scene, this.x, this.y + 12, 14);
    if (this.scene.projectiles) this.scene.projectiles.add(puddle);
  }

  handleAttack(player, dist) {
    const now = this.scene.time.now;
    this.lastAttackTime = now;
    this.play('magma-slime-attack', true);

    const target = player || this._lastPlayer;
    const dir = (target && target.x < this.x) ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    // Jika tepi lubang lava berada di depan, serang di tempat tanpa melompat masuk ke lava
    if (this.wouldEnterForbiddenZone(dir, 72)) {
      this.setVelocityX(0);
      this.setVelocityY(this.config.jumpForce * 0.65);
    } else {
      this.setVelocityX(dir * (this.chaseSpeed * 1.5));
      this.setVelocityY(this.config.jumpForce * 1.15);
    }

    // Eksekusi damage serangan kontak cakar/hempasan magma
    this.executeMeleeStrike(target, 45, 180);

    // Tinggalkan lava puddle kecil saat mendarat
    this.scene.time.delayedCall(400, () => {
      if (this.active && !this.isDead) {
        this.spawnLavaPuddle();
      }
    });

    // Kembali ke status CHASE dan animasi bounce setelah mendarat
    this.scene.time.delayedCall(520, () => {
      if (this.active && !this.isDead) {
        this.play('magma-slime-bounce', true);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 2. Fire Drake: Flying Enemy & Shoots Aimed Fire Projectiles (Smooth 2D Tracking & Bounds-Safe AI)
export class FireDrakeEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_fire_drake_0', 'fire_drake');
    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
    }
    this.play('fire-drake-fly', true);
    this.baseY = y;
    this.homeX = x;
    this.homeY = y;
    this._moveIntent = 'HOLD';
    this._isShooting = false;
    this._attackStartTime = 0;
    this._recoveryUntil = 0;
    this._recoveryVelX = 0;
    this._recoveryVelY = 0;
    this._currentVx = 0;
    this._currentVy = 0;
  }

  _lerp(a, b, t) {
    return a + (b - a) * t;
  }

  _getPlayableBounds() {
    const worldBounds = (this.scene && this.scene.physics && this.scene.physics.world && this.scene.physics.world.bounds)
      ? this.scene.physics.world.bounds
      : { x: 0, y: 0, width: 5600, height: 820, right: 5600, bottom: 820 };
    const right = worldBounds.right || worldBounds.width || 5600;
    const bottom = worldBounds.bottom || worldBounds.height || 820;
    return {
      minX: (worldBounds.x || 0) + 60,
      maxX: Math.max(120, right - 60),
      minY: (worldBounds.y || 0) + 70,
      maxY: Math.max(180, bottom - 105)
    };
  }

  changeState(newState, player, dist) {
    if (newState === AI_STATES.HURT || newState === AI_STATES.DEATH) {
      this._isShooting = false;
    }
    if (newState === AI_STATES.PATROL || newState === AI_STATES.IDLE) {
      this._moveIntent = 'HOLD';
      if (this.active && !this.isDead) {
        this.play('fire-drake-fly', true);
      }
    }
    super.changeState(newState, player, dist);
  }

  update(player) {
    if (!this.active || this.isDead) {
      if (this.hpBar) this.hpBar.clear();
      return;
    }

    const now = this.scene.time.now;
    const bounds = this._getPlayableBounds();

    // Kunci gravitasi nonaktif setiap frame (mencegah grup enemies mengaktifkan gravitasi ulang)
    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;

      // Pemulihan tabrakan terhadap platform/dinding agar tidak macet
      if (this.body.blocked.left || this.body.blocked.right || this.body.blocked.up || this.body.blocked.down) {
        this._recoveryUntil = now + 260;
        this._recoveryVelX = this.body.blocked.left ? this.moveSpeed * 0.85 : (this.body.blocked.right ? -this.moveSpeed * 0.85 : 0);
        this._recoveryVelY = this.body.blocked.down ? -75 : (this.body.blocked.up ? 65 : 0);
        if (this.body.blocked.down) this.baseY = Math.max(bounds.minY, this.y - 36);
        if (this.body.blocked.up) this.baseY = Math.min(bounds.maxY, this.y + 30);
      }
    }

    // Jaga selalu berada di dalam batas wilayah bermain yang sah
    if (this.x < bounds.minX) {
      this.x = bounds.minX;
      this._currentVx = Math.max(0, this._currentVx);
      this.facingLeft = false;
    } else if (this.x > bounds.maxX) {
      this.x = bounds.maxX;
      this._currentVx = Math.min(0, this._currentVx);
      this.facingLeft = true;
    }
    const safeMaxY = this.getSafeMaxYAt(this.x, bounds.maxY);
    if (this.y < bounds.minY) {
      this.y = bounds.minY;
      this._currentVy = Math.max(0, this._currentVy);
    } else if (this.y > safeMaxY) {
      this.y = safeMaxY;
      this._currentVy = Math.min(0, this._currentVy);
    }

    // Failsafe agar Fire Drake tidak pernah terjebak di state ATTACK
    if (this.state === AI_STATES.ATTACK && this._attackStartTime > 0 && (now - this._attackStartTime > 1100)) {
      this._isShooting = false;
      this.play('fire-drake-fly', true);
      this.changeState(AI_STATES.CHASE);
    }

    super.update(player);

    // Selama status ATTACK, perlambat halus namun tetap melayang ringan
    if (this.state === AI_STATES.ATTACK && this.body) {
      const hoverVy = Math.sin(now * 0.004) * 18;
      this._currentVx = this._lerp(this._currentVx, 0, 0.25);
      this._currentVy = this._lerp(this._currentVy, hoverVy, 0.2);
      this.setVelocity(this._currentVx, this._currentVy);
    }
  }

  handlePatrol(player, dist) {
    if (dist <= this.detectionRange) {
      this.changeState(AI_STATES.CHASE, player, dist);
      return;
    }

    const now = this.scene.time.now;
    const bounds = this._getPlayableBounds();
    const minPatrol = Math.max(bounds.minX, this.patrolStartX);
    const maxPatrol = Math.min(bounds.maxX, this.patrolEndX);

    this.play('fire-drake-fly', true);

    let targetVx = this.facingLeft ? -this.moveSpeed * 0.72 : this.moveSpeed * 0.72;
    if (this.facingLeft && (this.x <= minPatrol || (this.body && this.body.blocked.left))) {
      this.facingLeft = false;
      targetVx = this.moveSpeed * 0.72;
    } else if (!this.facingLeft && (this.x >= maxPatrol || (this.body && this.body.blocked.right))) {
      this.facingLeft = true;
      targetVx = -this.moveSpeed * 0.72;
    }
    this.setFlipX(this.facingLeft);

    const desiredY = Phaser.Math.Clamp(this.baseY + Math.sin(now * 0.0036) * 14, bounds.minY, bounds.maxY);
    const targetVy = Phaser.Math.Clamp((desiredY - this.y) * 3.0, -75, 75);

    this._currentVx = this._lerp(this._currentVx, targetVx, 0.16);
    this._currentVy = this._lerp(this._currentVy, targetVy, 0.16);
    this.setVelocity(this._currentVx, this._currentVy);
  }

  handleChase(player, dist) {
    if (!player || !player.active) return;

    const now = this.scene.time.now;
    const bounds = this._getPlayableBounds();

    // Kembali berpatroli jika pemain keluar jauh dari jangkauan deteksi
    if (dist > this.detectionRange * 1.55) {
      this._moveIntent = 'HOLD';
      this.patrolStartX = Math.max(bounds.minX, this.x - 120);
      this.patrolEndX = Math.min(bounds.maxX, this.x + 120);
      this.baseY = Phaser.Math.Clamp(this.y, bounds.minY, bounds.maxY);
      this.changeState(AI_STATES.PATROL);
      return;
    }

    // Deadzone horizontal 14px mencegah sprite berbalik arah cepat saat pemain tepat di bawahnya
    const dx = player.x - this.x;
    if (Math.abs(dx) > 14) {
      this.facingLeft = dx < 0;
      this.setFlipX(this.facingLeft);
    }
    const dir = this.facingLeft ? -1 : 1;

    // Jaga jarak tempur optimal dengan hysteresis agar tidak bergetar
    const retreatStart = Math.max(105, this.config.retreatRange || 105);
    const retreatStop = retreatStart + 45; // 150px
    const approachStart = Math.min(265, this.attackRange - 15);
    const approachStop = Math.max(retreatStop + 25, approachStart - 45); // 220px

    if (dist < retreatStart) {
      this._moveIntent = 'RETREAT';
    } else if (dist > approachStart) {
      this._moveIntent = 'APPROACH';
    } else if (this._moveIntent === 'RETREAT' && dist >= retreatStop) {
      this._moveIntent = 'HOLD';
    } else if (this._moveIntent === 'APPROACH' && dist <= approachStop) {
      this._moveIntent = 'HOLD';
    }

    let targetVx = 0;
    if (now < this._recoveryUntil) {
      targetVx = this._recoveryVelX;
    } else if (this._moveIntent === 'RETREAT') {
      const retreatDir = -dir;
      const atEdge = (retreatDir < 0 && this.x <= bounds.minX + 10) || (retreatDir > 0 && this.x >= bounds.maxX - 10);
      const blocked = (retreatDir < 0 && this.body && this.body.blocked.left) || (retreatDir > 0 && this.body && this.body.blocked.right);
      targetVx = (atEdge || blocked) ? 0 : retreatDir * (this.moveSpeed * 0.92);
    } else if (this._moveIntent === 'APPROACH') {
      const blocked = (dir < 0 && this.body && this.body.blocked.left) || (dir > 0 && this.body && this.body.blocked.right);
      targetVx = blocked ? 0 : dir * this.chaseSpeed;
    } else {
      targetVx = 0;
    }

    // Pelacakan vertikal halus mengikuti ketinggian pemain sambil selalu di atas batas aman hazard lava/geyser
    const safeMaxY = this.getSafeMaxYAt(this.x, bounds.maxY);
    const desiredHoverY = Phaser.Math.Clamp(player.y - 55 + Math.sin(now * 0.0038) * 12, bounds.minY, safeMaxY);
    let targetVy = (now < this._recoveryUntil && this._recoveryVelY !== 0)
      ? this._recoveryVelY
      : Phaser.Math.Clamp((desiredHoverY - this.y) * 2.6, -this.moveSpeed, this.moveSpeed);

    // Perhalus percepatan & perlambatan terbang (smooth acceleration/deceleration)
    this._currentVx = this._lerp(this._currentVx, targetVx, 0.16);
    this._currentVy = this._lerp(this._currentVy, targetVy, 0.16);
    this.setVelocity(this._currentVx, this._currentVy);
    this.play('fire-drake-fly', true);

    if (dist <= this.attackRange && !this._isShooting && (now - this.lastAttackTime >= this.attackCooldown)) {
      this.changeState(AI_STATES.ATTACK, player, dist);
    }
  }

  handleAttack(player, dist) {
    if (this._isShooting || this.isDead) return;
    this._isShooting = true;
    const now = this.scene.time.now;
    this.lastAttackTime = now;
    this._attackStartTime = now;
    this.setVelocity(0, 0);
    this._currentVx = 0;
    this._currentVy = 0;

    const target = player || this._lastPlayer;
    if (target) {
      const dx = target.x - this.x;
      if (Math.abs(dx) > 6) {
        this.facingLeft = dx < 0;
        this.setFlipX(this.facingLeft);
      }
    }

    this.play('fire-drake-attack', true);

    this.scene.time.delayedCall(220, () => {
      if (!this.active || this.isDead || this.state !== AI_STATES.ATTACK) {
        this._isShooting = false;
        return;
      }

      const activeTarget = (target && target.active) ? target : this._lastPlayer;
      const dir = (activeTarget && activeTarget.x < this.x) ? -1 : (this.facingLeft ? -1 : 1);
      this.facingLeft = dir < 0;
      this.setFlipX(this.facingLeft);

      // Spawn bola api tepat di depan moncong Fire Drake, membidik posisi pemain saat menyerang
      const spawnX = this.x + dir * 24;
      const spawnY = this.y - 2;
      const projSpeed = this.config.projectileSpeed || 295;
      const fb = new FireBreathProjectile(this.scene, spawnX, spawnY, dir, this.damage, activeTarget, projSpeed);
      if (this.scene.projectiles) {
        this.scene.projectiles.add(fb);
      }
      // Kunci ulang bebas gravitasi & kecepatan setelah masuk grup physics
      if (fb.body) {
        fb.body.setAllowGravity(false);
        if (fb.body.gravity) fb.body.gravity.y = 0;
        fb.setVelocity(fb.vx, fb.vy);
      }
      AudioSystem.playAttack();

      this.scene.time.delayedCall(280, () => {
        this._isShooting = false;
        if (this.active && !this.isDead && this.state === AI_STATES.ATTACK) {
          this.play('fire-drake-fly', true);
          this.changeState(AI_STATES.CHASE);
        }
      });
    });
  }
}

// 3. Ash Reaper: Fast Melee Enemy with Scythe Attack
export class AshReaperEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_ash_reaper_0', 'ash_reaper');
    this.play('ash-reaper-walk', true);
  }

  handleChase(player, dist) {
    if (dist > this.detectionRange * 1.6) {
      this.changeState(AI_STATES.PATROL);
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    // Berhenti pada batas aman sebelum lubang lava agar tidak jatuh atau menabrak tepi berulang kali
    if (this.wouldEnterForbiddenZone(dir, 42)) {
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * this.chaseSpeed);
    }

    const now = this.scene.time.now;
    if (dist <= this.attackRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK);
    }
  }

  handleAttack(player, dist) {
    const now = this.scene.time.now;
    this.lastAttackTime = now;
    this.play('ash-reaper-attack', true);

    const dir = player.x < this.x ? -1 : 1;
    // Jika batas lubang hazard berada di depan, tebas di tempat tanpa menerjang ke dalam lubang
    if (this.wouldEnterForbiddenZone(dir, 52)) {
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * (this.chaseSpeed * 1.35));
    }

    this.executeMeleeStrike(player, 45, 140);

    this.scene.time.delayedCall(380, () => {
      if (this.active && !this.isDead) {
        this.play('ash-reaper-walk', true);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 4. Boss Level 4: Inferno Titan (Multi-Pattern & 2 Combat Phases)
export class InfernoTitanBoss extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_inferno_titan_0', 'inferno_titan');
    this.idleAnimKey = 'inferno-titan-idle';
    this.attackAnimKey = 'inferno-titan-attack';
    this.play('inferno-titan-idle', true);
    this.arenaMinX = 3900;
    this.arenaMaxX = 5500;
    this.phase = 1;
    this.comboCounter = 0;
    this.attackCooldown = 3000;
  }

  update(player) {
    if (!this.active || this.isDead || !player || !player.active) {
      if (this.hpBar) this.hpBar.clear();
      this.deactivateBossHitbox();
      return;
    }

    this._lastPlayer = player;
    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    const now = this.scene.time.now;

    if (!this.isActiveInArena) {
      this.setVelocity(0, 0);
      if (player.x >= 3850 || dist <= 500) {
        this.isActiveInArena = true;
        this.lastAttackTime = now - 1800;
        this.state = AI_STATES.CHASE;
        this.showBossIntro('PERTARUNGAN BOS: TITAN LAHAR API PURBA!', '#ea580c');
      } else {
        return;
      }
    }

    // Selalu kunci posisi boss berada di atas platform arena
    this.x = Phaser.Math.Clamp(this.x, this.arenaMinX + 50, this.arenaMaxX - 50);
    this.updateHpBar();

    if (this.vulnerableText) {
      this.vulnerableText.setPosition(this.x, this.y - 56);
    }

    // Update Fase: Di bawah 50% HP masuk ke Fase 2 (Molten Enraged)
    const hpRatio = this.hp / this.maxHp;
    if (hpRatio <= 0.5 && this.phase === 1) {
      this.phase = 2;
      this.moveSpeed = 55;
      this._bossPhaseTint = 0xff3300; // Enraged Molten Red
      this.restoreBossTint();
      AudioSystem.playEnemyDeath();

      // Banner peringatan fase 2
      const enrageBanner = this.scene.add.text(
        this.scene.cameras.main.centerX,
        140,
        'TITAN LAHAR MENGAMUK! FASE 2!',
        {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '18px',
          fontWeight: 'bold',
          fill: '#ff3300',
          stroke: '#0f172a',
          strokeThickness: 4
        }
      ).setOrigin(0.5).setScrollFactor(0).setDepth(200);

      this.scene.cameras.main.shake(300, 0.02);
      this.scene.tweens.add({
        targets: enrageBanner,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 300,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          this.scene.tweens.add({
            targets: enrageBanner,
            alpha: 0,
            y: enrageBanner.y - 20,
            duration: 350,
            onComplete: () => enrageBanner.destroy()
          });
        }
      });
    }

    this.syncBossHitboxPosition(player);
    this.enforceAttackWatchdog();

    if (this.bossState === 'VULNERABLE') {
      this.setVelocityX(0);
      return;
    }

    if (this.isAttacking) {
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    const cooldown = this.phase === 2 ? 2200 : 3000;
    if (now - this.lastAttackTime >= cooldown) {
      this.executePattern(player);
    } else {
      this.state = AI_STATES.CHASE;
      if (dist > 140) {
        this.setVelocityX(dir * this.moveSpeed);
      } else {
        this.setVelocityX(0);
      }
    }
  }

  executePattern(player) {
    if (this.isAttacking || this.isDead || !player || !player.active) return;
    this.beginBossAttack('inferno-titan-attack', 2000);
    this.comboCounter++;
    this.setVelocityX(0);

    const pattern = this.comboCounter % (this.phase === 2 ? 4 : 3);
    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    if (pattern === 0) {
      // Pola 1: Ground Slam & Dual Fire Wave
      this.setVelocityY(-185);

      this.scheduleBossTimer(300, () => {
        this.scene.cameras.main.shake(250, 0.018);
        AudioSystem.playHitEnemy();

        // Hitbox hantaman tanah tersinkronisasi di sekitar Titan
        this.activateBossHitbox(0, 22, 195, 74, 230, this.damage, 0xf97316);

        // Spawn gelombang api merambat di lantai ke kiri dan kanan (bebas gravitasi)
        const waveY = this.getGroundY() - 16;
        const waveL = new FireWaveProjectile(this.scene, this.x - 36, waveY, -1, this.damage);
        const waveR = new FireWaveProjectile(this.scene, this.x + 36, waveY, 1, this.damage);
        this.spawnBossProjectile(waveL, false);
        this.spawnBossProjectile(waveR, false);

        this.scheduleBossTimer(420, () => {
          this.endBossAttack('inferno-titan-idle', false);
        });
      });

    } else if (pattern === 1) {
      // Pola 2: Volcanic Rush & Lava Punch
      this.setVelocityX(dir * (this.moveSpeed * 2.6));
      AudioSystem.playAttack();

      this.scheduleBossTimer(200, () => {
        this.activateBossHitbox(dir * 58, 0, 110, 82, 230, this.damage, 0xea580c);
      });

      this.scheduleBossTimer(480, () => {
        this.endBossAttack(
          'inferno-titan-idle',
          this.comboCounter % 3 === 0,
          this.config.vulnerableDurationMs || 4000,
          'INTI LAHAR TERBUKA! SERANG!'
        );
      });

    } else if (pattern === 2) {
      // Pola 3: Meteor Magma Rain dari langit
      AudioSystem.playEnemyDeath();

      for (let i = 0; i < 4; i++) {
        this.scheduleBossTimer(140 + i * 260, () => {
          const activeTarget = (player && player.active) ? player : this._lastPlayer;
          const targetX = activeTarget ? activeTarget.x : this.x;
          const dropX = targetX + Phaser.Math.Between(-120, 120);
          const clampedX = Phaser.Math.Clamp(dropX, this.arenaMinX + 40, this.arenaMaxX - 40);
          const meteor = new FallingRockHazard(this.scene, clampedX, this.y - 320, this.damage);
          this.spawnBossProjectile(meteor, true);
        });
      }

      this.scheduleBossTimer(1050, () => {
        this.endBossAttack('inferno-titan-idle', false);
      });

    } else {
      // Pola 4 (Fase 2 Eksklusif): Super Volcanic Eruption Slam
      this.setVelocityY(-240);

      this.scheduleBossTimer(360, () => {
        this.scene.cameras.main.shake(350, 0.025);
        AudioSystem.playAttack();

        // Hitbox area ledakan lahar raksasa
        const slamDmg = Math.round(this.damage * 1.2);
        this.activateBossHitbox(0, 20, 230, 90, 250, slamDmg, 0xef4444);

        // Semburan gelombang lahar lebih kuat (damage bulat & bebas gravitasi)
        const waveDmg = Math.round(this.damage * 1.15);
        const waveY = this.getGroundY() - 16;
        [-1, 1].forEach(wDir => {
          const wave = new FireWaveProjectile(this.scene, this.x + wDir * 40, waveY, wDir, waveDmg);
          this.spawnBossProjectile(wave, false);
        });

        this.scheduleBossTimer(360, () => {
          this.endBossAttack('inferno-titan-idle', true, 3800, 'TITAN TERENGAH-ENGAH! SERANG SEKARANG!');
        });
      });
    }
  }
}

/* =========================================================================
   LEVEL 5: CELESTIAL SUMMIT ENEMIES & FINAL BOSS
   ========================================================================= */

// 5. Star Wisp: Floating Ranged Enemy & Shoots Aimed Energy Projectiles (Smooth 2D AI & Anti-Jitter)
export class StarWispEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_star_wisp_0', 'star_wisp');
    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
    }
    this.play('star-wisp-float', true);
    this.baseY = y;
    this.homeX = x;
    this.homeY = y;
    this._moveIntent = 'HOLD';
    this._isShooting = false;
    this._attackStartTime = 0;
    this._recoveryUntil = 0;
    this._recoveryVelX = 0;
    this._recoveryVelY = 0;
    this._currentVx = 0;
    this._currentVy = 0;
  }

  _lerp(a, b, t) {
    return a + (b - a) * t;
  }

  _getPlayableBounds() {
    const worldBounds = (this.scene && this.scene.physics && this.scene.physics.world && this.scene.physics.world.bounds)
      ? this.scene.physics.world.bounds
      : { x: 0, y: 0, width: 6200, height: 850, right: 6200, bottom: 850 };
    const right = worldBounds.right || worldBounds.width || 6200;
    const bottom = worldBounds.bottom || worldBounds.height || 850;
    return {
      minX: (worldBounds.x || 0) + 60,
      maxX: Math.max(120, right - 60),
      minY: (worldBounds.y || 0) + 70,
      maxY: Math.max(180, bottom - 105)
    };
  }

  changeState(newState, player, dist) {
    if (newState === AI_STATES.HURT || newState === AI_STATES.DEATH) {
      this._isShooting = false;
    }
    if (newState === AI_STATES.PATROL || newState === AI_STATES.IDLE) {
      this._moveIntent = 'HOLD';
      if (this.active && !this.isDead) {
        this.play('star-wisp-float', true);
      }
    }
    super.changeState(newState, player, dist);
  }

  update(player) {
    if (!this.active || this.isDead) {
      if (this.hpBar) this.hpBar.clear();
      return;
    }

    const now = this.scene.time.now;
    const bounds = this._getPlayableBounds();

    // Kunci gravitasi nonaktif setiap frame (mencegah grup enemies mengaktifkan gravitasi ulang)
    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;

      // Pemulihan tabrakan bersih agar tidak menempel/bergetar pada platform atau dinding
      if (this.body.blocked.left || this.body.blocked.right || this.body.blocked.up || this.body.blocked.down) {
        this._recoveryUntil = now + 320;
        this._recoveryVelX = this.body.blocked.left ? this.moveSpeed * 0.85 : (this.body.blocked.right ? -this.moveSpeed * 0.85 : 0);
        this._recoveryVelY = this.body.blocked.down ? -75 : (this.body.blocked.up ? 65 : 0);
        if (this.body.blocked.down) this.baseY = Math.max(bounds.minY, this.y - 36);
        if (this.body.blocked.up) this.baseY = Math.min(bounds.maxY, this.y + 30);
      }
    }

    // Batasi posisi tetap dalam area bermain yang valid
    if (this.x < bounds.minX) {
      this.x = bounds.minX;
      this._currentVx = Math.max(0, this._currentVx);
      this.facingLeft = false;
    } else if (this.x > bounds.maxX) {
      this.x = bounds.maxX;
      this._currentVx = Math.min(0, this._currentVx);
      this.facingLeft = true;
    }
    const safeMaxY = this.getSafeMaxYAt(this.x, bounds.maxY);
    if (this.y < bounds.minY) {
      this.y = bounds.minY;
      this._currentVy = Math.max(0, this._currentVy);
    } else if (this.y > safeMaxY) {
      this.y = safeMaxY;
      this._currentVy = Math.min(0, this._currentVy);
    }

    // Failsafe agar Star Wisp tidak pernah macet di state ATTACK
    if (this.state === AI_STATES.ATTACK && this._attackStartTime > 0 && (now - this._attackStartTime > 1100)) {
      this._isShooting = false;
      this.play('star-wisp-float', true);
      this.changeState(AI_STATES.CHASE);
    }

    super.update(player);

    // Selama status ATTACK, perlambat halus dengan efek melayang lembut
    if (this.state === AI_STATES.ATTACK && this.body) {
      const hoverVy = Math.sin(now * 0.0035) * 16;
      this._currentVx = this._lerp(this._currentVx, 0, 0.24);
      this._currentVy = this._lerp(this._currentVy, hoverVy, 0.2);
      this.setVelocity(this._currentVx, this._currentVy);
    }
  }

  handlePatrol(player, dist) {
    if (dist <= this.detectionRange) {
      this.changeState(AI_STATES.CHASE, player, dist);
      return;
    }

    const now = this.scene.time.now;
    const bounds = this._getPlayableBounds();
    const minPatrol = Math.max(bounds.minX, this.patrolStartX);
    const maxPatrol = Math.min(bounds.maxX, this.patrolEndX);

    this.play('star-wisp-float', true);

    let targetVx = this.facingLeft ? -this.moveSpeed * 0.68 : this.moveSpeed * 0.68;
    if (this.facingLeft && (this.x <= minPatrol || (this.body && this.body.blocked.left))) {
      this.facingLeft = false;
      targetVx = this.moveSpeed * 0.68;
    } else if (!this.facingLeft && (this.x >= maxPatrol || (this.body && this.body.blocked.right))) {
      this.facingLeft = true;
      targetVx = -this.moveSpeed * 0.68;
    }
    this.setFlipX(this.facingLeft);

    const desiredY = Phaser.Math.Clamp(this.baseY + Math.sin(now * 0.0032) * 14, bounds.minY, bounds.maxY);
    const targetVy = Phaser.Math.Clamp((desiredY - this.y) * 2.8, -70, 70);

    this._currentVx = this._lerp(this._currentVx, targetVx, 0.14);
    this._currentVy = this._lerp(this._currentVy, targetVy, 0.14);
    this.setVelocity(this._currentVx, this._currentVy);
  }

  handleChase(player, dist) {
    if (!player || !player.active) return;

    const now = this.scene.time.now;
    const bounds = this._getPlayableBounds();

    // Kembali berpatroli bila pemain keluar jauh dari jangkauan deteksi
    if (dist > this.detectionRange * 1.55) {
      this._moveIntent = 'HOLD';
      this.patrolStartX = Math.max(bounds.minX, this.x - 120);
      this.patrolEndX = Math.min(bounds.maxX, this.x + 120);
      this.baseY = Phaser.Math.Clamp(this.y, bounds.minY, bounds.maxY);
      this.changeState(AI_STATES.PATROL);
      return;
    }

    // Deadzone 16px mencegah perubahan arah cepat / jitter saat sejajar vertikal dengan pemain
    const dx = player.x - this.x;
    if (Math.abs(dx) > 16) {
      this.facingLeft = dx < 0;
      this.setFlipX(this.facingLeft);
    }
    const dir = this.facingLeft ? -1 : 1;

    // Hysteresis jarak serang ideal agar tidak tumpang tindih dengan pemain & tidak bergetar
    const retreatStart = Math.max(125, this.config.retreatRange || 125);
    const retreatStop = retreatStart + 50; // 175px
    const approachStart = Math.min(280, this.attackRange - 20);
    const approachStop = Math.max(retreatStop + 25, approachStart - 50); // 230px

    if (dist < retreatStart) {
      this._moveIntent = 'RETREAT';
    } else if (dist > approachStart) {
      this._moveIntent = 'APPROACH';
    } else if (this._moveIntent === 'RETREAT' && dist >= retreatStop) {
      this._moveIntent = 'HOLD';
    } else if (this._moveIntent === 'APPROACH' && dist <= approachStop) {
      this._moveIntent = 'HOLD';
    }

    let targetVx = 0;
    if (now < this._recoveryUntil) {
      targetVx = this._recoveryVelX;
    } else if (this._moveIntent === 'RETREAT') {
      const retreatDir = -dir;
      const atEdge = (retreatDir < 0 && this.x <= bounds.minX + 10) || (retreatDir > 0 && this.x >= bounds.maxX - 10);
      const blocked = (retreatDir < 0 && this.body && this.body.blocked.left) || (retreatDir > 0 && this.body && this.body.blocked.right);
      targetVx = (atEdge || blocked) ? 0 : retreatDir * (this.moveSpeed * 0.9);
    } else if (this._moveIntent === 'APPROACH') {
      const blocked = (dir < 0 && this.body && this.body.blocked.left) || (dir > 0 && this.body && this.body.blocked.right);
      targetVx = blocked ? 0 : dir * this.chaseSpeed;
    } else {
      targetVx = 0;
    }

    // Pelacakan vertikal halus (naik lebih tinggi saat dekat & selalu di atas batas aman lubang kristal)
    const verticalOffset = dist < retreatStart ? -78 : -48;
    const safeMaxY = this.getSafeMaxYAt(this.x, bounds.maxY);
    const desiredHoverY = Phaser.Math.Clamp(player.y + verticalOffset + Math.sin(now * 0.0034) * 12, bounds.minY, safeMaxY);
    let targetVy = (now < this._recoveryUntil && this._recoveryVelY !== 0)
      ? this._recoveryVelY
      : Phaser.Math.Clamp((desiredHoverY - this.y) * 2.4, -this.moveSpeed, this.moveSpeed);

    // Percepatan & perlambatan halus (smooth acceleration / deceleration)
    this._currentVx = this._lerp(this._currentVx, targetVx, 0.14);
    this._currentVy = this._lerp(this._currentVy, targetVy, 0.14);
    this.setVelocity(this._currentVx, this._currentVy);
    this.play('star-wisp-float', true);

    if (dist <= this.attackRange && !this._isShooting && (now - this.lastAttackTime >= this.attackCooldown)) {
      this.changeState(AI_STATES.ATTACK, player, dist);
    }
  }

  handleAttack(player, dist) {
    if (this._isShooting || this.isDead) return;
    this._isShooting = true;
    const now = this.scene.time.now;
    this.lastAttackTime = now;
    this._attackStartTime = now;
    this.setVelocity(0, 0);
    this._currentVx = 0;
    this._currentVy = 0;

    const target = player || this._lastPlayer;
    if (target) {
      const dx = target.x - this.x;
      if (Math.abs(dx) > 6) {
        this.facingLeft = dx < 0;
        this.setFlipX(this.facingLeft);
      }
    }

    this.play('star-wisp-attack', true);

    this.scene.time.delayedCall(200, () => {
      if (!this.active || this.isDead || this.state !== AI_STATES.ATTACK) {
        this._isShooting = false;
        return;
      }

      const activeTarget = (target && target.active) ? target : this._lastPlayer;
      const aimAngle = activeTarget
        ? Phaser.Math.Angle.Between(this.x, this.y, activeTarget.x, activeTarget.y)
        : (this.facingLeft ? Math.PI : 0);
      const spawnX = this.x + Math.cos(aimAngle) * 22;
      const spawnY = this.y + Math.sin(aimAngle) * 22;
      const boltSpeed = this.config.projectileSpeed || 265;

      const bolt = new StarBoltProjectile(this.scene, spawnX, spawnY, activeTarget, this.damage, boltSpeed);
      if (this.scene.projectiles) {
        this.scene.projectiles.add(bolt);
      }
      // Kunci ulang fisika bebas gravitasi & kecepatan setelah masuk grup physics
      if (bolt.body) {
        bolt.body.setAllowGravity(false);
        if (bolt.body.gravity) bolt.body.gravity.y = 0;
        bolt.setVelocity(bolt.vx, bolt.vy);
      }
      AudioSystem.playAttack();

      this.scene.time.delayedCall(280, () => {
        this._isShooting = false;
        if (this.active && !this.isDead && this.state === AI_STATES.ATTACK) {
          this.play('star-wisp-float', true);
          this.changeState(AI_STATES.CHASE);
        }
      });
    });
  }
}

// 6. Void Phantom: Teleporting Surprise Assassin
export class VoidPhantomEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_void_phantom_0', 'void_phantom');
    this.play('void-phantom-hover', true);
    this.lastTeleportTime = 0;
  }

  handleChase(player, dist) {
    if (dist > this.detectionRange * 1.6) {
      this.changeState(AI_STATES.PATROL);
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    if (this.wouldEnterForbiddenZone(dir, 40)) {
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * this.chaseSpeed);
    }

    const now = this.scene.time.now;
    // Void Warp: Teleportasi kejutan ke belakang pemain (HANYA bila titik tujuan aman di luar lubang hazard)
    if (dist <= this.config.teleportDistance && now - this.lastTeleportTime > this.config.teleportCooldownMs) {
      const behindOffset = player.flipX ? 60 : -60;
      const desiredX = player.x + behindOffset;
      if (!this.findForbiddenZoneAt(desiredX, null, 38)) {
        this.lastTeleportTime = now;
        this.teleportBehind(player);
        return;
      }
    }

    if (dist <= this.attackRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK);
    }
  }

  teleportBehind(player) {
    this.setVelocityX(0);
    this.setAlpha(0.2);

    this.scene.time.delayedCall(160, () => {
      if (this.active && !this.isDead) {
        const behindOffset = player.flipX ? 60 : -60;
        const safeX = this.clampSafeFromForbiddenZones(player.x + behindOffset, this.x, 40);
        this.x = safeX;
        this.y = Math.min(player.y, 780);
        this.facingLeft = player.x < this.x;
        this.setFlipX(this.facingLeft);
        this.setAlpha(1);
        AudioSystem.playAttack();
        this.changeState(AI_STATES.ATTACK);
      }
    });
  }

  handleAttack(player, dist) {
    const now = this.scene.time.now;
    this.lastAttackTime = now;
    this.play('void-phantom-attack', true);

    const dir = player.x < this.x ? -1 : 1;
    if (this.wouldEnterForbiddenZone(dir, 46)) {
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * (this.chaseSpeed * 1.3));
    }

    this.executeMeleeStrike(player, 40, 130);

    this.scene.time.delayedCall(340, () => {
      if (this.active && !this.isDead) {
        this.play('void-phantom-hover', true);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 7. Astral Knight: Strong Defensive Melee with Powerful Energy Attack
export class AstralKnightEnemy extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_astral_knight_0', 'astral_knight');
    this.play('astral-knight-walk', true);
  }

  takeDamage(amount, sourceX) {
    // Pertahanan kosmik: jika menghadap sumber damage, kurangi 75%
    const isFacing = sourceX ? ((sourceX < this.x && this.facingLeft) || (sourceX > this.x && !this.facingLeft)) : false;
    const finalDamage = isFacing ? Math.max(1, Math.round(amount * this.config.blockDefenseMultiplier)) : amount;

    if (isFacing) {
      this.createBlockSparks();
      AudioSystem.playHitEnemy();
    }
    return super.takeDamage(finalDamage, sourceX);
  }

  createBlockSparks() {
    if (!this.scene) return;
    const shieldFlash = this.scene.add.circle(this.x + (this.facingLeft ? -18 : 18), this.y, 22, 0x00f0ff, 0.7);
    this.scene.tweens.add({
      targets: shieldFlash,
      alpha: 0,
      scale: 1.4,
      duration: 180,
      onComplete: () => shieldFlash.destroy()
    });
  }

  handleChase(player, dist) {
    if (dist > this.detectionRange * 1.6) {
      this.changeState(AI_STATES.PATROL);
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    const hazardAhead = this.wouldEnterForbiddenZone(dir, 42);
    if (hazardAhead) {
      // Berhenti stabil di batas aman & manfaatkan serangan gelombang energi jarak jauh dari sisi aman
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * this.chaseSpeed);
    }

    const now = this.scene.time.now;
    const effectiveRange = hazardAhead ? 250 : this.attackRange;
    if (dist <= effectiveRange && now - this.lastAttackTime > this.attackCooldown) {
      this.changeState(AI_STATES.ATTACK);
    }
  }

  handleAttack(player, dist) {
    const now = this.scene.time.now;
    this.lastAttackTime = now;
    this.play('astral-knight-attack', true);

    const dir = player.x < this.x ? -1 : 1;
    if (this.wouldEnterForbiddenZone(dir, 48)) {
      this.setVelocityX(0);
    } else {
      this.setVelocityX(dir * 120);
    }

    // Tebasan pedang kosmik energi dahsyat
    this.executeMeleeStrike(player, 50, 160);

    // Meluncurkan gelombang tebasan starlight ke depan (bebas gravitasi)
    this.scene.time.delayedCall(160, () => {
      if (this.active && !this.isDead) {
        const ray = new AstralBladeProjectile(this.scene, this.x + dir * 20, this.y, dir, this.damage);
        if (this.scene.projectiles) this.scene.projectiles.add(ray);
        if (ray.body) {
          ray.body.setAllowGravity(false);
          if (ray.body.gravity) ray.body.gravity.y = 0;
          ray.setVelocity(ray.vx, ray.vy);
        }
      }
    });

    this.scene.time.delayedCall(400, () => {
      if (this.active && !this.isDead) {
        this.play('astral-knight-walk', true);
        this.changeState(AI_STATES.CHASE);
      }
    });
  }
}

// 8. FINAL BOSS: Eclipse Deity (Supreme Cosmic Deity - 3 Combat Phases)
export class EclipseDeityBoss extends BaseBoss {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_eclipse_deity_0', 'eclipse_deity');
    this.idleAnimKey = 'eclipse-deity-idle';
    this.attackAnimKey = 'eclipse-deity-attack';
    this.play('eclipse-deity-idle', true);
    this.arenaMinX = 4350;
    this.arenaMaxX = 6120;
    this.phase = 1;
    this.comboCounter = 0;
    this.attackCooldown = 3000;
  }

  update(player) {
    if (!this.active || this.isDead || !player || !player.active) {
      if (this.hpBar) this.hpBar.clear();
      this.deactivateBossHitbox();
      return;
    }

    this._lastPlayer = player;
    const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    const now = this.scene.time.now;

    if (!this.isActiveInArena) {
      this.setVelocity(0, 0);
      if (player.x >= 4300 || dist <= 520) {
        this.isActiveInArena = true;
        this.lastAttackTime = now - 1800;
        this.state = AI_STATES.CHASE;
        this.showBossIntro('BOS TERAKHIR: DEWA GERHANA PURBA!', '#00f0ff');
      } else {
        return;
      }
    }

    // Kunci posisi di atas platform arena
    this.x = Phaser.Math.Clamp(this.x, this.arenaMinX + 50, this.arenaMaxX - 50);
    this.updateHpBar();

    if (this.vulnerableText) {
      this.vulnerableText.setPosition(this.x, this.y - 65);
    }

    // Multi-Fase Transisi
    const hpRatio = this.hp / this.maxHp;
    if (hpRatio <= 0.3 && this.phase !== 3) {
      this.phase = 3;
      this.moveSpeed = 65;
      this._bossPhaseTint = 0xfacc15; // True Supernova Golden-Red
      this.restoreBossTint();
      AudioSystem.playEnemyDeath();

      const phaseBanner = this.scene.add.text(
        this.scene.cameras.main.centerX,
        140,
        'DEWA GERHANA MEMASUKI FASE SUPERNOVA KOSMIK!',
        {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '17px',
          fontWeight: 'bold',
          fill: '#fde047',
          stroke: '#0f172a',
          strokeThickness: 4
        }
      ).setOrigin(0.5).setScrollFactor(0).setDepth(200);

      this.scene.cameras.main.shake(350, 0.025);
      this.scene.tweens.add({
        targets: phaseBanner,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 300,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          this.scene.tweens.add({
            targets: phaseBanner,
            alpha: 0,
            y: phaseBanner.y - 20,
            duration: 350,
            onComplete: () => phaseBanner.destroy()
          });
        }
      });
    } else if (hpRatio <= 0.65 && this.phase === 1) {
      this.phase = 2;
      this.moveSpeed = 55;
      this._bossPhaseTint = 0xa855f7; // Cosmic Indigo
      this.restoreBossTint();
      AudioSystem.playEnemyDeath();

      const phaseBanner = this.scene.add.text(
        this.scene.cameras.main.centerX,
        140,
        'DEWA GERHANA MENGGUNCANG RUANG ASTRAL! FASE 2!',
        {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '17px',
          fontWeight: 'bold',
          fill: '#c084fc',
          stroke: '#0f172a',
          strokeThickness: 4
        }
      ).setOrigin(0.5).setScrollFactor(0).setDepth(200);

      this.scene.cameras.main.shake(280, 0.018);
      this.scene.tweens.add({
        targets: phaseBanner,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 300,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          this.scene.tweens.add({
            targets: phaseBanner,
            alpha: 0,
            y: phaseBanner.y - 20,
            duration: 350,
            onComplete: () => phaseBanner.destroy()
          });
        }
      });
    }

    this.syncBossHitboxPosition(player);
    this.enforceAttackWatchdog();

    if (this.bossState === 'VULNERABLE') {
      this.setVelocityX(0);
      return;
    }

    if (this.isAttacking) {
      return;
    }

    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    const cooldown = this.phase === 3 ? 1800 : (this.phase === 2 ? 2400 : 3000);
    if (now - this.lastAttackTime >= cooldown) {
      this.executePattern(player);
    } else {
      this.state = AI_STATES.CHASE;
      if (dist > 140) {
        this.setVelocityX(dir * this.moveSpeed);
      } else {
        this.setVelocityX(0);
      }
    }
  }

  executePattern(player) {
    if (this.isAttacking || this.isDead || !player || !player.active) return;
    this.beginBossAttack('eclipse-deity-attack', 2000);
    this.comboCounter++;
    this.setVelocityX(0);

    const pattern = this.comboCounter % (this.phase === 3 ? 4 : (this.phase === 2 ? 3 : 2));
    const dir = player.x < this.x ? -1 : 1;
    this.facingLeft = dir < 0;
    this.setFlipX(this.facingLeft);

    if (pattern === 0) {
      // Pola 1: Twin Astral Blade Cleave (Tebasan Kembar)
      this.setVelocityX(dir * (this.moveSpeed * 2.0));
      AudioSystem.playAttack();

      this.scheduleBossTimer(160, () => {
        this.activateBossHitbox(dir * 60, 0, 114, 86, 230, this.damage, 0x00f0ff);
      });

      this.scheduleBossTimer(420, () => {
        this.endBossAttack(
          'eclipse-deity-idle',
          this.comboCounter % 3 === 0,
          this.config.vulnerableDurationMs || 4000,
          'INTI KOSMIK TERBUKA! SERANG SEKARANG!'
        );
      });

    } else if (pattern === 1) {
      // Pola 2: Celestial Starlight Barrage (3 Gelombang Bilah Astral Terarah)
      AudioSystem.playAttack();

      for (let i = 0; i < 3; i++) {
        this.scheduleBossTimer(120 + i * 180, () => {
          const activeTarget = (player && player.active) ? player : this._lastPlayer;
          const fireDir = (activeTarget && activeTarget.x < this.x) ? -1 : dir;
          const ray = new AstralBladeProjectile(
            this.scene,
            this.x + fireDir * 34,
            this.y - 18 + (i * 18),
            fireDir,
            this.damage
          );
          this.spawnBossProjectile(ray, false);
        });
      }

      this.scheduleBossTimer(700, () => {
        this.endBossAttack('eclipse-deity-idle', false);
      });

    } else if (pattern === 2) {
      // Pola 3 (Fase 2 & 3): Gravity Pull & Cosmic Nova Explosion
      this.scene.cameras.main.shake(200, 0.012);
      AudioSystem.playAttack();

      // Tarik halus pemain ke arah dewa
      if (player && player.body) {
        player.setVelocityX(-dir * 180);
      }

      this.scheduleBossTimer(380, () => {
        const novaDmg = Math.round(this.damage * 1.15);
        const nova = new CelestialNovaProjectile(this.scene, this.x, this.y, novaDmg);
        this.spawnBossProjectile(nova, false);
        this.activateBossHitbox(0, 0, 175, 145, 280, novaDmg, 0xa855f7);
        AudioSystem.playVictory();

        this.scheduleBossTimer(340, () => {
          this.endBossAttack('eclipse-deity-idle', true, 3800, 'KOSMIK TERGANGGU! SERANG DEWA SEKARANG!');
        });
      });

    } else {
      // Pola 4 (Fase 3 Eksklusif): Space-Rift Supernova Meteor Rain
      this.setAlpha(0.2);
      this.scheduleBossTimer(150, () => {
        const activeTarget = (player && player.active) ? player : this._lastPlayer;
        if (!activeTarget) {
          this.setAlpha(1);
          this.endBossAttack('eclipse-deity-idle', false);
          return;
        }
        const behindX = activeTarget.x + (activeTarget.flipX ? 68 : -68);
        this.x = Phaser.Math.Clamp(behindX, this.arenaMinX + 50, this.arenaMaxX - 50);
        this.y = activeTarget.y;

        // Perbarui arah hadap SETELAH teleport ke belakang pemain
        const strikeDir = activeTarget.x < this.x ? -1 : 1;
        this.facingLeft = strikeDir < 0;
        this.setFlipX(this.facingLeft);
        this.setAlpha(1);
        this.play('eclipse-deity-attack', true);
        AudioSystem.playAttack();

        this.activateBossHitbox(strikeDir * 60, 0, 116, 88, 230, this.damage, 0xfacc15);

        // Meteor jatuh dari langit dalam batas arena
        for (let m = 0; m < 4; m++) {
          this.scheduleBossTimer(120 + m * 200, () => {
            const curTarget = (player && player.active) ? player : this._lastPlayer;
            const tx = curTarget ? curTarget.x : this.x;
            const rx = Phaser.Math.Clamp(tx + Phaser.Math.Between(-140, 140), this.arenaMinX + 40, this.arenaMaxX - 40);
            const met = new CosmicMeteorHazard(this.scene, rx, this.y - 320, this.damage);
            this.spawnBossProjectile(met, true);
          });
        }

        this.scheduleBossTimer(450, () => {
          this.endBossAttack('eclipse-deity-idle', true, 4000, 'TAKHTA KOSMIK MELEMAH! HABISI SEKARANG!');
        });
      });
    }
  }
}

// Aliases kompatibilitas
export const FireImpEnemy = FireDrakeEnemy;
export const MagmaGolemEnemy = MagmaSlimeEnemy;
export const InfernoBoss = InfernoTitanBoss;
export const StarStalkerEnemy = StarWispEnemy;
export const CelestialOverlordBoss = EclipseDeityBoss;
export const WolfEnemy = ShadowWolfEnemy;
export const SkeletonEnemy = SkeletonWarriorEnemy;
export const WraithBoss = EclipseGuardianBoss;

/* =========================================================================
   PROJECTILE & HAZARD ENTITIES
   ========================================================================= */

// 1. Leaf Arrow (Goblin Archer) - Proyektil Panah Independen Bebas Gravitasi
export class LeafArrowProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir, damage = 15, targetPlayer = null, speed = 300) {
    super(scene, x, y, 'projectile_leaf_arrow');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.direction = dir < 0 ? -1 : 1;
    this.damage = damage;
    this.speed = speed;
    this.startX = x;
    this.startY = y;
    this.maxDistance = 560;
    this.isAimedProjectile = true;
    this.spawnTime = scene.time ? scene.time.now : 0;
    this._hasHit = false;

    // Hitung vektor tembak menuju pemain (mendukung tembakan datar maupun dari platform tinggi)
    let angle = this.direction < 0 ? Math.PI : 0;
    if (targetPlayer && typeof targetPlayer.x === 'number' && typeof targetPlayer.y === 'number') {
      const dx = targetPlayer.x - x;
      const dy = targetPlayer.y - y;
      // Pastikan panah tetap mengarah ke sisi pemain yang benar
      if ((this.direction < 0 && dx < -6) || (this.direction > 0 && dx > 6)) {
        const rawAngle = Phaser.Math.Angle.Between(x, y, targetPlayer.x, targetPlayer.y);
        // Batasi sudut elevasi agar tidak menembak lurus ke lantai di bawah kaki goblin
        const horiz = Math.max(1, Math.abs(dx));
        const clampedDy = Phaser.Math.Clamp(dy, -horiz * 0.65, horiz * 0.65);
        angle = Math.atan2(clampedDy, dx);
      }
    }

    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;

    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.setSize(22, 8);
      this.body.setOffset(2, 2);
      this.setVelocity(this.vx, this.vy);
    }

    // Orientasi visual anak panah mengikuti arah terbangnya
    if (this.direction < 0) {
      this.setFlipX(true);
      this.setRotation(angle - Math.PI);
    } else {
      this.setFlipX(false);
      this.setRotation(angle);
    }
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(2600, () => {
      if (this.active) this.destroy();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = this.vx;
      this.body.velocity.y = this.vy;
    }

    const traveled = Phaser.Math.Distance.Between(this.startX, this.startY, this.x, this.y);
    if (traveled >= this.maxDistance) {
      this.destroy();
      return;
    }

    if (this.scene && this.scene.physics && this.scene.physics.world && this.scene.physics.world.bounds) {
      const b = this.scene.physics.world.bounds;
      if (this.x < b.x - 40 || this.x > b.right + 40 || this.y < b.y - 40 || this.y > b.bottom + 40) {
        this.destroy();
      }
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.spawnHitBurst();
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.spawnHitBurst();
    this.destroy();
  }

  spawnHitBurst() {
    if (!this.scene) return;
    const fx = this.scene.add.circle(this.x, this.y, 7, 0x4ade80, 0.85);
    fx.setDepth(65);
    this.scene.tweens.add({
      targets: fx,
      scaleX: 1.8,
      scaleY: 1.8,
      alpha: 0,
      duration: 160,
      onComplete: () => fx.destroy()
    });
  }

  destroy(fromScene) {
    if (this.lifespanTimer) {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 2. Spore Bomb / Rain Projectile (Treant Boss - Mendukung Hujan Spora Akurat & Lemparan Parabola)
export class SporeBombProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir, damage = 22, targetPlayer = null, options = {}) {
    super(scene, x, y, 'projectile_spore_bomb');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.damage = Math.max(1, Math.round(damage));
    this._hasHit = false;
    this.isRainProjectile = !!(options && options.isRain);
    this.minHitY = (options && typeof options.minHitY === 'number') ? options.minHitY : 0;
    this.arenaMinX = (options && typeof options.arenaMinX === 'number') ? options.arenaMinX : 0;
    this.arenaMaxX = (options && typeof options.arenaMaxX === 'number') ? options.arenaMaxX : 999999;

    if (this.isRainProjectile) {
      this.vx = 0;
      this.vy = (options && options.fallSpeed) ? options.fallSpeed : 245;
      if (this.body) {
        this.body.setAllowGravity(false);
        if (this.body.gravity) this.body.gravity.y = 0;
        this.body.setSize(22, 22);
        this.setVelocity(this.vx, this.vy);
      }
    } else {
      let vx = dir * 185;
      if (targetPlayer && typeof targetPlayer.x === 'number') {
        vx = Phaser.Math.Clamp((targetPlayer.x - x) * 1.15, -260, 260);
        if (Math.abs(vx) < 90) vx = dir * 140;
      }
      this.vx = vx;
      this.vy = -270;
      if (this.body) {
        this.body.setSize(22, 22);
        this.setVelocity(this.vx, this.vy);
      }
    }
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(3400, () => {
      if (this.active) this.destroy();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    if (this.isRainProjectile && this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = 0;
      this.body.velocity.y = this.vy;
      // Pastikan tetap dalam batas horizontal arena
      if (this.x < this.arenaMinX || this.x > this.arenaMaxX) {
        this.x = Phaser.Math.Clamp(this.x, this.arenaMinX, this.arenaMaxX);
      }
      // Meledak bersih saat menyentuh lantai arena
      if (this.minHitY > 0 && this.y >= this.minHitY + 14) {
        this.onHitPlatform();
      }
    }
  }

  spawnSporeSplash() {
    if (!this.scene || !this.scene.add || typeof this.scene.add.circle !== 'function') return;
    const fx = this.scene.add.circle(this.x, this.y, 12, 0x4ade80, 0.8);
    if (typeof fx.setDepth === 'function') fx.setDepth(64);
    if (this.scene.tweens) {
      this.scene.tweens.add({
        targets: fx,
        scaleX: 1.9,
        scaleY: 1.9,
        alpha: 0,
        duration: 180,
        onComplete: () => fx.destroy()
      });
    } else {
      fx.destroy();
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.spawnSporeSplash();
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.spawnSporeSplash();
    this.destroy();
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 3. Root Spike Hazard (Treant Boss) - Bebas Gravitasi & Kebal Hapus Lantai
export class RootSpikeHazard extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, damage = 20) {
    super(scene, x, y, 'hazard_root_spike');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.damage = Math.max(1, Math.round(damage));
    this.isGroundWave = true;
    this.ignorePlatforms = true;
    this._hasHit = false;
    this.vx = 0;
    this.vy = 0;
    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.setImmovable(true);
      this.body.setSize(24, 34);
    }
    this.setDepth(57);

    this.setScale(1, 0.1);
    scene.tweens.add({
      targets: this,
      scaleY: 1,
      duration: 180,
      onComplete: () => {
        this.lifespanTimer = scene.time.delayedCall(820, () => {
          if (this.active) {
            scene.tweens.add({
              targets: this,
              alpha: 0,
              duration: 240,
              onComplete: () => this.destroy()
            });
          }
        });
      }
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;
    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = 0;
      this.body.velocity.y = 0;
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    if (this.body) this.body.enable = false;
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 4. Seismic Shockwave (Golem Boss & Eclipse Guardian) - Gelombang Lantai Bebas Gravitasi
export class ShockwaveProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir, damage = 25) {
    super(scene, x, y, 'projectile_shockwave');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.direction = dir < 0 ? -1 : 1;
    this.damage = Math.max(1, Math.round(damage));
    this.isGroundWave = true;
    this.ignorePlatforms = true;
    this._hasHit = false;
    this.vx = this.direction * 245;
    this.vy = 0;

    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.setSize(34, 22);
      this.setVelocity(this.vx, this.vy);
    }
    this.setFlipX(this.direction < 0);
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(2200, () => {
      if (this.active) this.destroy();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;
    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = this.vx;
      this.body.velocity.y = 0;
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 5. Falling Dungeon Debris (Golem Boss)
export class RockDebrisProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, damage = 22) {
    super(scene, x, y, 'projectile_rock_debris');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.damage = Math.max(1, Math.round(damage));
    this._hasHit = false;
    this.setVelocityY(280);
    if (this.body && this.body.setAngularVelocity) this.body.setAngularVelocity(180);
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(4000, () => {
      if (this.active) this.destroy();
    });
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 6. Eclipse Arcane Orb (Eclipse Mage) - Proyektil Sihir Bebas Gravitasi
export class EclipseOrbProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, targetPlayer, damage = 22, speed = 235) {
    super(scene, x, y, 'projectile_eclipse_orb');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.damage = damage;
    this.target = targetPlayer;
    this.speed = speed;
    this.startX = x;
    this.startY = y;
    this.maxDistance = 620;
    this.isAimedProjectile = true;
    this.spawnTime = scene.time ? scene.time.now : 0;
    this._hasHit = false;

    const angle = targetPlayer ? Phaser.Math.Angle.Between(x, y, targetPlayer.x, targetPlayer.y) : 0;
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;

    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.setSize(16, 16);
      this.setVelocity(this.vx, this.vy);
    }
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(3000, () => {
      if (this.active) this.destroy();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = this.vx;
      this.body.velocity.y = this.vy;
    }

    const traveled = Phaser.Math.Distance.Between(this.startX, this.startY, this.x, this.y);
    if (traveled >= this.maxDistance) {
      this.destroy();
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  destroy(fromScene) {
    if (this.lifespanTimer) {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 7. Void Barrage Comet (Eclipse Guardian)
export class VoidBarrageProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, damage = 28) {
    super(scene, x, y, 'projectile_void_barrage');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.damage = Math.max(1, Math.round(damage));
    this._hasHit = false;
    this.setVelocityY(320);
    this.setVelocityX(Phaser.Math.Between(-40, 40));
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(4000, () => {
      if (this.active) this.destroy();
    });
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 8. Lava Puddle Hazard (Magma Slime)
export class LavaPuddleHazard extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, damage = 14) {
    super(scene, x, y, 'hazard_lava_puddle');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.damage = Math.max(1, Math.round(damage));
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(24, 10);
    this.isPersistentHazard = true;
    this.ignorePlatforms = true;

    scene.time.delayedCall(3000, () => {
      if (this.active) {
        scene.tweens.add({
          targets: this,
          alpha: 0,
          duration: 300,
          onComplete: () => {
            if (this.body) this.body.enable = false;
            this.destroy();
          }
        });
      }
    });
  }
}

// 9. Fire Breath Projectile (Fire Drake) - Proyektil Api Terarah Bebas Gravitasi
export class FireBreathProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir = 1, damage = 20, targetPlayer = null, speed = 295) {
    super(scene, x, y, 'projectile_fire_breath');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.direction = dir < 0 ? -1 : 1;
    this.damage = Math.max(1, Math.round(damage));
    this.speed = speed;
    this.startX = x;
    this.startY = y;
    this.maxDistance = 640;
    this.isAimedProjectile = true;
    this.spawnTime = scene.time ? scene.time.now : 0;
    this._hasHit = false;

    let angle = this.direction < 0 ? Math.PI : 0;
    if (targetPlayer && typeof targetPlayer.x === 'number' && typeof targetPlayer.y === 'number') {
      angle = Phaser.Math.Angle.Between(x, y, targetPlayer.x, targetPlayer.y);
      this.direction = Math.cos(angle) < 0 ? -1 : 1;
    }

    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;

    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.setSize(22, 14);
      this.setVelocity(this.vx, this.vy);
    }

    if (this.direction < 0) {
      this.setFlipX(true);
      if (typeof this.setRotation === 'function') this.setRotation(angle - Math.PI);
    } else {
      this.setFlipX(false);
      if (typeof this.setRotation === 'function') this.setRotation(angle);
    }
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(2800, () => {
      if (this.active) this.destroy();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = this.vx;
      this.body.velocity.y = this.vy;
    }

    const traveled = Phaser.Math.Distance.Between(this.startX, this.startY, this.x, this.y);
    if (traveled >= this.maxDistance) {
      this.destroy();
      return;
    }

    if (this.scene && this.scene.physics && this.scene.physics.world && this.scene.physics.world.bounds) {
      const b = this.scene.physics.world.bounds;
      if (this.x < b.x - 40 || this.x > b.right + 40 || this.y < b.y - 40 || this.y > b.bottom + 40) {
        this.destroy();
      }
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.spawnImpactBurst(0xf97316);
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.spawnImpactBurst(0xf97316);
    this.destroy();
  }

  spawnImpactBurst(color = 0xf97316) {
    if (!this.scene || !this.scene.add || typeof this.scene.add.circle !== 'function') return;
    const fx = this.scene.add.circle(this.x, this.y, 9, color, 0.85);
    if (typeof fx.setDepth === 'function') fx.setDepth(65);
    if (this.scene.tweens) {
      this.scene.tweens.add({
        targets: fx,
        scaleX: 1.8,
        scaleY: 1.8,
        alpha: 0,
        duration: 160,
        onComplete: () => fx.destroy()
      });
    } else {
      fx.destroy();
    }
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 10. Fire Wave Projectile (Inferno Titan) - Gelombang Api Lantai Bebas Gravitasi
export class FireWaveProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir, damage = 26) {
    super(scene, x, y, 'projectile_fire_wave');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.direction = dir < 0 ? -1 : 1;
    this.damage = Math.max(1, Math.round(damage));
    this.isGroundWave = true;
    this.ignorePlatforms = true;
    this._hasHit = false;
    this.vx = this.direction * 255;
    this.vy = 0;

    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.setSize(34, 20);
      this.setVelocity(this.vx, this.vy);
    }
    this.setFlipX(this.direction < 0);
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(2400, () => {
      if (this.active) this.destroy();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;
    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = this.vx;
      this.body.velocity.y = 0;
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 11. Falling Volcanic Rock Hazard (Level 4 Hazard & Inferno Titan)
export class FallingRockHazard extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, damage = 24) {
    super(scene, x, y, 'hazard_falling_rock');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.damage = Math.max(1, Math.round(damage));
    this._hasHit = false;
    this.setVelocityY(300);
    if (this.body && this.body.setAngularVelocity) this.body.setAngularVelocity(160);
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(4500, () => {
      if (this.active) this.destroy();
    });
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 12. Star Bolt Projectile (Star Wisp) - Proyektil Energi Kosmik Bebas Gravitasi
export class StarBoltProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, targetPlayer, damage = 22, speed = 265) {
    super(scene, x, y, 'projectile_star_bolt');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.damage = Math.max(1, Math.round(damage));
    this.speed = speed;
    this.startX = x;
    this.startY = y;
    this.maxDistance = 680;
    this.isAimedProjectile = true;
    this.spawnTime = scene.time ? scene.time.now : 0;
    this._hasHit = false;

    const angle = (targetPlayer && typeof targetPlayer.x === 'number' && typeof targetPlayer.y === 'number')
      ? Phaser.Math.Angle.Between(x, y, targetPlayer.x, targetPlayer.y)
      : 0;
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;

    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.setSize(18, 18);
      this.setVelocity(this.vx, this.vy);
    }
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(3000, () => {
      if (this.active) this.destroy();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;

    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = this.vx;
      this.body.velocity.y = this.vy;
    }

    const traveled = Phaser.Math.Distance.Between(this.startX, this.startY, this.x, this.y);
    if (traveled >= this.maxDistance) {
      this.destroy();
      return;
    }

    if (this.scene && this.scene.physics && this.scene.physics.world && this.scene.physics.world.bounds) {
      const b = this.scene.physics.world.bounds;
      if (this.x < b.x - 40 || this.x > b.right + 40 || this.y < b.y - 40 || this.y > b.bottom + 40) {
        this.destroy();
      }
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.spawnStarBurst();
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.spawnStarBurst();
    this.destroy();
  }

  spawnStarBurst() {
    if (!this.scene || !this.scene.add || typeof this.scene.add.circle !== 'function') return;
    const fx = this.scene.add.circle(this.x, this.y, 9, 0x38bdf8, 0.85);
    if (typeof fx.setDepth === 'function') fx.setDepth(65);
    if (this.scene.tweens) {
      this.scene.tweens.add({
        targets: fx,
        scaleX: 1.8,
        scaleY: 1.8,
        alpha: 0,
        duration: 160,
        onComplete: () => fx.destroy()
      });
    } else {
      fx.destroy();
    }
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// 13. Cosmic Meteor Hazard (Level 5 Hazard & Eclipse Deity)
export class CosmicMeteorHazard extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, damage = 30) {
    super(scene, x, y, 'hazard_cosmic_meteor');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.damage = Math.max(1, Math.round(damage));
    this._hasHit = false;
    this.setVelocityY(320);
    this.setVelocityX(Phaser.Math.Between(-30, 30));
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(4500, () => {
      if (this.active) this.destroy();
    });
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

// Legacy Projectiles (Compatibility)
export class VoidProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir, damage = 18) {
    super(scene, x, y, 'projectile_void');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.damage = Math.max(1, Math.round(damage));
    this._hasHit = false;
    this.vx = dir * 250;
    this.vy = 0;
    this.body.setAllowGravity(false);
    this.setVelocityX(this.vx);
  }
}

export class FireballProjectile extends FireBreathProjectile {}
export class MeteorProjectile extends FallingRockHazard {}

export class AstralBladeProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir, damage = 24) {
    super(scene, x, y, 'projectile_astral_blade');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.direction = dir < 0 ? -1 : 1;
    this.damage = Math.max(1, Math.round(damage));
    this.isAimedProjectile = true;
    this.spawnTime = scene.time ? scene.time.now : 0;
    this._hasHit = false;
    this.vx = this.direction * 310;
    this.vy = 0;

    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.setSize(30, 16);
      this.setVelocity(this.vx, this.vy);
    }
    this.setFlipX(this.direction < 0);
    this.setDepth(58);

    this.lifespanTimer = scene.time.delayedCall(2400, () => {
      if (this.active) this.destroy();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;
    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = this.vx;
      this.body.velocity.y = 0;
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  onHitPlatform() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
    this.destroy();
  }

  destroy(fromScene) {
    if (this.lifespanTimer && typeof this.lifespanTimer.remove === 'function') {
      this.lifespanTimer.remove();
      this.lifespanTimer = null;
    }
    super.destroy(fromScene);
  }
}

export class CelestialNovaProjectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, damage = 35) {
    super(scene, x, y, 'projectile_celestial_nova');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.damage = Math.max(1, Math.round(damage));
    this.isGroundWave = true;
    this.ignorePlatforms = true;
    this._hasHit = false;
    this.vx = 0;
    this.vy = 0;

    if (this.body) {
      this.body.setAllowGravity(false);
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.setSize(72, 72);
    }
    this.setScale(0.25);
    this.setDepth(59);

    scene.tweens.add({
      targets: this,
      scaleX: 2.3,
      scaleY: 2.3,
      alpha: 0,
      duration: 600,
      onComplete: () => this.destroy()
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active) return;
    if (this.body) {
      this.body.allowGravity = false;
      if (this.body.gravity) this.body.gravity.y = 0;
      this.body.velocity.x = 0;
      this.body.velocity.y = 0;
    }
  }

  onHitPlayer() {
    if (!this.active || this._hasHit) return;
    this._hasHit = true;
  }
}
