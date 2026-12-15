/**
 * PROJECT ECLIPSE - Main Game Scene
 * Mengelola siklus permainan, physics collider, kamera, interaksi objek, dan boss battle.
 */
import Phaser from '../lib/phaser.js';
import { LEVEL_DATA } from '../config/constants.js';
import { Player } from '../entities/Player.js';
import { LevelBuilder } from '../systems/LevelBuilder.js';
import { InputManager } from '../systems/InputManager.js';
import { HUD } from '../ui/HUD.js';
import { TouchControls } from '../ui/TouchControls.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { SceneManager } from '../systems/SceneManager.js';
import { EnvironmentFX } from '../systems/EnvironmentFX.js';
import { Potion } from '../entities/Objects.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.levelId = data.levelId || 1;
    this.score = 0;
    this.coinsCollected = 0;
    this.bossBonusEarned = 0;
    this._coinsBanked = false;
    this.startTime = 0;
    this.isVictory = false;
    this.bossDefeated = false;
  }

  create() {
    const levelInfo = LEVEL_DATA[this.levelId] || LEVEL_DATA[1];
    this.startTime = this.time.now;

    // Putar musik sesuai tema level
    AudioSystem.playBgm(levelInfo.musicTheme);

    // Inisialisasi Groups
    this.enemies = this.physics.add.group();
    this.projectiles = this.physics.add.group();
    this.playerProjectiles = this.physics.add.group({ allowGravity: false });

    // 1. Bangun Level melalui LevelBuilder
    const levelObj = LevelBuilder.build(this, this.levelId);
    this.platforms = levelObj.platforms;
    this.movingPlatforms = levelObj.movingPlatforms;
    this.spikes = levelObj.spikes;
    this.coins = levelObj.coins;
    this.potions = levelObj.potions;
    this.checkpoints = levelObj.checkpoints;
    this.portal = levelObj.portal;
    this.boss = levelObj.boss;
    this.worldHeight = levelObj.worldH;

    // 1b. Inisialisasi Pencahayaan Dinamis & Partikel Lingkungan Atmosferik (HD FX)
    this.envFX = new EnvironmentFX(this, levelInfo.theme);

    // Pengaturan Gravitasi Kosmik untuk Level 5 (Celestial Gravity)
    if (this.levelId === 5) {
      this.physics.world.gravity.y = 760; // Gravitasi astral kosmik ringan
    } else {
      this.physics.world.gravity.y = 900;
    }

    // 2. Buat Player Karakter Sesuai Karakter Terpilih di Toko/Save System
    const spawnX = 120;
    const spawnY = this.worldHeight - 120;
    const selectedCharId = StorageSystem.getSelectedCharacter();
    this.player = new Player(this, spawnX, spawnY, selectedCharId);

    // 3. Setup Kamera Mengikuti Pemain
    this.cameras.main.setBounds(0, 0, levelObj.worldW, levelObj.worldH);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setZoom(1);

    // 4. Inisialisasi UI HUD & Virtual Touch Controls (Bertema Adaptif Sesuai Level)
    this.hud = new HUD(this, levelInfo.theme);
    this.hud.setLevelTitle(levelInfo.title);
    this.hud.updateHp(this.player.hp, this.player.maxHp);
    if (this.hud.initCharacterAbility && this.player.abilitySystem) {
      this.hud.initCharacterAbility(this.player.abilitySystem);
    }
    if (this.hud.updateInvincibilityBadge) {
      this.hud.updateInvincibilityBadge(StorageSystem.isInvincibilityEnabled());
    }
    this.touchControls = new TouchControls(this, levelInfo.theme);
    if (this.touchControls.configureCharacterAbility && this.player.abilitySystem) {
      this.touchControls.configureCharacterAbility(this.player.abilitySystem);
    }
    this.inputManager = new InputManager(this, this.touchControls);

    // Sembunyikan Boss Bar sampai pemain masuk arena Boss
    if (this.boss) {
      this.hud.showBossBar(false);
    }

    // 5. Setup Physics Colliders & Overlaps
    this.setupCollisions();
  }

  setupCollisions() {
    // Player & Enemies dengan Platform Padat
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);

    // Player & Enemies dengan Moving & Disappearing Platforms (Dynamic)
    if (this.movingPlatforms) {
      this.physics.add.collider(this.player, this.movingPlatforms);
      this.physics.add.collider(this.enemies, this.movingPlatforms);
    }

    // Player Menyerang Musuh (Attack Hitbox Overlap)
    this.physics.add.overlap(this.player.attackHitbox, this.enemies, (hitbox, enemy) => {
      if (this.player.isAttacking && !enemy.isHurt) {
        const bonus = (enemy.isBoss && enemy.bossState === 'VULNERABLE') ? 1.5 : 1;
        const effectiveAtk = typeof this.player.getEffectiveAttackDamage === 'function'
          ? this.player.getEffectiveAttackDamage()
          : (this.player.attackDamage || 35);
        enemy.takeDamage(Math.round(effectiveAtk * bonus), this.player.x);
        this.player.createHitSparks(enemy.x, enemy.y);
        this.cameras.main.shake(80, 0.008);
        if (enemy === this.boss) {
          this.hud.updateBossHp(this.boss.hp, this.boss.maxHp);
        }
      }
    });

    // Kontak Fisik Player dengan Musuh
    this.physics.add.overlap(this.player, this.enemies, (player, enemy) => {
      if (!enemy.isDead && !player.isHurt) {
        // Saat Boss sedang lemas/vulnerable, pemain aman menyentuh boss untuk menyerang balik
        if (enemy.isBoss && enemy.bossState === 'VULNERABLE') {
          return;
        }
        player.takeDamage(enemy.damage, enemy.x);
        this.hud.updateHp(player.hp, player.maxHp);
      }
    });

    // Hitbox Serangan Bos Tersinkronisasi (Melee / Slam / Area)
    if (this.boss && this.boss.bossAttackHitbox && this.boss.bossAttackHitbox.body) {
      this.physics.add.overlap(this.player, this.boss.bossAttackHitbox, () => {
        if (this.boss && !this.boss.isDead && typeof this.boss.onBossHitboxHitPlayer === 'function') {
          this.boss.onBossHitboxHitPlayer(this.player);
        }
      });
    }

    // Player Kontak dengan Proyektil Musuh
    this.physics.add.overlap(this.player, this.projectiles, (player, proj) => {
      if (!player.isHurt && !player.isDead && proj && proj.active && !proj._hasHit) {
        const hitDamage = Math.max(1, Math.round(proj.damage || 18));
        player.takeDamage(hitDamage, proj.x);
        this.hud.updateHp(player.hp, player.maxHp);
        if (proj.onHitPlayer) {
          proj.onHitPlayer();
        } else if (!proj.isPersistentHazard) {
          proj._hasHit = true;
          proj.destroy();
        }
      }
    });

    // Proyektil Musuh Menabrak Platform Solid
    const shouldEnemyProjHitPlatform = (proj, platform) => {
      if (!proj || !proj.active || !platform || !platform.active) return false;
      if (proj.isGroundWave || proj.isPersistentHazard || proj.ignorePlatforms) return false;
      // Untuk serangan hujan bos (Spore Rain), biarkan menembus platform melayang atas hingga mencapai lantai arena
      if (proj.isRainProjectile && proj.minHitY > 0 && platform.y < proj.minHitY) {
        return false;
      }
      // Beri jeda luncur singkat (80ms) bagi panah/bola api/energi agar tidak langsung hancur oleh pijakan penembaknya
      if (proj.isAimedProjectile && this.time && (this.time.now - (proj.spawnTime || 0) < 80)) {
        return false;
      }
      // Untuk proyektil mendatar, abaikan lantai yang berada di bawah jalur terbangnya
      if (proj.isAimedProjectile && Math.abs(proj.vy || 0) < 25) {
        const platTop = platform.y - (platform.displayHeight ? platform.displayHeight * platform.originY : 16);
        if (proj.y < platTop) return false;
      }
      return true;
    };

    this.physics.add.collider(
      this.projectiles,
      this.platforms,
      (proj) => {
        if (proj && proj.active) {
          if (proj.isGroundWave || proj.isPersistentHazard || proj.ignorePlatforms) return;
          if (proj.onHitPlatform) {
            proj.onHitPlatform();
          } else {
            proj.destroy();
          }
        }
      },
      shouldEnemyProjHitPlatform
    );

    if (this.movingPlatforms) {
      this.physics.add.collider(
        this.projectiles,
        this.movingPlatforms,
        (proj) => {
          if (proj && proj.active) {
            if (proj.isGroundWave || proj.isPersistentHazard || proj.ignorePlatforms) return;
            if (proj.onHitPlatform) proj.onHitPlatform();
            else proj.destroy();
          }
        },
        shouldEnemyProjHitPlatform
      );
    }

    // Proyektil Sihir Pemain Mengenai Musuh (Fireball & Ice Spear)
    this.physics.add.overlap(this.playerProjectiles, this.enemies, (proj, enemy) => {
      if (proj && proj.active && enemy && enemy.active && !enemy.isDead) {
        if (typeof proj.onHitEnemy === 'function') {
          proj.onHitEnemy(enemy);
        } else {
          const bonus = (enemy.isBoss && enemy.bossState === 'VULNERABLE') ? 1.5 : 1;
          enemy.takeDamage(Math.round((proj.damage || 35) * bonus), proj.x);
          proj.destroy();
        }
        if (enemy.isBoss && this.hud) {
          this.hud.updateBossHp(enemy.hp, enemy.maxHp);
        }
      }
    });

    // Proyektil Sihir Pemain Menabrak Platform Solid (Hanya bila menabrak rintangan/dinding di jalur terbangnya)
    this.physics.add.collider(
      this.playerProjectiles,
      this.platforms,
      (proj, platform) => {
        if (proj && proj.active) {
          if (typeof proj.onHitPlatform === 'function') {
            proj.onHitPlatform(platform);
          } else {
            proj.destroy();
          }
        }
      },
      (proj, platform) => {
        if (!proj || !proj.active || !platform || !platform.active) return false;
        // Hanya meledak jika menabrak dinding/rintangan sejajar/di atas jalur proyektil, bukan lantai di bawahnya
        const platTop = platform.y - (platform.displayHeight ? platform.displayHeight * platform.originY : 16);
        if (proj.y < platTop) {
          return false;
        }
        return true;
      }
    );

    if (this.movingPlatforms) {
      this.physics.add.collider(
        this.playerProjectiles,
        this.movingPlatforms,
        (proj, platform) => {
          if (proj && proj.active) {
            if (typeof proj.onHitPlatform === 'function') {
              proj.onHitPlatform(platform);
            } else {
              proj.destroy();
            }
          }
        },
        (proj, platform) => {
          if (!proj || !proj.active || !platform || !platform.active) return false;
          const platTop = platform.y - (platform.displayHeight ? platform.displayHeight * platform.originY : 16);
          if (proj.y < platTop) {
            return false;
          }
          return true;
        }
      );
    }

    // Player Mengumpulkan Koin
    this.physics.add.overlap(this.player, this.coins, (player, coin) => {
      coin.collect(player);
    });

    // Player Mengambil Ramuan HP
    this.physics.add.overlap(this.player, this.potions, (player, potion) => {
      if (potion && potion.active) {
        if (typeof potion.collect === 'function') {
          potion.collect(player);
        } else {
          if (player.hp < player.maxHp) {
            player.heal(35);
          } else if (this.addScore) {
            this.addScore(50);
          }
          potion.destroy();
        }
        this.hud.updateHp(player.hp, player.maxHp);
      }
    });

    // Checkpoint
    this.physics.add.overlap(this.player, this.checkpoints, (player, cp) => {
      cp.activate(player);
    });

    // Jebakan Duri (Spikes) & Api Sihir Ungu (Level 3)
    this.physics.add.overlap(this.player, this.spikes, (player, spike) => {
      if (!player.isHurt && spike && spike.active) {
        const isPurpleFire = spike.hazardType === 'purple_fire';
        const dmg = isPurpleFire ? 24 : 25;
        player.takeDamage(dmg, spike.x);
        player.setVelocityY(-350); // Lontar ke atas agar tidak terjebak di hazard
        this.hud.updateHp(player.hp, player.maxHp);

        if (isPurpleFire && this.add && typeof this.add.circle === 'function') {
          const burst = this.add.circle(player.x, player.y + 8, 14, 0xc084fc, 0.85);
          if (typeof burst.setDepth === 'function') burst.setDepth(68);
          this.tweens.add({
            targets: burst,
            scaleX: 2.0,
            scaleY: 2.0,
            alpha: 0,
            duration: 220,
            onComplete: () => burst.destroy()
          });
        }
      }
    });

    // Portal Kemenangan
    if (this.portal) {
      this.physics.add.overlap(this.player, this.portal, () => {
        // Boss level harus dikalahkan terlebih dahulu sebelum portal terbuka
        if (this.boss && !this.bossDefeated && !this.boss.isDead) {
          this.showPortalLockedNotice();
          return;
        }
        this.handleVictory();
      });
    }
  }

  onBossDefeated(boss) {
    if (this.bossDefeated) return;
    this.bossDefeated = true;
    AudioSystem.playVictory();

    // Hadiah Koin Mengalahkan Bos: Drop tempur + Hadiah pertama kali (satu kali per bos)
    this.addCoins(50);
    const bossFirstBonus = StorageSystem.claimBossReward(this.levelId);
    this.bossBonusEarned = bossFirstBonus;

    const rewardLine = bossFirstBonus > 0
      ? `\n+50 KOIN BOS & +${bossFirstBonus} BONUS PERDANA!`
      : '\n+50 KOIN BOS!';

    // Banner Kemenangan Mengalahkan Bos
    const notice = this.add.text(
      this.cameras.main.centerX,
      130,
      `BOS BERHASIL DIKALAHKAN!\nPORTAL KEMENANGAN TERBUKA!${rewardLine}`,
      {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '20px',
        fontWeight: 'bold',
        fill: '#4ade80',
        stroke: '#0f172a',
        strokeThickness: 5,
        align: 'center'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(200);

    this.cameras.main.shake(300, 0.015);

    this.tweens.add({
      targets: notice,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 350,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        this.tweens.add({
          targets: notice,
          alpha: 0,
          y: notice.y - 25,
          duration: 450,
          onComplete: () => notice.destroy()
        });
      }
    });

    // Efek Berpendar pada Portal Kemenangan (relatif terhadap skala HD portal)
    if (this.portal) {
      const pSX = this.portal.scaleX || 1;
      const pSY = this.portal.scaleY || 1;
      this.tweens.add({
        targets: this.portal,
        scaleX: pSX * 1.28,
        scaleY: pSY * 1.28,
        duration: 300,
        yoyo: true,
        repeat: 5
      });
    }
  }

  showPortalLockedNotice() {
    if (this._lastPortalNotice && this.time.now - this._lastPortalNotice < 2000) return;
    this._lastPortalNotice = this.time.now;

    const notice = this.add.text(this.player.x, this.player.y - 50, 'KALAHKAN BOS TERLEBIH DAHULU!', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: 'bold',
      fill: '#f43f5e',
      stroke: '#0f172a',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.tweens.add({
      targets: notice,
      y: notice.y - 25,
      alpha: 0,
      duration: 1500,
      onComplete: () => notice.destroy()
    });
  }

  update() {
    if (this.isVictory || !this.player) return;

    const inputs = this.inputManager.getInputs();

    // Cek Pause
    if (inputs.pauseJustPressed) {
      this.pauseGame();
      return;
    }

    // Update Player
    this.player.update(inputs);

    // Update Cooldown Display pada HUD dan TouchControls
    if (this.player && this.player.skillSystem) {
      if (this.hud && this.hud.updateSkills) {
        this.hud.updateSkills(this.player.skillSystem);
      }
      if (this.touchControls && this.touchControls.updateCooldowns) {
        this.touchControls.updateCooldowns(this.player.skillSystem);
      }
    }

    // Update Ability UI & Indikator Mode Kebal secara real-time
    if (this.player && this.player.abilitySystem) {
      if (this.hud && this.hud.updateAbility) {
        this.hud.updateAbility(this.player.abilitySystem);
      }
      if (this.touchControls && this.touchControls.updateAbility) {
        this.touchControls.updateAbility(this.player.abilitySystem);
      }
    }
    if (this.hud && this.hud.updateInvincibilityBadge) {
      this.hud.updateInvincibilityBadge(StorageSystem.isInvincibilityEnabled());
    }

    // Update Seluruh Musuh
    this.enemies.getChildren().forEach(enemy => {
      if (enemy.active && enemy.update) {
        enemy.update(this.player);
      }
    });

    // Cek jika pemain jatuh ke jurang
    if (this.player.y > this.worldHeight + 40 && !this.player.isDead) {
      this.player.respawnAtCheckpoint();
      this.hud.updateHp(this.player.hp, this.player.maxHp);
    }
  }

  addScore(points) {
    this.score += points;
    this.hud.updateScore(this.score);
  }

  addCoins(amount = 1) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) return;
    this.coinsCollected += Math.floor(amount);
    if (this.hud && this.hud.updateCoins) {
      this.hud.updateCoins(this.coinsCollected);
    }
  }

  spawnPotion(x, y) {
    const pot = new Potion(this, x, y);
    this.potions.add(pot);
  }

  pauseGame() {
    if (this.scene.isActive('PauseScene')) return;
    AudioSystem.playClick();
    const levelInfo = LEVEL_DATA[this.levelId] || LEVEL_DATA[1];
    this.scene.pause();
    this.scene.launch('PauseScene', { 
      currentScene: 'GameScene', 
      levelId: this.levelId,
      themeKey: levelInfo.theme
    });
  }

  handleGameOver() {
    AudioSystem.stopBgm();
    // Simpan koin yang dikumpulkan dari musuh/petualangan tanpa duplikasi
    if (!this._coinsBanked && this.coinsCollected > 0) {
      this._coinsBanked = true;
      StorageSystem.addCoins(this.coinsCollected);
    }
    const levelInfo = LEVEL_DATA[this.levelId] || LEVEL_DATA[1];
    SceneManager.transitionTo(this, 'GameOverScene', {
      levelId: this.levelId,
      score: this.score,
      coins: this.coinsCollected,
      themeKey: levelInfo.theme
    }, 400);
  }

  handleVictory() {
    if (this.isVictory) return;
    this.isVictory = true;

    AudioSystem.playVictory();
    const levelInfo = LEVEL_DATA[this.levelId] || LEVEL_DATA[1];

    // Hitung rating bintang berdasarkan sisa HP & koin
    const hpRatio = this.player.hp / this.player.maxHp;
    let stars = 1;
    if (hpRatio >= 0.7 && this.coinsCollected >= 40) stars = 3;
    else if (hpRatio >= 0.4 || this.coinsCollected >= 20) stars = 2;

    const finalScore = this.score + (this.coinsCollected * 50) + Math.round(this.player.hp * 10);

    // Simpan progres & hadiah koin satu kali ke LocalStorage (cegah duplikasi)
    const coinsToRecord = this._coinsBanked ? 0 : this.coinsCollected;
    this._coinsBanked = true;
    const rewardInfo = StorageSystem.recordLevelVictory(this.levelId, finalScore, coinsToRecord, stars);

    this.time.delayedCall(800, () => {
      SceneManager.transitionTo(this, 'VictoryScene', {
        levelId: this.levelId,
        score: finalScore,
        coins: this.coinsCollected,
        levelBonus: rewardInfo.levelBonus,
        bossBonus: this.bossBonusEarned || 0,
        totalBalance: rewardInfo.totalCoins,
        stars: stars,
        themeKey: levelInfo.theme
      }, 400);
    });
  }

  shutdown() {
    // Pembersihan objek & timer saat berpindah atau merestart level
    if (this.envFX && this.envFX.destroy) this.envFX.destroy();
    if (this.time) this.time.removeAllEvents();
    if (this.tweens) this.tweens.killAll();
    if (this.player && this.player.attackHitbox) {
      this.player.attackHitbox.destroy();
    }
  }
}
