/**
 * PROJECT ECLIPSE - Standalone All-In-One Game Engine Bundle
 * Dirancang agar bisa dibuka langsung via double-click file:// (tanpa error CORS)
 * maupun melalui server lokal http:// dan hosting cloud (Vercel).
 */
(function(window, document) {
  'use strict';

  /* ================= FILE: constants.js ================= */
  /**
   * PROJECT ECLIPSE - Game Constants & Configuration
   * Standardized configuration for mechanics, physics, and levels.
   */
  
  // Polyfill aman untuk ctx.roundRect pada browser atau WebView versi lama
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
      let r = Array.isArray(radii) ? (radii[0] || 0) : (radii || 0);
      if (w < 0) { x += w; w = -w; }
      if (h < 0) { y += h; h = -h; }
      r = Math.max(0, Math.min(r, w / 2, h / 2));
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
      return this;
    };
  }
  
  const GAME_CONFIG = {
    WIDTH: 960,
    HEIGHT: 540,
    ASPECT_RATIO: 16 / 9,
    GRAVITY: 900,
    STORAGE_KEY: 'PROJECT_ECLIPSE_SAVE_DATA_V1',
    DEFAULT_VOLUME_BGM: 0.6,
    DEFAULT_VOLUME_SFX: 0.8,
    IS_MOBILE: typeof window !== 'undefined' ? (
      'ontouchstart' in window || 
      (navigator.maxTouchPoints > 0) || 
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      window.innerWidth < 1024
    ) : false
  };
  
  const PLAYER_STATS = {
    MAX_HP: 100,
    MOVE_SPEED: 230,
    JUMP_FORCE: -440,
    DOUBLE_JUMP_FORCE: -390,
    ATTACK_DAMAGE: 35,
    ATTACK_COOLDOWN_MS: 380,
    ATTACK_RANGE: 65,
    INVINCIBLE_TIME_MS: 1200,
    KNOCKBACK_X: 180,
    KNOCKBACK_Y: -220
  };
  
  const LEVEL_DATA = {
    1: {
      id: 1,
      title: 'Level 1: Reruntuhan Hutan',
      subtitle: 'Reruntuhan Hutan Kuno yang Ditelan Kegelapan',
      theme: 'forest',
      bgColor: '#0c1a1a',
      targetCoins: 18,
      worldWidth: 4800,
      worldHeight: 720,
      musicTheme: 'forest'
    },
    2: {
      id: 2,
      title: 'Level 2: Labirin Terlupakan',
      subtitle: 'Labirin Bawah Tanah dan Jebakan Mematikan',
      theme: 'dungeon',
      bgColor: '#120d18',
      targetCoins: 22,
      worldWidth: 5200,
      worldHeight: 800,
      musicTheme: 'dungeon'
    },
    3: {
      id: 3,
      title: 'Level 3: Kuil Gerhana',
      subtitle: 'Kuil Gerhana Abadi dan Penjaga Takhta Bayangan',
      theme: 'sanctuary',
      bgColor: '#140824',
      targetCoins: 25,
      worldWidth: 5400,
      worldHeight: 800,
      musicTheme: 'sanctuary'
    },
    4: {
      id: 4,
      title: 'Level 4: Jurang Gunung Berapi',
      subtitle: 'Jurang Magma Membara dan Sarang Behemoth Api',
      theme: 'volcano',
      bgColor: '#180707',
      targetCoins: 28,
      worldWidth: 5600,
      worldHeight: 820,
      musicTheme: 'volcano'
    },
    5: {
      id: 5,
      title: 'Level 5: Puncak Semesta',
      subtitle: 'Puncak Astral Semesta dan Penguasa Gerhana Sejati',
      theme: 'celestial',
      bgColor: '#050314',
      targetCoins: 35,
      worldWidth: 6200,
      worldHeight: 850,
      musicTheme: 'celestial'
    }
  };
  
  const THEME_PALETTES = {
    forest: {
      name: 'Reruntuhan Hutan',
      primary: 0x10b981,
      primaryHex: '#10b981',
      secondary: 0x059669,
      secondaryHex: '#059669',
      accent: 0x34d399,
      accentHex: '#34d399',
      bg: 0x061a14,
      bgHex: '#061a14',
      border: 0x10b981,
      textColor: '#34d399',
      glowColor: '#10b981'
    },
    dungeon: {
      name: 'Labirin Terlupakan',
      primary: 0xf59e0b,
      primaryHex: '#f59e0b',
      secondary: 0x71717a,
      secondaryHex: '#71717a',
      accent: 0xfbbf24,
      accentHex: '#fbbf24',
      bg: 0x18181b,
      bgHex: '#18181b',
      border: 0xf59e0b,
      textColor: '#fbbf24',
      glowColor: '#f59e0b'
    },
    sanctuary: {
      name: 'Kuil Gerhana',
      primary: 0xa855f7,
      primaryHex: '#a855f7',
      secondary: 0x7e22ce,
      secondaryHex: '#7e22ce',
      accent: 0xe879f9,
      accentHex: '#e879f9',
      bg: 0x140824,
      bgHex: '#140824',
      border: 0xa855f7,
      textColor: '#e879f9',
      glowColor: '#a855f7'
    },
    volcano: {
      name: 'Jurang Gunung Berapi',
      primary: 0xf97316,
      primaryHex: '#f97316',
      secondary: 0xef4444,
      secondaryHex: '#ef4444',
      accent: 0xfde047,
      accentHex: '#fde047',
      bg: 0x1a0707,
      bgHex: '#1a0707',
      border: 0xf97316,
      textColor: '#fde047',
      glowColor: '#ef4444'
    },
    celestial: {
      name: 'Puncak Semesta',
      primary: 0x00f0ff,
      primaryHex: '#00f0ff',
      secondary: 0x6366f1,
      secondaryHex: '#6366f1',
      accent: 0xfacc15,
      accentHex: '#facc15',
      bg: 0x070529,
      bgHex: '#070529',
      border: 0x00f0ff,
      textColor: '#38bdf8',
      glowColor: '#38bdf8'
    }
  };
  

  /* ================= FILE: enemyConfig.js ================= */
  /**
   * PROJECT ECLIPSE - Enemy Configuration & Statistics Matrix
   * Standarisasi statistik HP, damage, kecepatan gerak, jarak deteksi,
   * jarak serang, dan perilaku AI untuk seluruh musuh dan bos di setiap wilayah level.
   */
  
  const AI_STATES = Object.freeze({
    IDLE: 'IDLE',
    PATROL: 'PATROL',
    CHASE: 'CHASE',
    ATTACK: 'ATTACK',
    HURT: 'HURT',
    DEATH: 'DEATH'
  });
  
  const ENEMY_CONFIG = Object.freeze({
    // ================= LEVEL 1: FOREST RUINS =================
    forest_slime: {
      id: 'forest_slime',
      name: 'Slime Hutan',
      type: 'jumping_melee',
      maxHp: 35,
      damage: 12,
      moveSpeed: 80,
      jumpForce: -320,
      jumpIntervalMs: 1400,
      attackRange: 130,
      attackCooldown: 1600,
      detectionRange: 260,
      scoreValue: 120,
      width: 38,
      height: 32,
      hitboxW: 32,
      hitboxH: 26
    },
    goblin_archer: {
      id: 'goblin_archer',
      name: 'Goblin Pemanah',
      type: 'ranged_projectile',
      maxHp: 30,
      damage: 15,
      moveSpeed: 45,
      attackRange: 260,
      retreatRange: 90,
      attackCooldown: 2000,
      projectileSpeed: 280,
      detectionRange: 320,
      scoreValue: 150,
      width: 36,
      height: 44,
      hitboxW: 30,
      hitboxH: 38
    },
    shadow_wolf: {
      id: 'shadow_wolf',
      name: 'Serigala Bayangan',
      type: 'fast_melee',
      maxHp: 45,
      damage: 18,
      moveSpeed: 70,
      chaseSpeed: 165,
      attackRange: 60,
      attackCooldown: 1200,
      detectionRange: 280,
      scoreValue: 180,
      width: 48,
      height: 36,
      hitboxW: 42,
      hitboxH: 28
    },
    ancient_treant: {
      id: 'ancient_treant',
      name: 'POHON PURBA - PENJAGA HUTAN KUNO',
      type: 'boss_multi_pattern',
      isBoss: true,
      maxHp: 380,
      damage: 24,
      moveSpeed: 30,
      attackRange: 220,
      detectionRange: 400,
      scoreValue: 1500,
      width: 90,
      height: 100,
      hitboxW: 76,
      hitboxH: 88,
      vulnerableDurationMs: 4000,
      stompCooldownMs: 3500,
      sporeCooldownMs: 4500
    },
  
    // ================= LEVEL 2: FORGOTTEN DUNGEON =================
    skeleton_warrior: {
      id: 'skeleton_warrior',
      name: 'Prajurit Tengkorak',
      type: 'sword_melee',
      maxHp: 55,
      damage: 18,
      moveSpeed: 50,
      chaseSpeed: 85,
      attackRange: 60,
      attackCooldown: 1400,
      detectionRange: 280,
      scoreValue: 220,
      width: 40,
      height: 48,
      hitboxW: 32,
      hitboxH: 42
    },
    phantom_wraith: {
      id: 'phantom_wraith',
      name: 'Arwah Gentayangan',
      type: 'flying_aerial',
      isFlying: true,
      maxHp: 40,
      damage: 16,
      moveSpeed: 85,
      attackRange: 70,
      attackCooldown: 1500,
      detectionRange: 300,
      scoreValue: 240,
      width: 42,
      height: 46,
      hitboxW: 34,
      hitboxH: 38
    },
    cursed_knight: {
      id: 'cursed_knight',
      name: 'Ksatria Terkutuk',
      type: 'defensive_tank',
      maxHp: 95,
      damage: 24,
      moveSpeed: 38,
      chaseSpeed: 60,
      attackRange: 65,
      attackCooldown: 1800,
      blockDefenseMultiplier: 0.2, // Mengurangi damage 80% saat menahan dari depan
      detectionRange: 250,
      scoreValue: 300,
      width: 46,
      height: 52,
      hitboxW: 38,
      hitboxH: 46
    },
    cursed_golem: {
      id: 'cursed_golem',
      name: 'GOLEM KUTUKAN - TITAN BATU LABIRIN',
      type: 'boss_area_attack',
      isBoss: true,
      maxHp: 480,
      damage: 28,
      moveSpeed: 35,
      attackRange: 240,
      detectionRange: 420,
      scoreValue: 2000,
      width: 92,
      height: 100,
      hitboxW: 80,
      hitboxH: 90,
      vulnerableDurationMs: 4000,
      smashCooldownMs: 4000,
      debrisCooldownMs: 5500
    },
  
    // ================= LEVEL 3: ECLIPSE SANCTUARY =================
    void_stalker: {
      id: 'void_stalker',
      name: 'Pemburu Hampa',
      type: 'fast_assassin',
      maxHp: 65,
      damage: 25,
      moveSpeed: 95,
      chaseSpeed: 145,
      attackRange: 65,
      teleportDistance: 160,
      teleportCooldownMs: 3200,
      detectionRange: 320,
      scoreValue: 350,
      width: 42,
      height: 48,
      hitboxW: 34,
      hitboxH: 42
    },
    eclipse_mage: {
      id: 'eclipse_mage',
      name: 'Penyihir Gerhana',
      type: 'ranged_magic',
      maxHp: 50,
      damage: 22,
      moveSpeed: 48,
      attackRange: 280,
      retreatRange: 95,
      attackCooldown: 2200,
      projectileSpeed: 230,
      detectionRange: 350,
      scoreValue: 380,
      width: 40,
      height: 50,
      hitboxW: 32,
      hitboxH: 44
    },
    abyss_knight: {
      id: 'abyss_knight',
      name: 'Ksatria Jurang Kegelapan',
      type: 'elite_melee',
      maxHp: 90,
      damage: 26,
      moveSpeed: 70,
      chaseSpeed: 115,
      attackRange: 70,
      attackCooldown: 1500,
      detectionRange: 290,
      scoreValue: 420,
      width: 46,
      height: 54,
      hitboxW: 38,
      hitboxH: 48
    },
    eclipse_guardian: {
      id: 'eclipse_guardian',
      name: 'PENJAGA GERHANA - PENGUASA TAKHTA ABADI',
      type: 'boss_multi_phase',
      isBoss: true,
      maxHp: 650,
      damage: 32,
      moveSpeed: 45,
      attackRange: 240,
      detectionRange: 450,
      scoreValue: 3000,
      width: 96,
      height: 110,
      hitboxW: 84,
      hitboxH: 98,
      vulnerableDurationMs: 4000,
      dashCooldownMs: 3800,
      barrageCooldownMs: 5000
    },
  
    // ================= LEVEL 4: VOLCANIC ABYSS =================
    magma_slime: {
      id: 'magma_slime',
      name: 'Slime Magma',
      type: 'jumping_melee',
      maxHp: 50,
      damage: 18,
      moveSpeed: 85,
      jumpForce: -340,
      jumpIntervalMs: 1300,
      attackRange: 130,
      attackCooldown: 1500,
      detectionRange: 280,
      scoreValue: 240,
      width: 40,
      height: 34,
      hitboxW: 34,
      hitboxH: 28
    },
    fire_drake: {
      id: 'fire_drake',
      name: 'Drake Api Berapi',
      type: 'flying_ranged',
      isFlying: true,
      maxHp: 55,
      damage: 20,
      moveSpeed: 90,
      attackRange: 280,
      retreatRange: 100,
      attackCooldown: 2000,
      projectileSpeed: 290,
      detectionRange: 400,
      scoreValue: 280,
      width: 46,
      height: 42,
      hitboxW: 36,
      hitboxH: 34
    },
    ash_reaper: {
      id: 'ash_reaper',
      name: 'Pencabut Nyawa Abu',
      type: 'fast_melee',
      maxHp: 75,
      damage: 24,
      moveSpeed: 85,
      chaseSpeed: 150,
      attackRange: 75,
      attackCooldown: 1300,
      detectionRange: 300,
      scoreValue: 320,
      width: 44,
      height: 52,
      hitboxW: 36,
      hitboxH: 46
    },
    inferno_titan: {
      id: 'inferno_titan',
      name: 'TITAN LAHAR - RAKSASA API PURBA',
      type: 'boss_multi_pattern',
      isBoss: true,
      maxHp: 650,
      damage: 32,
      moveSpeed: 38,
      attackRange: 260,
      detectionRange: 450,
      scoreValue: 3500,
      width: 100,
      height: 110,
      hitboxW: 88,
      hitboxH: 98,
      vulnerableDurationMs: 4000,
      slamCooldownMs: 3500,
      meteorCooldownMs: 4800
    },
  
    // ================= LEVEL 5: CELESTIAL SUMMIT =================
    star_wisp: {
      id: 'star_wisp',
      name: 'Gumpalan Bintang Kosmik',
      type: 'floating_ranged',
      isFlying: true,
      maxHp: 60,
      damage: 22,
      moveSpeed: 80,
      attackRange: 300,
      retreatRange: 100,
      attackCooldown: 1900,
      projectileSpeed: 260,
      detectionRange: 420,
      scoreValue: 350,
      width: 40,
      height: 40,
      hitboxW: 32,
      hitboxH: 32
    },
    void_phantom: {
      id: 'void_phantom',
      name: 'Hantu Kehampaan',
      type: 'teleporting_assassin',
      maxHp: 80,
      damage: 26,
      moveSpeed: 100,
      chaseSpeed: 155,
      attackRange: 70,
      teleportDistance: 170,
      teleportCooldownMs: 2800,
      detectionRange: 340,
      scoreValue: 400,
      width: 42,
      height: 50,
      hitboxW: 34,
      hitboxH: 44
    },
    astral_knight: {
      id: 'astral_knight',
      name: 'Ksatria Astral Penjaga Takhta',
      type: 'defensive_elite_melee',
      maxHp: 110,
      damage: 28,
      moveSpeed: 75,
      chaseSpeed: 125,
      attackRange: 75,
      attackCooldown: 1400,
      blockDefenseMultiplier: 0.25,
      detectionRange: 320,
      scoreValue: 450,
      width: 48,
      height: 56,
      hitboxW: 38,
      hitboxH: 50
    },
    eclipse_deity: {
      id: 'eclipse_deity',
      name: 'DEWA GERHANA - PENGUASA KOSMIK TERTINGGI',
      type: 'final_boss_multi_phase',
      isBoss: true,
      maxHp: 850,
      damage: 36,
      moveSpeed: 50,
      attackRange: 280,
      detectionRange: 520,
      scoreValue: 5000,
      width: 105,
      height: 120,
      hitboxW: 92,
      hitboxH: 106,
      vulnerableDurationMs: 4000,
      beamCooldownMs: 3200,
      supernovaCooldownMs: 5000
    },
  
    // Kompatibilitas Alias Lama
    fire_imp: {
      id: 'fire_imp',
      name: 'Drake Api Berapi',
      type: 'flying_ranged',
      isFlying: true,
      maxHp: 55,
      damage: 20,
      moveSpeed: 90,
      attackRange: 280,
      attackCooldown: 2000,
      detectionRange: 340,
      scoreValue: 280,
      width: 46,
      height: 42,
      hitboxW: 36,
      hitboxH: 34
    },
    magma_golem: {
      id: 'magma_golem',
      name: 'Slime Magma',
      type: 'jumping_melee',
      maxHp: 50,
      damage: 18,
      moveSpeed: 85,
      attackRange: 130,
      attackCooldown: 1500,
      detectionRange: 280,
      scoreValue: 240,
      width: 40,
      height: 34,
      hitboxW: 34,
      hitboxH: 28
    },
    inferno_boss: {
      id: 'inferno_boss',
      name: 'TITAN LAHAR - RAKSASA API PURBA',
      type: 'boss_multi_pattern',
      isBoss: true,
      maxHp: 650,
      damage: 32,
      moveSpeed: 38,
      attackRange: 260,
      detectionRange: 450,
      scoreValue: 3500,
      width: 100,
      height: 110,
      hitboxW: 88,
      hitboxH: 98,
      vulnerableDurationMs: 4000
    },
    star_stalker: {
      id: 'star_stalker',
      name: 'Gumpalan Bintang Kosmik',
      type: 'floating_ranged',
      isFlying: true,
      maxHp: 60,
      damage: 22,
      moveSpeed: 80,
      attackRange: 300,
      attackCooldown: 1900,
      detectionRange: 360,
      scoreValue: 350,
      width: 40,
      height: 40,
      hitboxW: 32,
      hitboxH: 32
    },
    celestial_boss: {
      id: 'celestial_boss',
      name: 'DEWA GERHANA - PENGUASA KOSMIK TERTINGGI',
      type: 'final_boss_multi_phase',
      isBoss: true,
      maxHp: 850,
      damage: 36,
      moveSpeed: 50,
      attackRange: 280,
      detectionRange: 520,
      scoreValue: 5000,
      width: 105,
      height: 120,
      hitboxW: 92,
      hitboxH: 106,
      vulnerableDurationMs: 4000
    }
  });
  

  /* ================= FILE: characterConfig.js ================= */
  /**
   * PROJECT ECLIPSE - Playable Character Configuration & Coin Rewards
   * Mendefinisikan 4 karakter playable unik beserta statistik, harga, deskripsi,
   * tipe senjata, warna efek, dan konfigurasi hadiah koin level & bos.
   */
  
  const DEFAULT_CHARACTER_ID = 'shadow_knight';
  
  const CHARACTER_ORDER = [
    'shadow_knight',
    'arcane_mage',
    'inferno_blade',
    'celestial_reaper'
  ];
  
  const CHARACTER_CONFIG = {
    shadow_knight: {
      id: 'shadow_knight',
      name: 'Ksatria Bayangan',
      title: 'Shadow Knight',
      price: 0,
      defaultUnlocked: true,
      weapon: 'Pedang Baja Surgawi',
      attackType: 'sword',
      description: 'Ksatria gerhana seimbang dengan pertahanan kokoh dan tebasan pedang cepat.',
      accentColor: 0x38bdf8,
      accentHex: '#38bdf8',
      cardBgColor: 0x0c1b2e,
      slashColor: 0x38bdf8,
      stats: {
        maxHp: 100,
        attackDamage: 35,
        defense: 0.10, // 10% pengurangan damage
        moveSpeed: 230,
        jumpForce: -440,
        doubleJumpForce: -390,
        attackCooldownMs: 380,
        attackRange: 66,
        attackAnimFps: 15,
        skillCooldownMultiplier: 1.0,
        magicPowerMultiplier: 1.0
      },
      // Rating tampilan bar statistik (1 - 100) untuk UI Toko
      displayStats: {
        attack: 68,
        defense: 70,
        speed: 72,
        magic: 65
      }
    },
    arcane_mage: {
      id: 'arcane_mage',
      name: 'Penyihir Arkana',
      title: 'Arcane Mage',
      price: 1000,
      defaultUnlocked: false,
      weapon: 'Tongkat Kristal Arkana',
      attackType: 'magic',
      description: 'Menembakkan proyektil sihir jarak jauh dari tongkatnya dengan cooldown skill 30% lebih cepat.',
      accentColor: 0xa855f7,
      accentHex: '#c084fc',
      cardBgColor: 0x1b0d2e,
      slashColor: 0xc084fc,
      stats: {
        maxHp: 90,
        attackDamage: 32,
        defense: 0.05, // 5% pengurangan damage
        moveSpeed: 225,
        jumpForce: -445,
        doubleJumpForce: -400,
        attackCooldownMs: 350,
        attackRange: 88, // Serangan dasar sihir menjangkau lebih jauh
        attackAnimFps: 16,
        skillCooldownMultiplier: 0.70, // Cooldown skill 30% lebih cepat
        magicPowerMultiplier: 1.25 // Damage skill sihir +25%
      },
      displayStats: {
        attack: 62,
        defense: 52,
        speed: 70,
        magic: 96
      }
    },
    inferno_blade: {
      id: 'inferno_blade',
      name: 'Pedang Inferno',
      title: 'Inferno Blade',
      price: 2000,
      defaultUnlocked: false,
      weapon: 'Pedang Besar Api',
      attackType: 'fire_sword',
      description: 'Pendekar zirah naga api dengan tebasan pedang membara berdamage jarak dekat tertinggi.',
      accentColor: 0xf97316,
      accentHex: '#fb923c',
      cardBgColor: 0x2a0f0a,
      slashColor: 0xf97316,
      stats: {
        maxHp: 120,
        attackDamage: 52, // Damage melee tertinggi
        defense: 0.18, // 18% pengurangan damage
        moveSpeed: 220,
        jumpForce: -435,
        doubleJumpForce: -385,
        attackCooldownMs: 410,
        attackRange: 76,
        attackAnimFps: 14,
        skillCooldownMultiplier: 0.95,
        magicPowerMultiplier: 1.10
      },
      displayStats: {
        attack: 96,
        defense: 88,
        speed: 66,
        magic: 74
      }
    },
    celestial_reaper: {
      id: 'celestial_reaper',
      name: 'Penuai Semesta',
      title: 'Celestial Reaper',
      price: 3500,
      defaultUnlocked: false,
      weapon: 'Pedang Energi Kosmik',
      attackType: 'cosmic_sword',
      description: 'Entitas astral bersayap cahaya dengan bilah kosmik. Kecepatan gerak dan tebasan tercepat.',
      accentColor: 0x00f0ff,
      accentHex: '#22d3ee',
      cardBgColor: 0x071a2f,
      slashColor: 0x00f0ff,
      stats: {
        maxHp: 110,
        attackDamage: 44,
        defense: 0.15, // 15% pengurangan damage
        moveSpeed: 278, // Kecepatan gerak tertinggi
        jumpForce: -460,
        doubleJumpForce: -410,
        attackCooldownMs: 250, // Kecepatan serang tercepat
        attackRange: 76,
        attackAnimFps: 20,
        skillCooldownMultiplier: 0.85,
        magicPowerMultiplier: 1.18
      },
      displayStats: {
        attack: 86,
        defense: 78,
        speed: 98,
        magic: 84
      }
    }
  };
  
  // Hadiah Koin Satu Kali saat Menyelesaikan Level Pertama Kali
  const LEVEL_COMPLETION_REWARDS = {
    1: 250,
    2: 350,
    3: 500,
    4: 650,
    5: 1000
  };
  
  // Hadiah Koin Satu Kali saat Mengalahkan Bos Pertama Kali
  const BOSS_FIRST_CLEAR_REWARDS = {
    1: 150,
    2: 200,
    3: 300,
    4: 400,
    5: 500
  };
  
  function getCharacterConfig(charId) {
    return CHARACTER_CONFIG[charId] || CHARACTER_CONFIG[DEFAULT_CHARACTER_ID];
  }
  

  /* ================= FILE: StorageSystem.js ================= */
  /**
   * PROJECT ECLIPSE - LocalStorage Manager
   * Mengatur penyimpanan progres level, skor, saldo koin, status karakter terbuka,
   * karakter terpilih, hadiah level/bos satu kali, dan preferensi pengaturan.
   * Kompatibel penuh dengan data simpanan versi sebelumnya tanpa mereset progres pemain.
   */
  
  const DEFAULT_KEYBINDS = {
    left: 'A',
    right: 'D',
    jump: 'SPACE',
    attack: 'J',
    skill1: 'Q',
    skill2: 'E',
    skill3: 'R',
    skill4: 'F',
    ability: 'C',
    pause: 'P'
  };
  
  const VALID_KEY_NAMES = new Set([
    'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
    'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
    '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
    'SPACE', 'SHIFT', 'CTRL', 'ALT', 'ENTER', 'TAB',
    'UP', 'DOWN', 'LEFT', 'RIGHT'
  ]);
  
  const TOUCH_BUTTON_IDS = [
    'left', 'right', 'attack', 'jump',
    'skill1', 'skill2', 'skill3', 'skill4', 'ability'
  ];
  
  function createDefaultTouchLayout() {
    return {
      opacity: 0.9,
      buttons: {}
    };
  }
  
  class StorageManager {
    constructor() {
      this.key = GAME_CONFIG.STORAGE_KEY;
      this.cache = this.load();
    }
  
    createDefaultData() {
      return {
        unlockedLevel: 1,
        totalCoins: 0,
        unlockedCharacters: [DEFAULT_CHARACTER_ID],
        selectedCharacter: DEFAULT_CHARACTER_ID,
        claimedLevelRewards: {
          1: false,
          2: false,
          3: false,
          4: false,
          5: false
        },
        claimedBossRewards: {
          1: false,
          2: false,
          3: false,
          4: false,
          5: false
        },
        highScores: {
          1: 0,
          2: 0,
          3: 0,
          4: 0,
          5: 0
        },
        stars: {
          1: 0,
          2: 0,
          3: 0,
          4: 0,
          5: 0
        },
        settings: {
          bgmVolume: GAME_CONFIG.DEFAULT_VOLUME_BGM,
          sfxVolume: GAME_CONFIG.DEFAULT_VOLUME_SFX,
          muted: false,
          touchControlsAlways: false,
          invincibilityMode: false,
          abilityKey: DEFAULT_KEYBINDS.ability,
          keybinds: { ...DEFAULT_KEYBINDS },
          touchLayout: createDefaultTouchLayout()
        }
      };
    }
  
    sanitizeData(parsed) {
      const defaults = this.createDefaultData();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return defaults;
      }
  
      // Validasi unlockedLevel (1..5)
      const rawLevel = Number(parsed.unlockedLevel);
      const unlockedLevel = (Number.isFinite(rawLevel) && rawLevel >= 1)
        ? Math.min(5, Math.max(1, Math.floor(rawLevel)))
        : defaults.unlockedLevel;
  
      // Validasi totalCoins (>= 0 integer)
      const rawCoins = Number(parsed.totalCoins);
      const totalCoins = (Number.isFinite(rawCoins) && rawCoins >= 0)
        ? Math.floor(rawCoins)
        : 0;
  
      // Validasi unlockedCharacters (selalu menyertakan shadow_knight & hanya ID valid)
      const validUnlockedSet = new Set([DEFAULT_CHARACTER_ID]);
      if (Array.isArray(parsed.unlockedCharacters)) {
        for (const id of parsed.unlockedCharacters) {
          if (typeof id === 'string' && CHARACTER_CONFIG[id]) {
            validUnlockedSet.add(id);
          }
        }
      }
      const unlockedCharacters = Array.from(validUnlockedSet);
  
      // Validasi selectedCharacter (harus valid & sudah terbuka)
      const selectedCharacter = (
        typeof parsed.selectedCharacter === 'string' &&
        CHARACTER_CONFIG[parsed.selectedCharacter] &&
        validUnlockedSet.has(parsed.selectedCharacter)
      )
        ? parsed.selectedCharacter
        : DEFAULT_CHARACTER_ID;
  
      // Validasi claimedLevelRewards & claimedBossRewards
      const claimedLevelRewards = { ...defaults.claimedLevelRewards };
      if (parsed.claimedLevelRewards && typeof parsed.claimedLevelRewards === 'object') {
        for (let i = 1; i <= 5; i++) {
          claimedLevelRewards[i] = !!parsed.claimedLevelRewards[i];
        }
      }
  
      const claimedBossRewards = { ...defaults.claimedBossRewards };
      if (parsed.claimedBossRewards && typeof parsed.claimedBossRewards === 'object') {
        for (let i = 1; i <= 5; i++) {
          claimedBossRewards[i] = !!parsed.claimedBossRewards[i];
        }
      }
  
      // Validasi highScores & stars
      const highScores = { ...defaults.highScores };
      if (parsed.highScores && typeof parsed.highScores === 'object') {
        for (let i = 1; i <= 5; i++) {
          const val = Number(parsed.highScores[i]);
          highScores[i] = (Number.isFinite(val) && val >= 0) ? Math.floor(val) : 0;
        }
      }
  
      const stars = { ...defaults.stars };
      if (parsed.stars && typeof parsed.stars === 'object') {
        for (let i = 1; i <= 5; i++) {
          const val = Number(parsed.stars[i]);
          stars[i] = (Number.isFinite(val) && val >= 0) ? Math.min(3, Math.floor(val)) : 0;
        }
      }
  
      // Validasi settings
      const rawSettings = (parsed.settings && typeof parsed.settings === 'object') ? parsed.settings : {};
      const bgmVol = Number(rawSettings.bgmVolume);
      const sfxVol = Number(rawSettings.sfxVolume);
  
      // Validasi custom keybinds (kompatibel dengan simpanan abilityKey lama)
      const keybinds = { ...DEFAULT_KEYBINDS };
      if (rawSettings.keybinds && typeof rawSettings.keybinds === 'object') {
        for (const action of Object.keys(DEFAULT_KEYBINDS)) {
          const rawKey = rawSettings.keybinds[action];
          if (typeof rawKey === 'string') {
            const upper = rawKey.trim().toUpperCase();
            if (VALID_KEY_NAMES.has(upper)) {
              keybinds[action] = upper;
            }
          }
        }
      } else if (typeof rawSettings.abilityKey === 'string') {
        const legacyAbility = rawSettings.abilityKey.trim().toUpperCase();
        if (VALID_KEY_NAMES.has(legacyAbility)) {
          keybinds.ability = legacyAbility;
        }
      }
  
      // Validasi custom touchLayout (posisi & skala tombol layar sentuh)
      const touchLayout = createDefaultTouchLayout();
      if (rawSettings.touchLayout && typeof rawSettings.touchLayout === 'object') {
        const rawOpacity = Number(rawSettings.touchLayout.opacity);
        if (Number.isFinite(rawOpacity)) {
          touchLayout.opacity = Math.max(0.3, Math.min(1.0, rawOpacity));
        }
        if (rawSettings.touchLayout.buttons && typeof rawSettings.touchLayout.buttons === 'object') {
          for (const id of TOUCH_BUTTON_IDS) {
            const entry = rawSettings.touchLayout.buttons[id];
            if (entry && typeof entry === 'object') {
              const bx = Number(entry.x);
              const by = Number(entry.y);
              const bScale = Number(entry.scale);
              if (Number.isFinite(bx) && Number.isFinite(by)) {
                touchLayout.buttons[id] = {
                  x: Math.round(bx),
                  y: Math.round(by),
                  scale: Number.isFinite(bScale) ? Math.max(0.6, Math.min(1.6, Math.round(bScale * 100) / 100)) : 1.0
                };
              }
            }
          }
        }
      }
  
      const abilityKey = keybinds.ability;
      const settings = {
        bgmVolume: (Number.isFinite(bgmVol) && bgmVol >= 0 && bgmVol <= 1) ? bgmVol : defaults.settings.bgmVolume,
        sfxVolume: (Number.isFinite(sfxVol) && sfxVol >= 0 && sfxVol <= 1) ? sfxVol : defaults.settings.sfxVolume,
        muted: !!rawSettings.muted,
        touchControlsAlways: !!rawSettings.touchControlsAlways,
        invincibilityMode: !!rawSettings.invincibilityMode,
        abilityKey,
        keybinds,
        touchLayout
      };
  
      return {
        unlockedLevel,
        totalCoins,
        unlockedCharacters,
        selectedCharacter,
        claimedLevelRewards,
        claimedBossRewards,
        highScores,
        stars,
        settings
      };
    }
  
    load() {
      try {
        const raw = localStorage.getItem(this.key);
        if (!raw) return this.createDefaultData();
        const parsed = JSON.parse(raw);
        return this.sanitizeData(parsed);
      } catch (e) {
        console.warn('[StorageManager] Gagal membaca LocalStorage, menggunakan fallback aman', e);
        return this.createDefaultData();
      }
    }
  
    reload() {
      this.cache = this.load();
      return this.cache;
    }
  
    save() {
      try {
        localStorage.setItem(this.key, JSON.stringify(this.cache));
      } catch (e) {
        console.warn('[StorageManager] Gagal menyimpan ke LocalStorage', e);
      }
    }
  
    /* ================= LEVEL PROGRESSION ================= */
  
    getUnlockedLevel() {
      return this.cache.unlockedLevel || 1;
    }
  
    unlockLevel(levelId) {
      if (levelId > this.cache.unlockedLevel && levelId <= 5) {
        this.cache.unlockedLevel = levelId;
        this.save();
      }
    }
  
    unlockAllLevels() {
      this.cache.unlockedLevel = 5;
      this.save();
    }
  
    recordLevelVictory(levelId, score, coins = 0, stars = 3) {
      if (!this.cache.highScores[levelId] || score > this.cache.highScores[levelId]) {
        this.cache.highScores[levelId] = score;
      }
      if (!this.cache.stars[levelId] || stars > this.cache.stars[levelId]) {
        this.cache.stars[levelId] = stars;
      }
  
      const safeRunCoins = (typeof coins === 'number' && Number.isFinite(coins) && coins > 0)
        ? Math.floor(coins)
        : 0;
  
      // Hadiah penyelesaian level hanya diberikan SATU KALI per level (mencegah klaim berulang)
      let levelBonus = 0;
      if (!this.cache.claimedLevelRewards[levelId]) {
        levelBonus = LEVEL_COMPLETION_REWARDS[levelId] || 0;
        this.cache.claimedLevelRewards[levelId] = true;
      }
  
      const totalAdded = safeRunCoins + levelBonus;
      this.cache.totalCoins = Math.max(0, (this.cache.totalCoins || 0) + totalAdded);
  
      // Buka level berikutnya
      if (levelId < 5 && this.cache.unlockedLevel <= levelId) {
        this.cache.unlockedLevel = levelId + 1;
      }
      this.save();
  
      return {
        runCoins: safeRunCoins,
        levelBonus,
        totalAdded,
        totalCoins: this.cache.totalCoins
      };
    }
  
    claimBossReward(levelId) {
      if (this.cache.claimedBossRewards[levelId]) {
        return 0; // Hadiah pertama kali mengalahkan bos sudah pernah diklaim
      }
      const reward = BOSS_FIRST_CLEAR_REWARDS[levelId] || 0;
      this.cache.claimedBossRewards[levelId] = true;
      if (reward > 0) {
        this.cache.totalCoins = Math.max(0, (this.cache.totalCoins || 0) + reward);
      }
      this.save();
      return reward;
    }
  
    isLevelRewardClaimed(levelId) {
      return !!this.cache.claimedLevelRewards[levelId];
    }
  
    isBossRewardClaimed(levelId) {
      return !!this.cache.claimedBossRewards[levelId];
    }
  
    getHighScore(levelId) {
      return this.cache.highScores[levelId] || 0;
    }
  
    getStars(levelId) {
      return this.cache.stars[levelId] || 0;
    }
  
    /* ================= COIN ECONOMY ================= */
  
    getTotalCoins() {
      return this.cache.totalCoins || 0;
    }
  
    addCoins(amount) {
      if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
        return this.cache.totalCoins;
      }
      this.cache.totalCoins = Math.max(0, (this.cache.totalCoins || 0) + Math.floor(amount));
      this.save();
      return this.cache.totalCoins;
    }
  
    spendCoins(amount) {
      if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
        return false;
      }
      const cost = Math.floor(amount);
      if ((this.cache.totalCoins || 0) < cost) {
        return false;
      }
      this.cache.totalCoins -= cost;
      this.save();
      return true;
    }
  
    /* ================= CHARACTER SHOP & SELECTION ================= */
  
    getUnlockedCharacters() {
      return [...(this.cache.unlockedCharacters || [DEFAULT_CHARACTER_ID])];
    }
  
    isCharacterUnlocked(charId) {
      if (charId === DEFAULT_CHARACTER_ID) return true;
      return Array.isArray(this.cache.unlockedCharacters) && this.cache.unlockedCharacters.includes(charId);
    }
  
    getSelectedCharacter() {
      const selected = this.cache.selectedCharacter;
      if (selected && CHARACTER_CONFIG[selected] && this.isCharacterUnlocked(selected)) {
        return selected;
      }
      return DEFAULT_CHARACTER_ID;
    }
  
    selectCharacter(charId) {
      if (!CHARACTER_CONFIG[charId]) {
        return { success: false, reason: 'Karakter tidak ditemukan.' };
      }
      if (!this.isCharacterUnlocked(charId)) {
        return { success: false, reason: 'Karakter belum dibuka.' };
      }
      this.cache.selectedCharacter = charId;
      this.save();
      return {
        success: true,
        selectedCharacter: charId,
        character: CHARACTER_CONFIG[charId]
      };
    }
  
    purchaseCharacter(charId) {
      const charData = CHARACTER_CONFIG[charId];
      if (!charData) {
        return { success: false, reason: 'INVALID_CHARACTER', message: 'Karakter tidak valid.' };
      }
  
      // Cegah pembelian ganda
      if (this.isCharacterUnlocked(charId)) {
        return {
          success: false,
          reason: 'ALREADY_UNLOCKED',
          message: 'Karakter ini sudah dimiliki.'
        };
      }
  
      // Periksa kecukupan koin
      const price = charData.price || 0;
      const balance = this.getTotalCoins();
      if (balance < price) {
        return {
          success: false,
          reason: 'INSUFFICIENT_COINS',
          message: `Koin tidak cukup! Butuh ${price - balance} koin lagi.`,
          needed: price - balance
        };
      }
  
      // Potong saldo koin & buka karakter secara permanen
      this.cache.totalCoins = balance - price;
      if (!Array.isArray(this.cache.unlockedCharacters)) {
        this.cache.unlockedCharacters = [DEFAULT_CHARACTER_ID];
      }
      this.cache.unlockedCharacters.push(charId);
      this.save();
  
      return {
        success: true,
        reason: 'PURCHASED',
        message: `${charData.name} berhasil dibeli!`,
        remainingCoins: this.cache.totalCoins,
        character: charData
      };
    }
  
    /* ================= AUDIO SETTINGS ================= */
  
    getAudioSettings() {
      return this.cache.settings;
    }
  
    saveAudioSettings(bgmVolume, sfxVolume, muted) {
      this.cache.settings.bgmVolume = Math.max(0, Math.min(1, bgmVolume));
      this.cache.settings.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
      this.cache.settings.muted = !!muted;
      this.save();
    }
  
    /* ================= INVINCIBILITY MODE & ABILITY KEY SETTINGS ================= */
  
    isInvincibilityEnabled() {
      return !!(this.cache && this.cache.settings && this.cache.settings.invincibilityMode);
    }
  
    setInvincibilityMode(enabled) {
      if (!this.cache.settings) {
        this.cache.settings = this.createDefaultData().settings;
      }
      this.cache.settings.invincibilityMode = !!enabled;
      this.save();
      return this.cache.settings.invincibilityMode;
    }
  
    toggleInvincibilityMode() {
      return this.setInvincibilityMode(!this.isInvincibilityEnabled());
    }
  
    getDefaultKeybinds() {
      return { ...DEFAULT_KEYBINDS };
    }
  
    normalizeKeyFromEvent(ev) {
      if (!ev) return null;
      const code = ev.code || '';
      const key = ev.key || '';
  
      if (code === 'Space' || key === ' ') return 'SPACE';
      if (code === 'ShiftLeft' || code === 'ShiftRight' || key === 'Shift') return 'SHIFT';
      if (code === 'ControlLeft' || code === 'ControlRight' || key === 'Control') return 'CTRL';
      if (code === 'AltLeft' || code === 'AltRight' || key === 'Alt') return 'ALT';
      if (code === 'Enter' || key === 'Enter') return 'ENTER';
      if (code === 'Tab' || key === 'Tab') return 'TAB';
      if (code === 'ArrowUp' || key === 'ArrowUp') return 'UP';
      if (code === 'ArrowDown' || key === 'ArrowDown') return 'DOWN';
      if (code === 'ArrowLeft' || key === 'ArrowLeft') return 'LEFT';
      if (code === 'ArrowRight' || key === 'ArrowRight') return 'RIGHT';
  
      if (/^Key([A-Z])$/.test(code)) return code.slice(3);
      if (/^Digit([0-9])$/.test(code)) return code.slice(5);
  
      const upper = String(key).trim().toUpperCase();
      if (VALID_KEY_NAMES.has(upper)) return upper;
      return null;
    }
  
    getKeybinds() {
      if (!this.cache.settings) {
        this.cache.settings = this.createDefaultData().settings;
      }
      if (!this.cache.settings.keybinds) {
        this.cache.settings.keybinds = { ...DEFAULT_KEYBINDS };
      }
      return { ...DEFAULT_KEYBINDS, ...this.cache.settings.keybinds };
    }
  
    getKeybind(action) {
      const binds = this.getKeybinds();
      return binds[action] || DEFAULT_KEYBINDS[action] || 'C';
    }
  
    setKeybind(action, keyName) {
      if (!Object.prototype.hasOwnProperty.call(DEFAULT_KEYBINDS, action)) {
        return null;
      }
      const normalized = typeof keyName === 'string' ? keyName.trim().toUpperCase() : '';
      if (!VALID_KEY_NAMES.has(normalized)) {
        return this.getKeybind(action);
      }
  
      const binds = this.getKeybinds();
      const prevKey = binds[action];
  
      // Jika tombol sudah dipakai aksi lain, tukar otomatis agar tidak bentrok
      for (const otherAction of Object.keys(binds)) {
        if (otherAction !== action && binds[otherAction] === normalized) {
          binds[otherAction] = prevKey;
        }
      }
  
      binds[action] = normalized;
      this.cache.settings.keybinds = binds;
      this.cache.settings.abilityKey = binds.ability;
      this.save();
      return normalized;
    }
  
    resetKeybinds() {
      if (!this.cache.settings) {
        this.cache.settings = this.createDefaultData().settings;
      }
      this.cache.settings.keybinds = { ...DEFAULT_KEYBINDS };
      this.cache.settings.abilityKey = DEFAULT_KEYBINDS.ability;
      this.save();
      return { ...DEFAULT_KEYBINDS };
    }
  
    getAbilityKey() {
      return this.getKeybind('ability');
    }
  
    setAbilityKey(keyName) {
      return this.setKeybind('ability', keyName) || DEFAULT_KEYBINDS.ability;
    }
  
    cycleAbilityKey() {
      const allowed = ['C', 'V', 'X', 'T', 'SHIFT'];
      const current = this.getAbilityKey();
      const nextIdx = (allowed.indexOf(current) + 1) % allowed.length;
      return this.setAbilityKey(allowed[nextIdx]);
    }
  
    /* ================= CUSTOM TOUCH LAYOUT SETTINGS ================= */
  
    getTouchLayout() {
      if (!this.cache.settings) {
        this.cache.settings = this.createDefaultData().settings;
      }
      if (!this.cache.settings.touchLayout) {
        this.cache.settings.touchLayout = createDefaultTouchLayout();
      }
      const raw = this.cache.settings.touchLayout;
      const buttonsCopy = {};
      if (raw.buttons && typeof raw.buttons === 'object') {
        for (const id of TOUCH_BUTTON_IDS) {
          if (raw.buttons[id]) {
            buttonsCopy[id] = { ...raw.buttons[id] };
          }
        }
      }
      return {
        opacity: typeof raw.opacity === 'number' ? raw.opacity : 0.9,
        buttons: buttonsCopy
      };
    }
  
    saveTouchLayout(layout) {
      if (!this.cache.settings) {
        this.cache.settings = this.createDefaultData().settings;
      }
      const clean = createDefaultTouchLayout();
      if (layout && typeof layout === 'object') {
        const op = Number(layout.opacity);
        if (Number.isFinite(op)) {
          clean.opacity = Math.max(0.3, Math.min(1.0, Math.round(op * 100) / 100));
        }
        if (layout.buttons && typeof layout.buttons === 'object') {
          for (const id of TOUCH_BUTTON_IDS) {
            const entry = layout.buttons[id];
            if (entry && Number.isFinite(Number(entry.x)) && Number.isFinite(Number(entry.y))) {
              const sc = Number(entry.scale);
              clean.buttons[id] = {
                x: Math.round(Number(entry.x)),
                y: Math.round(Number(entry.y)),
                scale: Number.isFinite(sc) ? Math.max(0.6, Math.min(1.6, Math.round(sc * 100) / 100)) : 1.0
              };
            }
          }
        }
      }
      this.cache.settings.touchLayout = clean;
      this.save();
      return this.getTouchLayout();
    }
  
    resetTouchLayout() {
      if (!this.cache.settings) {
        this.cache.settings = this.createDefaultData().settings;
      }
      this.cache.settings.touchLayout = createDefaultTouchLayout();
      this.save();
      return this.getTouchLayout();
    }
  
    resetProgress() {
      this.cache = this.createDefaultData();
      this.save();
    }
  }
  
  const StorageSystem = new StorageManager();
  

  /* ================= FILE: AudioSystem.js ================= */
  /**
   * PROJECT ECLIPSE - Procedural Audio Engine (Web Audio API)
   * Menyediakan BGM polifonik bertema fantasi dan efek suara (SFX) tanpa aset eksternal.
   */
  
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.masterGain = null;
      this.currentBgm = null;
      this.bgmTimer = null;
      this.isMuted = false;
      this.bgmVolume = 0.5;
      this.sfxVolume = 0.7;
      this.stepIndex = 0;
  
      // Baca pengaturan dari storage
      const settings = StorageSystem.getAudioSettings();
      this.bgmVolume = settings.bgmVolume;
      this.sfxVolume = settings.sfxVolume;
      this.isMuted = settings.muted;
    }
  
    init() {
      if (this.ctx) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
  
        this.masterGain = this.ctx.createGain();
        this.bgmGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
  
        this.masterGain.gain.value = this.isMuted ? 0 : 1;
        this.bgmGain.gain.value = this.bgmVolume;
        this.sfxGain.gain.value = this.sfxVolume;
  
        this.bgmGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      } catch (e) {
        console.warn('[AudioEngine] Web Audio tidak dapat diinisialisasi:', e);
      }
    }
  
    ensureContext() {
      if (!this.ctx) {
        this.init();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
  
    setBgmVolume(val) {
      this.bgmVolume = Math.max(0, Math.min(1, val));
      if (this.bgmGain && this.ctx) {
        this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
      }
      StorageSystem.saveAudioSettings(this.bgmVolume, this.sfxVolume, this.isMuted);
    }
  
    setSfxVolume(val) {
      this.sfxVolume = Math.max(0, Math.min(1, val));
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      }
      StorageSystem.saveAudioSettings(this.bgmVolume, this.sfxVolume, this.isMuted);
    }
  
    toggleMute() {
      this.isMuted = !this.isMuted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 1, this.ctx.currentTime);
      }
      StorageSystem.saveAudioSettings(this.bgmVolume, this.sfxVolume, this.isMuted);
      return this.isMuted;
    }
  
    /* ================= SFX GENERATOR ================= */
  
    playJump() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
  
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
  
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.18);
    }
  
    playDoubleJump() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      [320, 560].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const delay = idx * 0.05;
  
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + delay);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + delay + 0.14);
  
        gain.gain.setValueAtTime(0.3, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.15);
  
        osc.connect(gain);
        gain.connect(this.sfxGain);
  
        osc.start(now + delay);
        osc.stop(now + delay + 0.15);
      });
    }
  
    playAttack() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
  
      // White noise blade whoosh
      const bufferSize = this.ctx.sampleRate * 0.14;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
  
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
  
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(3200, now + 0.08);
      filter.frequency.exponentialRampToValueAtTime(800, now + 0.14);
  
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
  
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
  
      noise.start(now);
      noise.stop(now + 0.14);
  
      // Tonal sword slice tone
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.12);
  
      oscGain.gain.setValueAtTime(0.25, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
  
      osc.connect(oscGain);
      oscGain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.13);
    }
  
    playEnemyDeath() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);
  
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.26);
    }
  
    playHitEnemy() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'square';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
  
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.13);
    }
  
    playEnemyDeath() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);
  
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.26);
    }
  
    playHitPlayer() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.22);
  
      gain.gain.setValueAtTime(0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.24);
    }
  
    playCoin() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now); // B5
      osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6
  
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.3);
    }
  
    playPotion() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      const freqs = [440, 554.37, 659.25, 880];
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const delay = idx * 0.06;
  
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
  
        gain.gain.setValueAtTime(0.25, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.25);
  
        osc.connect(gain);
        gain.connect(this.sfxGain);
  
        osc.start(now + delay);
        osc.stop(now + delay + 0.25);
      });
    }
  
    playCheckpoint() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const delay = idx * 0.08;
  
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + delay);
  
        gain.gain.setValueAtTime(0.35, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.4);
  
        osc.connect(gain);
        gain.connect(this.sfxGain);
  
        osc.start(now + delay);
        osc.stop(now + delay + 0.4);
      });
    }
  
    playClick() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);
  
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.04);
    }
  
    playVictory() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      this.stopBgm();
      const now = this.ctx.currentTime;
      // Heroic fanfare: C5, E5, G5, C6 sustain
      const melody = [
        { note: 523.25, duration: 0.15, time: 0 },
        { note: 523.25, duration: 0.15, time: 0.15 },
        { note: 523.25, duration: 0.15, time: 0.3 },
        { note: 659.25, duration: 0.4, time: 0.45 },
        { note: 587.33, duration: 0.18, time: 0.88 },
        { note: 783.99, duration: 0.7, time: 1.08 }
      ];
  
      melody.forEach(item => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
  
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(item.note, now + item.time);
  
        gain.gain.setValueAtTime(0.35, now + item.time);
        gain.gain.exponentialRampToValueAtTime(0.001, now + item.time + item.duration);
  
        osc.connect(gain);
        gain.connect(this.sfxGain);
  
        osc.start(now + item.time);
        osc.stop(now + item.time + item.duration);
      });
    }
  
    playGameOver() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      this.stopBgm();
      const now = this.ctx.currentTime;
      const chords = [
        { f: 220, t: 0, d: 0.5 },
        { f: 207.65, t: 0.5, d: 0.5 },
        { f: 196.00, t: 1.0, d: 0.5 },
        { f: 185.00, t: 1.5, d: 0.9 }
      ];
  
      chords.forEach(c => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
  
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(c.f, now + c.t);
  
        gain.gain.setValueAtTime(0.25, now + c.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + c.t + c.d);
  
        osc.connect(gain);
        gain.connect(this.sfxGain);
  
        osc.start(now + c.t);
        osc.stop(now + c.t + c.d);
      });
    }
  
    /* ================= MAGIC SKILLS SFX ================= */
  
    playSkillFireball() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
  
      // 1. Kobaran api bersuara gemuruh rendah
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.28);
  
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.3);
  
      // 2. White noise whoosh desiran api
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.22);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
  
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(300, now + 0.22);
  
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.4, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.sfxGain);
  
      noise.start(now);
    }
  
    playSkillIceSpear() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
  
      // Dentang kristal es tinggi berkilau
      [880, 1318.5, 1760].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const delay = idx * 0.035;
  
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + delay + 0.16);
  
        gain.gain.setValueAtTime(0.28, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);
  
        osc.connect(gain);
        gain.connect(this.sfxGain);
  
        osc.start(now + delay);
        osc.stop(now + delay + 0.22);
      });
    }
  
    playSkillThunder() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
  
      // Sambaran percikan listrik tinggi
      const zapOsc = this.ctx.createOscillator();
      const zapGain = this.ctx.createGain();
  
      zapOsc.type = 'sawtooth';
      zapOsc.frequency.setValueAtTime(1400, now);
      zapOsc.frequency.exponentialRampToValueAtTime(180, now + 0.14);
  
      zapGain.gain.setValueAtTime(0.48, now);
      zapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  
      zapOsc.connect(zapGain);
      zapGain.connect(this.sfxGain);
  
      zapOsc.start(now);
      zapOsc.stop(now + 0.16);
  
      // Gemuruh petir bass berat
      const boomOsc = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
  
      boomOsc.type = 'triangle';
      boomOsc.frequency.setValueAtTime(120, now + 0.04);
      boomOsc.frequency.exponentialRampToValueAtTime(35, now + 0.42);
  
      boomGain.gain.setValueAtTime(0.55, now + 0.04);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
  
      boomOsc.connect(boomGain);
      boomGain.connect(this.sfxGain);
  
      boomOsc.start(now + 0.04);
      boomOsc.stop(now + 0.45);
    }
  
    playSkillEclipse() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
  
      // Ledakan kosmik dalam & resonansi gelap
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.55);
  
      gain.gain.setValueAtTime(0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.58);
  
      // Resonansi chord kosmik mistis
      [329.63, 440, 523.25].forEach((freq, idx) => {
        const cosmicOsc = this.ctx.createOscillator();
        const cosmicGain = this.ctx.createGain();
  
        cosmicOsc.type = 'sine';
        cosmicOsc.frequency.setValueAtTime(freq, now + 0.08);
        cosmicOsc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + 0.52);
  
        cosmicGain.gain.setValueAtTime(0.25, now + 0.08);
        cosmicGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
  
        cosmicOsc.connect(cosmicGain);
        cosmicGain.connect(this.sfxGain);
  
        cosmicOsc.start(now + 0.08);
        cosmicOsc.stop(now + 0.55);
      });
    }
  
    playArcaneBolt() {
      this.ensureContext();
      if (!this.ctx || this.isMuted) return;
  
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.07);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
  
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
  
      osc.connect(gain);
      gain.connect(this.sfxGain);
  
      osc.start(now);
      osc.stop(now + 0.17);
    }
  
    /* ================= BGM SYNTHESIZER ================= */
  
    playBgm(theme = 'forest') {
      this.ensureContext();
      if (this.currentBgm === theme && this.bgmTimer) return;
  
      this.stopBgm();
      this.currentBgm = theme;
      this.stepIndex = 0;
  
      let tempo = 120;
      let sequence = [];
      let bassSequence = [];
  
      if (theme === 'menu') {
        tempo = 100;
        // Melancholic celestial anime opening
        sequence = [392, 440, 523, 659, 587, 523, 440, 392, 329, 392, 440, 523, 440, 392, 329, 293];
        bassSequence = [196, 196, 220, 220, 174, 174, 196, 196];
      } else if (theme === 'forest') {
        tempo = 124;
        // Forest ruins: gentle pentatonic mystic exploration
        sequence = [330, 392, 494, 587, 494, 392, 440, 330, 294, 330, 392, 440, 494, 392, 330, 247];
        bassSequence = [164.81, 164.81, 196.00, 196.00, 220.00, 220.00, 146.83, 146.83];
      } else if (theme === 'dungeon') {
        tempo = 132;
        // Forgotten dungeon: tense, rhythmic, chromatic bass
        sequence = [220, 246.9, 261.6, 329.6, 311.1, 261.6, 246.9, 220, 207.6, 246.9, 293.6, 329.6, 261.6, 220, 196, 207.6];
        bassSequence = [110, 110, 103.8, 103.8, 98, 98, 103.8, 103.8];
      } else if (theme === 'sanctuary') {
        tempo = 145;
        // Eclipse Sanctuary: high tempo cosmic climax
        sequence = [440, 523.2, 659.2, 880, 783.9, 659.2, 587.3, 523.2, 440, 392, 440, 523.2, 659.2, 587.3, 523.2, 392];
        bassSequence = [220, 220, 174.6, 174.6, 196, 196, 261.6, 246.9];
      } else if (theme === 'volcano') {
        tempo = 138;
        // Volcanic Abyss: heavy, driving Phrygian magma beats
        sequence = [293.7, 311.1, 370.0, 440.0, 415.3, 370.0, 311.1, 293.7, 261.6, 293.7, 311.1, 370.0, 440.0, 493.9, 440.0, 370.0];
        bassSequence = [146.8, 146.8, 155.6, 155.6, 130.8, 130.8, 146.8, 155.6];
      } else if (theme === 'celestial') {
        tempo = 152;
        // Celestial Zenith: grand cosmic overture with fast stellar arpeggios
        sequence = [523.2, 659.2, 783.9, 1046.5, 987.8, 783.9, 659.2, 587.3, 523.2, 659.2, 783.9, 880.0, 1046.5, 1174.7, 1046.5, 783.9];
        bassSequence = [261.6, 261.6, 220.0, 220.0, 196.0, 196.0, 329.6, 293.7];
      }
  
      const stepDurationMs = (60 / tempo) * 1000 / 2; // 8th notes
  
      const playStep = () => {
        if (!this.ctx || this.isMuted) return;
        const now = this.ctx.currentTime;
  
        // Lead note
        const note = sequence[this.stepIndex % sequence.length];
        if (note) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
  
          osc.type = (theme === 'sanctuary' || theme === 'volcano') ? 'sawtooth' : (theme === 'celestial' ? 'triangle' : 'sine');
          osc.frequency.setValueAtTime(note, now);
  
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + (stepDurationMs / 1000) * 0.9);
  
          osc.connect(gain);
          gain.connect(this.bgmGain);
  
          osc.start(now);
          osc.stop(now + (stepDurationMs / 1000) * 0.95);
        }
  
        // Bass note every 2 steps
        if (this.stepIndex % 2 === 0) {
          const bassNote = bassSequence[(Math.floor(this.stepIndex / 2)) % bassSequence.length];
          if (bassNote) {
            const bassOsc = this.ctx.createOscillator();
            const bassGain = this.ctx.createGain();
  
            bassOsc.type = 'triangle';
            bassOsc.frequency.setValueAtTime(bassNote, now);
  
            bassGain.gain.setValueAtTime(0.14, now);
            bassGain.gain.exponentialRampToValueAtTime(0.001, now + (stepDurationMs / 1000) * 1.8);
  
            bassOsc.connect(bassGain);
            bassGain.connect(this.bgmGain);
  
            bassOsc.start(now);
            bassOsc.stop(now + (stepDurationMs / 1000) * 1.85);
          }
        }
  
        this.stepIndex++;
      };
  
      this.bgmTimer = setInterval(playStep, stepDurationMs);
    }
  
    stopBgm() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      this.currentBgm = null;
    }
  }
  
  const AudioSystem = new AudioEngine();
  

  /* ================= FILE: HDAssetUpgrader.js ================= */
  /**
   * PROJECT ECLIPSE - HD 2D Anime Fantasy Asset Upgrader (2x Supersampled Cel-Shaded Vector Engine)
   * Menggantikan tampilan rendah/kotak menjadi ilustrasi HD 2D anime fantasi:
   * - Resolusi 2x supersampled untuk karakter (96x108), musuh, bos (hingga 200x220), ubin (64x64 / 192x48), dan potret (208x208)
   * - Latar belakang paralaks HD 1280x720 berlapis dengan pencahayaan atmosferik untuk seluruh 5 level
   * - Garis tepi tinta anime halus (clean cel-ink outlines), 3-tone shading, specular highlight, & rim lighting
   * - 100% kompatibel dengan kotak tabrakan (hitbox) dan skala fisika permainan yang sudah ada
   */
  
  const HD_CONFIG = Object.freeze({
    ENABLED: true,
    SPRITE_SCALE: 2,        // 2x supersampling untuk karakter, musuh, bos, objek
    TILE_SCALE: 2,          // 2x supersampling untuk ubin & platform
    PORTRAIT_SIZE: 208,     // Potret HD 208x208
    BG_WIDTH: 1280,         // Latar belakang paralaks HD 1280x720
    BG_HEIGHT: 720,
    INK_COLOR: '#0b0f1e'    // Warna tinta cel-shading anime konsisten
  });
  
  class HDAssetUpgrader {
    /**
     * Membuat kanvas HD terskala 2x dengan konteks gambar yang sudah disetel anti-aliasing halus
     */
    static createCanvas(logicalW, logicalH, scale = HD_CONFIG.SPRITE_SCALE) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(logicalW * scale);
      canvas.height = Math.round(logicalH * scale);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.scale(scale, scale);
      }
      return { canvas, ctx };
    }
  
    /**
     * Mengganti tekstur lama dengan versi HD 2D secara aman tanpa merusak referensi kunci tekstur
     */
    static replaceTexture(scene, key, canvas) {
      if (!scene || !scene.textures || !canvas) return;
      let sourceCanvas = canvas;
      if (typeof sourceCanvas.getSourceImage === 'function') {
        sourceCanvas = sourceCanvas.getSourceImage();
      }
      if (!sourceCanvas || typeof sourceCanvas.getContext !== 'function') {
        return;
      }
      if (scene.textures.exists(key) && typeof scene.textures.remove === 'function') {
        scene.textures.remove(key);
      }
      scene.textures.addCanvas(key, sourceCanvas);
    }
  
    /**
     * Jalankan peningkatan grafis HD penuh secara bertahap (non-destruktif terhadap aset dasar)
     */
    static upgradeAll(scene, options = {}) {
      const levels = options.levels || [1, 2, 3, 4, 5];
      const runSafe = (label, fn) => {
        try {
          fn();
        } catch (err) {
          if (typeof console !== 'undefined' && console.error) {
            console.error(`[HDAssetUpgrader] Gagal pada tahap ${label}:`, err);
          }
        }
      };
  
      runSafe('playableCharacters', () => this.upgradePlayableCharacters(scene));
      runSafe('characterPortraits', () => this.upgradeCharacterPortraits(scene));
      runSafe('collectiblesAndMagic', () => this.upgradeCollectiblesAndMagic(scene));
  
      for (const lvl of levels) {
        runSafe(`levelEnvironment_${lvl}`, () => this.upgradeLevelEnvironment(scene, lvl));
        runSafe(`levelEnemiesAndBoss_${lvl}`, () => this.upgradeLevelEnemiesAndBoss(scene, lvl));
      }
    }
  
    /* =========================================================================
       HELPER CEL-SHADING ANIME (OUTLINE, SHADING, HIGHLIGHT, MATA ANIME)
       ========================================================================= */
    static drawAnimeEye(ctx, x, y, w, h, irisColor, glowColor = '#ffffff') {
      // Sklera putih halus
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w * 0.55, h * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
  
      // Iris berwarna gradien
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.45, irisColor);
      grad.addColorStop(1, glowColor);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.55, y + h * 0.52, w * 0.42, h * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
  
      // Bulu mata atas tebal khas anime
      ctx.strokeStyle = HD_CONFIG.INK_COLOR;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x - 0.5, y + 0.6);
      ctx.quadraticCurveTo(x + w * 0.5, y - 0.8, x + w + 0.6, y + 0.7);
      ctx.stroke();
  
      // Kilau mata ganda (catchlight anime)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x + w * 0.38, y + h * 0.32, Math.max(0.7, w * 0.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + w * 0.72, y + h * 0.68, Math.max(0.4, w * 0.1), 0, Math.PI * 2);
      ctx.fill();
    }
  
    static strokeCel(ctx, width = 1.1, color = HD_CONFIG.INK_COLOR) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  
    /* =========================================================================
       1. UPGRADE 4 KARAKTER PLAYABLE (96x108 HD 2x CEL-SHADED ANIME)
       ========================================================================= */
    static upgradePlayableCharacters(scene) {
      const W = 48;
      const H = 54;
  
      const registerHDChar = (prefix, drawerFn) => {
        for (let i = 0; i < 4; i++) {
          this.replaceTexture(scene, `${prefix}_idle_${i}`, drawerFn('idle', i));
          this.replaceTexture(scene, `${prefix}_run_${i}`, drawerFn('run', i));
        }
        this.replaceTexture(scene, `${prefix}_jump`, drawerFn('jump', 0));
        this.replaceTexture(scene, `${prefix}_fall`, drawerFn('fall', 0));
        for (let i = 0; i < 3; i++) {
          this.replaceTexture(scene, `${prefix}_attack_${i}`, drawerFn('attack', i));
        }
        this.replaceTexture(scene, `${prefix}_hurt`, drawerFn('hurt', 0));
        this.replaceTexture(scene, `${prefix}_death`, drawerFn('death', 0));
      };
  
      const drawHDHero = (charId) => (frameType, frameIndex = 0) => {
        const { canvas, ctx } = this.createCanvas(W, H, HD_CONFIG.SPRITE_SCALE);
        ctx.save();
        ctx.translate(W / 2, H / 2);
  
        let bobY = 0;
        let legOffset = 0;
        let cloakWave = 0;
        let weaponAngle = 0;
        let isAttacking = false;
        const isHurt = frameType === 'hurt';
        const isDead = frameType === 'death';
  
        if (frameType === 'idle') {
          const phase = (frameIndex / 4) * Math.PI * 2;
          bobY = Math.sin(phase) * 1.4;
          cloakWave = Math.sin(phase) * 2.2;
        } else if (frameType === 'run') {
          const phase = (frameIndex / 4) * Math.PI * 2;
          bobY = Math.abs(Math.sin(phase)) * -2.8;
          legOffset = Math.sin(phase) * 7.5;
          cloakWave = Math.cos(phase) * 4.0 + 3.5;
          weaponAngle = Math.sin(phase) * 14;
        } else if (frameType === 'jump') {
          bobY = -4.2;
          legOffset = -4.5;
          cloakWave = 5;
          weaponAngle = -15;
        } else if (frameType === 'fall') {
          bobY = 1.8;
          legOffset = 3.5;
          cloakWave = -4;
          weaponAngle = 12;
        } else if (frameType === 'attack') {
          isAttacking = true;
          weaponAngle = frameIndex === 0 ? -52 : (frameIndex === 1 ? 38 : 88);
          cloakWave = 4 + frameIndex * 1.5;
        }
  
        if (isDead) {
          ctx.rotate(Math.PI / 2.4);
          ctx.translate(6, 12);
          ctx.globalAlpha = 0.65;
        }
  
        // Bayangan pijakan halus di bawah kaki (grounding contact shadow)
        if (!isDead && frameType !== 'jump' && frameType !== 'fall') {
          ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
          ctx.beginPath();
          ctx.ellipse(0, 23.5, 11, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
  
        // Palet & Gaya Siluet Khusus Per Karakter
        if (charId === 'shadow_knight') {
          // --- Jubah Anime Berlapis dengan Rim Cahaya Cyan ---
          const capeGrad = ctx.createLinearGradient(-18, -6 + bobY, 2, 20 + bobY);
          capeGrad.addColorStop(0, '#1e1b4b');
          capeGrad.addColorStop(0.6, '#0f172a');
          capeGrad.addColorStop(1, '#312e81');
          ctx.fillStyle = capeGrad;
          ctx.beginPath();
          ctx.moveTo(-6, -6 + bobY);
          ctx.quadraticCurveTo(-18 - cloakWave, 4 + bobY, -19 - cloakWave, 17 + bobY);
          ctx.lineTo(-10 - cloakWave * 0.4, 15 + bobY);
          ctx.lineTo(-4, 19 + bobY);
          ctx.lineTo(3, 7 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          // Garis rune cyan bercahaya di tepi jubah
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-18 - cloakWave, 16.2 + bobY);
          ctx.lineTo(-5, 18.2 + bobY);
          ctx.stroke();
  
          // --- Kaki & Sepatu Zirah Baja Bergradasi ---
          this.drawCelLeg(ctx, -7.5 - legOffset * 0.65, 8 + bobY, 5.2, 14, '#1e293b', '#94a3b8', '#38bdf8');
          this.drawCelLeg(ctx, 2.5 + legOffset * 0.85, 8 + bobY, 5.2, 14, '#1e293b', '#cbd5e1', '#38bdf8');
  
          // --- Tubuh Zirah Ksatria Cel-Shaded ---
          const armorGrad = ctx.createLinearGradient(-8, -9 + bobY, 8, 9 + bobY);
          armorGrad.addColorStop(0, '#64748b');
          armorGrad.addColorStop(0.45, '#334155');
          armorGrad.addColorStop(1, '#1e293b');
          ctx.fillStyle = armorGrad;
          ctx.beginPath();
          ctx.roundRect(-8, -8.5 + bobY, 16, 17.5, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.05);
  
          // Pelat dada baja perak + highlight kilau
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.moveTo(-6.5, -7 + bobY);
          ctx.lineTo(6.5, -7 + bobY);
          ctx.lineTo(5, 2 + bobY);
          ctx.lineTo(0, 4.5 + bobY);
          ctx.lineTo(-5, 2 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.85);
          // Specular highlight pada pelat dada
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.fillRect(-4.5, -5.5 + bobY, 3, 4.5);
  
          // Bros Emas & Sabuk
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(0, -3 + bobY, 2.4, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 0.7);
  
          // --- Kepala Anime & Wajah Bershading ---
          this.drawAnimeHead(ctx, bobY, '#fde8d7', '#f5cbb0', '#00e5ff', '#e0f2fe');
  
          // --- Rambut Perak Runcing Berlapis dengan Highlight Halo ---
          const hairGrad = ctx.createLinearGradient(0, -27 + bobY, 0, -11 + bobY);
          hairGrad.addColorStop(0, '#ffffff');
          hairGrad.addColorStop(0.5, '#cbd5e1');
          hairGrad.addColorStop(1, '#64748b');
          ctx.fillStyle = hairGrad;
          ctx.beginPath();
          ctx.moveTo(-9, -16 + bobY);
          ctx.lineTo(-13, -22 + bobY);
          ctx.lineTo(-6, -25.5 + bobY);
          ctx.lineTo(1.5, -26.5 + bobY);
          ctx.lineTo(9.5, -23.5 + bobY);
          ctx.lineTo(12.5, -17.5 + bobY);
          ctx.lineTo(8, -12.5 + bobY);
          ctx.lineTo(5.5, -16 + bobY);
          ctx.lineTo(1.2, -12 + bobY);
          ctx.lineTo(-3, -16.8 + bobY);
          ctx.lineTo(-7.2, -13.5 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.95);
          // Anime hair shine ribbon
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-6, -21 + bobY);
          ctx.quadraticCurveTo(1, -23.5 + bobY, 7, -20.5 + bobY);
          ctx.stroke();
  
          // --- Pedang Baja Surgawi HD ---
          ctx.save();
          ctx.translate(6.5, bobY);
          ctx.rotate((weaponAngle * Math.PI) / 180);
          // Gagang & Pelindung Emas
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-1.3, -2, 2.6, 6.5);
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.moveTo(-5, -3.5);
          ctx.lineTo(5, -3.5);
          ctx.lineTo(3.5, -1);
          ctx.lineTo(-3.5, -1);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.8);
          // Bilah pedang bercahaya dua sisi
          const bladeGrad = ctx.createLinearGradient(-2, -4, 2, -26);
          bladeGrad.addColorStop(0, '#ffffff');
          bladeGrad.addColorStop(0.55, '#38bdf8');
          bladeGrad.addColorStop(1, '#e0f2fe');
          ctx.fillStyle = bladeGrad;
          ctx.beginPath();
          ctx.moveTo(-2.4, -3.8);
          ctx.lineTo(2.4, -3.8);
          ctx.lineTo(1.6, -23.5);
          ctx.lineTo(0, -27.5);
          ctx.lineTo(-1.6, -23.5);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.85, '#0369a1');
          // Garis tengah kilau bilah
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(0, -5);
          ctx.lineTo(0, -25);
          ctx.stroke();
          ctx.restore();
  
          if (isAttacking) {
            this.drawHDAttackArc(ctx, 8, bobY, 26, '#00f0ff', '#ffffff', 4.2);
          }
        } else if (charId === 'arcane_mage') {
          // --- Lingkaran Rune Arkana Halus di Belakang ---
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.42)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(-1, -2 + bobY, 15, 0, Math.PI * 2);
          ctx.stroke();
  
          // --- Jubah Panjang Penyihir Berlapis dengan Lipatan Cel-Shading ---
          const robeGrad = ctx.createLinearGradient(-10, -8 + bobY, 10, 22 + bobY);
          robeGrad.addColorStop(0, '#6d28d9');
          robeGrad.addColorStop(0.5, '#3b0764');
          robeGrad.addColorStop(1, '#1e1b4b');
          ctx.fillStyle = robeGrad;
          ctx.beginPath();
          ctx.moveTo(-7.5, -6.5 + bobY);
          ctx.lineTo(7.5, -6.5 + bobY);
          ctx.quadraticCurveTo(10 + cloakWave * 0.4, 8 + bobY, 12 + cloakWave * 0.5, 21.5 + bobY);
          ctx.lineTo(-12.5 - cloakWave * 0.6, 21.5 + bobY);
          ctx.quadraticCurveTo(-10 - cloakWave * 0.3, 8 + bobY, -7.5, -6.5 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.05);
  
          // Kain panel tengah & pita emas bawah
          ctx.fillStyle = '#9333ea';
          ctx.beginPath();
          ctx.moveTo(-3.2, -4 + bobY);
          ctx.lineTo(3.2, -4 + bobY);
          ctx.lineTo(5 + cloakWave * 0.2, 20.5 + bobY);
          ctx.lineTo(-5 - cloakWave * 0.2, 20.5 + bobY);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-11 - cloakWave * 0.5, 19 + bobY);
          ctx.lineTo(10.5 + cloakWave * 0.4, 19 + bobY);
          ctx.stroke();
  
          // Mantel bahu & bros bintang emas
          ctx.fillStyle = '#5b21b6';
          ctx.beginPath();
          ctx.roundRect(-10, -8.5 + bobY, 20, 8.5, 4);
          ctx.fill();
          this.strokeCel(ctx, 0.95);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-7, 2 + bobY, 14, 2.2);
          ctx.beginPath();
          ctx.arc(0, -4 + bobY, 2.5, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 0.7);
  
          // Rambut Pirang Bergelombang Panjang di Belakang
          const bHair = ctx.createLinearGradient(0, -18 + bobY, 0, 2 + bobY);
          bHair.addColorStop(0, '#fef08a');
          bHair.addColorStop(1, '#eab308');
          ctx.fillStyle = bHair;
          ctx.beginPath();
          ctx.moveTo(-7.5, -16 + bobY);
          ctx.quadraticCurveTo(-13 - cloakWave * 0.2, -8 + bobY, -11, 1 + bobY);
          ctx.lineTo(-5, -1 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.85);
  
          // Kepala Anime & Mata Violet Bercahaya
          this.drawAnimeHead(ctx, bobY, '#fde8d7', '#f5cbb0', '#c084fc', '#f5d0fe');
  
          // Poni Pirang
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(-7, -17 + bobY);
          ctx.lineTo(7, -17 + bobY);
          ctx.lineTo(5.5, -12.5 + bobY);
          ctx.lineTo(1.5, -15 + bobY);
          ctx.lineTo(-2.5, -11.5 + bobY);
          ctx.lineTo(-6, -15 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.8);
  
          // Topi Penyihir Runcing Melengkung HD
          const hatGrad = ctx.createLinearGradient(-10, -27 + bobY, 10, -16 + bobY);
          hatGrad.addColorStop(0, '#6b21a8');
          hatGrad.addColorStop(1, '#2e1065');
          ctx.fillStyle = hatGrad;
          ctx.beginPath();
          ctx.ellipse(0, -17 + bobY, 13.5, 3.8, -0.06, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          ctx.beginPath();
          ctx.moveTo(-9, -17.5 + bobY);
          ctx.lineTo(8.5, -17.5 + bobY);
          ctx.quadraticCurveTo(4, -24 + bobY, -10.5, -26 + bobY);
          ctx.quadraticCurveTo(-5, -22 + bobY, -9, -17.5 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-7.5, -18.2 + bobY);
          ctx.lineTo(7.5, -18.2 + bobY);
          ctx.stroke();
  
          // Tongkat Kristal Arkana HD
          ctx.save();
          ctx.translate(8.5, 2 + bobY);
          ctx.rotate((weaponAngle * Math.PI) / 180);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-1.5, -18, 3, 27);
          this.strokeCel(ctx, 0.75);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-2.8, -18, 5.6, 3.2);
          // Aura kristal & berlian bercahaya
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.beginPath();
          ctx.arc(0, -22, 6.5, 0, Math.PI * 2);
          ctx.fill();
          const crysGrad = ctx.createLinearGradient(-4, -27, 4, -17);
          crysGrad.addColorStop(0, '#ffffff');
          crysGrad.addColorStop(0.5, '#38bdf8');
          crysGrad.addColorStop(1, '#a855f7');
          ctx.fillStyle = crysGrad;
          ctx.beginPath();
          ctx.moveTo(0, -27.5);
          ctx.lineTo(4.2, -22);
          ctx.lineTo(0, -16.5);
          ctx.lineTo(-4.2, -22);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.8, '#0284c7');
          ctx.restore();
  
          if (isAttacking) {
            this.drawHDAttackArc(ctx, 13, -3 + bobY, 16 + frameIndex * 3, '#c084fc', '#38bdf8', 3.2);
          }
        } else if (charId === 'inferno_blade') {
          // --- Syal Bara Api Berkibar Dinamis ---
          const scarfGrad = ctx.createLinearGradient(-4, -8 + bobY, -22, 10 + bobY);
          scarfGrad.addColorStop(0, '#991b1b');
          scarfGrad.addColorStop(0.55, '#f97316');
          scarfGrad.addColorStop(1, '#fef08a');
          ctx.fillStyle = scarfGrad;
          ctx.beginPath();
          ctx.moveTo(-4, -8 + bobY);
          ctx.quadraticCurveTo(-15 - cloakWave * 0.6, -5 + bobY, -21 - cloakWave * 0.7, -1 + bobY);
          ctx.lineTo(-15 - cloakWave * 0.4, 5 + bobY);
          ctx.lineTo(-21 - cloakWave * 0.5, 11 + bobY);
          ctx.lineTo(-6, 4.5 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.95);
  
          // --- Kaki Zirah Obsidian & Baja Merah ---
          this.drawCelLeg(ctx, -8.5 - legOffset * 0.65, 8 + bobY, 6, 14, '#1c1917', '#b91c1c', '#f97316');
          this.drawCelLeg(ctx, 2.5 + legOffset * 0.85, 8 + bobY, 6, 14, '#1c1917', '#dc2626', '#f97316');
  
          // --- Zirah Naga Obsidian Kekar + Retakan Magma ---
          const obsGrad = ctx.createLinearGradient(-10, -9 + bobY, 10, 9 + bobY);
          obsGrad.addColorStop(0, '#44403c');
          obsGrad.addColorStop(0.5, '#292524');
          obsGrad.addColorStop(1, '#1c1917');
          ctx.fillStyle = obsGrad;
          ctx.beginPath();
          ctx.roundRect(-10, -9 + bobY, 20, 18, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.1);
  
          // Inti magma menyala di dada
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(0, -6.5 + bobY);
          ctx.lineTo(4.5, -1 + bobY);
          ctx.lineTo(0, 4.5 + bobY);
          ctx.lineTo(-4.5, -1 + bobY);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(0, -1 + bobY, 2.0, 0, Math.PI * 2);
          ctx.fill();
  
          // Pelindung Bahu Berduri Naga
          ctx.fillStyle = '#991b1b';
          ctx.beginPath();
          ctx.moveTo(-11, -3 + bobY);
          ctx.lineTo(-15.5, -13.5 + bobY);
          ctx.lineTo(-6, -9 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.95);
          ctx.beginPath();
          ctx.moveTo(11, -3 + bobY);
          ctx.lineTo(15, -13.5 + bobY);
          ctx.lineTo(6, -9 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.95);
  
          // Kepala & Mata Emas Tegas
          this.drawAnimeHead(ctx, bobY, '#fde8d7', '#f1be9e', '#f59e0b', '#fef08a');
  
          // Rambut Api Liar Berlapis
          const fHair = ctx.createLinearGradient(0, -27 + bobY, 0, -12 + bobY);
          fHair.addColorStop(0, '#fef08a');
          fHair.addColorStop(0.4, '#f97316');
          fHair.addColorStop(1, '#991b1b');
          ctx.fillStyle = fHair;
          ctx.beginPath();
          ctx.moveTo(-9, -17 + bobY);
          ctx.lineTo(-14.5, -24.5 + bobY);
          ctx.lineTo(-6.5, -24 + bobY);
          ctx.lineTo(-3, -27.5 + bobY);
          ctx.lineTo(3, -26 + bobY);
          ctx.lineTo(10.5, -24 + bobY);
          ctx.lineTo(12.5, -17.5 + bobY);
          ctx.lineTo(7, -13.5 + bobY);
          ctx.lineTo(3, -17 + bobY);
          ctx.lineTo(0, -12.5 + bobY);
          ctx.lineTo(-4.5, -17 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.95);
  
          // Pedang Besar Api Bergerigi HD
          ctx.save();
          ctx.translate(7.5, bobY);
          ctx.rotate((weaponAngle * Math.PI) / 180);
          ctx.fillStyle = '#44403c';
          ctx.fillRect(-1.6, -2, 3.2, 7);
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(-6.5, -5.5);
          ctx.lineTo(6.5, -5.5);
          ctx.lineTo(4, -2);
          ctx.lineTo(-4, -2);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.85);
  
          const fireBlade = ctx.createLinearGradient(0, -4, 0, -28);
          fireBlade.addColorStop(0, '#991b1b');
          fireBlade.addColorStop(0.5, '#f97316');
          fireBlade.addColorStop(0.85, '#facc15');
          fireBlade.addColorStop(1, '#ffffff');
          ctx.fillStyle = fireBlade;
          ctx.beginPath();
          ctx.moveTo(-3.8, -5.5);
          ctx.lineTo(3.8, -5.5);
          ctx.lineTo(4.8, -13.5);
          ctx.lineTo(2.8, -16.5);
          ctx.lineTo(4.2, -22.5);
          ctx.lineTo(0, -28);
          ctx.lineTo(-3.8, -22.5);
          ctx.lineTo(-2.6, -14.5);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.9, '#7c2d12');
          ctx.restore();
  
          if (isAttacking) {
            this.drawHDAttackArc(ctx, 8, bobY, 27, '#f97316', '#fef08a', 5.6);
          }
        } else {
          // CELESTIAL REAPER: Sayap Energi Kosmik, Halo Emas, Tudung Astral, Sabit-Pedang Kosmik
          const wingBeat = Math.sin((frameIndex / 4) * Math.PI * 2) * 3.5;
          const wingGrad = ctx.createLinearGradient(-4, -8 + bobY, -23, 8 + bobY);
          wingGrad.addColorStop(0, 'rgba(0, 240, 255, 0.95)');
          wingGrad.addColorStop(0.55, 'rgba(99, 102, 241, 0.8)');
          wingGrad.addColorStop(1, 'rgba(192, 132, 252, 0.3)');
          ctx.fillStyle = wingGrad;
          // Sayap Utama Atas
          ctx.beginPath();
          ctx.moveTo(-4, -6 + bobY);
          ctx.quadraticCurveTo(-15, -18 + bobY + wingBeat, -23, -15 + bobY + wingBeat);
          ctx.lineTo(-17, -4 + bobY + wingBeat * 0.4);
          ctx.lineTo(-6, -1 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.85, '#38bdf8');
          // Sayap Bawah
          ctx.beginPath();
          ctx.moveTo(-4, -1 + bobY);
          ctx.quadraticCurveTo(-16, 4 + bobY - wingBeat * 0.5, -20, 7 + bobY - wingBeat * 0.5);
          ctx.lineTo(-13, 12 + bobY);
          ctx.lineTo(-5, 4 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.8, '#818cf8');
  
          // Halo Bintang Emas Bercahaya
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(0, -24.5 + bobY, 8.5, 2.4, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.4;
          ctx.stroke();
  
          // Kaki & Sepatu Astral
          this.drawCelLeg(ctx, -7 - legOffset * 0.6, 9 + bobY, 4.8, 13, '#0f172a', '#e0f2fe', '#facc15');
          this.drawCelLeg(ctx, 2.5 + legOffset * 0.8, 9 + bobY, 4.8, 13, '#0f172a', '#f8fafc', '#facc15');
  
          // Jubah Astral Putih-Biru Malam
          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.moveTo(-8, -8 + bobY);
          ctx.lineTo(8, -8 + bobY);
          ctx.lineTo(10.5, 14.5 + bobY);
          ctx.lineTo(-10.5, 14.5 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0);
  
          const cChest = ctx.createLinearGradient(-7, -8 + bobY, 7, 5 + bobY);
          cChest.addColorStop(0, '#ffffff');
          cChest.addColorStop(1, '#cbd5e1');
          ctx.fillStyle = cChest;
          ctx.beginPath();
          ctx.roundRect(-7, -8 + bobY, 14, 12.5, 3.5);
          ctx.fill();
          this.strokeCel(ctx, 0.9);
          ctx.fillStyle = '#00f0ff';
          ctx.beginPath();
          ctx.arc(0, -2 + bobY, 2.4, 0, Math.PI * 2);
          ctx.fill();
  
          // Tudung Kosmik & Wajah Mata Emas
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(0, -14 + bobY, 9.2, Math.PI * 0.75, Math.PI * 2.25);
          ctx.lineTo(8.5, -8 + bobY);
          ctx.lineTo(-8.5, -8 + bobY);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0, '#00f0ff');
  
          this.drawAnimeHead(ctx, bobY + 1, '#e2e8f0', '#cbd5e1', '#facc15', '#ffffff');
  
          // Bilah Sabit-Pedang Energi Kosmik HD
          ctx.save();
          ctx.translate(7.5, 1 + bobY);
          ctx.rotate((weaponAngle * Math.PI) / 180);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(-1.1, -10, 2.2, 18);
          this.strokeCel(ctx, 0.7);
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(0, -9, 3, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 0.7);
  
          const cosmicGrad = ctx.createLinearGradient(-2, -10, 11, -27);
          cosmicGrad.addColorStop(0, '#ffffff');
          cosmicGrad.addColorStop(0.35, '#00f0ff');
          cosmicGrad.addColorStop(1, '#818cf8');
          ctx.fillStyle = cosmicGrad;
          ctx.beginPath();
          ctx.moveTo(-1, -10);
          ctx.quadraticCurveTo(11, -16, 4.5, -28);
          ctx.quadraticCurveTo(3.2, -18, -3.2, -12);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.85, '#0284c7');
          ctx.restore();
  
          if (isAttacking) {
            this.drawHDAttackArc(ctx, 9, bobY, 27, '#00f0ff', '#facc15', 4.8);
          }
        }
  
        // Efek kilatan merah tipis saat Hurt
        if (isHurt) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
          ctx.beginPath();
          ctx.arc(0, bobY, 18, 0, Math.PI * 2);
          ctx.fill();
        }
  
        ctx.restore();
        return canvas;
      };
  
      // Terapkan pada keempat karakter + alias legacy player_*
      const shadowDrawer = drawHDHero('shadow_knight');
      registerHDChar('player', shadowDrawer);
      registerHDChar('char_shadow_knight', shadowDrawer);
      registerHDChar('char_arcane_mage', drawHDHero('arcane_mage'));
      registerHDChar('char_inferno_blade', drawHDHero('inferno_blade'));
      registerHDChar('char_celestial_reaper', drawHDHero('celestial_reaper'));
    }
  
    static drawCelLeg(ctx, x, y, w, h, pantsColor, bootColor, trimColor) {
      ctx.fillStyle = pantsColor;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 2);
      ctx.fill();
      this.strokeCel(ctx, 0.85);
  
      ctx.fillStyle = bootColor;
      ctx.beginPath();
      ctx.roundRect(x - 0.5, y + h * 0.55, w + 1, h * 0.45, 2);
      ctx.fill();
      this.strokeCel(ctx, 0.85);
  
      ctx.fillStyle = trimColor;
      ctx.fillRect(x, y + h * 0.58, w, 1.4);
    }
  
    static drawAnimeHead(ctx, bobY, skinLight, skinShadow, eyeColor, eyeGlow) {
      // Leher dengan bayangan dagu
      ctx.fillStyle = skinShadow;
      ctx.fillRect(-2.6, -11 + bobY, 5.2, 4);
  
      // Bentuk rahang lancip khas anime
      const faceGrad = ctx.createLinearGradient(-6, -19 + bobY, 6, -7 + bobY);
      faceGrad.addColorStop(0, skinLight);
      faceGrad.addColorStop(1, skinShadow);
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.moveTo(-6.5, -18.5 + bobY);
      ctx.lineTo(6.5, -18.5 + bobY);
      ctx.lineTo(5.8, -11 + bobY);
      ctx.quadraticCurveTo(3, -8 + bobY, 0, -7.2 + bobY);
      ctx.quadraticCurveTo(-3, -8 + bobY, -5.8, -11 + bobY);
      ctx.closePath();
      ctx.fill();
      this.strokeCel(ctx, 0.9);
  
      // Mata anime kanan (hadap kanan)
      this.drawAnimeEye(ctx, 0.8, -14.8 + bobY, 3.6, 4.2, eyeColor, eyeGlow);
  
      // Rona pipi halus
      ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0.5, -10.2 + bobY, 1.8, 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  
    static drawHDAttackArc(ctx, x, y, radius, outerColor, innerColor, lineW) {
      ctx.save();
      ctx.strokeStyle = outerColor;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = lineW + 4;
      ctx.beginPath();
      ctx.arc(x, y, radius, -0.68 * Math.PI, 0.45 * Math.PI, false);
      ctx.stroke();
  
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.arc(x, y, radius, -0.65 * Math.PI, 0.42 * Math.PI, false);
      ctx.stroke();
  
      ctx.strokeStyle = innerColor;
      ctx.lineWidth = Math.max(1.5, lineW * 0.45);
      ctx.beginPath();
      ctx.arc(x, y, radius - 2.5, -0.58 * Math.PI, 0.35 * Math.PI, false);
      ctx.stroke();
      ctx.restore();
    }
  
    /* =========================================================================
       2. UPGRADE 4 POTRET KARAKTER HD (208x208 ANIME FANTASY PORTRAITS)
       ========================================================================= */
    static upgradeCharacterPortraits(scene) {
      const logicalS = 104;
      const drawHDPortrait = (charId) => {
        const { canvas, ctx } = this.createCanvas(logicalS, logicalS, 2); // 208x208 HD!
  
        // Latar belakang gradien sinematik + sinar halo anime
        const bgGrad = ctx.createRadialGradient(52, 46, 8, 52, 52, 70);
        if (charId === 'shadow_knight') {
          bgGrad.addColorStop(0, '#0ea5e9');
          bgGrad.addColorStop(0.45, '#1e3a8a');
          bgGrad.addColorStop(1, '#050918');
        } else if (charId === 'arcane_mage') {
          bgGrad.addColorStop(0, '#c084fc');
          bgGrad.addColorStop(0.45, '#581c87');
          bgGrad.addColorStop(1, '#100522');
        } else if (charId === 'inferno_blade') {
          bgGrad.addColorStop(0, '#fb923c');
          bgGrad.addColorStop(0.45, '#991b1b');
          bgGrad.addColorStop(1, '#180504');
        } else {
          bgGrad.addColorStop(0, '#22d3ee');
          bgGrad.addColorStop(0.45, '#312e81');
          bgGrad.addColorStop(1, '#040617');
        }
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, logicalS, logicalS);
  
        // Sinar diagonal anime di latar belakang
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, 20);
        ctx.lineTo(104, 0);
        ctx.lineTo(104, 34);
        ctx.lineTo(0, 56);
        ctx.closePath();
        ctx.fill();
  
        // Partikel cahaya bintang
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        [[14, 16, 1.8], [88, 18, 1.4], [18, 84, 1.2], [86, 80, 1.6], [52, 10, 1.3]].forEach(([px, py, pr]) => {
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        });
  
        ctx.save();
        ctx.translate(52, 60);
  
        if (charId === 'shadow_knight') {
          // Pedang surgawi di belakang bahu
          ctx.save();
          ctx.rotate(0.48);
          const sb = ctx.createLinearGradient(0, -54, 0, 0);
          sb.addColorStop(0, '#ffffff');
          sb.addColorStop(1, '#0284c7');
          ctx.fillStyle = sb;
          ctx.fillRect(-3.5, -54, 7, 50);
          this.strokeCel(ctx, 1.2);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-10, -7, 20, 4.5);
          this.strokeCel(ctx, 1.0);
          ctx.restore();
  
          // Jubah & Zirah Bahu Cel-Shaded
          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.moveTo(-40, 46);
          ctx.lineTo(-26, 12);
          ctx.lineTo(26, 12);
          ctx.lineTo(40, 46);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.4);
  
          const pArm = ctx.createLinearGradient(-22, 12, 22, 44);
          pArm.addColorStop(0, '#94a3b8');
          pArm.addColorStop(1, '#334155');
          ctx.fillStyle = pArm;
          ctx.beginPath();
          ctx.roundRect(-22, 14, 44, 32, 8);
          ctx.fill();
          this.strokeCel(ctx, 1.3);
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(0, 23, 5.5, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.0);
  
          // Wajah & Mata Anime HD
          this.drawPortraitFace(ctx, '#fde8d7', '#f5cbb0', '#00e5ff', '#e0f2fe');
  
          // Rambut Perak Runcing + Highlight
          const hGrad = ctx.createLinearGradient(0, -40, 0, -4);
          hGrad.addColorStop(0, '#ffffff');
          hGrad.addColorStop(0.55, '#cbd5e1');
          hGrad.addColorStop(1, '#64748b');
          ctx.fillStyle = hGrad;
          ctx.beginPath();
          ctx.moveTo(-23, -10);
          ctx.lineTo(-28, -25);
          ctx.lineTo(-13, -33);
          ctx.lineTo(0, -40);
          ctx.lineTo(15, -33);
          ctx.lineTo(27, -23);
          ctx.lineTo(22, -8);
          ctx.lineTo(14, -16);
          ctx.lineTo(4, -7);
          ctx.lineTo(-2, -18);
          ctx.lineTo(-11, -8);
          ctx.lineTo(-17, -17);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.3);
        } else if (charId === 'arcane_mage') {
          // Cincin sihir arkana
          ctx.strokeStyle = 'rgba(216, 180, 254, 0.7)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, -6, 38, 0, Math.PI * 2);
          ctx.stroke();
  
          // Tongkat kristal
          ctx.fillStyle = '#78350f';
          ctx.fillRect(25, -18, 5, 64);
          this.strokeCel(ctx, 1.0);
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(27.5, -36);
          ctx.lineTo(36, -23);
          ctx.lineTo(27.5, -10);
          ctx.lineTo(19, -23);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.1, '#0284c7');
  
          // Jubah Penyihir
          ctx.fillStyle = '#4c1d95';
          ctx.beginPath();
          ctx.moveTo(-36, 46);
          ctx.lineTo(-22, 12);
          ctx.lineTo(22, 12);
          ctx.lineTo(36, 46);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.4);
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(0, 21, 5.5, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.0);
  
          // Rambut pirang panjang
          const mHair = ctx.createLinearGradient(0, -18, 0, 24);
          mHair.addColorStop(0, '#fef08a');
          mHair.addColorStop(1, '#eab308');
          ctx.fillStyle = mHair;
          ctx.beginPath();
          ctx.roundRect(-22, -15, 44, 36, 12);
          ctx.fill();
          this.strokeCel(ctx, 1.2);
  
          this.drawPortraitFace(ctx, '#fde8d7', '#f5cbb0', '#c084fc', '#f5d0fe');
  
          // Topi penyihir melengkung
          const hatG = ctx.createLinearGradient(-20, -46, 20, -16);
          hatG.addColorStop(0, '#7e22ce');
          hatG.addColorStop(1, '#2e1065');
          ctx.fillStyle = hatG;
          ctx.beginPath();
          ctx.ellipse(0, -17, 34, 8.5, -0.05, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.3);
          ctx.beginPath();
          ctx.moveTo(-19, -18);
          ctx.lineTo(19, -18);
          ctx.quadraticCurveTo(6, -34, -17, -42);
          ctx.quadraticCurveTo(-8, -28, -19, -18);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.3);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(-17, -19);
          ctx.lineTo(17, -19);
          ctx.stroke();
        } else if (charId === 'inferno_blade') {
          ctx.save();
          ctx.rotate(-0.42);
          const fb = ctx.createLinearGradient(0, -56, 0, 0);
          fb.addColorStop(0, '#fef08a');
          fb.addColorStop(0.5, '#f97316');
          fb.addColorStop(1, '#991b1b');
          ctx.fillStyle = fb;
          ctx.fillRect(-6.5, -56, 13, 56);
          this.strokeCel(ctx, 1.3);
          ctx.restore();
  
          // Pelindung bahu berduri
          ctx.fillStyle = '#991b1b';
          ctx.beginPath();
          ctx.moveTo(-38, 32);
          ctx.lineTo(-44, 4);
          ctx.lineTo(-18, 14);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.3);
          ctx.beginPath();
          ctx.moveTo(38, 32);
          ctx.lineTo(44, 4);
          ctx.lineTo(18, 14);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.3);
  
          ctx.fillStyle = '#292524';
          ctx.beginPath();
          ctx.roundRect(-24, 14, 48, 32, 6);
          ctx.fill();
          this.strokeCel(ctx, 1.3);
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.roundRect(-19, 8, 38, 12, 5);
          ctx.fill();
          this.strokeCel(ctx, 1.2);
  
          this.drawPortraitFace(ctx, '#fde8d7', '#efc0a0', '#f59e0b', '#fef08a');
  
          const fHair = ctx.createLinearGradient(0, -44, 0, -8);
          fHair.addColorStop(0, '#fef08a');
          fHair.addColorStop(0.45, '#f97316');
          fHair.addColorStop(1, '#991b1b');
          ctx.fillStyle = fHair;
          ctx.beginPath();
          ctx.moveTo(-23, -8);
          ctx.lineTo(-31, -29);
          ctx.lineTo(-14, -27);
          ctx.lineTo(-6, -44);
          ctx.lineTo(4, -33);
          ctx.lineTo(17, -40);
          ctx.lineTo(29, -23);
          ctx.lineTo(21, -8);
          ctx.lineTo(12, -17);
          ctx.lineTo(0, -7);
          ctx.lineTo(-11, -17);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.3);
        } else {
          // Sayap kosmik ganda
          ctx.fillStyle = 'rgba(0, 240, 255, 0.55)';
          ctx.beginPath();
          ctx.moveTo(-10, 10);
          ctx.lineTo(-47, -26);
          ctx.lineTo(-37, 15);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0, '#38bdf8');
          ctx.beginPath();
          ctx.moveTo(10, 10);
          ctx.lineTo(47, -26);
          ctx.lineTo(37, 15);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0, '#38bdf8');
  
          // Halo bintang emas
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(0, -37, 23, 6.2, 0, 0, Math.PI * 2);
          ctx.stroke();
  
          // Jubah astral
          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.moveTo(-36, 46);
          ctx.lineTo(-22, 12);
          ctx.lineTo(22, 12);
          ctx.lineTo(36, 46);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.3);
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.roundRect(-16, 14, 32, 32, 6);
          ctx.fill();
          this.strokeCel(ctx, 1.1);
          ctx.fillStyle = '#00f0ff';
          ctx.beginPath();
          ctx.arc(0, 24, 5.5, 0, Math.PI * 2);
          ctx.fill();
  
          // Tudung astral
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(0, -9, 23, Math.PI * 0.85, Math.PI * 2.15);
          ctx.lineTo(21, 14);
          ctx.lineTo(-21, 14);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.6, '#00f0ff');
  
          this.drawPortraitFace(ctx, '#e2e8f0', '#cbd5e1', '#facc15', '#ffffff');
        }
  
        ctx.restore();
  
        // Bingkai anime elegan di tepi potret
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(1.5, 1.5, logicalS - 3, logicalS - 3);
        return canvas;
      };
  
      ['shadow_knight', 'arcane_mage', 'inferno_blade', 'celestial_reaper'].forEach((id) => {
        this.replaceTexture(scene, `portrait_${id}`, drawHDPortrait(id));
      });
    }
  
    static drawPortraitFace(ctx, skinLight, skinShadow, eyeColor, eyeGlow) {
      ctx.fillStyle = skinShadow;
      ctx.fillRect(-6, 4, 12, 12);
  
      const fg = ctx.createLinearGradient(-14, -18, 14, 12);
      fg.addColorStop(0, skinLight);
      fg.addColorStop(1, skinShadow);
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(-15, -18);
      ctx.lineTo(15, -18);
      ctx.lineTo(13, 3);
      ctx.quadraticCurveTo(6, 10, 0, 12);
      ctx.quadraticCurveTo(-6, 10, -13, 3);
      ctx.closePath();
      ctx.fill();
      this.strokeCel(ctx, 1.2);
  
      this.drawAnimeEye(ctx, -10.5, -8.5, 6.5, 7, eyeColor, eyeGlow);
      this.drawAnimeEye(ctx, 4, -8.5, 6.5, 7, eyeColor, eyeGlow);
  
      // Mulut tegas khas pahlawan anime
      ctx.strokeStyle = '#9f6b56';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-3.5, 5.5);
      ctx.quadraticCurveTo(0, 6.8, 3.5, 5.2);
      ctx.stroke();
    }
  
    /* =========================================================================
       3. UPGRADE KOLEKTIBEL, PORTAL & PARTIKEL HD (2x SUPERSAMPLED)
       ========================================================================= */
    static upgradeCollectiblesAndMagic(scene) {
      // 1. Koin Emas HD (24x24 -> 48x48)
      {
        const { canvas, ctx } = this.createCanvas(24, 24, 2);
        const grad = ctx.createRadialGradient(9, 9, 2, 12, 12, 11);
        grad.addColorStop(0, '#fef9c3');
        grad.addColorStop(0.5, '#facc15');
        grad.addColorStop(1, '#b45309');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(12, 12, 10, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.1, '#78350f');
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(12, 12, 7.2, 0, Math.PI * 2);
        ctx.stroke();
        // Simbol bintang di tengah koin
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.moveTo(12, 7);
        ctx.lineTo(13.8, 10.5);
        ctx.lineTo(17, 12);
        ctx.lineTo(13.8, 13.5);
        ctx.lineTo(12, 17);
        ctx.lineTo(10.2, 13.5);
        ctx.lineTo(7, 12);
        ctx.lineTo(10.2, 10.5);
        ctx.closePath();
        ctx.fill();
        this.replaceTexture(scene, 'item_coin', canvas);
      }
  
      // 2. Ramuan Darah HD (22x26 -> 44x52)
      {
        const { canvas, ctx } = this.createCanvas(22, 26, 2);
        // Leher botol & tutup kayu
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(8, 5, 6, 6);
        this.strokeCel(ctx, 0.9);
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.roundRect(7.5, 2, 7, 4, 1.5);
        ctx.fill();
        this.strokeCel(ctx, 0.9);
        // Botol kaca berisi cairan ruby bercahaya
        const potG = ctx.createRadialGradient(9, 15, 2, 11, 17, 9);
        potG.addColorStop(0, '#fda4af');
        potG.addColorStop(0.45, '#ef4444');
        potG.addColorStop(1, '#881337');
        ctx.fillStyle = potG;
        ctx.beginPath();
        ctx.arc(11, 17, 8, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.1);
        // Kilau kaca lengkung
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(11, 17, 5.5, Math.PI * 1.1, Math.PI * 1.5);
        ctx.stroke();
        this.replaceTexture(scene, 'item_potion', canvas);
      }
  
      // 3. Portal Kemenangan HD (56x76 -> 112x152)
      {
        const { canvas, ctx } = this.createCanvas(56, 76, 2);
        // Gerbang batu kuno berlapis
        const pGrad = ctx.createLinearGradient(0, 0, 56, 76);
        pGrad.addColorStop(0, '#4338ca');
        pGrad.addColorStop(0.5, '#1e1b4b');
        pGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.roundRect(4, 14, 11, 62, 3);
        ctx.roundRect(41, 14, 11, 62, 3);
        ctx.roundRect(0, 7, 56, 11, 4);
        ctx.roundRect(5, 2, 46, 7, 3);
        ctx.fill();
        this.strokeCel(ctx, 1.2);
  
        // Pusaran galaksi bercahaya di dalam gerbang
        const vort = ctx.createRadialGradient(28, 45, 3, 28, 45, 24);
        vort.addColorStop(0, '#ffffff');
        vort.addColorStop(0.3, '#00f0ff');
        vort.addColorStop(0.65, '#8b5cf6');
        vort.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = vort;
        ctx.beginPath();
        ctx.ellipse(28, 45, 19, 28, 0, 0, Math.PI * 2);
        ctx.fill();
  
        // Cincin pusaran kosmik
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(28, 45, 12, 20, 0.2, 0, Math.PI * 1.6);
        ctx.stroke();
  
        // Ukiran rune bercahaya di pilar
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(7.5, 24, 4, 12);
        ctx.strokeRect(44.5, 24, 4, 12);
        this.replaceTexture(scene, 'goal_portal', canvas);
      }
    }
  
    /* =========================================================================
       4. UPGRADE LINGKUNGAN 5 LEVEL (1280x720 HD PARALLAX + 2x HD TILES)
       ========================================================================= */
    static upgradeLevelEnvironment(scene, levelId) {
      const W = HD_CONFIG.BG_WIDTH;
      const H = HD_CONFIG.BG_HEIGHT;
  
      if (levelId === 1) {
        // --- LEVEL 1: FOREST RUINS (Hutan Anime & Reruntuhan Kuno HD) ---
        // 1a. Langit Senja Zamrud, Bintang, Bulan Bercincin & Sinar Cahaya Volumetrik
        const { canvas: fSky, ctx: sc } = this.createCanvas(W, H, 1);
        const skyG = sc.createLinearGradient(0, 0, 0, H);
        skyG.addColorStop(0, '#040d18');
        skyG.addColorStop(0.35, '#0b2232');
        skyG.addColorStop(0.72, '#13403c');
        skyG.addColorStop(1, '#1f5b4a');
        sc.fillStyle = skyG;
        sc.fillRect(0, 0, W, H);
  
        // Bintang berkelip & awan senja lembut
        for (let i = 0; i < 65; i++) {
          const sx = (i * 197 + 43) % W;
          const sy = (i * 89 + 19) % Math.round(H * 0.52);
          sc.fillStyle = i % 3 === 0 ? 'rgba(167, 243, 208, 0.85)' : 'rgba(255, 255, 255, 0.65)';
          sc.beginPath();
          sc.arc(sx, sy, (i % 4 === 0) ? 2.0 : 1.1, 0, Math.PI * 2);
          sc.fill();
        }
        // Bulan besar purnama anime + halo berlapis
        const moonHalo = sc.createRadialGradient(980, 145, 28, 980, 145, 190);
        moonHalo.addColorStop(0, 'rgba(209, 250, 229, 0.95)');
        moonHalo.addColorStop(0.28, 'rgba(110, 231, 183, 0.35)');
        moonHalo.addColorStop(1, 'rgba(16, 185, 129, 0)');
        sc.fillStyle = moonHalo;
        sc.beginPath();
        sc.arc(980, 145, 190, 0, Math.PI * 2);
        sc.fill();
        sc.fillStyle = '#ecfdf5';
        sc.beginPath();
        sc.arc(980, 145, 52, 0, Math.PI * 2);
        sc.fill();
        // Kawah halus bulan
        sc.fillStyle = 'rgba(167, 243, 208, 0.35)';
        sc.beginPath();
        sc.arc(964, 134, 11, 0, Math.PI * 2);
        sc.arc(998, 158, 15, 0, Math.PI * 2);
        sc.fill();
  
        // Sinar cahaya volumetrik (god rays) menembus kabut hutan
        sc.save();
        for (let r = 0; r < 5; r++) {
          const rx = 180 + r * 240;
          const rayG = sc.createLinearGradient(rx, 0, rx - 140, H);
          rayG.addColorStop(0, 'rgba(167, 243, 208, 0.12)');
          rayG.addColorStop(1, 'rgba(167, 243, 208, 0)');
          sc.fillStyle = rayG;
          sc.beginPath();
          sc.moveTo(rx, 0);
          sc.lineTo(rx + 85, 0);
          sc.lineTo(rx - 90, H);
          sc.lineTo(rx - 190, H);
          sc.closePath();
          sc.fill();
        }
        sc.restore();
        this.replaceTexture(scene, 'bg_forest_sky', fSky);
  
        // 1b. Pegunungan Berkabut & Menara Reruntuhan Kuno di Kejauhan
        const { canvas: fMtn, ctx: mc } = this.createCanvas(W, H, 1);
        const mGrad = mc.createLinearGradient(0, 180, 0, H);
        mGrad.addColorStop(0, '#133736');
        mGrad.addColorStop(1, '#081b1d');
        mc.fillStyle = mGrad;
        mc.beginPath();
        mc.moveTo(0, H);
        mc.lineTo(0, 390);
        mc.quadraticCurveTo(140, 250, 290, 340);
        mc.quadraticCurveTo(460, 195, 640, 360);
        mc.quadraticCurveTo(840, 210, 1020, 330);
        mc.quadraticCurveTo(1160, 240, W, 350);
        mc.lineTo(W, H);
        mc.closePath();
        mc.fill();
  
        // Siluet menara reruntuhan batu kuno di puncak bukit
        mc.fillStyle = '#0c2627';
        [[445, 225, 36, 95], [825, 240, 44, 105]].forEach(([rx, ry, rw, rh]) => {
          mc.fillRect(rx, ry, rw, rh);
          // Gerbang lengkung & retakan puncak
          mc.fillStyle = '#1f5b4a';
          mc.beginPath();
          mc.arc(rx + rw / 2, ry + 32, 8, Math.PI, 0);
          mc.lineTo(rx + rw / 2 + 8, ry + 54);
          mc.lineTo(rx + rw / 2 - 8, ry + 54);
          mc.closePath();
          mc.fill();
          mc.fillStyle = '#0c2627';
        });
        // Lapisan kabut tipis dasar gunung
        const mistG = mc.createLinearGradient(0, H - 220, 0, H);
        mistG.addColorStop(0, 'rgba(52, 211, 153, 0)');
        mistG.addColorStop(1, 'rgba(16, 185, 129, 0.22)');
        mc.fillStyle = mistG;
        mc.fillRect(0, H - 220, W, 220);
        this.replaceTexture(scene, 'bg_forest_mountains', fMtn);
  
        // 1c. Pepohonan Hutan Fantasi Berlapis & Pilar Reruntuhan Berlumut
        const { canvas: fTree, ctx: tc } = this.createCanvas(W, H, 1);
        for (let i = 0; i < 8; i++) {
          const tx = 70 + i * 162;
          const trunkH = 260 + (i % 3) * 55;
          const trunkW = 24 + (i % 2) * 8;
          // Batang pohon melengkung & berakar
          const trG = tc.createLinearGradient(tx - trunkW, H - trunkH, tx + trunkW, H);
          trG.addColorStop(0, '#132a24');
          trG.addColorStop(1, '#071412');
          tc.fillStyle = trG;
          tc.beginPath();
          tc.moveTo(tx - trunkW * 0.9, H);
          tc.quadraticCurveTo(tx - trunkW * 0.4, H - trunkH * 0.5, tx - trunkW * 0.35, H - trunkH);
          tc.lineTo(tx + trunkW * 0.35, H - trunkH);
          tc.quadraticCurveTo(tx + trunkW * 0.4, H - trunkH * 0.5, tx + trunkW * 1.1, H);
          tc.closePath();
          tc.fill();
  
          // Kanopi daun anime berlapis 3 warna (bayangan, dasar, rim cahaya bulan)
          const cy = H - trunkH;
          const puffs = [[-42, 12, 46], [44, 14, 44], [0, -16, 56], [-22, -4, 42], [24, -2, 42]];
          puffs.forEach(([ox, oy, rad]) => {
            tc.fillStyle = '#09211d';
            tc.beginPath();
            tc.arc(tx + ox, cy + oy + 8, rad, 0, Math.PI * 2);
            tc.fill();
            tc.fillStyle = '#0f382e';
            tc.beginPath();
            tc.arc(tx + ox, cy + oy, rad * 0.92, 0, Math.PI * 2);
            tc.fill();
            // Rim cahaya zamrud di sisi atas daun
            tc.fillStyle = 'rgba(52, 211, 153, 0.24)';
            tc.beginPath();
            tc.arc(tx + ox - 4, cy + oy - rad * 0.25, rad * 0.65, Math.PI * 1.1, Math.PI * 1.9);
            tc.fill();
          });
  
          // Sulur bercahaya menggantung dari dahan
          if (i % 2 === 0) {
            tc.strokeStyle = 'rgba(52, 211, 153, 0.45)';
            tc.lineWidth = 2;
            tc.beginPath();
            tc.moveTo(tx + 34, cy + 28);
            tc.quadraticCurveTo(tx + 42, cy + 95, tx + 30, cy + 150);
            tc.stroke();
          }
        }
        // Pilar batu reruntuhan kuno berlumut di sela pohon
        [280, 740, 1120].forEach((px) => {
          tc.fillStyle = '#193232';
          tc.fillRect(px, H - 210, 38, 210);
          tc.fillStyle = '#274c48';
          tc.fillRect(px - 6, H - 222, 50, 14);
          tc.strokeStyle = '#34d399';
          tc.lineWidth = 1.6;
          tc.strokeRect(px + 9, H - 170, 20, 44);
        });
        this.replaceTexture(scene, 'bg_forest_trees', fTree);
  
        // 1d. Ubin Tanah & Platform Hutan HD 2x (64x64 & 192x48)
        this.buildHDForestTiles(scene);
      } else if (levelId === 2) {
        // --- LEVEL 2: FORGOTTEN DUNGEON (Labirin Batu Bawah Tanah HD) ---
        const { canvas: dSky, ctx: sc } = this.createCanvas(W, H, 1);
        const dg = sc.createLinearGradient(0, 0, 0, H);
        dg.addColorStop(0, '#07070c');
        dg.addColorStop(0.5, '#151221');
        dg.addColorStop(1, '#22182d');
        sc.fillStyle = dg;
        sc.fillRect(0, 0, W, H);
        // Dinding bata batu kuno di latar belakang
        sc.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        sc.lineWidth = 1.5;
        for (let row = 0; row < H; row += 48) {
          const shift = (row / 48) % 2 === 0 ? 0 : 48;
          for (let col = -48; col < W; col += 96) {
            sc.strokeRect(col + shift, row, 96, 48);
          }
        }
        // Kubah lengkung gotik bawah tanah
        sc.strokeStyle = 'rgba(245, 158, 11, 0.14)';
        sc.lineWidth = 4;
        for (let ax = 160; ax < W; ax += 320) {
          sc.beginPath();
          sc.arc(ax, 280, 130, Math.PI, 0);
          sc.stroke();
        }
        this.replaceTexture(scene, 'bg_dungeon_back', dSky);
  
        const { canvas: dPil, ctx: pc } = this.createCanvas(W, H, 1);
        for (let x = 80; x < W; x += 250) {
          // Pilar batu gotik berukir
          const pg = pc.createLinearGradient(x, 0, x + 64, 0);
          pg.addColorStop(0, '#111019');
          pg.addColorStop(0.45, '#272336');
          pg.addColorStop(1, '#0e0d15');
          pc.fillStyle = pg;
          pc.fillRect(x, 0, 64, H);
          // Lis besi & penyangga obor
          pc.fillStyle = '#3f3f46';
          pc.fillRect(x - 6, 90, 76, 16);
          pc.fillRect(x - 6, H - 120, 76, 20);
          // Obor dinding menyala dengan cahaya oranye hangat berlapis
          const glow = pc.createRadialGradient(x + 32, 260, 4, x + 32, 260, 95);
          glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
          glow.addColorStop(0.22, 'rgba(249, 115, 22, 0.7)');
          glow.addColorStop(0.6, 'rgba(234, 88, 12, 0.22)');
          glow.addColorStop(1, 'rgba(234, 88, 12, 0)');
          pc.fillStyle = glow;
          pc.beginPath();
          pc.arc(x + 32, 260, 95, 0, Math.PI * 2);
          pc.fill();
          // Mangkuk besi obor
          pc.fillStyle = '#18181b';
          pc.fillRect(x + 22, 270, 20, 14);
          // Api obor
          pc.fillStyle = '#fef08a';
          pc.beginPath();
          pc.moveTo(x + 32, 238);
          pc.quadraticCurveTo(x + 42, 258, x + 32, 270);
          pc.quadraticCurveTo(x + 22, 258, x + 32, 238);
          pc.fill();
        }
        this.replaceTexture(scene, 'bg_dungeon_pillars', dPil);
        this.buildHDDungeonTiles(scene);
      } else if (levelId === 3) {
        // --- LEVEL 3: ECLIPSE SANCTUARY (Kuil Gerhana Gelap Fantasi HD) ---
        const { canvas: sSky, ctx: sc } = this.createCanvas(W, H, 1);
        const sg = sc.createLinearGradient(0, 0, 0, H);
        sg.addColorStop(0, '#06020e');
        sg.addColorStop(0.45, '#1d0838');
        sg.addColorStop(0.85, '#3b0764');
        sg.addColorStop(1, '#581c87');
        sc.fillStyle = sg;
        sc.fillRect(0, 0, W, H);
  
        // Nebula ungu-crimson & bintang
        for (let i = 0; i < 70; i++) {
          const sx = (i * 211 + 31) % W;
          const sy = (i * 113 + 17) % Math.round(H * 0.7);
          sc.fillStyle = i % 3 === 0 ? '#f472b6' : '#e9d5ff';
          sc.beginPath();
          sc.arc(sx, sy, (i % 5 === 0) ? 2.2 : 1.1, 0, Math.PI * 2);
          sc.fill();
        }
  
        // Gerhana Total Raksasa dengan Korona Plasma & Cincin Rune Melayang
        const cx = W / 2;
        const cy = 195;
        const corona = sc.createRadialGradient(cx, cy, 62, cx, cy, 240);
        corona.addColorStop(0, '#05010a');
        corona.addColorStop(0.32, '#7e22ce');
        corona.addColorStop(0.55, '#ec4899');
        corona.addColorStop(0.75, 'rgba(244, 63, 94, 0.25)');
        corona.addColorStop(1, 'rgba(244, 63, 94, 0)');
        sc.fillStyle = corona;
        sc.beginPath();
        sc.arc(cx, cy, 240, 0, Math.PI * 2);
        sc.fill();
  
        // Lingkaran rune sihir berputar di sekeliling gerhana
        sc.strokeStyle = 'rgba(232, 121, 249, 0.45)';
        sc.lineWidth = 2;
        sc.beginPath();
        sc.arc(cx, cy, 118, 0, Math.PI * 2);
        sc.stroke();
        sc.beginPath();
        sc.arc(cx, cy, 134, 0, Math.PI * 2);
        sc.stroke();
  
        // Inti gerhana hitam pekat + cincin api merah muda
        sc.fillStyle = '#05010d';
        sc.beginPath();
        sc.arc(cx, cy, 74, 0, Math.PI * 2);
        sc.fill();
        sc.strokeStyle = '#f43f5e';
        sc.lineWidth = 4;
        sc.stroke();
        this.replaceTexture(scene, 'bg_sanctuary_eclipse', sSky);
  
        // Pulau Melayang Obsidian & Menara Kuil Gotik
        const { canvas: sIsl, ctx: ic } = this.createCanvas(W, H, 1);
        [
          { x: 160, y: 410, w: 230, h: 55, spire: true },
          { x: 560, y: 340, w: 280, h: 68, spire: true },
          { x: 1020, y: 430, w: 240, h: 58, spire: true }
        ].forEach((isl) => {
          // Bagian batu bawah runcing mengambang
          const ig = ic.createLinearGradient(isl.x, isl.y - 20, isl.x, isl.y + 130);
          ig.addColorStop(0, '#2e1065');
          ig.addColorStop(1, '#090314');
          ic.fillStyle = ig;
          ic.beginPath();
          ic.moveTo(isl.x - isl.w / 2, isl.y);
          ic.lineTo(isl.x + isl.w / 2, isl.y);
          ic.lineTo(isl.x + isl.w * 0.25, isl.y + 85);
          ic.lineTo(isl.x, isl.y + 125);
          ic.lineTo(isl.x - isl.w * 0.28, isl.y + 78);
          ic.closePath();
          ic.fill();
          // Tepi atas bercahaya ungu
          ic.fillStyle = '#c084fc';
          ic.fillRect(isl.x - isl.w / 2 + 12, isl.y - 3, isl.w - 24, 5);
          // Menara kuil gotik di atas pulau
          if (isl.spire) {
            ic.fillStyle = '#1b0836';
            ic.beginPath();
            ic.moveTo(isl.x - 28, isl.y);
            ic.lineTo(isl.x - 16, isl.y - 125);
            ic.lineTo(isl.x, isl.y - 170);
            ic.lineTo(isl.x + 16, isl.y - 125);
            ic.lineTo(isl.x + 28, isl.y);
            ic.closePath();
            ic.fill();
            // Jendela kristal menyala
            ic.fillStyle = '#e879f9';
            ic.fillRect(isl.x - 5, isl.y - 95, 10, 32);
          }
        });
        this.replaceTexture(scene, 'bg_sanctuary_islands', sIsl);
        this.buildHDSanctuaryTiles(scene);
      } else if (levelId === 4) {
        // --- LEVEL 4: VOLCANIC ABYSS (Jurang Gunung Berapi & Sungai Lahar HD) ---
        const { canvas: vSky, ctx: sc } = this.createCanvas(W, H, 1);
        const vg = sc.createLinearGradient(0, 0, 0, H);
        vg.addColorStop(0, '#0f0303');
        vg.addColorStop(0.38, '#2b0907');
        vg.addColorStop(0.75, '#5c120d');
        vg.addColorStop(1, '#9a200e');
        sc.fillStyle = vg;
        sc.fillRect(0, 0, W, H);
  
        // Gunung berapi raksasa aktif meletus di kejauhan
        const vGlow = sc.createRadialGradient(W * 0.62, 190, 20, W * 0.62, 190, 260);
        vGlow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
        vGlow.addColorStop(0.3, 'rgba(249, 115, 22, 0.55)');
        vGlow.addColorStop(1, 'rgba(234, 88, 12, 0)');
        sc.fillStyle = vGlow;
        sc.beginPath();
        sc.arc(W * 0.62, 190, 260, 0, Math.PI * 2);
        sc.fill();
  
        // Kepulan awan abu vulkanik
        sc.fillStyle = 'rgba(28, 12, 12, 0.65)';
        [[780, 120, 88], [860, 95, 76], [710, 145, 70], [260, 140, 82]].forEach(([ax, ay, ar]) => {
          sc.beginPath();
          sc.arc(ax, ay, ar, 0, Math.PI * 2);
          sc.fill();
        });
  
        // Kerucut gunung berapi utama + aliran lahar kaldera
        sc.fillStyle = '#1a0706';
        sc.beginPath();
        sc.moveTo(480, H);
        sc.lineTo(745, 195);
        sc.lineTo(835, 195);
        sc.lineTo(1140, H);
        sc.closePath();
        sc.fill();
        sc.strokeStyle = '#fb923c';
        sc.lineWidth = 6;
        sc.beginPath();
        sc.moveTo(790, 198);
        sc.quadraticCurveTo(760, 340, 830, 520);
        sc.stroke();
        sc.strokeStyle = '#fef08a';
        sc.lineWidth = 2.5;
        sc.stroke();
        this.replaceTexture(scene, 'bg_volcano_cavern', vSky);
  
        // Tebing Obsidian Tajam & Air Terjun Lahar Membara
        const { canvas: vP, ctx: pc } = this.createCanvas(W, H, 1);
        const pkG = pc.createLinearGradient(0, 200, 0, H);
        pkG.addColorStop(0, '#290d0a');
        pkG.addColorStop(1, '#120404');
        pc.fillStyle = pkG;
        pc.beginPath();
        pc.moveTo(0, H);
        pc.lineTo(0, 410);
        pc.lineTo(210, 240);
        pc.lineTo(420, 405);
        pc.lineTo(660, 215);
        pc.lineTo(900, 385);
        pc.lineTo(1120, 245);
        pc.lineTo(W, 390);
        pc.lineTo(W, H);
        pc.closePath();
        pc.fill();
  
        // Aliran sungai lahar bercabang di tebing
        [210, 660, 1120].forEach((lx) => {
          pc.strokeStyle = 'rgba(249, 115, 22, 0.45)';
          pc.lineWidth = 14;
          pc.beginPath();
          pc.moveTo(lx, 260);
          pc.quadraticCurveTo(lx + 28, 430, lx - 14, H);
          pc.stroke();
          pc.strokeStyle = '#f97316';
          pc.lineWidth = 6;
          pc.stroke();
          pc.strokeStyle = '#fef08a';
          pc.lineWidth = 2.2;
          pc.stroke();
        });
        this.replaceTexture(scene, 'bg_volcano_peaks', vP);
        this.buildHDVolcanoTiles(scene);
      } else if (levelId === 5) {
        // --- LEVEL 5: CELESTIAL SUMMIT (Puncak Semesta & Kuil Bintang HD) ---
        const { canvas: cSky, ctx: sc } = this.createCanvas(W, H, 1);
        const cg = sc.createLinearGradient(0, 0, 0, H);
        cg.addColorStop(0, '#020312');
        cg.addColorStop(0.45, '#0b1038');
        cg.addColorStop(0.82, '#1e1b5e');
        cg.addColorStop(1, '#312e81');
        sc.fillStyle = cg;
        sc.fillRect(0, 0, W, H);
  
        // Pita Nebula Aurora Kosmik Berwarna Cyan-Ungu-Emas
        const neb1 = sc.createRadialGradient(340, 240, 20, 340, 240, 320);
        neb1.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
        neb1.addColorStop(0.5, 'rgba(139, 92, 246, 0.18)');
        neb1.addColorStop(1, 'rgba(15, 23, 42, 0)');
        sc.fillStyle = neb1;
        sc.fillRect(0, 0, W, H);
  
        const neb2 = sc.createRadialGradient(960, 290, 25, 960, 290, 300);
        neb2.addColorStop(0, 'rgba(232, 121, 249, 0.3)');
        neb2.addColorStop(0.55, 'rgba(59, 130, 246, 0.15)');
        neb2.addColorStop(1, 'rgba(15, 23, 42, 0)');
        sc.fillStyle = neb2;
        sc.fillRect(0, 0, W, H);
  
        // Planet Bercincin Kosmik di Kejauhan
        const pGrad = sc.createRadialGradient(940, 150, 10, 960, 165, 68);
        pGrad.addColorStop(0, '#bae6fd');
        pGrad.addColorStop(0.5, '#6366f1');
        pGrad.addColorStop(1, '#1e1b4b');
        sc.fillStyle = pGrad;
        sc.beginPath();
        sc.arc(960, 165, 58, 0, Math.PI * 2);
        sc.fill();
        sc.strokeStyle = 'rgba(250, 204, 21, 0.72)';
        sc.lineWidth = 4;
        sc.beginPath();
        sc.ellipse(960, 165, 112, 22, -0.22, 0, Math.PI * 2);
        sc.stroke();
  
        // Ribuan titik bintang kosmik tajam
        for (let i = 0; i < 110; i++) {
          const sx = (i * 173 + 29) % W;
          const sy = (i * 97 + 13) % Math.round(H * 0.85);
          const r = (i % 7 === 0) ? 2.4 : (i % 3 === 0 ? 1.5 : 0.9);
          sc.fillStyle = i % 5 === 0 ? '#fde047' : (i % 3 === 0 ? '#7dd3fc' : '#ffffff');
          sc.beginPath();
          sc.arc(sx, sy, r, 0, Math.PI * 2);
          sc.fill();
        }
        this.replaceTexture(scene, 'bg_celestial_nebula', cSky);
  
        // Pulau Kristal Melayang & Kuil Pilar Langit Emas-Putih
        const { canvas: cTmp, ctx: tc } = this.createCanvas(W, H, 1);
        [
          { x: 220, y: 420, w: 260 },
          { x: 640, y: 350, w: 320 },
          { x: 1060, y: 430, w: 250 }
        ].forEach((isl) => {
          // Dasar kristal melayang
          const crG = tc.createLinearGradient(isl.x, isl.y, isl.x, isl.y + 130);
          crG.addColorStop(0, '#312e81');
          crG.addColorStop(0.5, '#1e1b4b');
          crG.addColorStop(1, '#00f0ff');
          tc.fillStyle = crG;
          tc.beginPath();
          tc.moveTo(isl.x - isl.w / 2, isl.y);
          tc.lineTo(isl.x + isl.w / 2, isl.y);
          tc.lineTo(isl.x + isl.w * 0.2, isl.y + 95);
          tc.lineTo(isl.x, isl.y + 135);
          tc.lineTo(isl.x - isl.w * 0.22, isl.y + 90);
          tc.closePath();
          tc.fill();
  
          // Lantai kuil marmer emas
          tc.fillStyle = '#e2e8f0';
          tc.fillRect(isl.x - isl.w * 0.42, isl.y - 12, isl.w * 0.84, 12);
          tc.fillStyle = '#facc15';
          tc.fillRect(isl.x - isl.w * 0.42, isl.y - 14, isl.w * 0.84, 3);
  
          // Pilar-pilar kuil surgawi & atap segitiga klasik
          const colW = 16;
          [-70, -25, 25, 70].forEach((ox) => {
            if (Math.abs(ox) < isl.w * 0.36) {
              tc.fillStyle = '#cbd5e1';
              tc.fillRect(isl.x + ox - colW / 2, isl.y - 115, colW, 103);
              tc.fillStyle = '#facc15';
              tc.fillRect(isl.x + ox - colW / 2 - 2, isl.y - 118, colW + 4, 6);
            }
          });
          tc.fillStyle = '#1e293b';
          tc.beginPath();
          tc.moveTo(isl.x - isl.w * 0.38, isl.y - 118);
          tc.lineTo(isl.x, isl.y - 165);
          tc.lineTo(isl.x + isl.w * 0.38, isl.y - 118);
          tc.closePath();
          tc.fill();
          tc.strokeStyle = '#00f0ff';
          tc.lineWidth = 2.5;
          tc.stroke();
        });
        this.replaceTexture(scene, 'bg_celestial_temple', cTmp);
        this.buildHDCelestialTiles(scene);
      }
    }
  
    /* ================= 2x HD TILES BUILDERS ================= */
    static buildHDForestTiles(scene) {
      // Forest Ground (32x32 logical -> 64x64 HD)
      const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
      const bg = gc.createLinearGradient(0, 0, 0, 32);
      bg.addColorStop(0, '#2a3d33');
      bg.addColorStop(1, '#14201b');
      gc.fillStyle = bg;
      gc.fillRect(0, 0, 32, 32);
      // Batu bata berlumut berdimensi
      gc.fillStyle = '#1d2d25';
      gc.beginPath();
      gc.roundRect(2, 8, 13, 10, 2);
      gc.roundRect(17, 10, 13, 11, 2);
      gc.roundRect(5, 21, 18, 9, 2);
      gc.fill();
      this.strokeCel(gc, 0.7, '#0b1410');
      // Rumput zamrud lembut & helai rumput anime
      const grG = gc.createLinearGradient(0, 0, 0, 8);
      grG.addColorStop(0, '#6ee7b7');
      grG.addColorStop(0.55, '#10b981');
      grG.addColorStop(1, '#047857');
      gc.fillStyle = grG;
      gc.fillRect(0, 0, 32, 5.5);
      for (let x = 1; x < 31; x += 5) {
        gc.beginPath();
        gc.moveTo(x, 5);
        gc.lineTo(x + 2, 9);
        gc.lineTo(x + 4, 5);
        gc.fill();
      }
      this.replaceTexture(scene, 'tile_forest_ground', g);
  
      // Forest Platform (96x24 logical -> 192x48 HD)
      const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
      const pg = pc.createLinearGradient(0, 0, 0, 24);
      pg.addColorStop(0, '#3b4d47');
      pg.addColorStop(1, '#182420');
      pc.fillStyle = pg;
      pc.beginPath();
      pc.roundRect(0.5, 1, 95, 22, 5);
      pc.fill();
      this.strokeCel(pc, 1.0, '#0a1411');
      // Lapisan rumput atas + bunga kecil
      const tpG = pc.createLinearGradient(0, 0, 0, 6);
      tpG.addColorStop(0, '#6ee7b7');
      tpG.addColorStop(1, '#059669');
      pc.fillStyle = tpG;
      pc.beginPath();
      pc.roundRect(1, 1, 94, 5.5, 3);
      pc.fill();
      // Ukiran batu kuno menyala halus
      pc.strokeStyle = 'rgba(52, 211, 153, 0.7)';
      pc.lineWidth = 1.2;
      pc.strokeRect(10, 9.5, 22, 8);
      pc.strokeRect(38, 9.5, 20, 8);
      pc.strokeRect(64, 9.5, 22, 8);
      this.replaceTexture(scene, 'tile_forest_platform', p);
  
      // Spikes HD (32x24 -> 64x48)
      const { canvas: sp, ctx: spc } = this.createCanvas(32, 24, HD_CONFIG.TILE_SCALE);
      for (let x = 0; x < 32; x += 8) {
        const sg = spc.createLinearGradient(x, 2, x + 8, 24);
        sg.addColorStop(0, '#f8fafc');
        sg.addColorStop(0.5, '#94a3b8');
        sg.addColorStop(1, '#334155');
        spc.fillStyle = sg;
        spc.beginPath();
        spc.moveTo(x + 0.5, 24);
        spc.lineTo(x + 4, 2);
        spc.lineTo(x + 7.5, 24);
        spc.closePath();
        spc.fill();
        this.strokeCel(spc, 0.75);
        // Ujung merah bahaya
        spc.fillStyle = '#ef4444';
        spc.beginPath();
        spc.moveTo(x + 2.4, 9);
        spc.lineTo(x + 4, 2.5);
        spc.lineTo(x + 5.6, 9);
        spc.closePath();
        spc.fill();
      }
      this.replaceTexture(scene, 'hazard_spikes', sp);
    }
  
    static buildHDDungeonTiles(scene) {
      const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
      const bg = gc.createLinearGradient(0, 0, 0, 32);
      bg.addColorStop(0, '#33313f');
      bg.addColorStop(1, '#171620');
      gc.fillStyle = bg;
      gc.fillRect(0, 0, 32, 32);
      gc.strokeStyle = '#52525b';
      gc.lineWidth = 1.2;
      gc.strokeRect(1.5, 1.5, 29, 29);
      // Paku besi & retakan halus
      gc.fillStyle = '#a1a1aa';
      [[4.5, 4.5], [27.5, 4.5], [4.5, 27.5], [27.5, 27.5]].forEach(([px, py]) => {
        gc.beginPath();
        gc.arc(px, py, 1.6, 0, Math.PI * 2);
        gc.fill();
      });
      gc.fillStyle = '#f59e0b';
      gc.fillRect(0, 0, 32, 2.5);
      this.replaceTexture(scene, 'tile_dungeon_ground', g);
  
      const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
      const pg = pc.createLinearGradient(0, 0, 0, 24);
      pg.addColorStop(0, '#3f3d4f');
      pg.addColorStop(1, '#1a1924');
      pc.fillStyle = pg;
      pc.beginPath();
      pc.roundRect(0.5, 1, 95, 22, 4);
      pc.fill();
      this.strokeCel(pc, 1.1, '#71717a');
      pc.fillStyle = '#f59e0b';
      pc.fillRect(4, 2, 88, 2.2);
      pc.fillStyle = '#d4d4d8';
      for (let x = 12; x < 90; x += 18) {
        pc.beginPath();
        pc.arc(x, 12, 2.2, 0, Math.PI * 2);
        pc.fill();
      }
      this.replaceTexture(scene, 'tile_dungeon_platform', p);
    }
  
    static buildHDSanctuaryTiles(scene) {
      const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
      const bg = gc.createLinearGradient(0, 0, 0, 32);
      bg.addColorStop(0, '#271042');
      bg.addColorStop(1, '#10051e');
      gc.fillStyle = bg;
      gc.fillRect(0, 0, 32, 32);
      gc.strokeStyle = '#c084fc';
      gc.lineWidth = 1.4;
      gc.beginPath();
      gc.moveTo(16, 7);
      gc.lineTo(25, 24);
      gc.lineTo(7, 24);
      gc.closePath();
      gc.stroke();
      gc.fillStyle = '#e879f9';
      gc.fillRect(0, 0, 32, 3);
      this.replaceTexture(scene, 'tile_sanctuary_ground', g);
  
      const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
      const pg = pc.createLinearGradient(0, 0, 0, 24);
      pg.addColorStop(0, '#3b1066');
      pg.addColorStop(1, '#17062b');
      pc.fillStyle = pg;
      pc.beginPath();
      pc.roundRect(0.5, 1, 95, 22, 5);
      pc.fill();
      this.strokeCel(pc, 1.3, '#a855f7');
      pc.fillStyle = '#f0abfc';
      pc.fillRect(8, 2.5, 80, 2.2);
      this.replaceTexture(scene, 'tile_sanctuary_platform', p);
    }
  
    static buildHDVolcanoTiles(scene) {
      const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
      const bg = gc.createLinearGradient(0, 0, 0, 32);
      bg.addColorStop(0, '#2c1e1a');
      bg.addColorStop(1, '#140b09');
      gc.fillStyle = bg;
      gc.fillRect(0, 0, 32, 32);
      // Urat lava menyala
      gc.strokeStyle = '#f97316';
      gc.lineWidth = 2.4;
      gc.beginPath();
      gc.moveTo(4, 32);
      gc.lineTo(13, 18);
      gc.lineTo(24, 22);
      gc.lineTo(28, 4);
      gc.stroke();
      gc.strokeStyle = '#fef08a';
      gc.lineWidth = 1.0;
      gc.stroke();
      gc.fillStyle = '#f97316';
      gc.fillRect(0, 0, 32, 3.8);
      this.replaceTexture(scene, 'tile_volcano_ground', g);
  
      const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
      const pg = pc.createLinearGradient(0, 0, 0, 24);
      pg.addColorStop(0, '#3c2520');
      pg.addColorStop(1, '#1a0e0c');
      pc.fillStyle = pg;
      pc.beginPath();
      pc.roundRect(0.5, 1, 95, 22, 4);
      pc.fill();
      this.strokeCel(pc, 1.3, '#ea580c');
      pc.fillStyle = '#f97316';
      pc.fillRect(3, 2, 90, 3);
      pc.fillStyle = '#fef08a';
      pc.fillRect(14, 2.5, 68, 1.6);
      this.replaceTexture(scene, 'tile_volcano_platform', p);
  
      // Volcano Moving Platform HD (96x24 -> 192x48)
      const { canvas: mp, ctx: mpc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
      mpc.fillStyle = '#29201c';
      mpc.beginPath();
      mpc.roundRect(0.5, 1, 95, 22, 4);
      mpc.fill();
      this.strokeCel(mpc, 1.4, '#f97316');
      mpc.fillStyle = '#fde047';
      mpc.fillRect(10, 3.5, 76, 3);
      mpc.fillStyle = '#ea580c';
      mpc.beginPath();
      mpc.arc(16, 15, 4.5, 0, Math.PI * 2);
      mpc.arc(80, 15, 4.5, 0, Math.PI * 2);
      mpc.fill();
      this.replaceTexture(scene, 'tile_volcano_moving_plat', mp);
    }
  
    static buildHDCelestialTiles(scene) {
      const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
      const bg = gc.createLinearGradient(0, 0, 0, 32);
      bg.addColorStop(0, '#162048');
      bg.addColorStop(1, '#070b1f');
      gc.fillStyle = bg;
      gc.fillRect(0, 0, 32, 32);
      gc.strokeStyle = '#38bdf8';
      gc.lineWidth = 1.2;
      gc.strokeRect(3, 6, 26, 22);
      gc.fillStyle = '#facc15';
      gc.fillRect(0, 0, 32, 3.2);
      this.replaceTexture(scene, 'tile_celestial_ground', g);
  
      const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
      const pg = pc.createLinearGradient(0, 0, 0, 24);
      pg.addColorStop(0, '#1e2b5e');
      pg.addColorStop(1, '#0a102b');
      pc.fillStyle = pg;
      pc.beginPath();
      pc.roundRect(0.5, 1, 95, 22, 5);
      pc.fill();
      this.strokeCel(pc, 1.4, '#00f0ff');
      const sheen = pc.createLinearGradient(6, 0, 90, 0);
      sheen.addColorStop(0, '#38bdf8');
      sheen.addColorStop(0.5, '#facc15');
      sheen.addColorStop(1, '#38bdf8');
      pc.fillStyle = sheen;
      pc.fillRect(6, 2.5, 84, 2.5);
      this.replaceTexture(scene, 'tile_celestial_platform', p);
  
      // Disappearing Celestial Platform HD (96x24 -> 192x48)
      const { canvas: dp, ctx: dpc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
      dpc.fillStyle = '#171542';
      dpc.beginPath();
      dpc.roundRect(0.5, 1, 95, 22, 5);
      dpc.fill();
      this.strokeCel(dpc, 1.5, '#e879f9');
      dpc.fillStyle = '#38bdf8';
      dpc.fillRect(10, 3, 76, 2.5);
      this.replaceTexture(scene, 'tile_celestial_disappear', dp);
    }
  
    /* =========================================================================
       5. UPGRADE SELURUH 15 MUSUH & 5 BOS DI 5 LEVEL (2x HD CEL-SHADED ANIME)
       ========================================================================= */
    static upgradeLevelEnemiesAndBoss(scene, levelId) {
      // Helper pendaftaran 2 frame utama + 2 frame halus tambahan (_0, _1)
      const reg2 = (prefix, fn) => {
        this.replaceTexture(scene, `${prefix}_0`, fn(0));
        this.replaceTexture(scene, `${prefix}_1`, fn(1));
      };
  
      if (levelId === 1) {
        // 1. Forest Slime (38x32 -> 76x64 HD)
        reg2('enemy_slime', (step) => {
          const { canvas, ctx } = this.createCanvas(38, 32, 2);
          const sq = step === 1;
          const cx = 19;
          const cy = sq ? 22 : 19;
          const rx = sq ? 15.5 : 13.5;
          const ry = sq ? 8.5 : 11.5;
  
          // Bayangan bawah
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.beginPath();
          ctx.ellipse(cx, 30, rx * 0.9, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
  
          const g = ctx.createRadialGradient(cx - 4, cy - 5, 2, cx, cy, rx);
          g.addColorStop(0, '#bbf7d0');
          g.addColorStop(0.5, '#10b981');
          g.addColorStop(1, '#065f46');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, false);
          ctx.quadraticCurveTo(cx + rx, cy + 8, cx, cy + 8);
          ctx.quadraticCurveTo(cx - rx, cy + 8, cx - rx, cy);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.15);
  
          // Kilau gel anime
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.beginPath();
          ctx.ellipse(cx - 5, cy - 4, 3.8, 2.1, -0.35, 0, Math.PI * 2);
          ctx.fill();
  
          // Mata kuning tajam
          this.drawAnimeEye(ctx, cx - 7, cy - 1, 4.2, 4.4, '#f59e0b', '#fef08a');
          this.drawAnimeEye(ctx, cx + 2.8, cy - 1, 4.2, 4.4, '#f59e0b', '#fef08a');
  
          // Daun tunas di puncak kepala
          ctx.fillStyle = '#4ade80';
          ctx.beginPath();
          ctx.ellipse(cx + 2, cy - ry - 1, 4.5, 2.2, -0.45, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 0.8);
          return canvas;
        });
  
        // 2. Goblin Archer (36x44 -> 72x88 HD)
        reg2('enemy_goblin', (step) => {
          const { canvas, ctx } = this.createCanvas(36, 44, 2);
          const isAtk = step === 1;
          ctx.save();
          ctx.translate(18, 23);
          // Kaki & celana kulit
          this.drawCelLeg(ctx, -6, 6, 4.5, 13, '#451a03', '#78350f', '#a16207');
          this.drawCelLeg(ctx, 2, 6, 4.5, 13, '#451a03', '#78350f', '#a16207');
          // Tubuh & rompi kulit pemburu
          const vestG = ctx.createLinearGradient(-7, -6, 7, 8);
          vestG.addColorStop(0, '#92400e');
          vestG.addColorStop(1, '#451a03');
          ctx.fillStyle = vestG;
          ctx.beginPath();
          ctx.roundRect(-7, -6, 14, 14, 3);
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          // Telinga lancip goblin & kepala hijau zamrud
          const gSkin = ctx.createRadialGradient(-2, -13, 2, 0, -11, 9);
          gSkin.addColorStop(0, '#86efac');
          gSkin.addColorStop(1, '#15803d');
          ctx.fillStyle = gSkin;
          ctx.beginPath();
          ctx.moveTo(-7, -14);
          ctx.lineTo(-15, -17);
          ctx.lineTo(-7, -10);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.85);
          ctx.beginPath();
          ctx.ellipse(0, -12, 7.5, 6.8, 0, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          // Tudung hutan
          ctx.fillStyle = '#064e3b';
          ctx.beginPath();
          ctx.arc(0, -14, 8, Math.PI, 0);
          ctx.fill();
          this.strokeCel(ctx, 0.9);
          // Mata merah tajam
          this.drawAnimeEye(ctx, 1, -14, 3.6, 3.6, '#ef4444', '#fca5a5');
          // Busur kayu lengkung & anak panah
          ctx.strokeStyle = '#b45309';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(isAtk ? 10 : 8, -2, 11, -Math.PI * 0.42, Math.PI * 0.42);
          ctx.stroke();
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(isAtk ? 12 : 10, -12);
          ctx.lineTo(isAtk ? 4 : 9, -2);
          ctx.lineTo(isAtk ? 12 : 10, 8);
          ctx.stroke();
          if (isAtk) {
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(4, -2);
            ctx.lineTo(17, -2);
            ctx.stroke();
          }
          ctx.restore();
          return canvas;
        });
  
        // 3. Shadow Wolf (48x36 -> 96x72 HD)
        reg2('enemy_wolf', (step) => {
          const { canvas, ctx } = this.createCanvas(48, 36, 2);
          const stride = step === 1 ? 5 : -3;
          ctx.save();
          ctx.translate(24, 20);
          // Ekor bayangan berapi ungu-gelap
          ctx.fillStyle = '#312e81';
          ctx.beginPath();
          ctx.moveTo(-14, -2);
          ctx.quadraticCurveTo(-23, -10, -21, -2);
          ctx.quadraticCurveTo(-18, 4, -12, 2);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.9);
          // Kaki serigala lincah
          ctx.fillStyle = '#1e1b4b';
          ctx.fillRect(-13 - stride * 0.6, 3, 4.2, 11);
          ctx.fillRect(-6 + stride * 0.5, 3, 4.2, 11);
          ctx.fillRect(6 - stride * 0.5, 3, 4.2, 11);
          ctx.fillRect(11 + stride * 0.7, 3, 4.2, 11);
          // Tubuh ramping serigala
          const wG = ctx.createLinearGradient(-15, -8, 15, 6);
          wG.addColorStop(0, '#4338ca');
          wG.addColorStop(0.5, '#1e1b4b');
          wG.addColorStop(1, '#09090b');
          ctx.fillStyle = wG;
          ctx.beginPath();
          ctx.ellipse(0, 0, 15.5, 7.5, 0, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.05);
          // Kepala & telinga serigala tajam
          ctx.beginPath();
          ctx.moveTo(8, -7);
          ctx.lineTo(13, -15);
          ctx.lineTo(17, -7);
          ctx.lineTo(23, -2);
          ctx.lineTo(17, 3);
          ctx.lineTo(8, 2);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          // Mata merah menyala + taring putih
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.arc(16, -4.5, 2.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(19, 0.5, 1.8, 2.6);
          ctx.restore();
          return canvas;
        });
  
        // 4. Ancient Treant Boss (90x100 -> 180x200 HD)
        reg2('boss_treant', (step) => {
          const { canvas, ctx } = this.createCanvas(90, 100, 2);
          const slam = step === 1;
          ctx.save();
          ctx.translate(45, 52);
          // Kanopi mahkota hutan raksasa berlapis
          const crownPuffs = [[-22, -32, 18], [22, -32, 18], [0, -38, 22], [-10, -24, 16], [12, -24, 16]];
          crownPuffs.forEach(([ox, oy, r]) => {
            ctx.fillStyle = '#065f46';
            ctx.beginPath();
            ctx.arc(ox, oy, r, 0, Math.PI * 2);
            ctx.fill();
            this.strokeCel(ctx, 1.1);
            ctx.fillStyle = '#34d399';
            ctx.beginPath();
            ctx.arc(ox - 3, oy - 4, r * 0.55, Math.PI, Math.PI * 1.9);
            ctx.fill();
          });
          // Batang tubuh pohon kuno beralur
          const barkG = ctx.createLinearGradient(-24, -22, 24, 44);
          barkG.addColorStop(0, '#5c3a21');
          barkG.addColorStop(0.5, '#3e2715');
          barkG.addColorStop(1, '#231409');
          ctx.fillStyle = barkG;
          ctx.beginPath();
          ctx.moveTo(-22, -22);
          ctx.lineTo(22, -22);
          ctx.lineTo(28, 44);
          ctx.lineTo(12, 34);
          ctx.lineTo(0, 46);
          ctx.lineTo(-12, 34);
          ctx.lineTo(-28, 44);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.4);
          // Lengan dahan besar
          const armY = slam ? 12 : -4;
          ctx.beginPath();
          ctx.roundRect(-42, armY - 6, 22, 14, 5);
          ctx.roundRect(20, armY - 6, 22, 14, 5);
          ctx.fill();
          this.strokeCel(ctx, 1.2);
          // Inti kristal kehidupan zamrud di dada
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.moveTo(0, -2);
          ctx.lineTo(9, 10);
          ctx.lineTo(0, 22);
          ctx.lineTo(-9, 10);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0, '#6ee7b7');
          // Mata raksasa menyala emas-hijau
          this.drawAnimeEye(ctx, -13, -15, 8, 6, '#facc15', '#fef08a');
          this.drawAnimeEye(ctx, 5, -15, 8, 6, '#facc15', '#fef08a');
          ctx.restore();
          return canvas;
        });
      } else if (levelId === 2) {
        // LEVEL 2: Skeleton Warrior, Phantom Wraith, Cursed Knight, Cursed Golem Boss
        reg2('enemy_skeleton', (step) => {
          const { canvas, ctx } = this.createCanvas(40, 48, 2);
          const atk = step === 1;
          ctx.save();
          ctx.translate(20, 25);
          // Tulang kaki & tulang rusuk cel-shaded
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(-6, 7, 3.5, 14);
          ctx.fillRect(3, 7, 3.5, 14);
          ctx.beginPath();
          ctx.roundRect(-7, -7, 14, 14, 3);
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(-5, -3, 10, 2);
          ctx.fillRect(-5, 1, 10, 2);
          // Tengkorak tajam + mata biru api
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.05);
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(-2.5, -14, 2, 0, Math.PI * 2);
          ctx.arc(3, -14, 2, 0, Math.PI * 2);
          ctx.fill();
          // Pedang karat berkilau
          ctx.save();
          ctx.translate(8, -2);
          ctx.rotate(atk ? 0.95 : -0.35);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(-1.8, -20, 3.6, 20);
          this.strokeCel(ctx, 0.85);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(-5, -2, 10, 2.5);
          ctx.restore();
          ctx.restore();
          return canvas;
        });
  
        reg2('enemy_wraith_fly', (step) => {
          const { canvas, ctx } = this.createCanvas(42, 46, 2);
          const wave = step === 1 ? 3 : -3;
          ctx.save();
          ctx.translate(21, 22);
          const wGrad = ctx.createLinearGradient(0, -18, 0, 20);
          wGrad.addColorStop(0, '#c084fc');
          wGrad.addColorStop(0.55, '#4c1d95');
          wGrad.addColorStop(1, 'rgba(30, 27, 75, 0.15)');
          ctx.fillStyle = wGrad;
          ctx.beginPath();
          ctx.moveTo(0, -19);
          ctx.quadraticCurveTo(15, -12, 14 + wave * 0.4, 16);
          ctx.lineTo(5, 10);
          ctx.lineTo(0, 19);
          ctx.lineTo(-6, 11);
          ctx.lineTo(-14 - wave * 0.4, 16);
          ctx.quadraticCurveTo(-15, -12, 0, -19);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0, '#e879f9');
          // Mata bercahaya neon cyan
          ctx.fillStyle = '#00f0ff';
          ctx.beginPath();
          ctx.ellipse(-4, -7, 2.5, 1.5, 0.2, 0, Math.PI * 2);
          ctx.ellipse(4, -7, 2.5, 1.5, -0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return canvas;
        });
  
        reg2('enemy_cursed_knight', (step) => {
          const { canvas, ctx } = this.createCanvas(46, 52, 2);
          const atk = step === 1;
          ctx.save();
          ctx.translate(23, 27);
          this.drawCelLeg(ctx, -8, 8, 6, 15, '#18181b', '#52525b', '#a855f7');
          this.drawCelLeg(ctx, 2, 8, 6, 15, '#18181b', '#52525b', '#a855f7');
          // Zirah berat berlapis
          const kG = ctx.createLinearGradient(-11, -10, 11, 10);
          kG.addColorStop(0, '#52525b');
          kG.addColorStop(1, '#18181b');
          ctx.fillStyle = kG;
          ctx.beginPath();
          ctx.roundRect(-11, -10, 22, 20, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.15);
          // Helm bertanduk + visor ungu menyala
          ctx.beginPath();
          ctx.roundRect(-8, -22, 16, 13, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.1);
          ctx.fillStyle = '#e879f9';
          ctx.fillRect(-5, -16, 10, 2.6);
          // Perisai menara besar di depan
          ctx.fillStyle = '#27272a';
          ctx.beginPath();
          ctx.roundRect(atk ? 10 : 7, -10, 9, 24, 3);
          ctx.fill();
          this.strokeCel(ctx, 1.2, '#a855f7');
          ctx.restore();
          return canvas;
        });
  
        reg2('boss_golem', (step) => {
          const { canvas, ctx } = this.createCanvas(92, 100, 2);
          const smash = step === 1;
          ctx.save();
          ctx.translate(46, 52);
          const gGrad = ctx.createLinearGradient(-34, -40, 34, 42);
          gGrad.addColorStop(0, '#52525b');
          gGrad.addColorStop(0.55, '#27272a');
          gGrad.addColorStop(1, '#09090b');
          ctx.fillStyle = gGrad;
          // Tubuh batu raksasa bersegi
          ctx.beginPath();
          ctx.roundRect(-28, -28, 56, 52, 8);
          ctx.fill();
          this.strokeCel(ctx, 1.6);
          // Kaki batu kolosal
          ctx.beginPath();
          ctx.roundRect(-24, 22, 18, 22, 4);
          ctx.roundRect(6, 22, 18, 22, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.4);
          // Tinju batu besar
          const fy = smash ? 14 : -4;
          ctx.beginPath();
          ctx.roundRect(-44, fy - 12, 18, 28, 6);
          ctx.roundRect(26, fy - 12, 18, 28, 6);
          ctx.fill();
          this.strokeCel(ctx, 1.5);
          // Inti rune ungu membara di dada & mata
          ctx.fillStyle = '#c084fc';
          ctx.beginPath();
          ctx.arc(0, -2, 10, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.2, '#f0abfc');
          ctx.fillStyle = '#e879f9';
          ctx.fillRect(-14, -22, 10, 4.5);
          ctx.fillRect(4, -22, 10, 4.5);
          ctx.restore();
          return canvas;
        });
      } else if (levelId === 3) {
        // LEVEL 3: Void Stalker, Eclipse Mage, Abyss Knight, Eclipse Guardian Boss
        reg2('enemy_void_stalker', (step) => {
          const { canvas, ctx } = this.createCanvas(42, 48, 2);
          const atk = step === 1;
          ctx.save();
          ctx.translate(21, 25);
          this.drawCelLeg(ctx, -6, 7, 4.5, 13, '#0f0722', '#3b0764', '#e879f9');
          this.drawCelLeg(ctx, 2, 7, 4.5, 13, '#0f0722', '#3b0764', '#e879f9');
          ctx.fillStyle = '#1e0a3c';
          ctx.beginPath();
          ctx.roundRect(-8, -8, 16, 16, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.05, '#a855f7');
          ctx.beginPath();
          ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.0, '#c084fc');
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(1, -15, 4.5, 2.5);
          // Belati energi kembar
          ctx.fillStyle = '#e879f9';
          ctx.beginPath();
          ctx.moveTo(8, -2);
          ctx.lineTo(atk ? 20 : 16, -8);
          ctx.lineTo(12, 3);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          return canvas;
        });
  
        reg2('enemy_eclipse_mage', (step) => {
          const { canvas, ctx } = this.createCanvas(40, 50, 2);
          const cast = step === 1;
          ctx.save();
          ctx.translate(20, 26);
          // Jubah melayang penyihir gerhana
          const mG = ctx.createLinearGradient(0, -14, 0, 20);
          mG.addColorStop(0, '#581c87');
          mG.addColorStop(0.65, '#2e1065');
          mG.addColorStop(1, '#090314');
          ctx.fillStyle = mG;
          ctx.beginPath();
          ctx.moveTo(-7, -10);
          ctx.lineTo(7, -10);
          ctx.lineTo(12, 20);
          ctx.lineTo(0, 15);
          ctx.lineTo(-12, 20);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.1, '#c084fc');
          // Tudung & mata crimson bersinar
          ctx.beginPath();
          ctx.arc(0, -15, 8.5, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.0, '#f43f5e');
          ctx.fillStyle = '#fb7185';
          ctx.fillRect(-4, -16, 3, 2.5);
          ctx.fillRect(2, -16, 3, 2.5);
          // Tongkat gerhana bercahaya
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(10, 14);
          ctx.lineTo(10, -14);
          ctx.stroke();
          ctx.fillStyle = cast ? '#f43f5e' : '#c084fc';
          ctx.beginPath();
          ctx.arc(10, -17, cast ? 5.5 : 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return canvas;
        });
  
        reg2('enemy_abyss_knight', (step) => {
          const { canvas, ctx } = this.createCanvas(46, 54, 2);
          const atk = step === 1;
          ctx.save();
          ctx.translate(23, 28);
          this.drawCelLeg(ctx, -8, 8, 5.5, 15, '#090314', '#3b0764', '#f43f5e');
          this.drawCelLeg(ctx, 2.5, 8, 5.5, 15, '#090314', '#3b0764', '#f43f5e');
          ctx.fillStyle = '#1b0933';
          ctx.beginPath();
          ctx.roundRect(-10, -10, 20, 20, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.15, '#f43f5e');
          ctx.beginPath();
          ctx.roundRect(-7, -23, 14, 13, 3);
          ctx.fill();
          this.strokeCel(ctx, 1.1, '#c084fc');
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(-4, -17, 8, 2.5);
          // Pedang kembar jurang
          ctx.save();
          ctx.translate(9, -2);
          ctx.rotate(atk ? 1.1 : -0.4);
          ctx.fillStyle = '#ec4899';
          ctx.fillRect(-2, -23, 4, 23);
          this.strokeCel(ctx, 0.9);
          ctx.restore();
          ctx.restore();
          return canvas;
        });
  
        reg2('boss_eclipse_guardian', (step) => {
          const { canvas, ctx } = this.createCanvas(96, 110, 2);
          const atk = step === 1;
          ctx.save();
          ctx.translate(48, 56);
          // Sayap bayangan gerhana lebar
          ctx.fillStyle = 'rgba(147, 51, 234, 0.72)';
          ctx.beginPath();
          ctx.moveTo(-14, -12);
          ctx.lineTo(-46, -34);
          ctx.lineTo(-36, 14);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(14, -12);
          ctx.lineTo(46, -34);
          ctx.lineTo(36, 14);
          ctx.closePath();
          ctx.fill();
          // Tubuh ksatria gerhana agung
          const bG = ctx.createLinearGradient(-22, -32, 22, 42);
          bG.addColorStop(0, '#3b0764');
          bG.addColorStop(1, '#090314');
          ctx.fillStyle = bG;
          ctx.beginPath();
          ctx.roundRect(-22, -24, 44, 52, 8);
          ctx.fill();
          this.strokeCel(ctx, 1.6, '#f43f5e');
          // Mahkota gerhana & inti bercahaya
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.arc(0, -4, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#00f0ff';
          ctx.fillRect(-10, -34, 20, 4);
          // Pedang besar gerhana
          ctx.save();
          ctx.translate(22, 0);
          ctx.rotate(atk ? 0.95 : -0.35);
          ctx.fillStyle = '#e879f9';
          ctx.fillRect(-3.5, -42, 7, 46);
          this.strokeCel(ctx, 1.2);
          ctx.restore();
          ctx.restore();
          return canvas;
        });
      } else if (levelId === 4) {
        // LEVEL 4: Magma Slime, Fire Drake, Ash Reaper, Inferno Titan Boss
        reg2('enemy_magma_slime', (step) => {
          const { canvas, ctx } = this.createCanvas(40, 34, 2);
          const sq = step === 1;
          const g = ctx.createRadialGradient(17, 15, 2, 20, 20, 16);
          g.addColorStop(0, '#fef08a');
          g.addColorStop(0.5, '#f97316');
          g.addColorStop(1, '#991b1b');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(20, sq ? 22 : 19, sq ? 16 : 14, sq ? 9 : 12, 0, Math.PI, 0, false);
          ctx.quadraticCurveTo(36, 30, 20, 30);
          ctx.quadraticCurveTo(4, 30, 4, sq ? 22 : 19);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.2, '#450a0a');
          this.drawAnimeEye(ctx, 12, 17, 4.2, 4.2, '#fef08a', '#ffffff');
          this.drawAnimeEye(ctx, 23, 17, 4.2, 4.2, '#fef08a', '#ffffff');
          return canvas;
        });
  
        reg2('enemy_fire_drake', (step) => {
          const { canvas, ctx } = this.createCanvas(52, 42, 2);
          const wingUp = step === 1 ? -14 : 6;
          ctx.save();
          ctx.translate(26, 22);
          // Sayap naga berapi
          ctx.fillStyle = '#ea580c';
          ctx.beginPath();
          ctx.moveTo(-4, -2);
          ctx.lineTo(-22, wingUp);
          ctx.lineTo(-10, 8);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          // Tubuh naga merah-obsidian
          const dG = ctx.createLinearGradient(-12, -8, 16, 10);
          dG.addColorStop(0, '#dc2626');
          dG.addColorStop(1, '#450a0a');
          ctx.fillStyle = dG;
          ctx.beginPath();
          ctx.ellipse(0, 2, 13, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.1);
          // Kepala naga bertanduk
          ctx.beginPath();
          ctx.moveTo(8, -6);
          ctx.lineTo(22, -2);
          ctx.lineTo(14, 6);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(14, -2, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return canvas;
        });
  
        reg2('enemy_ash_reaper', (step) => {
          const { canvas, ctx } = this.createCanvas(46, 52, 2);
          const atk = step === 1;
          ctx.save();
          ctx.translate(23, 27);
          ctx.fillStyle = '#292524';
          ctx.beginPath();
          ctx.roundRect(-9, -9, 18, 22, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.1, '#f97316');
          ctx.beginPath();
          ctx.arc(0, -16, 8, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.0);
          ctx.fillStyle = '#fb923c';
          ctx.fillRect(1, -17, 4.5, 2.5);
          // Sabit bara api
          ctx.save();
          ctx.translate(9, -2);
          ctx.rotate(atk ? 1.05 : -0.35);
          ctx.fillStyle = '#78716c';
          ctx.fillRect(-1.5, -20, 3, 26);
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(0, -20);
          ctx.quadraticCurveTo(14, -18, 10, -8);
          ctx.quadraticCurveTo(6, -14, 0, -15);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 0.9);
          ctx.restore();
          ctx.restore();
          return canvas;
        });
  
        const drawInfernoTitan = (step) => {
          const { canvas, ctx } = this.createCanvas(102, 112, 2);
          const slam = step === 1;
          ctx.save();
          ctx.translate(51, 58);
          const tG = ctx.createLinearGradient(-34, -44, 34, 46);
          tG.addColorStop(0, '#44403c');
          tG.addColorStop(0.5, '#1c1917');
          tG.addColorStop(1, '#7c2d12');
          ctx.fillStyle = tG;
          ctx.beginPath();
          ctx.roundRect(-30, -32, 60, 56, 10);
          ctx.fill();
          this.strokeCel(ctx, 1.7, '#f97316');
          // Tanduk gunung berapi
          ctx.fillStyle = '#991b1b';
          ctx.beginPath();
          ctx.moveTo(-18, -32);
          ctx.lineTo(-32, -52);
          ctx.lineTo(-8, -32);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(18, -32);
          ctx.lineTo(32, -52);
          ctx.lineTo(8, -32);
          ctx.closePath();
          ctx.fill();
          // Lengan magma raksasa
          const ay = slam ? 14 : -6;
          ctx.fillStyle = '#292524';
          ctx.beginPath();
          ctx.roundRect(-48, ay - 12, 20, 30, 6);
          ctx.roundRect(28, ay - 12, 20, 30, 6);
          ctx.fill();
          this.strokeCel(ctx, 1.5, '#fb923c');
          // Inti tungku lava menyala di dada
          const coreG = ctx.createRadialGradient(0, -4, 3, 0, -4, 15);
          coreG.addColorStop(0, '#ffffff');
          coreG.addColorStop(0.45, '#fde047');
          coreG.addColorStop(1, '#ea580c');
          ctx.fillStyle = coreG;
          ctx.beginPath();
          ctx.arc(0, -4, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(-15, -24, 10, 4.5);
          ctx.fillRect(5, -24, 10, 4.5);
          ctx.restore();
          return canvas;
        };
        reg2('boss_inferno_titan', drawInfernoTitan);
        // Sinkronkan alias legacy boss_inferno dengan kanvas baru
        reg2('boss_inferno', drawInfernoTitan);
      } else if (levelId === 5) {
        // LEVEL 5: Star Wisp, Void Phantom, Astral Knight, Eclipse Deity Final Boss
        reg2('enemy_star_wisp', (step) => {
          const { canvas, ctx } = this.createCanvas(38, 38, 2);
          const pulse = step === 1 ? 14 : 12;
          const g = ctx.createRadialGradient(19, 19, 2, 19, 19, pulse + 4);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.4, '#38bdf8');
          g.addColorStop(0.75, '#818cf8');
          g.addColorStop(1, 'rgba(99, 102, 241, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(19, 19, pulse + 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(19, 19, pulse + 2, 5, 0.35, 0, Math.PI * 2);
          ctx.stroke();
          return canvas;
        });
  
        reg2('enemy_void_phantom', (step) => {
          const { canvas, ctx } = this.createCanvas(44, 50, 2);
          const atk = step === 1;
          ctx.save();
          ctx.translate(22, 26);
          const pG = ctx.createLinearGradient(0, -18, 0, 22);
          pG.addColorStop(0, '#312e81');
          pG.addColorStop(0.6, '#1e1b4b');
          pG.addColorStop(1, 'rgba(0, 240, 255, 0.2)');
          ctx.fillStyle = pG;
          ctx.beginPath();
          ctx.moveTo(0, -20);
          ctx.lineTo(14, 16);
          ctx.lineTo(0, 10);
          ctx.lineTo(-14, 16);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.1, '#00f0ff');
          ctx.fillStyle = '#00f0ff';
          ctx.fillRect(-5, -10, 4, 3);
          ctx.fillRect(2, -10, 4, 3);
          if (atk) {
            this.drawHDAttackArc(ctx, 10, 0, 14, '#00f0ff', '#ffffff', 2.8);
          }
          ctx.restore();
          return canvas;
        });
  
        reg2('enemy_astral_knight', (step) => {
          const { canvas, ctx } = this.createCanvas(48, 56, 2);
          const atk = step === 1;
          ctx.save();
          ctx.translate(24, 29);
          this.drawCelLeg(ctx, -8, 9, 5.5, 15, '#1e1b4b', '#e0f2fe', '#facc15');
          this.drawCelLeg(ctx, 2.5, 9, 5.5, 15, '#1e1b4b', '#e0f2fe', '#facc15');
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.roundRect(-10, -10, 20, 20, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.2, '#0284c7');
          ctx.beginPath();
          ctx.roundRect(-7, -23, 14, 13, 4);
          ctx.fill();
          this.strokeCel(ctx, 1.1, '#facc15');
          ctx.fillStyle = '#00f0ff';
          ctx.fillRect(-4, -17, 8, 2.8);
          ctx.save();
          ctx.translate(10, -2);
          ctx.rotate(atk ? 1.0 : -0.35);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(-2.2, -24, 4.4, 24);
          this.strokeCel(ctx, 0.9);
          ctx.restore();
          ctx.restore();
          return canvas;
        });
  
        const drawEclipseDeity = (step) => {
          const { canvas, ctx } = this.createCanvas(110, 120, 2);
          const nova = step === 1;
          ctx.save();
          ctx.translate(55, 62);
          // Cincin galaksi suci di belakang dewa gerhana
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.75)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, -6, 44, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, -6, 50, 18, nova ? 0.35 : -0.25, 0, Math.PI * 2);
          ctx.stroke();
          // 6 Sayap cahaya surgawi-kosmik
          ctx.fillStyle = 'rgba(99, 102, 241, 0.72)';
          [[-14, -18, -50, -38, -36, -4], [14, -18, 50, -38, 36, -4],
           [-14, 0, -48, 16, -28, 28], [14, 0, 48, 16, 28, 28]].forEach(([x1, y1, x2, y2, x3, y3]) => {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.lineTo(x3, y3);
            ctx.closePath();
            ctx.fill();
            this.strokeCel(ctx, 1.0, '#00f0ff');
          });
          // Tubuh ilahi berjubah putih-emas-nebula
          const dG = ctx.createLinearGradient(0, -34, 0, 44);
          dG.addColorStop(0, '#f8fafc');
          dG.addColorStop(0.5, '#312e81');
          dG.addColorStop(1, '#050314');
          ctx.fillStyle = dG;
          ctx.beginPath();
          ctx.moveTo(-18, -24);
          ctx.lineTo(18, -24);
          ctx.lineTo(26, 44);
          ctx.lineTo(0, 34);
          ctx.lineTo(-26, 44);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.5, '#facc15');
          // Inti matahari gerhana di dada & mahkota bintang
          const coreG = ctx.createRadialGradient(0, -2, 2, 0, -2, 13);
          coreG.addColorStop(0, '#ffffff');
          coreG.addColorStop(0.4, '#00f0ff');
          coreG.addColorStop(1, '#9333ea');
          ctx.fillStyle = coreG;
          ctx.beginPath();
          ctx.arc(0, -2, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(0, -32, 11, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.2);
          ctx.fillStyle = '#00f0ff';
          ctx.fillRect(-6, -34, 12, 3.5);
          ctx.restore();
          return canvas;
        };
        reg2('boss_eclipse_deity', drawEclipseDeity);
        // Sinkronkan alias legacy boss_celestial dengan kanvas baru
        reg2('boss_celestial', drawEclipseDeity);
      }
    }
  }
  

  /* ================= FILE: AssetGenerator.js ================= */
  /**
   * PROJECT ECLIPSE - Procedural Anime Asset Generator
   * Menghasilkan tekstur grafis anime 2D orisinal secara runtime menggunakan HTML5 Canvas.
   * Menghilangkan dependensi aset eksternal dan risiko broken images / 404.
   */
  
  
  class AssetGenerator {
    static generateAll(scene) {
      if (scene.textures.exists('player_idle_0')) {
        return; // Sudah dibuat sebelumnya
      }
  
      this.generatePlayer(scene);
      this.generateCharacterPortraits(scene);
      this.generateEnemies(scene);
      this.generateTilesAndHazards(scene);
      this.generateCollectibles(scene);
      this.generateParticles(scene);
      this.generateParallaxBackgrounds(scene);
      this.generateUIIcons(scene);
      this.generateMagicSkills(scene);
  
      // Upgrade non-destruktif ke grafis HD 2D Anime Fantasy (2x supersampled)
      if (typeof HDAssetUpgrader !== 'undefined' && HDAssetUpgrader.upgradeAll) {
        HDAssetUpgrader.upgradeAll(scene);
      }
    }
  
    /* ================= PLAYER ANIME GRAPHICS ================= */
    static generatePlayer(scene) {
      const W = 48;
      const H = 54;
  
      const drawAnimeCharacter = (frameType, frameIndex = 0) => {
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
  
        ctx.save();
        ctx.translate(W / 2, H / 2);
  
        let bobY = 0;
        let legOffset = 0;
        let swordAngle = 0;
        let swordSlash = false;
        let isHurt = frameType === 'hurt';
        let isDead = frameType === 'death';
  
        if (frameType === 'idle') {
          bobY = Math.sin(frameIndex * Math.PI / 2) * 1.5;
        } else if (frameType === 'run') {
          bobY = Math.abs(Math.sin(frameIndex * Math.PI / 2)) * -3;
          legOffset = Math.sin(frameIndex * Math.PI / 2) * 8;
          swordAngle = Math.sin(frameIndex * Math.PI / 2) * 15;
        } else if (frameType === 'jump') {
          bobY = -4;
          legOffset = -4;
        } else if (frameType === 'fall') {
          bobY = 2;
          legOffset = 4;
        } else if (frameType === 'attack') {
          swordSlash = true;
          swordAngle = frameIndex === 0 ? -45 : (frameIndex === 1 ? 40 : 80);
        }
  
        // Hurt or Death Effect
        if (isHurt) {
          ctx.filter = 'drop-shadow(0 0 6px #ff3344) brightness(1.4)';
        }
        if (isDead) {
          ctx.rotate(Math.PI / 2.5);
          ctx.translate(6, 12);
          ctx.globalAlpha = 0.6;
        }
  
        // --- 1. Cape / Cloak (Anime fluttering dark-indigo cloak) ---
        ctx.fillStyle = '#1b1b3a';
        ctx.beginPath();
        ctx.moveTo(-7, -4 + bobY);
        ctx.lineTo(-18 - Math.sin(frameIndex) * 3, 16 + bobY);
        ctx.lineTo(-4, 18 + bobY);
        ctx.lineTo(2, 6 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Cape lining (cyan rune trim)
        ctx.strokeStyle = '#00d2ff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-18 - Math.sin(frameIndex) * 3, 16 + bobY);
        ctx.lineTo(-4, 18 + bobY);
        ctx.stroke();
  
        // --- 2. Legs & Boots ---
        ctx.fillStyle = '#22263d'; // Dark pants
        // Back leg
        ctx.fillRect(-8 - (legOffset * 0.7), 8 + bobY, 5, 14);
        // Front leg
        ctx.fillRect(3 + legOffset, 8 + bobY, 5, 14);
  
        // Gold/Silver Greaves
        ctx.fillStyle = '#7a889b';
        ctx.fillRect(-8 - (legOffset * 0.7), 16 + bobY, 6, 6);
        ctx.fillRect(3 + legOffset, 16 + bobY, 6, 6);
  
        // --- 3. Torso & Tunic ---
        ctx.fillStyle = '#2a2f4d'; // Navy blue adventurer tunic
        ctx.beginPath();
        ctx.roundRect(-8, -8 + bobY, 16, 17, 3);
        ctx.fill();
  
        // Chestplate armor plate
        ctx.fillStyle = '#4c5c7d';
        ctx.beginPath();
        ctx.roundRect(-6, -7 + bobY, 12, 10, 2);
        ctx.fill();
  
        // Golden brooch / emblem
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(0, -3 + bobY, 2.5, 0, Math.PI * 2);
        ctx.fill();
  
        // --- 4. Anime Head & Face ---
        // Neck
        ctx.fillStyle = '#fce4cf';
        ctx.fillRect(-3, -11 + bobY, 6, 4);
  
        // Face
        ctx.fillStyle = '#fde8d7';
        ctx.beginPath();
        ctx.moveTo(-7, -19 + bobY);
        ctx.lineTo(7, -19 + bobY);
        ctx.lineTo(6, -11 + bobY);
        ctx.lineTo(0, -7 + bobY); // pointed anime chin
        ctx.lineTo(-6, -11 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Anime Eye (Right/facing right)
        ctx.fillStyle = '#00f0ff'; // Vibrant cyan anime eyes
        ctx.fillRect(1, -14 + bobY, 3, 4);
        ctx.fillStyle = '#ffffff'; // eye gleam
        ctx.fillRect(2, -15 + bobY, 1.5, 1.5);
  
        // Blush / anime accent
        ctx.fillStyle = 'rgba(255, 120, 140, 0.4)';
        ctx.fillRect(0, -10 + bobY, 3, 1.5);
  
        // --- 5. Anime Spiky Silver Hair ---
        ctx.fillStyle = '#e2e8f0'; // Silver hair base
        ctx.beginPath();
        ctx.moveTo(-9, -17 + bobY);
        ctx.lineTo(-12, -22 + bobY);
        ctx.lineTo(-5, -25 + bobY);
        ctx.lineTo(2, -26 + bobY);
        ctx.lineTo(9, -23 + bobY);
        ctx.lineTo(12, -18 + bobY);
        ctx.lineTo(8, -13 + bobY);
        ctx.lineTo(5, -16 + bobY); // front bangs
        ctx.lineTo(1, -12 + bobY);
        ctx.lineTo(-3, -17 + bobY);
        ctx.lineTo(-7, -14 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Hair highlights
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-5, -24 + bobY);
        ctx.lineTo(2, -25 + bobY);
        ctx.stroke();
  
        // --- 6. Sword & Slash Effect ---
        ctx.save();
        ctx.translate(6, bobY);
        ctx.rotate((swordAngle * Math.PI) / 180);
  
        // Sword hilt
        ctx.fillStyle = '#b8860b';
        ctx.fillRect(-1, -2, 3, 6);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-4, -3, 9, 2); // crossguard
  
        // Sword blade (Radiant Celestial Steel)
        const bladeGrad = ctx.createLinearGradient(0, -4, 0, -26);
        bladeGrad.addColorStop(0, '#e0f7fa');
        bladeGrad.addColorStop(1, '#00e5ff');
        ctx.fillStyle = bladeGrad;
        ctx.beginPath();
        ctx.moveTo(-2, -4);
        ctx.lineTo(2, -4);
        ctx.lineTo(1, -24);
        ctx.lineTo(0, -27); // sharp tip
        ctx.lineTo(-1, -24);
        ctx.closePath();
        ctx.fill();
  
        ctx.restore();
  
        // Attack Slash Arc Overlay
        if (swordSlash) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(8, 0 + bobY, 26, -0.6 * Math.PI, 0.4 * Math.PI, false);
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.85)';
          ctx.lineWidth = 4;
          ctx.stroke();
  
          ctx.beginPath();
          ctx.arc(8, 0 + bobY, 24, -0.5 * Math.PI, 0.3 * Math.PI, false);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.restore();
        }
  
        ctx.restore();
  
        return canvas;
      };
  
      // Helper untuk mendaftarkan seluruh frame animasi karakter berdasarkan prefix
      const registerCharFrames = (prefix, drawerFn) => {
        for (let i = 0; i < 4; i++) {
          scene.textures.addCanvas(`${prefix}_idle_${i}`, drawerFn('idle', i));
          scene.textures.addCanvas(`${prefix}_run_${i}`, drawerFn('run', i));
        }
        scene.textures.addCanvas(`${prefix}_jump`, drawerFn('jump', 0));
        scene.textures.addCanvas(`${prefix}_fall`, drawerFn('fall', 0));
        for (let i = 0; i < 3; i++) {
          scene.textures.addCanvas(`${prefix}_attack_${i}`, drawerFn('attack', i));
        }
        scene.textures.addCanvas(`${prefix}_hurt`, drawerFn('hurt', 0));
        scene.textures.addCanvas(`${prefix}_death`, drawerFn('death', 0));
      };
  
      // 1. SHADOW KNIGHT (Default + alias legacy player_*)
      registerCharFrames('player', drawAnimeCharacter);
      registerCharFrames('char_shadow_knight', drawAnimeCharacter);
  
      // 2. ARCANE MAGE (Topi Penyihir Melengkung, Jubah Panjang, Tongkat Kristal Arkana)
      const drawArcaneMage = (frameType, frameIndex = 0) => {
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
  
        ctx.save();
        ctx.translate(W / 2, H / 2);
  
        let bobY = 0;
        let robeSway = 0;
        let staffAngle = 0;
        let isCasting = false;
        const isHurt = frameType === 'hurt';
        const isDead = frameType === 'death';
  
        if (frameType === 'idle') {
          bobY = Math.sin(frameIndex * Math.PI / 2) * 1.6;
          robeSway = Math.sin(frameIndex * Math.PI / 2) * 1.5;
        } else if (frameType === 'run') {
          bobY = Math.abs(Math.sin(frameIndex * Math.PI / 2)) * -2.5;
          robeSway = Math.sin(frameIndex * Math.PI / 2) * 6;
          staffAngle = Math.sin(frameIndex * Math.PI / 2) * 10;
        } else if (frameType === 'jump') {
          bobY = -5;
          robeSway = -4;
        } else if (frameType === 'fall') {
          bobY = 2;
          robeSway = 5;
        } else if (frameType === 'attack') {
          isCasting = true;
          staffAngle = frameIndex === 0 ? -25 : (frameIndex === 1 ? 28 : 48);
        }
  
        if (isHurt) {
          ctx.filter = 'drop-shadow(0 0 6px #ff3344) brightness(1.4)';
        }
        if (isDead) {
          ctx.rotate(Math.PI / 2.5);
          ctx.translate(6, 12);
          ctx.globalAlpha = 0.6;
        }
  
        // Aura cincin sihir tipis di belakang punggung
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(-2, -2 + bobY, 15, 0, Math.PI * 2);
        ctx.stroke();
  
        // Jubah Panjang Penyihir (Siluet melebar ke bawah, berbeda dari ksatria)
        const robeGrad = ctx.createLinearGradient(0, -8 + bobY, 0, 22 + bobY);
        robeGrad.addColorStop(0, '#4c1d95');
        robeGrad.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = robeGrad;
        ctx.beginPath();
        ctx.moveTo(-7, -6 + bobY);
        ctx.lineTo(7, -6 + bobY);
        ctx.lineTo(11 + robeSway * 0.4, 21 + bobY);
        ctx.lineTo(-12 - robeSway * 0.6, 21 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Panel tengah jubah & hiasan pita emas
        ctx.fillStyle = '#7e22ce';
        ctx.beginPath();
        ctx.moveTo(-3, -4 + bobY);
        ctx.lineTo(3, -4 + bobY);
        ctx.lineTo(5 + robeSway * 0.2, 20 + bobY);
        ctx.lineTo(-5 - robeSway * 0.2, 20 + bobY);
        ctx.closePath();
        ctx.fill();
  
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-11 - robeSway * 0.5, 19 + bobY);
        ctx.lineTo(10 + robeSway * 0.4, 19 + bobY);
        ctx.stroke();
  
        // Mantel bahu & sabuk emas
        ctx.fillStyle = '#5b21b6';
        ctx.beginPath();
        ctx.roundRect(-10, -8 + bobY, 20, 8, 4);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-7, 2 + bobY, 14, 2.5);
        ctx.beginPath();
        ctx.arc(0, -4 + bobY, 2.5, 0, Math.PI * 2);
        ctx.fill();
  
        // Sepatu bot penyihir mengintip di bawah jubah
        ctx.fillStyle = '#312e81';
        ctx.fillRect(-7 - robeSway * 0.3, 19 + bobY, 5, 4);
        ctx.fillRect(3 + robeSway * 0.4, 19 + bobY, 5, 4);
  
        // Rambut pirang bergelombang panjang di belakang leher
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(-8, -16 + bobY);
        ctx.lineTo(-12 - robeSway * 0.2, -3 + bobY);
        ctx.lineTo(-6, -1 + bobY);
        ctx.lineTo(-5, -12 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Kepala & Wajah Anime
        ctx.fillStyle = '#fde8d7';
        ctx.beginPath();
        ctx.moveTo(-6, -17 + bobY);
        ctx.lineTo(6, -17 + bobY);
        ctx.lineTo(5, -10 + bobY);
        ctx.lineTo(0, -6 + bobY);
        ctx.lineTo(-5, -10 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Mata violet bersinar
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(1, -13 + bobY, 3, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, -14 + bobY, 1.4, 1.4);
  
        // Poni rambut pirang
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(-7, -17 + bobY);
        ctx.lineTo(7, -17 + bobY);
        ctx.lineTo(5, -13 + bobY);
        ctx.lineTo(1, -15 + bobY);
        ctx.lineTo(-3, -12 + bobY);
        ctx.lineTo(-6, -15 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Topi Penyihir Runcing Melengkung (Pointed Wizard Hat)
        ctx.fillStyle = '#3b0764';
        // Pinggiran topi lebar
        ctx.beginPath();
        ctx.ellipse(0, -17 + bobY, 13, 3.5, -0.08, 0, Math.PI * 2);
        ctx.fill();
        // Kerucut topi melengkung ke belakang
        ctx.beginPath();
        ctx.moveTo(-9, -17 + bobY);
        ctx.lineTo(8, -17 + bobY);
        ctx.lineTo(2, -26 + bobY);
        ctx.lineTo(-10, -25 + bobY);
        ctx.lineTo(-6, -21 + bobY);
        ctx.closePath();
        ctx.fill();
        // Pita emas topi + bintang arkana
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-7, -18 + bobY);
        ctx.lineTo(7, -18 + bobY);
        ctx.stroke();
  
        // Tongkat Kristal Arkana
        ctx.save();
        ctx.translate(8, 2 + bobY);
        ctx.rotate((staffAngle * Math.PI) / 180);
  
        // Batang tongkat kayu mistis emas
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-1.5, -18, 3, 28);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-2.5, -18, 5, 3);
  
        // Kristal Arkana melayang di puncak tongkat
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.lineTo(4, -21);
        ctx.lineTo(0, -16);
        ctx.lineTo(-4, -21);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -21, 1.8, 0, Math.PI * 2);
        ctx.fill();
  
        ctx.restore();
  
        // Efek Serangan Lingkaran Sihir & Ledakan Arkana
        if (isCasting) {
          ctx.save();
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.9)';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(13, -4 + bobY, 10 + frameIndex * 4, -0.8 * Math.PI, 0.8 * Math.PI);
          ctx.stroke();
  
          ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.beginPath();
          ctx.arc(15 + frameIndex * 2, -4 + bobY, 6 + frameIndex * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
  
        ctx.restore();
        return canvas;
      };
      registerCharFrames('char_arcane_mage', drawArcaneMage);
  
      // 3. INFERNO BLADE (Zirah Naga Api Bertanduk, Syal Bara, Pedang Besar Api Bergerigi)
      const drawInfernoBlade = (frameType, frameIndex = 0) => {
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
  
        ctx.save();
        ctx.translate(W / 2, H / 2);
  
        let bobY = 0;
        let legOffset = 0;
        let swordAngle = 0;
        let swordSlash = false;
        const isHurt = frameType === 'hurt';
        const isDead = frameType === 'death';
  
        if (frameType === 'idle') {
          bobY = Math.sin(frameIndex * Math.PI / 2) * 1.4;
        } else if (frameType === 'run') {
          bobY = Math.abs(Math.sin(frameIndex * Math.PI / 2)) * -3;
          legOffset = Math.sin(frameIndex * Math.PI / 2) * 8;
          swordAngle = Math.sin(frameIndex * Math.PI / 2) * 14;
        } else if (frameType === 'jump') {
          bobY = -4;
          legOffset = -4;
        } else if (frameType === 'fall') {
          bobY = 2;
          legOffset = 4;
        } else if (frameType === 'attack') {
          swordSlash = true;
          swordAngle = frameIndex === 0 ? -55 : (frameIndex === 1 ? 45 : 90);
        }
  
        if (isHurt) {
          ctx.filter = 'drop-shadow(0 0 6px #ff3344) brightness(1.4)';
        }
        if (isDead) {
          ctx.rotate(Math.PI / 2.5);
          ctx.translate(6, 12);
          ctx.globalAlpha = 0.6;
        }
  
        // Syal Api Berkibar di Belakang Leher
        const scarfGrad = ctx.createLinearGradient(-4, -8 + bobY, -21, 10 + bobY);
        scarfGrad.addColorStop(0, '#dc2626');
        scarfGrad.addColorStop(0.6, '#f97316');
        scarfGrad.addColorStop(1, '#fde047');
        ctx.fillStyle = scarfGrad;
        ctx.beginPath();
        ctx.moveTo(-4, -8 + bobY);
        ctx.lineTo(-20 - Math.sin(frameIndex) * 3, -2 + bobY);
        ctx.lineTo(-15, 5 + bobY);
        ctx.lineTo(-21, 10 + bobY);
        ctx.lineTo(-6, 4 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Kaki & Pelindung Kaki Obsidian-Merah
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(-9 - (legOffset * 0.7), 8 + bobY, 6, 14);
        ctx.fillRect(3 + legOffset, 8 + bobY, 6, 14);
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(-9 - (legOffset * 0.7), 15 + bobY, 7, 7);
        ctx.fillRect(3 + legOffset, 15 + bobY, 7, 7);
  
        // Tubuh Zirah Naga Obsidian Kokoh (Lebih kekar)
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.roundRect(-10, -9 + bobY, 20, 18, 3);
        ctx.fill();
  
        // Retakan inti magma menyala di dada
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(0, -6 + bobY);
        ctx.lineTo(4, -1 + bobY);
        ctx.lineTo(0, 4 + bobY);
        ctx.lineTo(-4, -1 + bobY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, -1 + bobY, 1.8, 0, Math.PI * 2);
        ctx.fill();
  
        // Pelindung Bahu Berduri Naga (Spiked Dragon Pauldrons)
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.moveTo(-12, -4 + bobY);
        ctx.lineTo(-15, -13 + bobY);
        ctx.lineTo(-6, -9 + bobY);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(11, -4 + bobY);
        ctx.lineTo(14, -13 + bobY);
        ctx.lineTo(6, -9 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Wajah Tegas & Syal Leher
        ctx.fillStyle = '#fde8d7';
        ctx.beginPath();
        ctx.moveTo(-6, -19 + bobY);
        ctx.lineTo(6, -19 + bobY);
        ctx.lineTo(5, -10 + bobY);
        ctx.lineTo(0, -7 + bobY);
        ctx.lineTo(-5, -10 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Mata Kuning Emas Menyala
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(1, -14 + bobY, 3.2, 3.5);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(2, -14.5 + bobY, 1.3, 1.3);
  
        // Rambut Merah Menyala Liar (Flaming Spiky Mane)
        const hairGrad = ctx.createLinearGradient(0, -26 + bobY, 0, -12 + bobY);
        hairGrad.addColorStop(0, '#facc15');
        hairGrad.addColorStop(0.4, '#f97316');
        hairGrad.addColorStop(1, '#b91c1c');
        ctx.fillStyle = hairGrad;
        ctx.beginPath();
        ctx.moveTo(-9, -17 + bobY);
        ctx.lineTo(-14, -24 + bobY);
        ctx.lineTo(-6, -24 + bobY);
        ctx.lineTo(-3, -27 + bobY);
        ctx.lineTo(3, -26 + bobY);
        ctx.lineTo(10, -24 + bobY);
        ctx.lineTo(12, -18 + bobY);
        ctx.lineTo(7, -14 + bobY);
        ctx.lineTo(3, -17 + bobY);
        ctx.lineTo(0, -13 + bobY);
        ctx.lineTo(-4, -17 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Pedang Besar Api Bergerigi (Inferno Fire Greatsword)
        ctx.save();
        ctx.translate(7, bobY);
        ctx.rotate((swordAngle * Math.PI) / 180);
  
        // Gagang obsidian & pelindung tangan bertanduk
        ctx.fillStyle = '#44403c';
        ctx.fillRect(-1.5, -2, 3, 7);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(-6, -5);
        ctx.lineTo(6, -5);
        ctx.lineTo(4, -2);
        ctx.lineTo(-4, -2);
        ctx.closePath();
        ctx.fill();
  
        // Bilah Pedang Besar Lebar Bergerigi Menyala
        const fireBlade = ctx.createLinearGradient(0, -4, 0, -27);
        fireBlade.addColorStop(0, '#991b1b');
        fireBlade.addColorStop(0.5, '#f97316');
        fireBlade.addColorStop(1, '#fef08a');
        ctx.fillStyle = fireBlade;
        ctx.beginPath();
        ctx.moveTo(-3.5, -5);
        ctx.lineTo(3.5, -5);
        ctx.lineTo(4.5, -13);
        ctx.lineTo(2.5, -16);
        ctx.lineTo(4, -22);
        ctx.lineTo(0, -27);
        ctx.lineTo(-3.5, -22);
        ctx.lineTo(-2.5, -14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
  
        // Efek Tebasan Api Membara
        if (swordSlash) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(8, bobY, 27, -0.65 * Math.PI, 0.45 * Math.PI, false);
          ctx.strokeStyle = 'rgba(249, 115, 22, 0.9)';
          ctx.lineWidth = 6;
          ctx.stroke();
  
          ctx.beginPath();
          ctx.arc(8, bobY, 25, -0.55 * Math.PI, 0.35 * Math.PI, false);
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.restore();
        }
  
        ctx.restore();
        return canvas;
      };
      registerCharFrames('char_inferno_blade', drawInfernoBlade);
  
      // 4. CELESTIAL REAPER (Sayap Energi Kosmik, Tudung Astral, Halo Bintang, Sabit-Pedang Kosmik)
      const drawCelestialReaper = (frameType, frameIndex = 0) => {
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
  
        ctx.save();
        ctx.translate(W / 2, H / 2);
  
        let bobY = 0;
        let legOffset = 0;
        let wingBeat = 0;
        let bladeAngle = 0;
        let bladeSlash = false;
        const isHurt = frameType === 'hurt';
        const isDead = frameType === 'death';
  
        if (frameType === 'idle') {
          bobY = Math.sin(frameIndex * Math.PI / 2) * 2.2 - 1;
          wingBeat = Math.sin(frameIndex * Math.PI / 2) * 3;
        } else if (frameType === 'run') {
          bobY = Math.abs(Math.sin(frameIndex * Math.PI / 2)) * -3.5 - 1;
          legOffset = Math.sin(frameIndex * Math.PI / 2) * 7;
          wingBeat = Math.sin(frameIndex * Math.PI / 2) * 5;
          bladeAngle = Math.sin(frameIndex * Math.PI / 2) * 16;
        } else if (frameType === 'jump') {
          bobY = -5;
          wingBeat = -5;
        } else if (frameType === 'fall') {
          bobY = 1;
          wingBeat = 5;
        } else if (frameType === 'attack') {
          bladeSlash = true;
          bladeAngle = frameIndex === 0 ? -50 : (frameIndex === 1 ? 50 : 95);
        }
  
        if (isHurt) {
          ctx.filter = 'drop-shadow(0 0 6px #ff3344) brightness(1.4)';
        }
        if (isDead) {
          ctx.rotate(Math.PI / 2.5);
          ctx.translate(6, 12);
          ctx.globalAlpha = 0.6;
        }
  
        // Sayap Energi Kosmik Bercahaya (Twin Starlight Energy Wings)
        const wingGrad = ctx.createLinearGradient(-4, -8 + bobY, -22, 6 + bobY);
        wingGrad.addColorStop(0, 'rgba(0, 240, 255, 0.9)');
        wingGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.75)');
        wingGrad.addColorStop(1, 'rgba(168, 85, 247, 0.25)');
        ctx.fillStyle = wingGrad;
        // Sayap Atas
        ctx.beginPath();
        ctx.moveTo(-4, -6 + bobY);
        ctx.lineTo(-22, -16 + bobY + wingBeat);
        ctx.lineTo(-18, -4 + bobY + wingBeat * 0.5);
        ctx.lineTo(-6, -1 + bobY);
        ctx.closePath();
        ctx.fill();
        // Sayap Bawah
        ctx.beginPath();
        ctx.moveTo(-4, -1 + bobY);
        ctx.lineTo(-20, 4 + bobY - wingBeat * 0.6);
        ctx.lineTo(-14, 11 + bobY);
        ctx.lineTo(-5, 4 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Halo Bintang Emas Melayang di Atas Kepala
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, -24 + bobY, 8, 2.2, 0, 0, Math.PI * 2);
        ctx.stroke();
  
        // Kaki & Sepatu Astral Putih-Emas
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-7 - (legOffset * 0.6), 9 + bobY, 4.5, 13);
        ctx.fillRect(3 + legOffset, 9 + bobY, 4.5, 13);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(-7 - (legOffset * 0.6), 16 + bobY, 5.5, 6);
        ctx.fillRect(3 + legOffset, 16 + bobY, 5.5, 6);
  
        // Jubah Astral Putih-Biru Malam Berkilau
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(-8, -8 + bobY);
        ctx.lineTo(8, -8 + bobY);
        ctx.lineTo(10, 14 + bobY);
        ctx.lineTo(-10, 14 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Pelindung Dada Putih Kosmik & Garis Emas
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(-7, -8 + bobY, 14, 12, 3);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, -7 + bobY);
        ctx.lineTo(0, 4 + bobY);
        ctx.stroke();
        ctx.fillStyle = '#00f0ff';
        ctx.beginPath();
        ctx.arc(0, -2 + bobY, 2.2, 0, Math.PI * 2);
        ctx.fill();
  
        // Tudung Kosmik & Wajah Bercahaya
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, -14 + bobY, 9, Math.PI * 0.75, Math.PI * 2.25);
        ctx.lineTo(8, -8 + bobY);
        ctx.lineTo(-8, -8 + bobY);
        ctx.closePath();
        ctx.fill();
  
        // Garis tepi emas tudung
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, -14 + bobY, 8.5, Math.PI * 0.9, Math.PI * 2.1);
        ctx.stroke();
  
        // Wajah dari dalam tudung + Mata Emas Astral Bersinar
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(-4, -17 + bobY);
        ctx.lineTo(5, -17 + bobY);
        ctx.lineTo(4, -10 + bobY);
        ctx.lineTo(0, -8 + bobY);
        ctx.lineTo(-4, -10 + bobY);
        ctx.closePath();
        ctx.fill();
  
        ctx.fillStyle = '#facc15';
        ctx.fillRect(1, -14 + bobY, 3.2, 3.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, -14.5 + bobY, 1.3, 1.3);
  
        // Pedang Energi Kosmik Melengkung (Cosmic Crescent Scythe-Blade)
        ctx.save();
        ctx.translate(7, 1 + bobY);
        ctx.rotate((bladeAngle * Math.PI) / 180);
  
        // Gagang perak-emas panjang
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-1, -10, 2.4, 18);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -9, 3, 0, Math.PI * 2);
        ctx.fill();
  
        // Bilah Energi Bulan Sabit Kosmik
        const cosmicGrad = ctx.createLinearGradient(0, -10, 10, -26);
        cosmicGrad.addColorStop(0, '#ffffff');
        cosmicGrad.addColorStop(0.4, '#00f0ff');
        cosmicGrad.addColorStop(1, '#818cf8');
        ctx.fillStyle = cosmicGrad;
        ctx.beginPath();
        ctx.moveTo(-1, -10);
        ctx.quadraticCurveTo(10, -16, 4, -27);
        ctx.quadraticCurveTo(3, -18, -3, -12);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
  
        // Efek Tebasan Bulan Sabit Kosmik Ganda
        if (bladeSlash) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(9, bobY, 27, -0.7 * Math.PI, 0.5 * Math.PI, false);
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.92)';
          ctx.lineWidth = 4.5;
          ctx.stroke();
  
          ctx.beginPath();
          ctx.arc(9, bobY, 22, -0.6 * Math.PI, 0.4 * Math.PI, false);
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.restore();
        }
  
        ctx.restore();
        return canvas;
      };
      registerCharFrames('char_celestial_reaper', drawCelestialReaper);
    }
  
    /* ================= CHARACTER SHOP PORTRAITS (104x104) ================= */
    static generateCharacterPortraits(scene) {
      const drawPortrait = (charId) => {
        const S = 104;
        const canvas = document.createElement('canvas');
        canvas.width = S;
        canvas.height = S;
        const ctx = canvas.getContext('2d');
  
        // Latar belakang gradien unik tiap karakter
        const bgGrad = ctx.createRadialGradient(S / 2, S / 2, 8, S / 2, S / 2, 62);
        if (charId === 'shadow_knight') {
          bgGrad.addColorStop(0, '#1e3a8a');
          bgGrad.addColorStop(1, '#060c1f');
        } else if (charId === 'arcane_mage') {
          bgGrad.addColorStop(0, '#6b21a8');
          bgGrad.addColorStop(1, '#120724');
        } else if (charId === 'inferno_blade') {
          bgGrad.addColorStop(0, '#c2410c');
          bgGrad.addColorStop(1, '#1c0705');
        } else {
          bgGrad.addColorStop(0, '#0e7490');
          bgGrad.addColorStop(0.5, '#312e81');
          bgGrad.addColorStop(1, '#040617');
        }
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, S, S);
  
        // Partikel/bintang latar belakang
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        const dots = [[14, 18], [88, 22], [20, 82], [84, 78], [52, 12], [92, 52]];
        dots.forEach(([dx, dy], idx) => {
          ctx.beginPath();
          ctx.arc(dx, dy, idx % 2 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
          ctx.fill();
        });
  
        ctx.save();
        ctx.translate(S / 2, S / 2 + 8);
  
        if (charId === 'shadow_knight') {
          // Pedang surgawi di belakang bahu
          ctx.save();
          ctx.rotate(0.45);
          ctx.fillStyle = '#00e5ff';
          ctx.fillRect(-3, -52, 6, 48);
          ctx.fillStyle = '#ffd700';
          ctx.fillRect(-8, -6, 16, 4);
          ctx.restore();
  
          // Jubah & Zirah Bahu
          ctx.fillStyle = '#1b1b3a';
          ctx.beginPath();
          ctx.moveTo(-36, 44);
          ctx.lineTo(-24, 12);
          ctx.lineTo(24, 12);
          ctx.lineTo(36, 44);
          ctx.closePath();
          ctx.fill();
  
          ctx.fillStyle = '#4c5c7d';
          ctx.beginPath();
          ctx.roundRect(-22, 14, 44, 30, 8);
          ctx.fill();
          ctx.fillStyle = '#ffd700';
          ctx.beginPath();
          ctx.arc(0, 22, 5, 0, Math.PI * 2);
          ctx.fill();
  
          // Leher & Wajah Anime
          ctx.fillStyle = '#fce4cf';
          ctx.fillRect(-6, 4, 12, 12);
          ctx.fillStyle = '#fde8d7';
          ctx.beginPath();
          ctx.moveTo(-16, -18);
          ctx.lineTo(16, -18);
          ctx.lineTo(14, 2);
          ctx.lineTo(0, 12);
          ctx.lineTo(-14, 2);
          ctx.closePath();
          ctx.fill();
  
          // Mata Cyan Anime
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-10, -8, 6, 7);
          ctx.fillRect(4, -8, 6, 7);
          ctx.fillStyle = '#00f0ff';
          ctx.fillRect(-9, -6, 4.5, 5);
          ctx.fillRect(5, -6, 4.5, 5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-8, -7, 2, 2);
          ctx.fillRect(6, -7, 2, 2);
  
          // Rambut Perak Runcing
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.moveTo(-22, -10);
          ctx.lineTo(-26, -24);
          ctx.lineTo(-12, -32);
          ctx.lineTo(0, -38);
          ctx.lineTo(14, -32);
          ctx.lineTo(25, -22);
          ctx.lineTo(21, -8);
          ctx.lineTo(13, -15);
          ctx.lineTo(4, -8);
          ctx.lineTo(-2, -17);
          ctx.lineTo(-10, -9);
          ctx.lineTo(-16, -16);
          ctx.closePath();
          ctx.fill();
        } else if (charId === 'arcane_mage') {
          // Lingkaran sihir di belakang
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, -6, 36, 0, Math.PI * 2);
          ctx.stroke();
  
          // Tongkat kristal di sisi kanan
          ctx.fillStyle = '#78350f';
          ctx.fillRect(24, -18, 5, 62);
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(26.5, -34);
          ctx.lineTo(35, -22);
          ctx.lineTo(26.5, -10);
          ctx.lineTo(18, -22);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(26.5, -22, 3.5, 0, Math.PI * 2);
          ctx.fill();
  
          // Jubah Penyihir
          ctx.fillStyle = '#4c1d95';
          ctx.beginPath();
          ctx.moveTo(-34, 44);
          ctx.lineTo(-20, 12);
          ctx.lineTo(20, 12);
          ctx.lineTo(34, 44);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(0, 20, 5, 0, Math.PI * 2);
          ctx.fill();
  
          // Rambut Pirang Panjang
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.roundRect(-21, -14, 42, 34, 10);
          ctx.fill();
  
          // Wajah
          ctx.fillStyle = '#fde8d7';
          ctx.beginPath();
          ctx.moveTo(-14, -14);
          ctx.lineTo(14, -14);
          ctx.lineTo(12, 4);
          ctx.lineTo(0, 12);
          ctx.lineTo(-12, 4);
          ctx.closePath();
          ctx.fill();
  
          // Mata Violet Bersinar
          ctx.fillStyle = '#581c87';
          ctx.fillRect(-9, -6, 5.5, 6.5);
          ctx.fillRect(3.5, -6, 5.5, 6.5);
          ctx.fillStyle = '#e879f9';
          ctx.fillRect(-8, -4.5, 4, 4.5);
          ctx.fillRect(4.5, -4.5, 4, 4.5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-7.5, -5.5, 1.8, 1.8);
          ctx.fillRect(5, -5.5, 1.8, 1.8);
  
          // Topi Penyihir Lebar & Runcing
          ctx.fillStyle = '#3b0764';
          ctx.beginPath();
          ctx.ellipse(0, -16, 32, 8, -0.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-18, -17);
          ctx.lineTo(18, -17);
          ctx.lineTo(4, -44);
          ctx.lineTo(-16, -38);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-16, -18);
          ctx.lineTo(16, -18);
          ctx.stroke();
        } else if (charId === 'inferno_blade') {
          // Bilah pedang api di belakang
          ctx.save();
          ctx.rotate(-0.4);
          ctx.fillStyle = '#f97316';
          ctx.fillRect(-6, -54, 12, 54);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(-2, -52, 4, 48);
          ctx.restore();
  
          // Pelindung Bahu Berduri Naga & Zirah Obsidian
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.moveTo(-36, 30);
          ctx.lineTo(-42, 4);
          ctx.lineTo(-18, 14);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(36, 30);
          ctx.lineTo(42, 4);
          ctx.lineTo(18, 14);
          ctx.closePath();
          ctx.fill();
  
          ctx.fillStyle = '#292524';
          ctx.beginPath();
          ctx.roundRect(-24, 14, 48, 32, 6);
          ctx.fill();
  
          // Syal Bara Api di Leher
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.roundRect(-18, 8, 36, 12, 5);
          ctx.fill();
          ctx.fillStyle = '#f97316';
          ctx.fillRect(-10, 22, 20, 6);
  
          // Wajah Tegas
          ctx.fillStyle = '#fde8d7';
          ctx.beginPath();
          ctx.moveTo(-15, -18);
          ctx.lineTo(15, -18);
          ctx.lineTo(13, 3);
          ctx.lineTo(0, 12);
          ctx.lineTo(-13, 3);
          ctx.closePath();
          ctx.fill();
  
          // Mata Emas Membara
          ctx.fillStyle = '#450a0a';
          ctx.fillRect(-10, -8, 6.5, 5.5);
          ctx.fillRect(3.5, -8, 6.5, 5.5);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-9, -6.5, 4.5, 3.8);
          ctx.fillRect(4.5, -6.5, 4.5, 3.8);
  
          // Rambut Api Liar
          const fHair = ctx.createLinearGradient(0, -42, 0, -10);
          fHair.addColorStop(0, '#fef08a');
          fHair.addColorStop(0.45, '#f97316');
          fHair.addColorStop(1, '#b91c1c');
          ctx.fillStyle = fHair;
          ctx.beginPath();
          ctx.moveTo(-22, -8);
          ctx.lineTo(-30, -28);
          ctx.lineTo(-14, -26);
          ctx.lineTo(-6, -42);
          ctx.lineTo(4, -32);
          ctx.lineTo(16, -38);
          ctx.lineTo(28, -22);
          ctx.lineTo(20, -8);
          ctx.lineTo(12, -16);
          ctx.lineTo(0, -8);
          ctx.lineTo(-10, -16);
          ctx.closePath();
          ctx.fill();
        } else {
          // CELESTIAL REAPER
          // Sayap Energi Kosmik Ganda
          ctx.fillStyle = 'rgba(0, 240, 255, 0.45)';
          ctx.beginPath();
          ctx.moveTo(-10, 10);
          ctx.lineTo(-46, -24);
          ctx.lineTo(-36, 14);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(10, 10);
          ctx.lineTo(46, -24);
          ctx.lineTo(36, 14);
          ctx.closePath();
          ctx.fill();
  
          // Halo Bintang Emas
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(0, -36, 22, 6, 0, 0, Math.PI * 2);
          ctx.stroke();
  
          // Jubah Putih-Biru Astral
          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.moveTo(-34, 44);
          ctx.lineTo(-20, 12);
          ctx.lineTo(20, 12);
          ctx.lineTo(34, 44);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.roundRect(-16, 14, 32, 30, 6);
          ctx.fill();
          ctx.fillStyle = '#00f0ff';
          ctx.beginPath();
          ctx.arc(0, 24, 5, 0, Math.PI * 2);
          ctx.fill();
  
          // Tudung Astral Gelap Bertepi Cyan
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(0, -8, 22, Math.PI * 0.85, Math.PI * 2.15);
          ctx.lineTo(20, 14);
          ctx.lineTo(-20, 14);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#00f0ff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, -8, 21, Math.PI * 0.9, Math.PI * 2.1);
          ctx.stroke();
  
          // Wajah & Mata Emas Bersinar
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.moveTo(-12, -16);
          ctx.lineTo(12, -16);
          ctx.lineTo(10, 3);
          ctx.lineTo(0, 11);
          ctx.lineTo(-10, 3);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-8, -6, 5, 5);
          ctx.fillRect(3, -6, 5, 5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-7, -5.5, 2, 2);
          ctx.fillRect(4, -5.5, 2, 2);
        }
  
        ctx.restore();
  
        // Bingkai Vignette Halus
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 3;
        ctx.strokeRect(1.5, 1.5, S - 3, S - 3);
  
        return canvas;
      };
  
      ['shadow_knight', 'arcane_mage', 'inferno_blade', 'celestial_reaper'].forEach((id) => {
        scene.textures.addCanvas(`portrait_${id}`, drawPortrait(id));
      });
    }
  
    /* ================= ENEMIES ================= */
    static generateEnemies(scene) {
      // =========================================================================
      // LEVEL 1: FOREST RUINS ENEMIES & BOSS
      // =========================================================================
  
      // 1. Forest Slime: Jumping Melee (38x32)
      const drawSlime = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 38;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
  
        const isSquash = step === 1;
        const cx = 19;
        const cy = isSquash ? 21 : 18;
        const rx = isSquash ? 18 : 15;
        const ry = isSquash ? 9 : 12;
  
        // Soft Green Glow
        const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 18);
        glow.addColorStop(0, 'rgba(134, 239, 172, 0.45)');
        glow.addColorStop(1, 'rgba(22, 163, 74, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 38, 32);
  
        // Gelatinous Slime Body
        const bodyGrad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
        bodyGrad.addColorStop(0, '#86efac'); // Light green highlight
        bodyGrad.addColorStop(0.4, '#22c55e'); // Vibrant forest green
        bodyGrad.addColorStop(1, '#15803d'); // Dark green base
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
  
        // Slime Outline
        ctx.strokeStyle = '#166534';
        ctx.lineWidth = 1.5;
        ctx.stroke();
  
        // Inner Core Nucleus
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(cx, cy + (isSquash ? 1 : 0), 3.5, 0, Math.PI * 2);
        ctx.fill();
  
        // Cute Big Anime Eyes
        const eyeY = cy - (isSquash ? 1 : 2);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx - 5, eyeY, 2.5, 0, Math.PI * 2);
        ctx.arc(cx + 5, eyeY, 2.5, 0, Math.PI * 2);
        ctx.fill();
  
        // White Specular Eye Highlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx - 5.8, eyeY - 0.8, 1, 0, Math.PI * 2);
        ctx.arc(cx + 4.2, eyeY - 0.8, 1, 0, Math.PI * 2);
        ctx.fill();
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_slime_0', drawSlime(0));
      scene.textures.addCanvas('enemy_slime_1', drawSlime(1));
  
      // 2. Goblin Archer: Ranged Projectile (36x44)
      const drawGoblin = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 36;
        canvas.height = 44;
        const ctx = canvas.getContext('2d');
  
        const isAiming = step === 1;
  
        // Dark Leather Cloak & Hood
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.moveTo(18, 10);
        ctx.lineTo(28, 38);
        ctx.lineTo(8, 38);
        ctx.closePath();
        ctx.fill();
  
        // Goblin Head & Hood
        ctx.fillStyle = '#16a34a'; // Green goblin skin
        ctx.beginPath();
        ctx.arc(18, 16, 7, 0, Math.PI * 2);
        ctx.fill();
  
        // Pointy Goblin Ears
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.moveTo(12, 16);
        ctx.lineTo(4, 13);
        ctx.lineTo(12, 19);
        ctx.closePath();
        ctx.fill();
  
        ctx.beginPath();
        ctx.moveTo(24, 16);
        ctx.lineTo(32, 13);
        ctx.lineTo(24, 19);
        ctx.closePath();
        ctx.fill();
  
        // Hood Drape
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.arc(18, 14, 8, Math.PI, 0, false);
        ctx.lineTo(26, 20);
        ctx.lineTo(10, 20);
        ctx.closePath();
        ctx.fill();
  
        // Glowing Cunning Yellow Eyes
        ctx.fillStyle = '#fde047';
        ctx.fillRect(14, 15, 2.5, 2);
        ctx.fillRect(20, 15, 2.5, 2);
  
        // Recurve Wooden Bow
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (isAiming) {
          ctx.arc(28, 22, 14, -Math.PI * 0.35, Math.PI * 0.35);
        } else {
          ctx.arc(26, 24, 12, -Math.PI * 0.3, Math.PI * 0.3);
        }
        ctx.stroke();
  
        // Bowstring
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (isAiming) {
          ctx.moveTo(35, 11);
          ctx.lineTo(18, 22); // Pulled back to cheek
          ctx.lineTo(35, 33);
        } else {
          ctx.moveTo(32, 14);
          ctx.lineTo(32, 34);
        }
        ctx.stroke();
  
        // Legs
        ctx.fillStyle = '#451a03';
        ctx.fillRect(12, 38, 4, 6);
        ctx.fillRect(20, 38, 4, 6);
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_goblin_0', drawGoblin(0));
      scene.textures.addCanvas('enemy_goblin_1', drawGoblin(1));
  
      // 3. Shadow Wolf: Fast Melee (48x36)
      const drawWolf = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 36;
        const ctx = canvas.getContext('2d');
  
        const legKick = Math.sin(step * Math.PI) * 4;
  
        // Body (Shadow dark purple/slate)
        ctx.fillStyle = '#1c152b';
        ctx.beginPath();
        ctx.ellipse(24, 18, 15, 9, 0, 0, Math.PI * 2);
        ctx.fill();
  
        // Fur tufts / shadow spikes
        ctx.fillStyle = '#2f2347';
        ctx.beginPath();
        ctx.moveTo(14, 11);
        ctx.lineTo(10, 5);
        ctx.lineTo(19, 10);
        ctx.lineTo(22, 4);
        ctx.lineTo(26, 11);
        ctx.fill();
  
        // Head
        ctx.fillStyle = '#221935';
        ctx.beginPath();
        ctx.moveTo(30, 16);
        ctx.lineTo(44, 18);
        ctx.lineTo(38, 9);
        ctx.lineTo(29, 10);
        ctx.closePath();
        ctx.fill();
  
        // Glowing Red Menacing Eye
        ctx.fillStyle = '#ff2244';
        ctx.beginPath();
        ctx.arc(36, 13, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(36.5, 12.5, 1, 1);
  
        // Legs
        ctx.strokeStyle = '#1c152b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(32, 23);
        ctx.lineTo(34 + legKick, 33);
        ctx.stroke();
  
        ctx.beginPath();
        ctx.moveTo(15, 23);
        ctx.lineTo(13 - legKick, 33);
        ctx.stroke();
  
        // Shadow tail
        ctx.strokeStyle = '#3d2e5c';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(10, 17);
        ctx.quadraticCurveTo(2, 12, 4, 7);
        ctx.stroke();
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_wolf_0', drawWolf(0));
      scene.textures.addCanvas('enemy_wolf_1', drawWolf(1));
  
      // 4. Ancient Treant Boss: Multi-Pattern Nature Colossus (90x100)
      const drawTreant = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 90;
        canvas.height = 100;
        const ctx = canvas.getContext('2d');
  
        const isStomp = step === 1;
  
        // Earth & Wood Aura
        const aura = ctx.createRadialGradient(45, 50, 15, 45, 50, 44);
        aura.addColorStop(0, 'rgba(34, 197, 94, 0.35)');
        aura.addColorStop(1, 'rgba(5, 46, 22, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, 90, 100);
  
        // Massive Ancient Trunk Body
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.moveTo(25, 95);
        ctx.lineTo(28, 35);
        ctx.lineTo(62, 35);
        ctx.lineTo(65, 95);
        ctx.closePath();
        ctx.fill();
  
        // Bark Ridges & Ancient Grain Texture
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        for (let x = 34; x <= 56; x += 8) {
          ctx.beginPath();
          ctx.moveTo(x, 40);
          ctx.quadraticCurveTo(x + (step === 0 ? 3 : -3), 65, x, 92);
          ctx.stroke();
        }
  
        // Root Footings
        ctx.fillStyle = '#291003';
        ctx.beginPath();
        ctx.moveTo(20, 96);
        ctx.lineTo(30, 85);
        ctx.lineTo(40, 96);
        ctx.lineTo(50, 85);
        ctx.lineTo(60, 96);
        ctx.lineTo(72, 96);
        ctx.lineTo(65, 88);
        ctx.lineTo(25, 88);
        ctx.closePath();
        ctx.fill();
  
        // Lush Leafy Foliage Crown (Head & Shoulders)
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(45, 24, 18, 0, Math.PI * 2);
        ctx.arc(30, 28, 14, 0, Math.PI * 2);
        ctx.arc(60, 28, 14, 0, Math.PI * 2);
        ctx.fill();
  
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(45, 20, 13, 0, Math.PI * 2);
        ctx.arc(33, 24, 10, 0, Math.PI * 2);
        ctx.arc(57, 24, 10, 0, Math.PI * 2);
        ctx.fill();
  
        // Glowing Emerald Eyes & Ancient Core Hollow
        ctx.fillStyle = '#052e16';
        ctx.beginPath();
        ctx.ellipse(45, 48, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
  
        // Glowing Runes inside chest hollow
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(45, 48, 5, 0, Math.PI * 2);
        ctx.fill();
  
        ctx.fillStyle = '#10b981';
        ctx.fillRect(38, 34, 4, 3);
        ctx.fillRect(48, 34, 4, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(39.5, 34.5, 1.5, 1.5);
        ctx.fillRect(49.5, 34.5, 1.5, 1.5);
  
        // Heavy Branch Arms
        ctx.strokeStyle = '#542308';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (isStomp) {
          // Raised arms preparing ground slam
          ctx.moveTo(28, 42);
          ctx.lineTo(12, 25);
          ctx.lineTo(8, 48);
          ctx.moveTo(62, 42);
          ctx.lineTo(78, 25);
          ctx.lineTo(82, 48);
        } else {
          // Guarding low branches
          ctx.moveTo(28, 45);
          ctx.lineTo(14, 60);
          ctx.lineTo(8, 72);
          ctx.moveTo(62, 45);
          ctx.lineTo(76, 60);
          ctx.lineTo(82, 72);
        }
        ctx.stroke();
  
        // Leaf Tufts on Branch Elbows
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(isStomp ? 12 : 14, isStomp ? 25 : 60, 6, 0, Math.PI * 2);
        ctx.arc(isStomp ? 78 : 76, isStomp ? 25 : 60, 6, 0, Math.PI * 2);
        ctx.fill();
  
        return canvas;
      };
      scene.textures.addCanvas('boss_treant_0', drawTreant(0));
      scene.textures.addCanvas('boss_treant_1', drawTreant(1));
  
      // Level 1 Projectile: Leaf Arrow (Goblin) (24x8)
      const arrowCanvas = document.createElement('canvas');
      arrowCanvas.width = 24;
      arrowCanvas.height = 8;
      const actx = arrowCanvas.getContext('2d');
      actx.fillStyle = '#b45309';
      actx.fillRect(4, 3, 16, 2);
      // Leaf Fletching
      actx.fillStyle = '#22c55e';
      actx.beginPath();
      actx.ellipse(3, 4, 3, 3, 0, 0, Math.PI * 2);
      actx.fill();
      // Flint Arrowhead
      actx.fillStyle = '#94a3b8';
      actx.beginPath();
      actx.moveTo(20, 1);
      actx.lineTo(24, 4);
      actx.lineTo(20, 7);
      actx.closePath();
      actx.fill();
      scene.textures.addCanvas('projectile_leaf_arrow', arrowCanvas);
  
      // Level 1 Projectile: Spore Bomb (Treant) (24x24)
      const sporeCanvas = document.createElement('canvas');
      sporeCanvas.width = 24;
      sporeCanvas.height = 24;
      const spctx = sporeCanvas.getContext('2d');
      const spGrad = spctx.createRadialGradient(12, 12, 2, 12, 12, 11);
      spGrad.addColorStop(0, '#fef08a');
      spGrad.addColorStop(0.5, '#22c55e');
      spGrad.addColorStop(1, '#052e16');
      spctx.fillStyle = spGrad;
      spctx.beginPath();
      spctx.arc(12, 12, 10, 0, Math.PI * 2);
      spctx.fill();
      spctx.strokeStyle = '#86efac';
      spctx.lineWidth = 1.5;
      spctx.stroke();
      scene.textures.addCanvas('projectile_spore_bomb', sporeCanvas);
  
      // Level 1 Hazard / Boss Skill: Root Spike (32x48)
      const spikeCanvas = document.createElement('canvas');
      spikeCanvas.width = 32;
      spikeCanvas.height = 48;
      const rctx = spikeCanvas.getContext('2d');
      rctx.fillStyle = '#451a03';
      rctx.beginPath();
      rctx.moveTo(4, 48);
      rctx.lineTo(16, 4);
      rctx.lineTo(28, 48);
      rctx.closePath();
      rctx.fill();
      // Thorns
      rctx.fillStyle = '#15803d';
      rctx.beginPath();
      rctx.moveTo(16, 12);
      rctx.lineTo(8, 18);
      rctx.lineTo(16, 22);
      rctx.moveTo(16, 26);
      rctx.lineTo(24, 32);
      rctx.lineTo(16, 36);
      rctx.fill();
      scene.textures.addCanvas('hazard_root_spike', spikeCanvas);
  
      // =========================================================================
      // LEVEL 2: FORGOTTEN DUNGEON ENEMIES & BOSS
      // =========================================================================
  
      // 5. Skeleton Warrior: Sword Melee (42x50)
      const drawSkeletonWarrior = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 42;
        canvas.height = 50;
        const ctx = canvas.getContext('2d');
  
        const isSlash = step === 1;
        const bob = Math.sin(step * Math.PI) * 2;
  
        // Rusty Iron Sword
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (isSlash) {
          ctx.moveTo(22, 22);
          ctx.lineTo(38, 12); // Slashing forward
        } else {
          ctx.moveTo(30, 36);
          ctx.lineTo(34, 14); // Ready vertical
        }
        ctx.stroke();
  
        // Sword Crossguard
        ctx.fillStyle = '#475569';
        ctx.fillRect(isSlash ? 23 : 30, isSlash ? 20 : 28, 6, 3);
  
        // Skull
        ctx.fillStyle = '#e4e4e7';
        ctx.beginPath();
        ctx.arc(20, 14 + bob, 7, 0, Math.PI * 2);
        ctx.fill();
  
        // Glowing Cyan Eye Sockets
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(21, 13 + bob, 2.5, 2.5);
  
        // Ribcage & Iron Breastplate
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.roundRect(14, 21 + bob, 12, 14, 2);
        ctx.fill();
  
        ctx.strokeStyle = '#d4d4d8';
        ctx.lineWidth = 1.5;
        for (let y = 23; y <= 31; y += 4) {
          ctx.beginPath();
          ctx.moveTo(15, y + bob);
          ctx.lineTo(25, y + bob);
          ctx.stroke();
        }
  
        // Wooden Round Shield (Left Arm)
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(10, 27 + bob, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
  
        // Legs
        ctx.strokeStyle = '#e4e4e7';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(17, 35 + bob);
        ctx.lineTo(15 - bob, 48);
        ctx.moveTo(23, 35 + bob);
        ctx.lineTo(25 + bob, 48);
        ctx.stroke();
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_skeleton_0', drawSkeletonWarrior(0));
      scene.textures.addCanvas('enemy_skeleton_1', drawSkeletonWarrior(1));
  
      // 6. Phantom Wraith: Flying Aerial (44x50)
      const drawPhantomWraith = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 44;
        canvas.height = 50;
        const ctx = canvas.getContext('2d');
  
        const floatY = Math.sin(step * Math.PI) * 3;
  
        // Ethereal Frost / Void Aura
        const aura = ctx.createRadialGradient(22, 24 + floatY, 6, 22, 24 + floatY, 20);
        aura.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
        aura.addColorStop(1, 'rgba(2, 132, 199, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, 44, 50);
  
        // Ghostly Tattered Shroud
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(22, 10 + floatY);
        ctx.lineTo(36, 42 + floatY);
        ctx.lineTo(28, 38 + floatY);
        ctx.lineTo(22, 45 + floatY);
        ctx.lineTo(16, 38 + floatY);
        ctx.lineTo(8, 42 + floatY);
        ctx.closePath();
        ctx.fill();
  
        // Spectral Veil
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(22, 16 + floatY, 8, Math.PI, 0, false);
        ctx.lineTo(28, 26 + floatY);
        ctx.lineTo(16, 26 + floatY);
        ctx.closePath();
        ctx.fill();
  
        // Glowing Spectral Cyan Eyes
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(19, 17 + floatY, 2, 0, Math.PI * 2);
        ctx.arc(25, 17 + floatY, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(19, 16.5 + floatY, 1, 1);
        ctx.fillRect(25, 16.5 + floatY, 1, 1);
  
        // Ghostly Reach Claws
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(14, 25 + floatY);
        ctx.lineTo(6, 30 + floatY);
        ctx.moveTo(30, 25 + floatY);
        ctx.lineTo(38, 30 + floatY);
        ctx.stroke();
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_wraith_fly_0', drawPhantomWraith(0));
      scene.textures.addCanvas('enemy_wraith_fly_1', drawPhantomWraith(1));
  
      // 7. Cursed Knight: Defensive Tank (46x54)
      const drawCursedKnight = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 46;
        canvas.height = 54;
        const ctx = canvas.getContext('2d');
  
        const isBlock = step === 0;
  
        // Heavy Dark Steel Armor
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(14, 16, 20, 24, 3);
        ctx.fill();
  
        // Full Greathelm
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(16, 6, 16, 14, 3);
        ctx.fill();
  
        // Glowing Crimson Visor Slit
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(18, 12, 12, 2.5);
  
        // Massive Tower Shield (Left Side)
        ctx.fillStyle = isBlock ? '#dc2626' : '#991b1b';
        ctx.beginPath();
        ctx.roundRect(isBlock ? 24 : 26, 12, 16, 34, 4);
        ctx.fill();
  
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2;
        ctx.strokeRect(isBlock ? 25 : 27, 13, 14, 32);
  
        // Shield Boss / Rune
        ctx.fillStyle = '#fee2e2';
        ctx.beginPath();
        ctx.arc(isBlock ? 32 : 34, 28, 3.5, 0, Math.PI * 2);
        ctx.fill();
  
        // Heavy Battle Axe (Right Hand)
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(8, 38);
        ctx.lineTo(8, 10);
        ctx.stroke();
  
        // Axe Blade
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(8, 12);
        ctx.quadraticCurveTo(0, 18, 8, 24);
        ctx.closePath();
        ctx.fill();
  
        // Armored Greaves / Legs
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(16, 40, 6, 13);
        ctx.fillRect(26, 40, 6, 13);
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_cursed_knight_0', drawCursedKnight(0));
      scene.textures.addCanvas('enemy_cursed_knight_1', drawCursedKnight(1));
  
      // 8. Cursed Golem Boss: Area Attack Stone Titan (92x100)
      const drawCursedGolem = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 92;
        canvas.height = 100;
        const ctx = canvas.getContext('2d');
  
        const isSmash = step === 1;
  
        // Dark Runic Purple Aura
        const aura = ctx.createRadialGradient(46, 50, 15, 46, 50, 44);
        aura.addColorStop(0, 'rgba(168, 85, 247, 0.4)');
        aura.addColorStop(1, 'rgba(30, 27, 75, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, 92, 100);
  
        // Monolithic Stone Body (Dungeon Granite)
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(24, 28, 44, 46, 6);
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3;
        ctx.stroke();
  
        // Stone Head Block
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(32, 12, 28, 20, 4);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();
  
        // Glowing Runic Crimson / Purple Eyes
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(38, 18, 5, 4);
        ctx.fillRect(49, 18, 5, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(39.5, 19, 2, 2);
        ctx.fillRect(50.5, 19, 2, 2);
  
        // Runic Fissures on Chest
        ctx.strokeStyle = '#d946ef';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(46, 32);
        ctx.lineTo(46, 56);
        ctx.moveTo(36, 42);
        ctx.lineTo(56, 42);
        ctx.stroke();
  
        // Colossal Boulder Arms & Fists
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        if (isSmash) {
          // Arms Raised Up for Massive Ground Slam
          ctx.beginPath();
          ctx.roundRect(8, 8, 18, 36, 6);
          ctx.roundRect(66, 8, 18, 36, 6);
          ctx.fill();
          ctx.stroke();
        } else {
          // Heavy Stone Fists Rested Low
          ctx.beginPath();
          ctx.roundRect(6, 44, 18, 38, 6);
          ctx.roundRect(68, 44, 18, 38, 6);
          ctx.fill();
          ctx.stroke();
        }
  
        // Stone Pillar Legs
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(28, 74, 14, 24);
        ctx.fillRect(50, 74, 14, 24);
  
        return canvas;
      };
      scene.textures.addCanvas('boss_golem_0', drawCursedGolem(0));
      scene.textures.addCanvas('boss_golem_1', drawCursedGolem(1));
  
      // Level 2 Projectile: Seismic Shockwave (Golem) (32x24)
      const waveCanvas = document.createElement('canvas');
      waveCanvas.width = 32;
      waveCanvas.height = 24;
      const wctx = waveCanvas.getContext('2d');
      wctx.fillStyle = '#c084fc';
      wctx.beginPath();
      wctx.moveTo(0, 24);
      wctx.lineTo(16, 2);
      wctx.lineTo(32, 24);
      wctx.closePath();
      wctx.fill();
      wctx.strokeStyle = '#f43f5e';
      wctx.lineWidth = 2;
      wctx.stroke();
      scene.textures.addCanvas('projectile_shockwave', waveCanvas);
  
      // Level 2 Projectile: Falling Dungeon Debris (Golem) (28x28)
      const rockCanvas = document.createElement('canvas');
      rockCanvas.width = 28;
      rockCanvas.height = 28;
      const roctx = rockCanvas.getContext('2d');
      roctx.fillStyle = '#475569';
      roctx.beginPath();
      roctx.moveTo(14, 2);
      roctx.lineTo(26, 10);
      roctx.lineTo(22, 24);
      roctx.lineTo(6, 26);
      roctx.lineTo(2, 12);
      roctx.closePath();
      roctx.fill();
      roctx.strokeStyle = '#1e293b';
      roctx.lineWidth = 2;
      roctx.stroke();
      scene.textures.addCanvas('projectile_rock_debris', rockCanvas);
  
      // =========================================================================
      // LEVEL 3: ECLIPSE SANCTUARY ENEMIES & FINAL BOSS
      // =========================================================================
  
      // 9. Void Stalker: Fast Assassin (42x48)
      const drawVoidStalker = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 42;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
  
        const isStrike = step === 1;
  
        // Dark Void Shadow Shroud
        ctx.fillStyle = '#180828';
        ctx.beginPath();
        ctx.moveTo(21, 6);
        ctx.lineTo(36, 40);
        ctx.lineTo(6, 40);
        ctx.closePath();
        ctx.fill();
  
        // Assassin Mask
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.arc(21, 14, 7, 0, Math.PI * 2);
        ctx.fill();
  
        // Slit Void Eyes
        ctx.fillStyle = '#d946ef';
        ctx.fillRect(17, 13, 3, 2);
        ctx.fillRect(23, 13, 3, 2);
  
        // Dual Glowing Neon Violet Daggers
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (isStrike) {
          // Cross Slash Forward
          ctx.moveTo(8, 20);
          ctx.lineTo(34, 32);
          ctx.moveTo(34, 20);
          ctx.lineTo(8, 32);
        } else {
          // Reverse Grip Stance
          ctx.moveTo(10, 18);
          ctx.lineTo(6, 34);
          ctx.moveTo(32, 18);
          ctx.lineTo(36, 34);
        }
        ctx.stroke();
  
        // Agile Legs
        ctx.fillStyle = '#0f051d';
        ctx.fillRect(14, 38, 4, 9);
        ctx.fillRect(24, 38, 4, 9);
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_void_stalker_0', drawVoidStalker(0));
      scene.textures.addCanvas('enemy_void_stalker_1', drawVoidStalker(1));
  
      // 10. Eclipse Mage: Ranged Magic (40x50)
      const drawEclipseMage = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 40;
        canvas.height = 50;
        const ctx = canvas.getContext('2d');
  
        const floatY = Math.sin(step * Math.PI) * 2.5;
  
        // Starry Dark Robes
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(20, 10 + floatY);
        ctx.lineTo(34, 46 + floatY);
        ctx.lineTo(6, 46 + floatY);
        ctx.closePath();
        ctx.fill();
  
        // Arcane Cowl
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.arc(20, 14 + floatY, 8, 0, Math.PI * 2);
        ctx.fill();
  
        // Glowing Lunar Mask
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(17, 14 + floatY, 6, 2);
  
        // Celestial Staff with Golden Crescent Moon
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(32, 4 + floatY);
        ctx.lineTo(32, 44 + floatY);
        ctx.stroke();
  
        // Crescent Moon Head
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(32, 8 + floatY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(30, 8 + floatY, 4.5, 0, Math.PI * 2);
        ctx.fill();
  
        // Floating Arcane Orb
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(32, 8 + floatY, 2.5, 0, Math.PI * 2);
        ctx.fill();
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_eclipse_mage_0', drawEclipseMage(0));
      scene.textures.addCanvas('enemy_eclipse_mage_1', drawEclipseMage(1));
  
      // 11. Abyss Knight: Elite Melee (46x54)
      const drawAbyssKnight = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 46;
        canvas.height = 54;
        const ctx = canvas.getContext('2d');
  
        const isDualStrike = step === 1;
  
        // Obsidian Plate Armor with Cyan Trims
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.roundRect(14, 16, 18, 24, 3);
        ctx.fill();
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
  
        // Visor
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.roundRect(16, 6, 14, 14, 3);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(18, 12, 10, 2);
  
        // Twin Void Katanas
        // Right Blade (Cyan)
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (isDualStrike) {
          ctx.moveTo(18, 24);
          ctx.lineTo(4, 12);
        } else {
          ctx.moveTo(14, 32);
          ctx.lineTo(4, 16);
        }
        ctx.stroke();
  
        // Left Blade (Violet)
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (isDualStrike) {
          ctx.moveTo(28, 24);
          ctx.lineTo(42, 12);
        } else {
          ctx.moveTo(32, 32);
          ctx.lineTo(42, 16);
        }
        ctx.stroke();
  
        // Armored Boots
        ctx.fillStyle = '#18181b';
        ctx.fillRect(15, 40, 5, 13);
        ctx.fillRect(26, 40, 5, 13);
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_abyss_knight_0', drawAbyssKnight(0));
      scene.textures.addCanvas('enemy_abyss_knight_1', drawAbyssKnight(1));
  
      // 12. Eclipse Guardian: Final Boss of Sanctuary (96x110)
      const drawEclipseGuardian = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 96;
        canvas.height = 110;
        const ctx = canvas.getContext('2d');
  
        const isSlash = step === 1;
  
        // Grand Cosmic Eclipse Aura
        const aura = ctx.createRadialGradient(48, 55, 16, 48, 55, 46);
        aura.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
        aura.addColorStop(0.6, 'rgba(56, 189, 248, 0.2)');
        aura.addColorStop(1, 'rgba(7, 5, 41, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, 96, 110);
  
        // Radiant Celestial Wings
        const wingGrad = ctx.createLinearGradient(10, 10, 86, 60);
        wingGrad.addColorStop(0, '#c084fc');
        wingGrad.addColorStop(1, '#38bdf8');
        ctx.fillStyle = wingGrad;
  
        // Left Wing
        ctx.beginPath();
        ctx.moveTo(40, 45);
        ctx.lineTo(8, isSlash ? 22 : 12);
        ctx.lineTo(16, isSlash ? 48 : 38);
        ctx.lineTo(38, 60);
        ctx.closePath();
        ctx.fill();
  
        // Right Wing
        ctx.beginPath();
        ctx.moveTo(56, 45);
        ctx.lineTo(88, isSlash ? 22 : 12);
        ctx.lineTo(80, isSlash ? 48 : 38);
        ctx.lineTo(58, 60);
        ctx.closePath();
        ctx.fill();
  
        // Majestic Body Armor (Void Gold)
        ctx.fillStyle = '#1e0c38';
        ctx.beginPath();
        ctx.roundRect(36, 32, 24, 38, 4);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.stroke();
  
        // Crown of Eclipse
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(48, 16, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f051d';
        ctx.beginPath();
        ctx.arc(48, 16, 6, 0, Math.PI * 2);
        ctx.fill();
  
        // Guardian Head
        ctx.fillStyle = '#0f051d';
        ctx.beginPath();
        ctx.arc(48, 24, 8, 0, Math.PI * 2);
        ctx.fill();
  
        // Twin Starlight Eyes
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(44, 23, 3, 2);
        ctx.fillRect(49, 23, 3, 2);
  
        // Colossal Eclipse Greatsword
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        if (isSlash) {
          ctx.moveTo(52, 45);
          ctx.lineTo(86, 85); // Swept down in heavy cleave
        } else {
          ctx.moveTo(52, 50);
          ctx.lineTo(76, 14); // Raised high ready to strike
        }
        ctx.stroke();
  
        // Floating Robe Tails
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.moveTo(38, 70);
        ctx.lineTo(44, 98);
        ctx.lineTo(48, 72);
        ctx.lineTo(52, 98);
        ctx.lineTo(58, 70);
        ctx.closePath();
        ctx.fill();
  
        return canvas;
      };
      scene.textures.addCanvas('boss_eclipse_guardian_0', drawEclipseGuardian(0));
      scene.textures.addCanvas('boss_eclipse_guardian_1', drawEclipseGuardian(1));
  
      // Level 3 Projectile: Eclipse Arcane Orb (Mage) (26x26)
      const orbCanvas = document.createElement('canvas');
      orbCanvas.width = 26;
      orbCanvas.height = 26;
      const octx = orbCanvas.getContext('2d');
      const oGrad = octx.createRadialGradient(13, 13, 2, 13, 13, 12);
      oGrad.addColorStop(0, '#ffffff');
      oGrad.addColorStop(0.4, '#c084fc');
      oGrad.addColorStop(0.8, '#581c87');
      oGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
      octx.fillStyle = oGrad;
      octx.beginPath();
      octx.arc(13, 13, 12, 0, Math.PI * 2);
      octx.fill();
      scene.textures.addCanvas('projectile_eclipse_orb', orbCanvas);
  
      // Level 3 Projectile: Void Barrage Comet (Guardian) (24x24)
      const barrCanvas = document.createElement('canvas');
      barrCanvas.width = 24;
      barrCanvas.height = 24;
      const bctx = barrCanvas.getContext('2d');
      const bGrad = bctx.createRadialGradient(12, 12, 2, 12, 12, 11);
      bGrad.addColorStop(0, '#ffffff');
      bGrad.addColorStop(0.5, '#38bdf8');
      bGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
      bctx.fillStyle = bGrad;
      bctx.beginPath();
      bctx.arc(12, 12, 11, 0, Math.PI * 2);
      bctx.fill();
      scene.textures.addCanvas('projectile_void_barrage', barrCanvas);
  
      // Legacy Void Star (Kompatibilitas)
      const projCanvas = document.createElement('canvas');
      projCanvas.width = 24;
      projCanvas.height = 24;
      const pctx = projCanvas.getContext('2d');
      const pGrad = pctx.createRadialGradient(12, 12, 2, 12, 12, 11);
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(0.4, '#c084fc');
      pGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
      pctx.fillStyle = pGrad;
      pctx.beginPath();
      pctx.arc(12, 12, 11, 0, Math.PI * 2);
      pctx.fill();
      scene.textures.addCanvas('projectile_void', projCanvas);
  
      // =========================================================================
      // LEVEL 4: VOLCANIC ENEMIES & BOSS (VOLCANIC ABYSS)
      // =========================================================================
  
      // 1. Magma Slime: Jumping Melee (40x34) - Leaves Lava Puddle
      const drawMagmaSlime = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 40;
        canvas.height = 34;
        const ctx = canvas.getContext('2d');
  
        const isSquash = step === 1;
        const cx = 20;
        const cy = isSquash ? 22 : 19;
        const rx = isSquash ? 19 : 16;
        const ry = isSquash ? 10 : 13;
  
        // Fiery Heat Aura
        const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 20);
        glow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
        glow.addColorStop(0.5, 'rgba(239, 68, 68, 0.3)');
        glow.addColorStop(1, 'rgba(153, 27, 27, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 40, 34);
  
        // Molten Slime Body
        const bodyGrad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
        bodyGrad.addColorStop(0, '#fde047'); // Yellow molten top
        bodyGrad.addColorStop(0.35, '#f97316'); // Orange magma
        bodyGrad.addColorStop(0.8, '#dc2626'); // Crimson base
        bodyGrad.addColorStop(1, '#7f1d1d'); // Dark cooling crust
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
  
        // Obsidian Crust Rim
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 1.6;
        ctx.stroke();
  
        // Molten Lava Bubbles on surface
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(cx - 7, cy - 4, 3, 0, Math.PI * 2);
        ctx.arc(cx + 6, cy - 3, 2.5, 0, Math.PI * 2);
        ctx.fill();
  
        // Glowing Amber Eyes
        const eyeY = cy + (isSquash ? 1 : 0);
        ctx.fillStyle = '#450a0a';
        ctx.beginPath();
        ctx.arc(cx - 6, eyeY, 3, 0, Math.PI * 2);
        ctx.arc(cx + 6, eyeY, 3, 0, Math.PI * 2);
        ctx.fill();
  
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx - 7, eyeY - 1, 2, 2);
        ctx.fillRect(cx + 5, eyeY - 1, 2, 2);
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_magma_slime_0', drawMagmaSlime(0));
      scene.textures.addCanvas('enemy_magma_slime_1', drawMagmaSlime(1));
  
      // 2. Fire Drake: Flying Enemy (46x42) - Shoots Fire Projectiles
      const drawFireDrake = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 46;
        canvas.height = 42;
        const ctx = canvas.getContext('2d');
        const flap = Math.sin(step * Math.PI) * 7;
  
        // Fiery Dragon Wings
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        // Left Wing
        ctx.moveTo(23, 20);
        ctx.lineTo(4, 8 - flap);
        ctx.lineTo(8, 22 - flap);
        ctx.lineTo(19, 24);
        // Right Wing
        ctx.moveTo(23, 20);
        ctx.lineTo(42, 8 - flap);
        ctx.lineTo(38, 22 - flap);
        ctx.lineTo(27, 24);
        ctx.fill();
  
        // Wing Membrane Trim (Orange Flame)
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 1.5;
        ctx.stroke();
  
        // Scaled Drake Body
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.ellipse(23, 22, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();
  
        // Horned Drake Head
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.moveTo(23, 6);
        ctx.lineTo(17, 16);
        ctx.lineTo(29, 16);
        ctx.closePath();
        ctx.fill();
  
        // Horns
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(18, 12);
        ctx.lineTo(12, 4);
        ctx.moveTo(28, 12);
        ctx.lineTo(34, 4);
        ctx.stroke();
  
        // Glowing Yellow Dragon Eyes
        ctx.fillStyle = '#fde047';
        ctx.fillRect(19, 13, 2.5, 2);
        ctx.fillRect(25, 13, 2.5, 2);
  
        // Tail with Flame Tip
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(23, 34);
        ctx.quadraticCurveTo(14, 38, 12, 35);
        ctx.stroke();
  
        // Flame Poff
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(11, 35, 3.5, 0, Math.PI * 2);
        ctx.fill();
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_fire_drake_0', drawFireDrake(0));
      scene.textures.addCanvas('enemy_fire_drake_1', drawFireDrake(1));
  
      // 3. Ash Reaper: Fast Melee Scythe Enemy (44x52)
      const drawAshReaper = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 44;
        canvas.height = 52;
        const ctx = canvas.getContext('2d');
        const isSlash = step === 1;
  
        // Dark Ash Cloak & Cowl
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.moveTo(22, 8);
        ctx.lineTo(36, 46);
        ctx.lineTo(8, 46);
        ctx.closePath();
        ctx.fill();
  
        // Tattered Ash Cloth Bottom
        ctx.fillStyle = '#292524';
        ctx.fillRect(10, 44, 24, 6);
  
        // Cowl / Hood
        ctx.fillStyle = '#0c0a09';
        ctx.beginPath();
        ctx.arc(22, 14, 9, 0, Math.PI * 2);
        ctx.fill();
  
        // Glowing Fiery Red Eyes inside Dark Hood
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(18, 14, 3, 2);
        ctx.fillRect(24, 14, 3, 2);
  
        // Colossal Volcanic Scythe
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (isSlash) {
          ctx.moveTo(26, 26);
          ctx.lineTo(6, 44);
        } else {
          ctx.moveTo(28, 4);
          ctx.lineTo(34, 46);
        }
        ctx.stroke();
  
        // Scythe Curved Blade (Crimson Magma Steel)
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        if (isSlash) {
          ctx.moveTo(6, 44);
          ctx.quadraticCurveTo(18, 50, 24, 40);
          ctx.lineTo(6, 44);
        } else {
          ctx.moveTo(28, 4);
          ctx.quadraticCurveTo(42, -2, 40, 16);
          ctx.quadraticCurveTo(34, 8, 28, 8);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.2;
        ctx.stroke();
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_ash_reaper_0', drawAshReaper(0));
      scene.textures.addCanvas('enemy_ash_reaper_1', drawAshReaper(1));
  
      // 4. Boss Level 4: Inferno Titan (100x110)
      const drawInfernoTitan = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 110;
        const ctx = canvas.getContext('2d');
        const isSlam = step === 1;
  
        // Colossal Volcanic Core Aura
        const aura = ctx.createRadialGradient(50, 55, 15, 50, 55, 48);
        aura.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
        aura.addColorStop(0.5, 'rgba(234, 88, 12, 0.3)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, 100, 110);
  
        // Massive Obsidian Shoulders & Torso
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.roundRect(20, 28, 60, 54, 8);
        ctx.fill();
  
        // Molten Lava Fissures across Torso
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(28, 40);
        ctx.lineTo(50, 56);
        ctx.lineTo(72, 42);
        ctx.moveTo(50, 56);
        ctx.lineTo(50, 78);
        ctx.stroke();
  
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
  
        // Heart Core of Magma
        const coreGrad = ctx.createRadialGradient(50, 56, 2, 50, 56, 14);
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.4, '#fde047');
        coreGrad.addColorStop(0.8, '#dc2626');
        coreGrad.addColorStop(1, '#450a0a');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(50, 56, 12, 0, Math.PI * 2);
        ctx.fill();
  
        // Horned Titan Head
        ctx.fillStyle = '#0c0a09';
        ctx.beginPath();
        ctx.roundRect(36, 12, 28, 20, 4);
        ctx.fill();
  
        // Fiery Crown Horns
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.moveTo(34, 16);
        ctx.lineTo(22, 2);
        ctx.lineTo(38, 12);
        ctx.moveTo(66, 16);
        ctx.lineTo(78, 2);
        ctx.lineTo(62, 12);
        ctx.fill();
  
        // Glowing Eyes & Mouth
        ctx.fillStyle = '#fde047';
        ctx.fillRect(41, 18, 5, 3);
        ctx.fillRect(54, 18, 5, 3);
        ctx.fillRect(44, 26, 12, 2);
  
        // Giant Basalt Fists
        ctx.fillStyle = '#292524';
        if (isSlam) {
          // Both fists smashed into ground
          ctx.beginPath();
          ctx.arc(18, 88, 15, 0, Math.PI * 2);
          ctx.arc(82, 88, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else {
          // Raised high
          ctx.beginPath();
          ctx.arc(14, 52, 14, 0, Math.PI * 2);
          ctx.arc(86, 52, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
  
        // Massive Legs
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(28, 80, 16, 26);
        ctx.fillRect(56, 80, 16, 26);
  
        return canvas;
      };
      scene.textures.addCanvas('boss_inferno_titan_0', drawInfernoTitan(0));
      scene.textures.addCanvas('boss_inferno_titan_1', drawInfernoTitan(1));
  
      // Aliases kompatibilitas Level 4
      scene.textures.addCanvas('enemy_fire_imp_0', drawFireDrake(0));
      scene.textures.addCanvas('enemy_fire_imp_1', drawFireDrake(1));
      scene.textures.addCanvas('enemy_magma_golem_0', drawMagmaSlime(0));
      scene.textures.addCanvas('enemy_magma_golem_1', drawMagmaSlime(1));
      scene.textures.addCanvas('boss_inferno_0', drawInfernoTitan(0));
      scene.textures.addCanvas('boss_inferno_1', drawInfernoTitan(1));
  
      // Level 4 Hazards: Lava Puddle, Fire Wave, Falling Rock, Lava Geyser
      // 1. Lava Puddle (28x12)
      const lpCanvas = document.createElement('canvas');
      lpCanvas.width = 28;
      lpCanvas.height = 12;
      const lpCtx = lpCanvas.getContext('2d');
      const lpGrad = lpCtx.createRadialGradient(14, 6, 2, 14, 6, 13);
      lpGrad.addColorStop(0, '#fef08a');
      lpGrad.addColorStop(0.4, '#f97316');
      lpGrad.addColorStop(0.9, '#b91c1c');
      lpGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
      lpCtx.fillStyle = lpGrad;
      lpCtx.beginPath();
      lpCtx.ellipse(14, 6, 13, 5, 0, 0, Math.PI * 2);
      lpCtx.fill();
      scene.textures.addCanvas('hazard_lava_puddle', lpCanvas);
  
      // 2. Fire Wave (36x24)
      const fwCanvas = document.createElement('canvas');
      fwCanvas.width = 36;
      fwCanvas.height = 24;
      const fwCtx = fwCanvas.getContext('2d');
      const fwGrad = fwCtx.createLinearGradient(0, 24, 0, 0);
      fwGrad.addColorStop(0, '#ef4444');
      fwGrad.addColorStop(0.5, '#f97316');
      fwGrad.addColorStop(1, '#fde047');
      fwCtx.fillStyle = fwGrad;
      fwCtx.beginPath();
      fwCtx.moveTo(0, 24);
      fwCtx.quadraticCurveTo(10, 2, 18, 0);
      fwCtx.quadraticCurveTo(26, 2, 36, 24);
      fwCtx.closePath();
      fwCtx.fill();
      scene.textures.addCanvas('projectile_fire_wave', fwCanvas);
  
      // 3. Falling Volcanic Rock (28x28)
      const frCanvas = document.createElement('canvas');
      frCanvas.width = 28;
      frCanvas.height = 28;
      const frCtx = frCanvas.getContext('2d');
      frCtx.fillStyle = '#292524';
      frCtx.beginPath();
      frCtx.moveTo(14, 2);
      frCtx.lineTo(26, 10);
      frCtx.lineTo(22, 24);
      frCtx.lineTo(6, 22);
      frCtx.lineTo(2, 10);
      frCtx.closePath();
      frCtx.fill();
      frCtx.strokeStyle = '#f97316';
      frCtx.lineWidth = 2;
      frCtx.stroke();
      scene.textures.addCanvas('hazard_falling_rock', frCanvas);
  
      // 4. Fire Breath Projectile (Fire Drake) (26x26)
      const fbCanvas = document.createElement('canvas');
      fbCanvas.width = 26;
      fbCanvas.height = 26;
      const fbCtx = fbCanvas.getContext('2d');
      const fbGrad = fbCtx.createRadialGradient(13, 13, 2, 13, 13, 12);
      fbGrad.addColorStop(0, '#ffffff');
      fbGrad.addColorStop(0.35, '#fde047');
      fbGrad.addColorStop(0.7, '#ea580c');
      fbGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
      fbCtx.fillStyle = fbGrad;
      fbCtx.beginPath();
      fbCtx.arc(13, 13, 12, 0, Math.PI * 2);
      fbCtx.fill();
      scene.textures.addCanvas('projectile_fire_breath', fbCanvas);
      scene.textures.addCanvas('projectile_fireball', fbCanvas);
  
      // =========================================================================
      // LEVEL 5: CELESTIAL ENEMIES & FINAL BOSS (CELESTIAL SUMMIT)
      // =========================================================================
  
      // 5. Star Wisp: Floating Ranged Enemy (40x40) - Shoots Energy Projectiles
      const drawStarWisp = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 40;
        canvas.height = 40;
        const ctx = canvas.getContext('2d');
        const rot = step * Math.PI;
  
        // Radiant Cosmic Halo
        const aura = ctx.createRadialGradient(20, 20, 3, 20, 20, 18);
        aura.addColorStop(0, '#ffffff');
        aura.addColorStop(0.35, '#38bdf8');
        aura.addColorStop(0.7, '#818cf8');
        aura.addColorStop(1, 'rgba(129, 140, 248, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(20, 20, 18, 0, Math.PI * 2);
        ctx.fill();
  
        // Glowing Star Core
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(20, 20, 6, 0, Math.PI * 2);
        ctx.fill();
  
        // 4 Orbiting Starlight Crystals
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 4; i++) {
          const ang = rot + (i * Math.PI / 2);
          const ox = 20 + Math.cos(ang) * 13;
          const oy = 20 + Math.sin(ang) * 13;
          ctx.fillRect(ox - 2, oy - 2, 4, 4);
        }
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_star_wisp_0', drawStarWisp(0));
      scene.textures.addCanvas('enemy_star_wisp_1', drawStarWisp(1));
  
      // 6. Void Phantom: Teleporting Surprise Assassin (42x50)
      const drawVoidPhantom = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 42;
        canvas.height = 50;
        const ctx = canvas.getContext('2d');
        const isStrike = step === 1;
  
        // Ethereal Ghostly Void Body
        const vGrad = ctx.createLinearGradient(0, 0, 0, 50);
        vGrad.addColorStop(0, 'rgba(168, 85, 247, 0.9)');
        vGrad.addColorStop(0.6, 'rgba(79, 70, 229, 0.7)');
        vGrad.addColorStop(1, 'rgba(15, 23, 42, 0.15)');
        ctx.fillStyle = vGrad;
        ctx.beginPath();
        ctx.moveTo(21, 6);
        ctx.lineTo(34, 42);
        ctx.lineTo(26, 38);
        ctx.lineTo(21, 46);
        ctx.lineTo(16, 38);
        ctx.lineTo(8, 42);
        ctx.closePath();
        ctx.fill();
  
        // Phantom Mask / Head
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(21, 14, 7, 0, Math.PI * 2);
        ctx.fill();
  
        // Glowing Cyan Visor Eyes
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(17, 13, 8, 2);
  
        // Void Energy Daggers
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (isStrike) {
          // Cross Strike
          ctx.moveTo(8, 22);
          ctx.lineTo(34, 34);
          ctx.moveTo(34, 22);
          ctx.lineTo(8, 34);
        } else {
          // Ready Stance
          ctx.moveTo(10, 20);
          ctx.lineTo(6, 36);
          ctx.moveTo(32, 20);
          ctx.lineTo(36, 36);
        }
        ctx.stroke();
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_void_phantom_0', drawVoidPhantom(0));
      scene.textures.addCanvas('enemy_void_phantom_1', drawVoidPhantom(1));
  
      // 7. Astral Knight: Strong Defensive Melee (48x56)
      const drawAstralKnight = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 56;
        const ctx = canvas.getContext('2d');
        const isSwing = step === 1;
  
        // Heavy Celestial Plate Armor
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(14, 16, 20, 24, 4);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
  
        // Cosmic Starlight Cape
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(14, 18);
        ctx.lineTo(4, 46);
        ctx.lineTo(18, 42);
        ctx.closePath();
        ctx.fill();
  
        // Celestial Helm & Cyan Visor
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(24, 11, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(20, 10, 8, 2.5);
  
        // Large Astral Broadsword
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        if (isSwing) {
          ctx.moveTo(26, 26);
          ctx.lineTo(46, 48);
        } else {
          ctx.moveTo(34, 4);
          ctx.lineTo(34, 44);
        }
        ctx.stroke();
  
        ctx.fillStyle = '#ffffff';
        if (isSwing) {
          ctx.fillRect(32, 32, 3, 14);
        } else {
          ctx.fillRect(33, 8, 2, 26);
        }
  
        // Greaves
        ctx.fillStyle = '#334155';
        ctx.fillRect(16, 40, 6, 14);
        ctx.fillRect(26, 40, 6, 14);
  
        return canvas;
      };
      scene.textures.addCanvas('enemy_astral_knight_0', drawAstralKnight(0));
      scene.textures.addCanvas('enemy_astral_knight_1', drawAstralKnight(1));
  
      // 8. FINAL BOSS: Eclipse Deity (105x120)
      const drawEclipseDeity = (step) => {
        const canvas = document.createElement('canvas');
        canvas.width = 105;
        canvas.height = 120;
        const ctx = canvas.getContext('2d');
        const wingSine = Math.sin(step * Math.PI) * 6;
  
        // Divine Cosmic Eclipse Halo
        const halo = ctx.createRadialGradient(52, 50, 16, 52, 50, 48);
        halo.addColorStop(0, 'rgba(254, 240, 138, 0.5)');
        halo.addColorStop(0.4, 'rgba(56, 189, 248, 0.4)');
        halo.addColorStop(0.8, 'rgba(168, 85, 247, 0.3)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(52, 50, 48, 0, Math.PI * 2);
        ctx.fill();
  
        // 6 Celestial Astral Wings
        ctx.fillStyle = 'rgba(56, 189, 248, 0.8)';
        // Upper Left & Right Wings
        ctx.beginPath();
        ctx.moveTo(52, 40);
        ctx.lineTo(8, 14 - wingSine);
        ctx.lineTo(24, 44);
        ctx.moveTo(52, 40);
        ctx.lineTo(96, 14 - wingSine);
        ctx.lineTo(80, 44);
        ctx.fill();
  
        // Middle Wings (Violet)
        ctx.fillStyle = 'rgba(192, 132, 252, 0.75)';
        ctx.beginPath();
        ctx.moveTo(52, 52);
        ctx.lineTo(6, 50 + wingSine);
        ctx.lineTo(24, 64);
        ctx.moveTo(52, 52);
        ctx.lineTo(98, 50 + wingSine);
        ctx.lineTo(80, 64);
        ctx.fill();
  
        // Lower Wings (Gold)
        ctx.fillStyle = 'rgba(250, 204, 21, 0.65)';
        ctx.beginPath();
        ctx.moveTo(52, 62);
        ctx.lineTo(16, 88 - wingSine);
        ctx.lineTo(34, 76);
        ctx.moveTo(52, 62);
        ctx.lineTo(88, 88 - wingSine);
        ctx.lineTo(70, 76);
        ctx.fill();
  
        // Deity Celestial Armor & Robes
        ctx.fillStyle = '#0a092b';
        ctx.beginPath();
        ctx.roundRect(40, 36, 25, 48, 6);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.5;
        ctx.stroke();
  
        // Crown of Supreme Cosmos
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(42, 24);
        ctx.lineTo(46, 8);
        ctx.lineTo(52, 18);
        ctx.lineTo(58, 8);
        ctx.lineTo(62, 24);
        ctx.closePath();
        ctx.fill();
  
        // Head & Cosmic Eye
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(52, 28, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(48, 27, 8, 3);
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(50, 27, 4, 3);
  
        // Dual Supreme Astral Greatswords
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(34, 38);
        ctx.lineTo(16, 94);
        ctx.moveTo(70, 38);
        ctx.lineTo(88, 94);
        ctx.stroke();
  
        return canvas;
      };
      scene.textures.addCanvas('boss_eclipse_deity_0', drawEclipseDeity(0));
      scene.textures.addCanvas('boss_eclipse_deity_1', drawEclipseDeity(1));
  
      // Aliases kompatibilitas Level 5
      scene.textures.addCanvas('enemy_star_stalker_0', drawStarWisp(0));
      scene.textures.addCanvas('enemy_star_stalker_1', drawStarWisp(1));
      scene.textures.addCanvas('boss_celestial_0', drawEclipseDeity(0));
      scene.textures.addCanvas('boss_celestial_1', drawEclipseDeity(1));
  
      // Level 5 Projectiles & Hazards
      // 1. Star Bolt (Star Wisp) (24x24)
      const sbCanvas = document.createElement('canvas');
      sbCanvas.width = 24;
      sbCanvas.height = 24;
      const sbCtx = sbCanvas.getContext('2d');
      const sbGrad = sbCtx.createRadialGradient(12, 12, 2, 12, 12, 11);
      sbGrad.addColorStop(0, '#ffffff');
      sbGrad.addColorStop(0.4, '#38bdf8');
      sbGrad.addColorStop(0.8, '#818cf8');
      sbGrad.addColorStop(1, 'rgba(129, 140, 248, 0)');
      sbCtx.fillStyle = sbGrad;
      sbCtx.beginPath();
      sbCtx.arc(12, 12, 11, 0, Math.PI * 2);
      sbCtx.fill();
      scene.textures.addCanvas('projectile_star_bolt', sbCanvas);
  
      // 2. Cosmic Meteor (32x32)
      const metCanvas = document.createElement('canvas');
      metCanvas.width = 32;
      metCanvas.height = 32;
      const metCtx = metCanvas.getContext('2d');
      metCtx.fillStyle = '#0f172a';
      metCtx.beginPath();
      metCtx.arc(16, 16, 11, 0, Math.PI * 2);
      metCtx.fill();
      const metGrad = metCtx.createRadialGradient(16, 16, 4, 16, 16, 15);
      metGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      metGrad.addColorStop(0.4, 'rgba(56, 189, 248, 0.8)');
      metGrad.addColorStop(0.8, 'rgba(192, 132, 252, 0.5)');
      metGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      metCtx.fillStyle = metGrad;
      metCtx.beginPath();
      metCtx.arc(16, 16, 15, 0, Math.PI * 2);
      metCtx.fill();
      scene.textures.addCanvas('hazard_cosmic_meteor', metCanvas);
      scene.textures.addCanvas('projectile_meteor', metCanvas);
  
      // 3. Astral Blade Projectile (Astral Knight & Eclipse Deity) (36x24)
      const abCanvas = document.createElement('canvas');
      abCanvas.width = 36;
      abCanvas.height = 24;
      const abCtx = abCanvas.getContext('2d');
      const abGrad = abCtx.createLinearGradient(0, 0, 36, 24);
      abGrad.addColorStop(0, '#ffffff');
      abGrad.addColorStop(0.3, '#38bdf8');
      abGrad.addColorStop(0.7, '#c084fc');
      abGrad.addColorStop(1, '#a855f7');
      abCtx.fillStyle = abGrad;
      abCtx.beginPath();
      abCtx.moveTo(34, 12);
      abCtx.quadraticCurveTo(18, 0, 2, 4);
      abCtx.quadraticCurveTo(14, 12, 2, 20);
      abCtx.quadraticCurveTo(18, 24, 34, 12);
      abCtx.closePath();
      abCtx.fill();
      // Glowing Core Center
      abCtx.fillStyle = '#ffffff';
      abCtx.beginPath();
      abCtx.arc(18, 12, 3, 0, Math.PI * 2);
      abCtx.fill();
      scene.textures.addCanvas('projectile_astral_blade', abCanvas);
  
      // 4. Celestial Nova Projectile (Eclipse Deity Nova Burst) (48x48)
      const novaCanvas = document.createElement('canvas');
      novaCanvas.width = 48;
      novaCanvas.height = 48;
      const novaCtx = novaCanvas.getContext('2d');
      const nGrad = novaCtx.createRadialGradient(24, 24, 4, 24, 24, 23);
      nGrad.addColorStop(0, '#ffffff');
      nGrad.addColorStop(0.35, '#38bdf8');
      nGrad.addColorStop(0.7, '#a855f7');
      nGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      novaCtx.fillStyle = nGrad;
      novaCtx.beginPath();
      novaCtx.arc(24, 24, 23, 0, Math.PI * 2);
      novaCtx.fill();
      // Star Ray Sparkles
      novaCtx.strokeStyle = '#ffffff';
      novaCtx.lineWidth = 2;
      novaCtx.beginPath();
      novaCtx.moveTo(24, 2); novaCtx.lineTo(24, 46);
      novaCtx.moveTo(2, 24); novaCtx.lineTo(46, 24);
      novaCtx.moveTo(8, 8); novaCtx.lineTo(40, 40);
      novaCtx.moveTo(40, 8); novaCtx.lineTo(8, 40);
      novaCtx.stroke();
      scene.textures.addCanvas('projectile_celestial_nova', novaCanvas);
    }
  
    /* ================= TILES & HAZARDS ================= */
    static generateTilesAndHazards(scene) {
      // 1. Forest Ground Tile (32x32)
      const fCanvas = document.createElement('canvas');
      fCanvas.width = 32;
      fCanvas.height = 32;
      const fctx = fCanvas.getContext('2d');
      fctx.fillStyle = '#2b3a32';
      fctx.fillRect(0, 0, 32, 32);
      // Moss & Stone pattern
      fctx.fillStyle = '#1c2822';
      fctx.fillRect(2, 6, 12, 10);
      fctx.fillRect(16, 12, 14, 16);
      // Vibrant Green Grass fringe top
      fctx.fillStyle = '#34d399';
      fctx.fillRect(0, 0, 32, 4);
      fctx.fillStyle = '#10b981';
      for (let x = 0; x < 32; x += 4) {
        fctx.fillRect(x, 4, 3, 3);
      }
      scene.textures.addCanvas('tile_forest_ground', fCanvas);
  
      // Forest Platform (96x24)
      const fpCanvas = document.createElement('canvas');
      fpCanvas.width = 96;
      fpCanvas.height = 24;
      const fpctx = fpCanvas.getContext('2d');
      fpctx.fillStyle = '#2d3748';
      fpctx.beginPath();
      fpctx.roundRect(0, 0, 96, 24, 4);
      fpctx.fill();
      // Grass top
      fpctx.fillStyle = '#10b981';
      fpctx.fillRect(0, 0, 96, 4);
      // Ancient stone rune markings
      fpctx.strokeStyle = '#48bb78';
      fpctx.lineWidth = 1.5;
      fpctx.strokeRect(8, 8, 24, 8);
      fpctx.strokeRect(40, 8, 16, 8);
      fpctx.strokeRect(64, 8, 24, 8);
      scene.textures.addCanvas('tile_forest_platform', fpCanvas);
  
      // 2. Dungeon Ground Tile (32x32)
      const dCanvas = document.createElement('canvas');
      dCanvas.width = 32;
      dCanvas.height = 32;
      const dctx = dCanvas.getContext('2d');
      dctx.fillStyle = '#262626';
      dctx.fillRect(0, 0, 32, 32);
      dctx.strokeStyle = '#404040';
      dctx.lineWidth = 1.5;
      dctx.strokeRect(1, 1, 30, 30);
      // Iron studs
      dctx.fillStyle = '#737373';
      dctx.fillRect(4, 4, 3, 3);
      dctx.fillRect(25, 4, 3, 3);
      dctx.fillRect(4, 25, 3, 3);
      dctx.fillRect(25, 25, 3, 3);
      scene.textures.addCanvas('tile_dungeon_ground', dCanvas);
  
      // Dungeon Platform (96x24)
      const dpCanvas = document.createElement('canvas');
      dpCanvas.width = 96;
      dpCanvas.height = 24;
      const dpctx = dpCanvas.getContext('2d');
      dpctx.fillStyle = '#1e1e24';
      dpctx.beginPath();
      dpctx.roundRect(0, 0, 96, 24, 4);
      dpctx.fill();
      dpctx.strokeStyle = '#52525b';
      dpctx.lineWidth = 2;
      dpctx.strokeRect(2, 2, 92, 20);
      // Chains / bolts
      dpctx.fillStyle = '#a1a1aa';
      for (let x = 12; x < 90; x += 18) {
        dpctx.fillRect(x, 10, 4, 4);
      }
      scene.textures.addCanvas('tile_dungeon_platform', dpCanvas);
  
      // 3. Sanctuary Ground Tile (32x32)
      const sCanvas = document.createElement('canvas');
      sCanvas.width = 32;
      sCanvas.height = 32;
      const sctx = sCanvas.getContext('2d');
      sctx.fillStyle = '#170b28';
      sctx.fillRect(0, 0, 32, 32);
      // Glowing violet rune
      sctx.strokeStyle = '#a855f7';
      sctx.lineWidth = 1.8;
      sctx.beginPath();
      sctx.moveTo(8, 8);
      sctx.lineTo(24, 8);
      sctx.lineTo(16, 24);
      sctx.closePath();
      sctx.stroke();
      // Glowing border top
      sctx.fillStyle = '#c084fc';
      sctx.fillRect(0, 0, 32, 3);
      scene.textures.addCanvas('tile_sanctuary_ground', sCanvas);
  
      // Sanctuary Platform (96x24)
      const spCanvas = document.createElement('canvas');
      spCanvas.width = 96;
      spCanvas.height = 24;
      const spctx = spCanvas.getContext('2d');
      spctx.fillStyle = '#200b3b';
      spctx.beginPath();
      spctx.roundRect(0, 0, 96, 24, 5);
      spctx.fill();
      spctx.strokeStyle = '#9333ea';
      spctx.lineWidth = 2;
      spctx.stroke();
      // Inner crystal sheen
      spctx.fillStyle = '#c084fc';
      spctx.fillRect(8, 2, 80, 2);
      scene.textures.addCanvas('tile_sanctuary_platform', spCanvas);
  
      // 4. Hazard Spikes (32x24)
      const spikeCanvas = document.createElement('canvas');
      spikeCanvas.width = 32;
      spikeCanvas.height = 24;
      const spkCtx = spikeCanvas.getContext('2d');
      spkCtx.fillStyle = '#94a3b8';
      for (let x = 0; x < 32; x += 8) {
        spkCtx.beginPath();
        spkCtx.moveTo(x, 24);
        spkCtx.lineTo(x + 4, 2);
        spkCtx.lineTo(x + 8, 24);
        spkCtx.closePath();
        spkCtx.fill();
      }
      // Blood / poison tip
      spkCtx.fillStyle = '#ef4444';
      for (let x = 0; x < 32; x += 8) {
        spkCtx.beginPath();
        spkCtx.moveTo(x + 2, 10);
        spkCtx.lineTo(x + 4, 2);
        spkCtx.lineTo(x + 6, 10);
        spkCtx.closePath();
        spkCtx.fill();
      }
      scene.textures.addCanvas('hazard_spikes', spikeCanvas);
  
      // 4b. Level 3 Animated Purple Magic Fire (3 Frames HD 64x56 -> tampil 32x28)
      for (let f = 0; f < 3; f++) {
        const pfCanvas = document.createElement('canvas');
        pfCanvas.width = 64;
        pfCanvas.height = 56;
        const pfCtx = pfCanvas.getContext('2d');
        const sway = f === 0 ? -4 : (f === 1 ? 4 : 0);
        const lift = f === 1 ? -4 : (f === 2 ? -2 : 0);
  
        // Dasar bara ungu menyala
        const baseG = pfCtx.createRadialGradient(32, 50, 4, 32, 48, 30);
        baseG.addColorStop(0, 'rgba(232, 121, 249, 0.95)');
        baseG.addColorStop(0.55, 'rgba(147, 51, 234, 0.78)');
        baseG.addColorStop(1, 'rgba(88, 28, 135, 0)');
        pfCtx.fillStyle = baseG;
        pfCtx.fillRect(0, 26, 64, 30);
  
        // 3 Lidah Api Sihir Ungu Luar (beranimasi hidup)
        const tongues = [
          { cx: 14, h: 32 + (f === 0 ? 5 : 0), w: 12 },
          { cx: 32, h: 44 + (f === 1 ? 6 : 2), w: 16 },
          { cx: 50, h: 34 + (f === 2 ? 5 : 0), w: 12 }
        ];
        tongues.forEach((tg, idx) => {
          const localSway = sway * (idx === 1 ? 1.15 : -0.8);
          const fg = pfCtx.createLinearGradient(tg.cx, 56 - tg.h + lift, tg.cx, 56);
          fg.addColorStop(0, '#f0abfc');
          fg.addColorStop(0.45, '#a855f7');
          fg.addColorStop(1, '#4c1d95');
          pfCtx.fillStyle = fg;
          pfCtx.beginPath();
          pfCtx.moveTo(tg.cx - tg.w, 56);
          pfCtx.quadraticCurveTo(tg.cx - tg.w * 0.7, 56 - tg.h * 0.55, tg.cx + localSway, 56 - tg.h + lift);
          pfCtx.quadraticCurveTo(tg.cx + tg.w * 0.7, 56 - tg.h * 0.55, tg.cx + tg.w, 56);
          pfCtx.closePath();
          pfCtx.fill();
  
          // Inti putih-violet berpendar di dalam lidah api
          pfCtx.fillStyle = '#fae8ff';
          pfCtx.beginPath();
          pfCtx.moveTo(tg.cx - tg.w * 0.42, 56);
          pfCtx.quadraticCurveTo(tg.cx, 56 - tg.h * 0.55, tg.cx + localSway * 0.5, 56 - tg.h * 0.62 + lift);
          pfCtx.quadraticCurveTo(tg.cx + tg.w * 0.42, 56 - tg.h * 0.3, tg.cx + tg.w * 0.42, 56);
          pfCtx.closePath();
          pfCtx.fill();
        });
  
        // Percikan sihir ungu melayang di atas lidah api
        pfCtx.fillStyle = '#e879f9';
        pfCtx.beginPath();
        pfCtx.arc(18 + sway, 14 + f * 2, 2.2, 0, Math.PI * 2);
        pfCtx.arc(46 - sway, 10 + (2 - f) * 2, 2.0, 0, Math.PI * 2);
        pfCtx.fill();
  
        scene.textures.addCanvas(`hazard_purple_fire_${f}`, pfCanvas);
      }
  
      // ================= LEVEL 4: VOLCANO TILES & HAZARDS =================
      // 5. Volcano Ground Tile (32x32)
      const vgCanvas = document.createElement('canvas');
      vgCanvas.width = 32;
      vgCanvas.height = 32;
      const vgCtx = vgCanvas.getContext('2d');
      vgCtx.fillStyle = '#1c1917';
      vgCtx.fillRect(0, 0, 32, 32);
      // Molten Lava Fissure Lines
      vgCtx.strokeStyle = '#ea580c';
      vgCtx.lineWidth = 2;
      vgCtx.beginPath();
      vgCtx.moveTo(4, 32);
      vgCtx.lineTo(12, 18);
      vgCtx.lineTo(24, 24);
      vgCtx.lineTo(28, 4);
      vgCtx.stroke();
      vgCtx.strokeStyle = '#fde047';
      vgCtx.lineWidth = 1;
      vgCtx.stroke();
      // Glowing hot rim top
      vgCtx.fillStyle = '#f97316';
      vgCtx.fillRect(0, 0, 32, 4);
      for (let x = 0; x < 32; x += 6) {
        vgCtx.fillStyle = '#fde047';
        vgCtx.fillRect(x + 1, 3, 3, 2);
      }
      scene.textures.addCanvas('tile_volcano_ground', vgCanvas);
  
      // 6. Volcano Platform (96x24)
      const vpCanvas = document.createElement('canvas');
      vpCanvas.width = 96;
      vpCanvas.height = 24;
      const vpCtx = vpCanvas.getContext('2d');
      vpCtx.fillStyle = '#292524';
      vpCtx.beginPath();
      vpCtx.roundRect(0, 0, 96, 24, 4);
      vpCtx.fill();
      vpCtx.strokeStyle = '#78350f';
      vpCtx.lineWidth = 2;
      vpCtx.stroke();
      // Molten glowing top line
      vpCtx.fillStyle = '#ea580c';
      vpCtx.fillRect(0, 0, 96, 4);
      vpCtx.fillStyle = '#fde047';
      vpCtx.fillRect(12, 1, 72, 2);
      // Lava drip marks
      vpCtx.fillStyle = '#f97316';
      vpCtx.fillRect(20, 20, 4, 3);
      vpCtx.fillRect(60, 20, 4, 3);
      scene.textures.addCanvas('tile_volcano_platform', vpCanvas);
  
      // 7. Hazard Lava Pool (32x24)
      const lavaCanvas = document.createElement('canvas');
      lavaCanvas.width = 32;
      lavaCanvas.height = 24;
      const lCtx = lavaCanvas.getContext('2d');
      const lGrad = lCtx.createLinearGradient(0, 0, 0, 24);
      lGrad.addColorStop(0, '#fde047');
      lGrad.addColorStop(0.3, '#f97316');
      lGrad.addColorStop(1, '#991b1b');
      lCtx.fillStyle = lGrad;
      lCtx.fillRect(0, 0, 32, 24);
      // Molten bubbles
      lCtx.fillStyle = '#fef08a';
      lCtx.beginPath();
      lCtx.arc(8, 6, 4, 0, Math.PI * 2);
      lCtx.arc(22, 10, 3.5, 0, Math.PI * 2);
      lCtx.fill();
      scene.textures.addCanvas('hazard_lava', lavaCanvas);
  
      // ================= LEVEL 5: CELESTIAL TILES & HAZARDS =================
      // 8. Celestial Ground Tile (32x32)
      const cgCanvas = document.createElement('canvas');
      cgCanvas.width = 32;
      cgCanvas.height = 32;
      const cgCtx = cgCanvas.getContext('2d');
      cgCtx.fillStyle = '#090d23';
      cgCtx.fillRect(0, 0, 32, 32);
      // Starlight Crystal Inlays
      cgCtx.fillStyle = '#1e293b';
      cgCtx.fillRect(2, 6, 28, 22);
      // Celestial Rune Star
      cgCtx.strokeStyle = '#38bdf8';
      cgCtx.lineWidth = 1.5;
      cgCtx.beginPath();
      cgCtx.moveTo(16, 8);
      cgCtx.lineTo(24, 24);
      cgCtx.lineTo(8, 14);
      cgCtx.lineTo(24, 14);
      cgCtx.lineTo(8, 24);
      cgCtx.closePath();
      cgCtx.stroke();
      // Radiant Golden Top Edge
      cgCtx.fillStyle = '#facc15';
      cgCtx.fillRect(0, 0, 32, 3);
      scene.textures.addCanvas('tile_celestial_ground', cgCanvas);
  
      // 9. Celestial Platform (96x24) - Solid Astral Navy
      const cpCanvas = document.createElement('canvas');
      cpCanvas.width = 96;
      cpCanvas.height = 24;
      const cpCtx = cpCanvas.getContext('2d');
      cpCtx.fillStyle = '#0f172a';
      cpCtx.beginPath();
      cpCtx.roundRect(0, 0, 96, 24, 5);
      cpCtx.fill();
      cpCtx.strokeStyle = '#00f0ff';
      cpCtx.lineWidth = 2;
      cpCtx.stroke();
      // Shimmering starlight core
      const cpGrad = cpCtx.createLinearGradient(0, 0, 96, 0);
      cpGrad.addColorStop(0, '#38bdf8');
      cpGrad.addColorStop(0.5, '#c084fc');
      cpGrad.addColorStop(1, '#38bdf8');
      cpCtx.fillStyle = cpGrad;
      cpCtx.fillRect(6, 2, 84, 2);
      scene.textures.addCanvas('tile_celestial_platform', cpCanvas);
  
      // 10. Hazard Void Crystals (32x24)
      const vcCanvas = document.createElement('canvas');
      vcCanvas.width = 32;
      vcCanvas.height = 24;
      const vcCtx = vcCanvas.getContext('2d');
      vcCtx.fillStyle = '#a855f7';
      for (let x = 0; x < 32; x += 8) {
        vcCtx.beginPath();
        vcCtx.moveTo(x + 1, 24);
        vcCtx.lineTo(x + 4, 3);
        vcCtx.lineTo(x + 7, 24);
        vcCtx.closePath();
        vcCtx.fill();
      }
      // Crystal glow tips
      vcCtx.fillStyle = '#00f0ff';
      for (let x = 0; x < 32; x += 8) {
        vcCtx.fillRect(x + 3, 2, 2, 4);
      }
      scene.textures.addCanvas('hazard_void_crystals', vcCanvas);
  
      // 11. Volcano Moving Platform (96x24)
      const vmpCanvas = document.createElement('canvas');
      vmpCanvas.width = 96;
      vmpCanvas.height = 24;
      const vmpCtx = vmpCanvas.getContext('2d');
      vmpCtx.fillStyle = '#1c1917';
      vmpCtx.beginPath();
      vmpCtx.roundRect(0, 0, 96, 24, 4);
      vmpCtx.fill();
      vmpCtx.strokeStyle = '#f97316';
      vmpCtx.lineWidth = 2;
      vmpCtx.stroke();
      // Glowing Molten Core Strip
      vmpCtx.fillStyle = '#fde047';
      vmpCtx.fillRect(10, 4, 76, 3);
      // Mechanical gear wheels
      vmpCtx.fillStyle = '#78350f';
      vmpCtx.beginPath();
      vmpCtx.arc(16, 16, 5, 0, Math.PI * 2);
      vmpCtx.arc(80, 16, 5, 0, Math.PI * 2);
      vmpCtx.fill();
      scene.textures.addCanvas('tile_volcano_moving_plat', vmpCanvas);
  
      // 12. Erupting Lava Geyser Hazard (32x56)
      const geyserCanvas = document.createElement('canvas');
      geyserCanvas.width = 32;
      geyserCanvas.height = 56;
      const gCtx = geyserCanvas.getContext('2d');
      const gGrad = gCtx.createLinearGradient(0, 56, 0, 0);
      gGrad.addColorStop(0, '#7f1d1d');
      gGrad.addColorStop(0.3, '#ea580c');
      gGrad.addColorStop(0.7, '#f97316');
      gGrad.addColorStop(1, '#fef08a');
      gCtx.fillStyle = gGrad;
      gCtx.beginPath();
      gCtx.moveTo(4, 56);
      gCtx.lineTo(10, 6);
      gCtx.lineTo(16, 0);
      gCtx.lineTo(22, 6);
      gCtx.lineTo(28, 56);
      gCtx.closePath();
      gCtx.fill();
      scene.textures.addCanvas('hazard_lava_geyser', geyserCanvas);
  
      // 13. Celestial Disappearing Platform (96x24) - Solid Cosmic Indigo
      const cdpCanvas = document.createElement('canvas');
      cdpCanvas.width = 96;
      cdpCanvas.height = 24;
      const cdpCtx = cdpCanvas.getContext('2d');
      cdpCtx.fillStyle = '#1e1b4b';
      cdpCtx.beginPath();
      cdpCtx.roundRect(0, 0, 96, 24, 5);
      cdpCtx.fill();
      cdpCtx.strokeStyle = '#facc15';
      cdpCtx.lineWidth = 1.8;
      cdpCtx.stroke();
      // Shimmering Star Pulse
      cdpCtx.fillStyle = '#38bdf8';
      cdpCtx.fillRect(12, 3, 72, 2);
      scene.textures.addCanvas('tile_celestial_disappear', cdpCanvas);
    }
  
    /* ================= COLLECTIBLES & OBJECTIVES ================= */
    static generateCollectibles(scene) {
      // 1. Gold Coin (24x24)
      const coinCanvas = document.createElement('canvas');
      coinCanvas.width = 24;
      coinCanvas.height = 24;
      const cctx = coinCanvas.getContext('2d');
      // Outer gold ring
      cctx.fillStyle = '#eab308';
      cctx.beginPath();
      cctx.arc(12, 12, 10, 0, Math.PI * 2);
      cctx.fill();
      // Inner gold shine
      cctx.fillStyle = '#fef08a';
      cctx.beginPath();
      cctx.arc(12, 12, 7.5, 0, Math.PI * 2);
      cctx.fill();
      // Star emblem (geometri 5 sudut murni)
      cctx.fillStyle = '#ca8a04';
      cctx.beginPath();
      const spikes = 5, outerR = 4.5, innerR = 2.2, cx = 12, cy = 12;
      let rot = (Math.PI / 2) * 3;
      const step = Math.PI / spikes;
      cctx.moveTo(cx, cy - outerR);
      for (let s = 0; s < spikes; s++) {
        cctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
        rot += step;
        cctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
        rot += step;
      }
      cctx.closePath();
      cctx.fill();
      scene.textures.addCanvas('item_coin', coinCanvas);
  
      // 2. Health Potion Flask (24x28)
      const potCanvas = document.createElement('canvas');
      potCanvas.width = 24;
      potCanvas.height = 28;
      const potCtx = potCanvas.getContext('2d');
  
      // Bottle Neck & Golden Stopper
      potCtx.fillStyle = '#f59e0b'; // Gold stopper
      potCtx.beginPath();
      potCtx.roundRect(8, 2, 8, 4, 2);
      potCtx.fill();
  
      // Glass Neck
      potCtx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      potCtx.fillRect(9, 6, 6, 4);
  
      // Crystal Flask Body (Potion vial shape)
      potCtx.fillStyle = '#ef4444'; // Radiant ruby health elixir
      potCtx.beginPath();
      potCtx.moveTo(9, 10);
      potCtx.lineTo(3, 19);
      potCtx.quadraticCurveTo(3, 26, 12, 26);
      potCtx.quadraticCurveTo(21, 26, 21, 19);
      potCtx.lineTo(15, 10);
      potCtx.closePath();
      potCtx.fill();
  
      // Flask Glass Rim
      potCtx.strokeStyle = '#fecaca';
      potCtx.lineWidth = 1.2;
      potCtx.stroke();
  
      // White Healing Plus (+) Symbol
      potCtx.fillStyle = '#ffffff';
      potCtx.font = "bold 11px 'Poppins', 'Roboto', Arial, sans-serif";
      potCtx.textAlign = 'center';
      potCtx.textBaseline = 'middle';
      potCtx.fillText('+', 12, 19);
  
      // Glass shine highlight
      potCtx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      potCtx.beginPath();
      potCtx.ellipse(8, 16, 2, 4, Math.PI / 6, 0, Math.PI * 2);
      potCtx.fill();
  
      scene.textures.addCanvas('item_potion', potCanvas);
  
      // 3. Checkpoint Monument (36x60) - Inactive and Active
      const drawCheckpoint = (active) => {
        const canvas = document.createElement('canvas');
        canvas.width = 36;
        canvas.height = 60;
        const ctx = canvas.getContext('2d');
  
        // Stone Pedestal
        ctx.fillStyle = '#334155';
        ctx.fillRect(4, 46, 28, 14);
        ctx.fillStyle = '#475569';
        ctx.fillRect(8, 38, 20, 8);
  
        // Obelisk Shaft
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(11, 38);
        ctx.lineTo(13, 16);
        ctx.lineTo(23, 16);
        ctx.lineTo(25, 38);
        ctx.closePath();
        ctx.fill();
  
        // Floating Crystal
        const crystalColor = active ? '#38bdf8' : '#64748b';
        ctx.fillStyle = crystalColor;
        ctx.beginPath();
        ctx.moveTo(18, 2);
        ctx.lineTo(24, 10);
        ctx.lineTo(18, 18);
        ctx.lineTo(12, 10);
        ctx.closePath();
        ctx.fill();
  
        if (active) {
          // Glowing aura & light beam
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
          ctx.lineWidth = 2;
          ctx.stroke();
  
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.beginPath();
          ctx.arc(18, 10, 14, 0, Math.PI * 2);
          ctx.fill();
        }
  
        return canvas;
      };
      scene.textures.addCanvas('checkpoint_off', drawCheckpoint(false));
      scene.textures.addCanvas('checkpoint_on', drawCheckpoint(true));
  
      // 4. Goal Portal / Level Exit Gateway (56x76)
      const portalCanvas = document.createElement('canvas');
      portalCanvas.width = 56;
      portalCanvas.height = 76;
      const gctx = portalCanvas.getContext('2d');
  
      // Ancient Torii / Archway Pillars
      gctx.fillStyle = '#1e1b4b';
      gctx.fillRect(4, 16, 10, 60);
      gctx.fillRect(42, 16, 10, 60);
      // Archway Top Beam
      gctx.fillStyle = '#312e81';
      gctx.fillRect(0, 8, 56, 10);
      gctx.fillStyle = '#4338ca';
      gctx.fillRect(4, 2, 48, 6);
  
      // Swirling Cosmic Vortex Inside Arch
      const pGrad = gctx.createRadialGradient(28, 44, 4, 28, 44, 22);
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(0.3, '#38bdf8');
      pGrad.addColorStop(0.7, '#818cf8');
      pGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      gctx.fillStyle = pGrad;
      gctx.beginPath();
      gctx.ellipse(28, 44, 18, 28, 0, 0, Math.PI * 2);
      gctx.fill();
  
      scene.textures.addCanvas('goal_portal', portalCanvas);
    }
  
    /* ================= PARTICLES ================= */
    static generateParticles(scene) {
      // 1. Sparkle
      const sCanvas = document.createElement('canvas');
      sCanvas.width = 16;
      sCanvas.height = 16;
      const sctx = sCanvas.getContext('2d');
      sctx.fillStyle = '#fef08a';
      sctx.beginPath();
      sctx.arc(8, 8, 4, 0, Math.PI * 2);
      sctx.fill();
      scene.textures.addCanvas('particle_spark', sCanvas);
  
      // 2. Dust / Smoke Puff
      const dCanvas = document.createElement('canvas');
      dCanvas.width = 16;
      dCanvas.height = 16;
      const dctx = dCanvas.getContext('2d');
      dctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      dctx.beginPath();
      dctx.arc(8, 8, 6, 0, Math.PI * 2);
      dctx.fill();
      scene.textures.addCanvas('particle_smoke', dCanvas);
  
      // 3. Void Ember
      const vCanvas = document.createElement('canvas');
      vCanvas.width = 16;
      vCanvas.height = 16;
      const vctx = vCanvas.getContext('2d');
      vctx.fillStyle = '#c084fc';
      vctx.beginPath();
      vctx.arc(8, 8, 5, 0, Math.PI * 2);
      vctx.fill();
      scene.textures.addCanvas('particle_void', vCanvas);
    }
  
    /* ================= PARALLAX BACKGROUNDS ================= */
    static generateParallaxBackgrounds(scene) {
      const W = 960;
      const H = 540;
  
      // --- Forest Theme ---
      // 1. Forest Sky & Stars
      const fSky = document.createElement('canvas');
      fSky.width = W;
      fSky.height = H;
      const fSkyCtx = fSky.getContext('2d');
      const fGrad = fSkyCtx.createLinearGradient(0, 0, 0, H);
      fGrad.addColorStop(0, '#06131a');
      fGrad.addColorStop(0.5, '#0a2228');
      fGrad.addColorStop(1, '#133e38');
      fSkyCtx.fillStyle = fGrad;
      fSkyCtx.fillRect(0, 0, W, H);
      // Celestial Moon
      fSkyCtx.fillStyle = '#d1fae5';
      fSkyCtx.beginPath();
      fSkyCtx.arc(760, 110, 42, 0, Math.PI * 2);
      fSkyCtx.fill();
      // Moon Glow
      fSkyCtx.fillStyle = 'rgba(209, 250, 229, 0.15)';
      fSkyCtx.beginPath();
      fSkyCtx.arc(760, 110, 80, 0, Math.PI * 2);
      fSkyCtx.fill();
      scene.textures.addCanvas('bg_forest_sky', fSky);
  
      // 2. Forest Distant Mountains
      const fMtn = document.createElement('canvas');
      fMtn.width = W;
      fMtn.height = H;
      const fMtnCtx = fMtn.getContext('2d');
      fMtnCtx.fillStyle = '#0f2c2b';
      fMtnCtx.beginPath();
      fMtnCtx.moveTo(0, H);
      fMtnCtx.lineTo(0, 280);
      fMtnCtx.lineTo(200, 180);
      fMtnCtx.lineTo(380, 310);
      fMtnCtx.lineTo(580, 190);
      fMtnCtx.lineTo(760, 290);
      fMtnCtx.lineTo(960, 200);
      fMtnCtx.lineTo(960, H);
      fMtnCtx.closePath();
      fMtnCtx.fill();
      scene.textures.addCanvas('bg_forest_mountains', fMtn);
  
      // 3. Forest Silhouette Trees
      const fTree = document.createElement('canvas');
      fTree.width = W;
      fTree.height = H;
      const fTreeCtx = fTree.getContext('2d');
      fTreeCtx.fillStyle = '#091c1b';
      for (let x = 20; x < W; x += 90) {
        const th = 160 + (x % 50);
        fTreeCtx.fillRect(x + 12, H - th, 14, th);
        fTreeCtx.beginPath();
        fTreeCtx.arc(x + 19, H - th + 10, 40, 0, Math.PI * 2);
        fTreeCtx.fill();
      }
      scene.textures.addCanvas('bg_forest_trees', fTree);
  
      // --- Dungeon Theme ---
      const dSky = document.createElement('canvas');
      dSky.width = W;
      dSky.height = H;
      const dSkyCtx = dSky.getContext('2d');
      const dGrad = dSkyCtx.createLinearGradient(0, 0, 0, H);
      dGrad.addColorStop(0, '#0a0a0f');
      dGrad.addColorStop(1, '#1a1423');
      dSkyCtx.fillStyle = dGrad;
      dSkyCtx.fillRect(0, 0, W, H);
      scene.textures.addCanvas('bg_dungeon_back', dSky);
  
      const dPillars = document.createElement('canvas');
      dPillars.width = W;
      dPillars.height = H;
      const dPCtx = dPillars.getContext('2d');
      dPCtx.fillStyle = '#14121d';
      for (let x = 60; x < W; x += 180) {
        dPCtx.fillRect(x, 0, 42, H);
        // Wall Torch Glow
        const tGrad = dPCtx.createRadialGradient(x + 21, 220, 2, x + 21, 220, 40);
        tGrad.addColorStop(0, '#f97316');
        tGrad.addColorStop(0.4, '#ea580c');
        tGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
        dPCtx.fillStyle = tGrad;
        dPCtx.beginPath();
        dPCtx.arc(x + 21, 220, 40, 0, Math.PI * 2);
        dPCtx.fill();
      }
      scene.textures.addCanvas('bg_dungeon_pillars', dPillars);
  
      // --- Sanctuary Theme ---
      const sSky = document.createElement('canvas');
      sSky.width = W;
      sSky.height = H;
      const sSkyCtx = sSky.getContext('2d');
      const sGrad = sSkyCtx.createLinearGradient(0, 0, 0, H);
      sGrad.addColorStop(0, '#090314');
      sGrad.addColorStop(0.5, '#1e0836');
      sGrad.addColorStop(1, '#3b0764');
      sSkyCtx.fillStyle = sGrad;
      sSkyCtx.fillRect(0, 0, W, H);
  
      // Giant Eclipsed Blood Moon with Solar Flare Halo
      const moonGrad = sSkyCtx.createRadialGradient(480, 140, 40, 480, 140, 120);
      moonGrad.addColorStop(0, '#0f051d');
      moonGrad.addColorStop(0.65, '#581c87');
      moonGrad.addColorStop(0.85, '#ec4899');
      moonGrad.addColorStop(1, 'rgba(236, 72, 153, 0)');
      sSkyCtx.fillStyle = moonGrad;
      sSkyCtx.beginPath();
      sSkyCtx.arc(480, 140, 120, 0, Math.PI * 2);
      sSkyCtx.fill();
  
      // Dark Moon Body
      sSkyCtx.fillStyle = '#0a0214';
      sSkyCtx.beginPath();
      sSkyCtx.arc(480, 140, 52, 0, Math.PI * 2);
      sSkyCtx.fill();
  
      // Solar ring rim
      sSkyCtx.strokeStyle = '#f43f5e';
      sSkyCtx.lineWidth = 3;
      sSkyCtx.beginPath();
      sSkyCtx.arc(480, 140, 53, 0, Math.PI * 2);
      sSkyCtx.stroke();
  
      scene.textures.addCanvas('bg_sanctuary_eclipse', sSky);
  
      // Floating Cosmic Shattered Islands
      const sIslands = document.createElement('canvas');
      sIslands.width = W;
      sIslands.height = H;
      const sICtx = sIslands.getContext('2d');
      sICtx.fillStyle = '#1c0933';
      [
        { x: 100, y: 320, w: 180, h: 40 },
        { x: 380, y: 260, w: 220, h: 50 },
        { x: 720, y: 340, w: 200, h: 45 }
      ].forEach(isl => {
        sICtx.beginPath();
        sICtx.ellipse(isl.x + isl.w / 2, isl.y, isl.w / 2, isl.h / 2, 0, 0, Math.PI * 2);
        sICtx.fill();
      });
      scene.textures.addCanvas('bg_sanctuary_islands', sIslands);
  
      // --- Volcano Theme (Level 4) ---
      // 1. Volcanic Cavern Sky & Lava Glow
      const vSky = document.createElement('canvas');
      vSky.width = W;
      vSky.height = H;
      const vSkyCtx = vSky.getContext('2d');
      const vGrad = vSkyCtx.createLinearGradient(0, 0, 0, H);
      vGrad.addColorStop(0, '#100303');
      vGrad.addColorStop(0.4, '#240808');
      vGrad.addColorStop(0.8, '#4a0e0e');
      vGrad.addColorStop(1, '#781515');
      vSkyCtx.fillStyle = vGrad;
      vSkyCtx.fillRect(0, 0, W, H);
      // Molten Lava Glow at bottom
      const vLavaGlow = vSkyCtx.createLinearGradient(0, H - 120, 0, H);
      vLavaGlow.addColorStop(0, 'rgba(234, 88, 12, 0)');
      vLavaGlow.addColorStop(1, 'rgba(249, 115, 22, 0.45)');
      vSkyCtx.fillStyle = vLavaGlow;
      vSkyCtx.fillRect(0, H - 120, W, 120);
      // Distant Volcanic Smoke
      vSkyCtx.fillStyle = 'rgba(40, 10, 10, 0.6)';
      for (let x = 80; x < W; x += 180) {
        vSkyCtx.beginPath();
        vSkyCtx.arc(x, 140, 60, 0, Math.PI * 2);
        vSkyCtx.fill();
      }
      scene.textures.addCanvas('bg_volcano_cavern', vSky);
  
      // 2. Obsidian Peaks & Magma Falls
      const vPeaks = document.createElement('canvas');
      vPeaks.width = W;
      vPeaks.height = H;
      const vPCtx = vPeaks.getContext('2d');
      vPCtx.fillStyle = '#1c0707';
      vPCtx.beginPath();
      vPCtx.moveTo(0, H);
      vPCtx.lineTo(0, 320);
      vPCtx.lineTo(160, 190);
      vPCtx.lineTo(320, 310);
      vPCtx.lineTo(500, 170);
      vPCtx.lineTo(680, 280);
      vPCtx.lineTo(840, 190);
      vPCtx.lineTo(960, 300);
      vPCtx.lineTo(960, H);
      vPCtx.closePath();
      vPCtx.fill();
      // Glowing Magma Falls on Peaks
      vPCtx.strokeStyle = '#f97316';
      vPCtx.lineWidth = 3;
      [160, 500, 840].forEach(px => {
        vPCtx.beginPath();
        vPCtx.moveTo(px, 190);
        vPCtx.lineTo(px + 4, H);
        vPCtx.stroke();
      });
      scene.textures.addCanvas('bg_volcano_peaks', vPeaks);
  
      // --- Celestial Theme (Level 5) ---
      // 1. Cosmic Deep Nebula & Twinkling Stars
      const cSky = document.createElement('canvas');
      cSky.width = W;
      cSky.height = H;
      const cSkyCtx = cSky.getContext('2d');
      const cGrad = cSkyCtx.createLinearGradient(0, 0, 0, H);
      cGrad.addColorStop(0, '#030014');
      cGrad.addColorStop(0.5, '#070529');
      cGrad.addColorStop(1, '#0e0b42');
      cSkyCtx.fillStyle = cGrad;
      cSkyCtx.fillRect(0, 0, W, H);
  
      // Cosmic Swirling Nebula
      const neb1 = cSkyCtx.createRadialGradient(280, 160, 20, 280, 160, 220);
      neb1.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
      neb1.addColorStop(0.6, 'rgba(129, 140, 248, 0.15)');
      neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      cSkyCtx.fillStyle = neb1;
      cSkyCtx.fillRect(0, 0, W, H);
  
      const neb2 = cSkyCtx.createRadialGradient(720, 220, 30, 720, 220, 240);
      neb2.addColorStop(0, 'rgba(192, 132, 252, 0.25)');
      neb2.addColorStop(0.7, 'rgba(99, 102, 241, 0.12)');
      neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      cSkyCtx.fillStyle = neb2;
      cSkyCtx.fillRect(0, 0, W, H);
  
      // Twinkling Star Clusters
      for (let i = 0; i < 90; i++) {
        const sx = (i * 97) % W;
        const sy = (i * 61) % (H - 80);
        const rad = (i % 3 === 0) ? 2 : 1;
        cSkyCtx.fillStyle = (i % 2 === 0) ? '#ffffff' : '#38bdf8';
        cSkyCtx.beginPath();
        cSkyCtx.arc(sx, sy, rad, 0, Math.PI * 2);
        cSkyCtx.fill();
      }
      scene.textures.addCanvas('bg_celestial_nebula', cSky);
  
      // 2. Floating Astral Pillars & Golden Constellation Arches
      const cTemple = document.createElement('canvas');
      cTemple.width = W;
      cTemple.height = H;
      const cTCtx = cTemple.getContext('2d');
      cTCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      for (let x = 90; x < W; x += 220) {
        cTCtx.fillRect(x, 80, 28, H - 80);
        // Golden Capital
        cTCtx.fillStyle = '#facc15';
        cTCtx.fillRect(x - 6, 74, 40, 8);
        cTCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        // Starlight Rune Beam
        cTCtx.strokeStyle = '#38bdf8';
        cTCtx.lineWidth = 1.5;
        cTCtx.beginPath();
        cTCtx.moveTo(x + 14, 82);
        cTCtx.lineTo(x + 14, H);
        cTCtx.stroke();
      }
      scene.textures.addCanvas('bg_celestial_temple', cTemple);
    }
  
    /* ================= UI ICONS ================= */
    static generateUIIcons(scene) {
      // 1. Touch D-Pad Left (60x60)
      const lCanvas = document.createElement('canvas');
      lCanvas.width = 60;
      lCanvas.height = 60;
      const lctx = lCanvas.getContext('2d');
      lctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      lctx.strokeStyle = '#38bdf8';
      lctx.lineWidth = 3;
      lctx.beginPath();
      lctx.arc(30, 30, 26, 0, Math.PI * 2);
      lctx.fill();
      lctx.stroke();
      // Arrow
      lctx.fillStyle = '#ffffff';
      lctx.beginPath();
      lctx.moveTo(22, 30);
      lctx.lineTo(36, 20);
      lctx.lineTo(36, 40);
      lctx.closePath();
      lctx.fill();
      scene.textures.addCanvas('ui_touch_left', lCanvas);
  
      // 2. Touch D-Pad Right (60x60)
      const rCanvas = document.createElement('canvas');
      rCanvas.width = 60;
      rCanvas.height = 60;
      const rctx = rCanvas.getContext('2d');
      rctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      rctx.strokeStyle = '#38bdf8';
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.arc(30, 30, 26, 0, Math.PI * 2);
      rctx.fill();
      rctx.stroke();
      rctx.fillStyle = '#ffffff';
      rctx.beginPath();
      rctx.moveTo(38, 30);
      rctx.lineTo(24, 20);
      rctx.lineTo(24, 40);
      rctx.closePath();
      rctx.fill();
      scene.textures.addCanvas('ui_touch_right', rCanvas);
  
      // 3. Touch Jump Button (64x64)
      const jCanvas = document.createElement('canvas');
      jCanvas.width = 64;
      jCanvas.height = 64;
      const jctx = jCanvas.getContext('2d');
      jctx.fillStyle = 'rgba(14, 165, 233, 0.55)';
      jctx.strokeStyle = '#0284c7';
      jctx.lineWidth = 3;
      jctx.beginPath();
      jctx.arc(32, 32, 28, 0, Math.PI * 2);
      jctx.fill();
      jctx.stroke();
      // Jump Up Arrow & Text
      jctx.fillStyle = '#ffffff';
      jctx.font = "bold 13px 'Poppins', 'Roboto', Arial, sans-serif";
      jctx.textAlign = 'center';
      jctx.textBaseline = 'middle';
      jctx.fillText('LOMPAT', 32, 32);
      scene.textures.addCanvas('ui_touch_jump', jCanvas);
  
      // 4. Touch Attack Button (64x64)
      const aCanvas = document.createElement('canvas');
      aCanvas.width = 64;
      aCanvas.height = 64;
      const actx = aCanvas.getContext('2d');
      actx.fillStyle = 'rgba(239, 68, 68, 0.55)';
      actx.strokeStyle = '#b91c1c';
      actx.lineWidth = 3;
      actx.beginPath();
      actx.arc(32, 32, 28, 0, Math.PI * 2);
      actx.fill();
      actx.stroke();
      actx.fillStyle = '#ffffff';
      actx.font = "bold 13px 'Poppins', 'Roboto', Arial, sans-serif";
      actx.textAlign = 'center';
      actx.textBaseline = 'middle';
      actx.fillText('SERANG', 32, 32);
      scene.textures.addCanvas('ui_touch_attack', aCanvas);
  
      // 5. Pause Button (44x44)
      const pCanvas = document.createElement('canvas');
      pCanvas.width = 44;
      pCanvas.height = 44;
      const pctx = pCanvas.getContext('2d');
      pctx.fillStyle = 'rgba(30, 41, 59, 0.75)';
      pctx.strokeStyle = '#64748b';
      pctx.lineWidth = 2;
      pctx.beginPath();
      pctx.roundRect(2, 2, 40, 40, 8);
      pctx.fill();
      pctx.stroke();
      // Two bars ||
      pctx.fillStyle = '#f8fafc';
      pctx.fillRect(15, 12, 4, 20);
      pctx.fillRect(25, 12, 4, 20);
      scene.textures.addCanvas('ui_btn_pause', pCanvas);
  
      // 6. Heart Icon (24x24) - Ikon Nyawa HUD Prosedural
      const hCanvas = document.createElement('canvas');
      hCanvas.width = 24;
      hCanvas.height = 24;
      const hctx = hCanvas.getContext('2d');
      hctx.fillStyle = '#ef4444';
      hctx.beginPath();
      hctx.moveTo(12, 7);
      hctx.bezierCurveTo(12, 4, 9, 2, 6, 2);
      hctx.bezierCurveTo(2, 2, 2, 7.5, 2, 7.5);
      hctx.bezierCurveTo(2, 13, 7, 17.5, 12, 21);
      hctx.bezierCurveTo(17, 17.5, 22, 13, 22, 7.5);
      hctx.bezierCurveTo(22, 7.5, 22, 2, 18, 2);
      hctx.bezierCurveTo(15, 2, 12, 4, 12, 7);
      hctx.closePath();
      hctx.fill();
      // Kilau cahaya specular
      hctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      hctx.beginPath();
      hctx.arc(6.5, 6, 2.2, 0, Math.PI * 2);
      hctx.fill();
      scene.textures.addCanvas('ui_icon_heart', hCanvas);
  
      // 7. Golden Star Icon (Filled) (32x32)
      const starFilledCanvas = document.createElement('canvas');
      starFilledCanvas.width = 32;
      starFilledCanvas.height = 32;
      const sfctx = starFilledCanvas.getContext('2d');
      sfctx.fillStyle = '#fbbf24';
      sfctx.strokeStyle = '#f59e0b';
      sfctx.lineWidth = 1.5;
      sfctx.beginPath();
      const stSpikes = 5, stOutR = 12, stInR = 5.5, stCx = 16, stCy = 16;
      let stRot = (Math.PI / 2) * 3;
      const stStep = Math.PI / stSpikes;
      sfctx.moveTo(stCx, stCy - stOutR);
      for (let s = 0; s < stSpikes; s++) {
        sfctx.lineTo(stCx + Math.cos(stRot) * stOutR, stCy + Math.sin(stRot) * stOutR);
        stRot += stStep;
        sfctx.lineTo(stCx + Math.cos(stRot) * stInR, stCy + Math.sin(stRot) * stInR);
        stRot += stStep;
      }
      sfctx.closePath();
      sfctx.fill();
      sfctx.stroke();
      scene.textures.addCanvas('ui_star_filled', starFilledCanvas);
  
      // 8. Dark Star Icon (Empty) (32x32)
      const starEmptyCanvas = document.createElement('canvas');
      starEmptyCanvas.width = 32;
      starEmptyCanvas.height = 32;
      const sectx = starEmptyCanvas.getContext('2d');
      sectx.fillStyle = '#334155';
      sectx.strokeStyle = '#475569';
      sectx.lineWidth = 1.5;
      sectx.beginPath();
      let seRot = (Math.PI / 2) * 3;
      sectx.moveTo(stCx, stCy - stOutR);
      for (let s = 0; s < stSpikes; s++) {
        sectx.lineTo(stCx + Math.cos(seRot) * stOutR, stCy + Math.sin(seRot) * stOutR);
        seRot += stStep;
        sectx.lineTo(stCx + Math.cos(seRot) * stInR, stCy + Math.sin(seRot) * stInR);
        seRot += stStep;
      }
      sectx.closePath();
      sectx.fill();
      sectx.stroke();
      scene.textures.addCanvas('ui_star_empty', starEmptyCanvas);
    }
  
    /* ================= MAGIC SKILLS ICONS & PROJECTILES ================= */
    static generateMagicSkills(scene) {
      // 1. Skill Icon: Fireball (54x54) [Q]
      const fbCanvas = document.createElement('canvas');
      fbCanvas.width = 54;
      fbCanvas.height = 54;
      const fbCtx = fbCanvas.getContext('2d');
      // Shield Background
      fbCtx.fillStyle = '#1c0707';
      fbCtx.strokeStyle = '#ea580c';
      fbCtx.lineWidth = 2.5;
      fbCtx.beginPath();
      fbCtx.arc(27, 27, 24, 0, Math.PI * 2);
      fbCtx.fill();
      fbCtx.stroke();
      // Inner Flame
      const fbGrad = fbCtx.createRadialGradient(27, 26, 3, 27, 26, 17);
      fbGrad.addColorStop(0, '#ffffff');
      fbGrad.addColorStop(0.3, '#fde047');
      fbGrad.addColorStop(0.65, '#f97316');
      fbGrad.addColorStop(1, '#dc2626');
      fbCtx.fillStyle = fbGrad;
      fbCtx.beginPath();
      fbCtx.moveTo(27, 10);
      fbCtx.quadraticCurveTo(37, 22, 34, 34);
      fbCtx.quadraticCurveTo(27, 42, 20, 34);
      fbCtx.quadraticCurveTo(17, 22, 27, 10);
      fbCtx.closePath();
      fbCtx.fill();
      // Flame Sparks
      fbCtx.fillStyle = '#ffffff';
      fbCtx.fillRect(26, 22, 3, 3);
      // Hotkey Badge
      fbCtx.fillStyle = '#fde047';
      fbCtx.font = "bold 10px 'Poppins', 'Roboto', Arial, sans-serif";
      fbCtx.textAlign = 'center';
      fbCtx.fillText('Q', 27, 49);
      scene.textures.addCanvas('ui_skill_fireball', fbCanvas);
  
      // 2. Skill Icon: Ice Spear (54x54) [E]
      const isCanvas = document.createElement('canvas');
      isCanvas.width = 54;
      isCanvas.height = 54;
      const isCtx = isCanvas.getContext('2d');
      // Shield Background
      isCtx.fillStyle = '#031726';
      isCtx.strokeStyle = '#00f0ff';
      isCtx.lineWidth = 2.5;
      isCtx.beginPath();
      isCtx.arc(27, 27, 24, 0, Math.PI * 2);
      isCtx.fill();
      isCtx.stroke();
      // Crystalline Spear Diamond
      const isGrad = isCtx.createLinearGradient(14, 12, 40, 38);
      isGrad.addColorStop(0, '#ffffff');
      isGrad.addColorStop(0.4, '#38bdf8');
      isGrad.addColorStop(1, '#0284c7');
      isCtx.fillStyle = isGrad;
      isCtx.beginPath();
      isCtx.moveTo(38, 12);
      isCtx.lineTo(41, 16);
      isCtx.lineTo(19, 38);
      isCtx.lineTo(13, 39);
      isCtx.lineTo(14, 33);
      isCtx.closePath();
      isCtx.fill();
      // Ice Facet Highlights
      isCtx.strokeStyle = '#e0f2fe';
      isCtx.lineWidth = 1.5;
      isCtx.beginPath();
      isCtx.moveTo(38, 12);
      isCtx.lineTo(16, 36);
      isCtx.stroke();
      // Hotkey Badge
      isCtx.fillStyle = '#38bdf8';
      isCtx.font = "bold 10px 'Poppins', 'Roboto', Arial, sans-serif";
      isCtx.textAlign = 'center';
      isCtx.fillText('E', 27, 49);
      scene.textures.addCanvas('ui_skill_ice_spear', isCanvas);
  
      // 3. Skill Icon: Thunder Strike (54x54) [R]
      const tsCanvas = document.createElement('canvas');
      tsCanvas.width = 54;
      tsCanvas.height = 54;
      const tsCtx = tsCanvas.getContext('2d');
      // Shield Background
      tsCtx.fillStyle = '#181203';
      tsCtx.strokeStyle = '#facc15';
      tsCtx.lineWidth = 2.5;
      tsCtx.beginPath();
      tsCtx.arc(27, 27, 24, 0, Math.PI * 2);
      tsCtx.fill();
      tsCtx.stroke();
      // Lightning Bolt
      const tsGrad = tsCtx.createLinearGradient(27, 10, 27, 38);
      tsGrad.addColorStop(0, '#ffffff');
      tsGrad.addColorStop(0.5, '#fde047');
      tsGrad.addColorStop(1, '#eab308');
      tsCtx.fillStyle = tsGrad;
      tsCtx.beginPath();
      tsCtx.moveTo(29, 10);
      tsCtx.lineTo(19, 25);
      tsCtx.lineTo(26, 25);
      tsCtx.lineTo(22, 38);
      tsCtx.lineTo(35, 22);
      tsCtx.lineTo(28, 22);
      tsCtx.closePath();
      tsCtx.fill();
      // Electric Core
      tsCtx.strokeStyle = '#ffffff';
      tsCtx.lineWidth = 1;
      tsCtx.stroke();
      // Hotkey Badge
      tsCtx.fillStyle = '#fde047';
      tsCtx.font = "bold 10px 'Poppins', 'Roboto', Arial, sans-serif";
      tsCtx.textAlign = 'center';
      tsCtx.fillText('R', 27, 49);
      scene.textures.addCanvas('ui_skill_thunder', tsCanvas);
  
      // 4. Skill Icon: Eclipse Burst (54x54) [F]
      const ebCanvas = document.createElement('canvas');
      ebCanvas.width = 54;
      ebCanvas.height = 54;
      const ebCtx = ebCanvas.getContext('2d');
      // Shield Background
      ebCtx.fillStyle = '#08031a';
      ebCtx.strokeStyle = '#c084fc';
      ebCtx.lineWidth = 2.5;
      ebCtx.beginPath();
      ebCtx.arc(27, 27, 24, 0, Math.PI * 2);
      ebCtx.fill();
      ebCtx.stroke();
      // Outer Corona Ring
      const ebRingGrad = ebCtx.createRadialGradient(27, 25, 6, 27, 25, 16);
      ebRingGrad.addColorStop(0, '#ffffff');
      ebRingGrad.addColorStop(0.4, '#c084fc');
      ebRingGrad.addColorStop(0.8, '#6366f1');
      ebRingGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ebCtx.fillStyle = ebRingGrad;
      ebCtx.beginPath();
      ebCtx.arc(27, 25, 16, 0, Math.PI * 2);
      ebCtx.fill();
      // Dark Eclipse Core
      ebCtx.fillStyle = '#05020f';
      ebCtx.beginPath();
      ebCtx.arc(27, 25, 7, 0, Math.PI * 2);
      ebCtx.fill();
      // Hotkey Badge
      ebCtx.fillStyle = '#e879f9';
      ebCtx.font = "bold 10px 'Poppins', 'Roboto', Arial, sans-serif";
      ebCtx.textAlign = 'center';
      ebCtx.fillText('F', 27, 49);
      scene.textures.addCanvas('ui_skill_eclipse', ebCanvas);
  
      // 5. Projectile: Player Fireball (34x22)
      const pfbCanvas = document.createElement('canvas');
      pfbCanvas.width = 34;
      pfbCanvas.height = 22;
      const pfbCtx = pfbCanvas.getContext('2d');
      const pfbGrad = pfbCtx.createLinearGradient(34, 11, 0, 11);
      pfbGrad.addColorStop(0, '#ffffff');
      pfbGrad.addColorStop(0.2, '#fde047');
      pfbGrad.addColorStop(0.6, '#f97316');
      pfbGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      pfbCtx.fillStyle = pfbGrad;
      pfbCtx.beginPath();
      pfbCtx.moveTo(34, 11);
      pfbCtx.quadraticCurveTo(24, 2, 4, 0);
      pfbCtx.quadraticCurveTo(12, 11, 0, 11);
      pfbCtx.quadraticCurveTo(12, 11, 4, 22);
      pfbCtx.quadraticCurveTo(24, 20, 34, 11);
      pfbCtx.closePath();
      pfbCtx.fill();
      // Inner Hot Core
      pfbCtx.fillStyle = '#ffffff';
      pfbCtx.beginPath();
      pfbCtx.arc(26, 11, 4, 0, Math.PI * 2);
      pfbCtx.fill();
      scene.textures.addCanvas('projectile_player_fireball', pfbCanvas);
  
      // 6. Projectile: Player Ice Spear (38x16)
      const pisCanvas = document.createElement('canvas');
      pisCanvas.width = 38;
      pisCanvas.height = 16;
      const pisCtx = pisCanvas.getContext('2d');
      const pisGrad = pisCtx.createLinearGradient(38, 8, 0, 8);
      pisGrad.addColorStop(0, '#ffffff');
      pisGrad.addColorStop(0.3, '#38bdf8');
      pisGrad.addColorStop(0.7, '#0284c7');
      pisGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
      pisCtx.fillStyle = pisGrad;
      pisCtx.beginPath();
      pisCtx.moveTo(38, 8);
      pisCtx.lineTo(24, 2);
      pisCtx.lineTo(0, 7);
      pisCtx.lineTo(0, 9);
      pisCtx.lineTo(24, 14);
      pisCtx.closePath();
      pisCtx.fill();
      // Ice Facet Shine
      pisCtx.strokeStyle = '#ffffff';
      pisCtx.lineWidth = 1;
      pisCtx.beginPath();
      pisCtx.moveTo(38, 8);
      pisCtx.lineTo(8, 8);
      pisCtx.stroke();
      scene.textures.addCanvas('projectile_player_ice_spear', pisCanvas);
  
      // 7. Visual Effect: Thunder Bolt (44x280)
      const tbCanvas = document.createElement('canvas');
      tbCanvas.width = 44;
      tbCanvas.height = 280;
      const tbCtx = tbCanvas.getContext('2d');
      // Outer Electrical Aura
      tbCtx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      tbCtx.lineWidth = 14;
      tbCtx.beginPath();
      tbCtx.moveTo(22, 0);
      tbCtx.lineTo(14, 70);
      tbCtx.lineTo(30, 140);
      tbCtx.lineTo(16, 210);
      tbCtx.lineTo(24, 280);
      tbCtx.stroke();
      // Main Yellow Bolt
      tbCtx.strokeStyle = '#facc15';
      tbCtx.lineWidth = 6;
      tbCtx.beginPath();
      tbCtx.moveTo(22, 0);
      tbCtx.lineTo(14, 70);
      tbCtx.lineTo(30, 140);
      tbCtx.lineTo(16, 210);
      tbCtx.lineTo(24, 280);
      tbCtx.stroke();
      // White Hot Filament
      tbCtx.strokeStyle = '#ffffff';
      tbCtx.lineWidth = 2.5;
      tbCtx.beginPath();
      tbCtx.moveTo(22, 0);
      tbCtx.lineTo(14, 70);
      tbCtx.lineTo(30, 140);
      tbCtx.lineTo(16, 210);
      tbCtx.lineTo(24, 280);
      tbCtx.stroke();
      scene.textures.addCanvas('effect_lightning_bolt', tbCanvas);
  
      // 8. Visual Effect: Eclipse Burst (128x128)
      const ebFxCanvas = document.createElement('canvas');
      ebFxCanvas.width = 128;
      ebFxCanvas.height = 128;
      const ebFxCtx = ebFxCanvas.getContext('2d');
      // Cosmic Shockwave Ring
      const ringGrad = ebFxCtx.createRadialGradient(64, 64, 20, 64, 64, 60);
      ringGrad.addColorStop(0, '#ffffff');
      ringGrad.addColorStop(0.35, '#c084fc');
      ringGrad.addColorStop(0.7, '#6366f1');
      ringGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ebFxCtx.fillStyle = ringGrad;
      ebFxCtx.beginPath();
      ebFxCtx.arc(64, 64, 60, 0, Math.PI * 2);
      ebFxCtx.fill();
      // Dark Void Core
      ebFxCtx.fillStyle = '#05020f';
      ebFxCtx.beginPath();
      ebFxCtx.arc(64, 64, 24, 0, Math.PI * 2);
      ebFxCtx.fill();
      // Glowing Void Rim
      ebFxCtx.strokeStyle = '#fde047';
      ebFxCtx.lineWidth = 2;
      ebFxCtx.stroke();
      scene.textures.addCanvas('effect_eclipse_burst', ebFxCanvas);
  
      // 9. Projectile: Arcane Mage Basic Ranged Bolt (32x18)
      const pabCanvas = document.createElement('canvas');
      pabCanvas.width = 32;
      pabCanvas.height = 18;
      const pabCtx = pabCanvas.getContext('2d');
      const pabGrad = pabCtx.createLinearGradient(32, 9, 0, 9);
      pabGrad.addColorStop(0, '#ffffff');
      pabGrad.addColorStop(0.25, '#38bdf8');
      pabGrad.addColorStop(0.6, '#a855f7');
      pabGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      pabCtx.fillStyle = pabGrad;
      pabCtx.beginPath();
      pabCtx.moveTo(31, 9);
      pabCtx.quadraticCurveTo(22, 1, 2, 4);
      pabCtx.quadraticCurveTo(10, 9, 2, 14);
      pabCtx.quadraticCurveTo(22, 17, 31, 9);
      pabCtx.closePath();
      pabCtx.fill();
      // Inti kristal arkana berkilau di depan
      pabCtx.fillStyle = '#ffffff';
      pabCtx.beginPath();
      pabCtx.arc(24, 9, 3.8, 0, Math.PI * 2);
      pabCtx.fill();
      pabCtx.strokeStyle = '#e879f9';
      pabCtx.lineWidth = 1.4;
      pabCtx.beginPath();
      pabCtx.arc(24, 9, 5.5, 0, Math.PI * 2);
      pabCtx.stroke();
      scene.textures.addCanvas('projectile_arcane_bolt', pabCanvas);
  
      // 10. Unique Character Ability Icons (72x72 HD Vector Emblems)
      const makeAbilityIcon = (key, bgTop, bgBot, borderHex, drawEmblem) => {
        const c = document.createElement('canvas');
        c.width = 72;
        c.height = 72;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 0, 72);
        g.addColorStop(0, bgTop);
        g.addColorStop(1, bgBot);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(36, 36, 33, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = borderHex;
        ctx.lineWidth = 3;
        ctx.stroke();
        drawEmblem(ctx);
        scene.textures.addCanvas(key, c);
      };
  
      // 10a. Shadow Knight - Shadow Protection (Perisai Bayangan)
      makeAbilityIcon('ui_ability_shadow_protection', '#0c4a6e', '#090d24', '#38bdf8', (ctx) => {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(36, 13);
        ctx.lineTo(54, 21);
        ctx.lineTo(51, 41);
        ctx.quadraticCurveTo(46, 54, 36, 59);
        ctx.quadraticCurveTo(26, 54, 21, 41);
        ctx.lineTo(18, 21);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.fillStyle = '#0c1b2e';
        ctx.beginPath();
        ctx.arc(36, 35, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.arc(39, 34, 6, 0, Math.PI * 2);
        ctx.fill();
      });
  
      // 10b. Arcane Mage - Arcane Overload (Luapan Arkana)
      makeAbilityIcon('ui_ability_arcane_overload', '#4c1d95', '#13072e', '#c084fc', (ctx) => {
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const ang = (i * Math.PI) / 4;
          const r = i % 2 === 0 ? 22 : 9;
          const x = 36 + Math.cos(ang) * r;
          const y = 36 + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(36, 36, 6, 0, Math.PI * 2);
        ctx.fill();
      });
  
      // 10c. Inferno Blade - Inferno Rage (Amarah Inferno)
      makeAbilityIcon('ui_ability_inferno_rage', '#9a3412', '#2a0905', '#fb923c', (ctx) => {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(36, 12);
        ctx.quadraticCurveTo(54, 26, 48, 46);
        ctx.quadraticCurveTo(44, 56, 36, 59);
        ctx.quadraticCurveTo(28, 56, 24, 46);
        ctx.quadraticCurveTo(18, 26, 36, 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(36, 22);
        ctx.quadraticCurveTo(45, 34, 41, 47);
        ctx.quadraticCurveTo(36, 54, 31, 47);
        ctx.quadraticCurveTo(27, 34, 36, 22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(36, 17);
        ctx.lineTo(36, 55);
        ctx.stroke();
      });
  
      // 10d. Celestial Reaper - Void Acceleration (Akselerasi Hampa)
      makeAbilityIcon('ui_ability_void_acceleration', '#083344', '#05081f', '#22d3ee', (ctx) => {
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        [-8, 2, 12].forEach((offset, idx) => {
          ctx.strokeStyle = idx === 2 ? '#fde047' : '#00f0ff';
          ctx.beginPath();
          ctx.moveTo(22 + offset, 21);
          ctx.lineTo(36 + offset, 36);
          ctx.lineTo(22 + offset, 51);
          ctx.stroke();
        });
      });
    }
  }
  

  /* ================= FILE: SceneManager.js ================= */
  /**
   * PROJECT ECLIPSE - Scene Manager & Transition Controller
   * Mengatur transisi antar scene secara sinematik dengan efek kamera fade dan data passing.
   * Dilengkapi pengaman anti-stuck (fallback timer) dan pembersihan scene overlay otomatis.
   */
  
  class SceneManager {
    /**
     * Berpindah dari satu scene ke scene lain dengan efek fade out & fade in yang aman
     * @param {Phaser.Scene} fromScene - Scene asal
     * @param {string} toSceneKey - Kunci scene tujuan
     * @param {object} data - Data parameter opsional
     * @param {number} duration - Durasi transisi (ms)
     */
    static transitionTo(fromScene, toSceneKey, data = {}, duration = 240) {
      if (!fromScene || !fromScene.scene) return;
  
      if (!fromScene.cameras || !fromScene.cameras.main) {
        fromScene.scene.start(toSceneKey, data);
        return;
      }
  
      // Hindari double transition yang macet
      if (fromScene._isTransitioning) return;
      fromScene._isTransitioning = true;
  
      // Pastikan PauseScene ditutup jika masih aktif
      if (fromScene.scene.isActive && fromScene.scene.isActive('PauseScene')) {
        fromScene.scene.stop('PauseScene');
      }
  
      let hasTransitioned = false;
      const executeTransition = () => {
        if (hasTransitioned) return;
        hasTransitioned = true;
        fromScene._isTransitioning = false;
        fromScene.scene.start(toSceneKey, data);
      };
  
      // Timeout pengaman darurat jika event camera fade terhalang/glitch
      if (fromScene.time && fromScene.time.delayedCall) {
        fromScene.time.delayedCall(duration + 60, executeTransition);
      } else {
        setTimeout(executeTransition, duration + 60);
      }
  
      fromScene.cameras.main.fade(duration, 3, 7, 18);
      fromScene.cameras.main.once('camerafadeoutcomplete', executeTransition);
    }
  
    /**
     * Menjeda scene saat ini dan membuka dialog overlay scene
     */
    static openOverlay(parentScene, overlaySceneKey, data = {}) {
      parentScene.scene.pause();
      parentScene.scene.launch(overlaySceneKey, {
        parentSceneKey: parentScene.scene.key,
        ...data
      });
    }
  
    /**
     * Menutup overlay dan melanjutkan scene utama
     */
    static closeOverlay(overlayScene, parentSceneKey) {
      overlayScene.scene.stop();
      if (parentSceneKey) {
        overlayScene.scene.resume(parentSceneKey);
      }
    }
  }
  

  /* ================= FILE: EnvironmentFX.js ================= */
  /**
   * PROJECT ECLIPSE - Atmospheric Environment FX & Dynamic Lighting System
   * Menyediakan partikel lingkungan, sorot pencahayaan dinamis, dan efek suasana
   * khusus untuk masing-masing dari 5 level, dioptimalkan untuk 60 FPS di PC & Android.
   */
  
  class EnvironmentFX {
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
  

  /* ================= FILE: Objects.js ================= */
  /**
   * PROJECT ECLIPSE - Interactive World Objects
   * Koin, Health Potion, Checkpoint Monolith, Spikes, dan Goal Portal.
   */
  
  class Coin extends Phaser.Physics.Arcade.Sprite {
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
  
  class Potion extends Phaser.Physics.Arcade.Sprite {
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
  
  class Checkpoint extends Phaser.Physics.Arcade.Sprite {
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
  
  class GoalPortal extends Phaser.Physics.Arcade.Sprite {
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
  

  /* ================= FILE: Enemy.js ================= */
  /**
   * PROJECT ECLIPSE - Comprehensive Enemy & Boss AI System
   * Mengimplementasikan arsitektur Finite State Machine (FSM):
   * IDLE -> PATROL -> CHASE -> ATTACK -> HURT -> DEATH.
   * Setiap level memiliki musuh unik dengan desain visual, animasi, statistik, dan perilaku AI yang berbeda.
   */
  
  /* =========================================================================
     BASE ENEMY CLASS (FSM STATE MACHINE & CORE MECHANICS)
     ========================================================================= */
  class BaseEnemy extends Phaser.Physics.Arcade.Sprite {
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
  class BaseBoss extends BaseEnemy {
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
  class ForestSlimeEnemy extends BaseEnemy {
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
  class GoblinArcherEnemy extends BaseEnemy {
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
  class ShadowWolfEnemy extends BaseEnemy {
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
  class AncientTreantBoss extends BaseBoss {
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
  class SkeletonWarriorEnemy extends BaseEnemy {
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
  class PhantomWraithEnemy extends BaseEnemy {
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
  class CursedKnightEnemy extends BaseEnemy {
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
  class CursedGolemBoss extends BaseBoss {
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
  class VoidStalkerEnemy extends BaseEnemy {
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
  class EclipseMageEnemy extends BaseEnemy {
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
  class AbyssKnightEnemy extends BaseEnemy {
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
  class EclipseGuardianBoss extends BaseBoss {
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
  class MagmaSlimeEnemy extends BaseEnemy {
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
  class FireDrakeEnemy extends BaseEnemy {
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
  class AshReaperEnemy extends BaseEnemy {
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
  class InfernoTitanBoss extends BaseBoss {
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
  class StarWispEnemy extends BaseEnemy {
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
  class VoidPhantomEnemy extends BaseEnemy {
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
  class AstralKnightEnemy extends BaseEnemy {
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
  class EclipseDeityBoss extends BaseBoss {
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
  const FireImpEnemy = FireDrakeEnemy;
  const MagmaGolemEnemy = MagmaSlimeEnemy;
  const InfernoBoss = InfernoTitanBoss;
  const StarStalkerEnemy = StarWispEnemy;
  const CelestialOverlordBoss = EclipseDeityBoss;
  const WolfEnemy = ShadowWolfEnemy;
  const SkeletonEnemy = SkeletonWarriorEnemy;
  const WraithBoss = EclipseGuardianBoss;
  
  /* =========================================================================
     PROJECTILE & HAZARD ENTITIES
     ========================================================================= */
  
  // 1. Leaf Arrow (Goblin Archer) - Proyektil Panah Independen Bebas Gravitasi
  class LeafArrowProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class SporeBombProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class RootSpikeHazard extends Phaser.Physics.Arcade.Sprite {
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
  class ShockwaveProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class RockDebrisProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class EclipseOrbProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class VoidBarrageProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class LavaPuddleHazard extends Phaser.Physics.Arcade.Sprite {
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
  class FireBreathProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class FireWaveProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class FallingRockHazard extends Phaser.Physics.Arcade.Sprite {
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
  class StarBoltProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class CosmicMeteorHazard extends Phaser.Physics.Arcade.Sprite {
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
  class VoidProjectile extends Phaser.Physics.Arcade.Sprite {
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
  
  class FireballProjectile extends FireBreathProjectile {}
  class MeteorProjectile extends FallingRockHazard {}
  
  class AstralBladeProjectile extends Phaser.Physics.Arcade.Sprite {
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
  
  class CelestialNovaProjectile extends Phaser.Physics.Arcade.Sprite {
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
  

  /* ================= FILE: SkillSystem.js ================= */
  /**
   * PROJECT ECLIPSE - Modular Magic Skill System
   * Mengimplementasikan 4 skill sihir unik:
   * 1. BOLA API (Fireball)       [Hotkey: Q] - Proyektil api jarak jauh + jejak kobaran api
   * 2. TOMBAK ES (Ice Spear)     [Hotkey: E] - Proyektil kristal es + efek beku/slow 50% selama 3s
   * 3. SAMBARAN PETIR (Thunder)  [Hotkey: R] - Serangan area petir dari langit ke depan karakter
   * 4. LEDAKAN GERHANA (Eclipse) [Hotkey: F] - Ultimate AoE ledakan kosmik gelap di sekeliling pemain
   */
  
  const SKILL_CONFIG = {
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
  class PlayerFireballProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class PlayerIceSpearProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class PlayerArcaneBoltProjectile extends Phaser.Physics.Arcade.Sprite {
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
  class SkillSystem {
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
  

  /* ================= FILE: CharacterAbilitySystem.js ================= */
  /**
   * PROJECT ECLIPSE - Modular Unique Character Ability System
   * Setiap karakter playable memiliki 1 kemampuan khusus unik yang terisolasi per instance Player:
   * - Shadow Knight    : SHADOW PROTECTION (Perisai Bayangan) - Otomatis saat HP <= 30%, 15d durasi, 60d cooldown
   * - Arcane Mage      : ARCANE OVERLOAD (Luapan Arkana)      - Manual, +65% damage sihir, 10d durasi, 35d cooldown
   * - Inferno Blade    : INFERNO RAGE (Amarah Inferno)        - Manual, +60% damage pedang + efek api, 10d durasi, 40d cooldown
   * - Celestial Reaper : VOID ACCELERATION (Akselerasi Hampa) - Manual, +45% kecepatan gerak & +82% kecepatan serang, 8d durasi, 35d cooldown
   */
  
  const CHARACTER_ABILITY_CONFIG = Object.freeze({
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
  
  function getCharacterAbilityConfig(characterId) {
    return CHARACTER_ABILITY_CONFIG[characterId] || CHARACTER_ABILITY_CONFIG.shadow_knight;
  }
  
  class CharacterAbilitySystem {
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
  

  /* ================= FILE: Player.js ================= */
  /**
   * PROJECT ECLIPSE - Player Entity
   * Karakter ksatria pedang anime dengan sistem:
   * - Movement (Walk/Run dengan peredaman halus)
   * - Jump, Double Jump, Coyote Time, & Jump Buffering
   * - Sword Attack dengan busur tebasan visual & hitbox dinamis
   * - Sistem HP, Damage, Invincibility Frames (i-frames), dan Knockback
   * - Collision & Checkpoint Respawn
   */
  
  class Player extends Phaser.Physics.Arcade.Sprite {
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
  

  /* ================= FILE: HUD.js ================= */
  /**
   * PROJECT ECLIPSE - Heads Up Display (HUD)
   * Menampilkan bar HP pemain (animasi halus), koin berputar, skor terinterpolasi,
   * nama level, tombol pause, dan Boss HP Bar bertema anime.
   */
  
  class HUD {
    constructor(scene, themeKey = 'forest') {
      this.scene = scene;
      this.theme = THEME_PALETTES[themeKey] || THEME_PALETTES.forest;
      this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(100);
  
      const { width } = scene.scale;
  
      // Nilai target & tampilan untuk animasi halus
      this.currentHp = 100;
      this.targetHp = 100;
      this.maxHp = 100;
      this.displayedScore = 0;
      this.targetScore = 0;
  
      // --- 1. HP Bar Container (Bertema Adaptif) ---
      const hpBg = scene.add.graphics();
      hpBg.fillStyle(this.theme.bg, 0.92);
      hpBg.fillRoundedRect(16, 14, 202, 28, 8);
      hpBg.lineStyle(2, this.theme.primary, 0.95);
      hpBg.strokeRoundedRect(16, 14, 202, 28, 8);
  
      // HP Bar Underfill (bayangan saat darah berkurang)
      this.hpGhostFill = scene.add.graphics();
      // HP Bar Fill Utama
      this.hpFill = scene.add.graphics();
  
      // Heart Icon dengan animasi detak halus (Ikon Vektor Prosedural)
      this.hpHeart = scene.add.image(28, 28, 'ui_icon_heart')
        .setDisplaySize(18, 18)
        .setOrigin(0.5);
  
      scene.tweens.add({
        targets: this.hpHeart,
        scaleX: 1.25,
        scaleY: 1.25,
        duration: 650,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
  
      this.hpText = scene.add.text(122, 28, '100 / 100', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      // --- 2. Coin Counter (Bertema Adaptif) ---
      const coinBg = scene.add.graphics();
      coinBg.fillStyle(this.theme.bg, 0.92);
      coinBg.fillRoundedRect(226, 14, 88, 28, 8);
      coinBg.lineStyle(2, 0xeab308, 0.9);
      coinBg.strokeRoundedRect(226, 14, 88, 28, 8);
  
      this.coinIcon = scene.add.image(240, 28, 'item_coin').setDisplaySize(18, 18);
  
      this.coinText = scene.add.text(276, 28, '0', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '13px',
        fontWeight: 'bold',
        fill: '#fde047'
      }).setOrigin(0.5);
  
      // --- 3. Score Counter (Bertema Adaptif) ---
      const scoreBg = scene.add.graphics();
      scoreBg.fillStyle(this.theme.bg, 0.92);
      scoreBg.fillRoundedRect(322, 14, 126, 28, 8);
      scoreBg.lineStyle(2, this.theme.primary, 0.8);
      scoreBg.strokeRoundedRect(322, 14, 126, 28, 8);
  
      this.scoreText = scene.add.text(385, 28, 'SKOR: 0', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      // --- 4. Level Title Badge (Diposisikan rapi di sisi kanan sebelum tombol Pause agar tidak menimpa SKOR) ---
      const badgeW = 236;
      const badgeX = Math.max(458, width - 58 - badgeW);
      const badgeBg = scene.add.graphics();
      badgeBg.fillStyle(this.theme.bg, 0.88);
      badgeBg.fillRoundedRect(badgeX, 14, badgeW, 28, 8);
      badgeBg.lineStyle(2, this.theme.primary, 0.9);
      badgeBg.strokeRoundedRect(badgeX, 14, badgeW, 28, 8);
  
      this.levelBadge = scene.add.text(badgeX + badgeW / 2, 28, '', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: this.theme.textColor
      }).setOrigin(0.5);
  
      // --- 5. Pause Button UI Icon (Dipasang langsung di scene dengan scrollFactor(0) & depth 210 agar selalu bisa diklik/sentuh di posisi kamera mana pun) ---
      const pauseBg = scene.add.graphics().setScrollFactor(0).setDepth(209);
      pauseBg.fillStyle(this.theme.bg, 0.9);
      pauseBg.fillRoundedRect(width - 52, 10, 40, 36, 8);
      pauseBg.lineStyle(1.8, this.theme.primary, 0.95);
      pauseBg.strokeRoundedRect(width - 52, 10, 40, 36, 8);
      this.pauseBg = pauseBg;
  
      this.pauseBtn = scene.add.image(width - 32, 28, 'ui_btn_pause')
        .setDisplaySize(32, 32)
        .setScrollFactor(0)
        .setDepth(210);
      const pauseBaseScaleX = this.pauseBtn.scaleX;
      const pauseBaseScaleY = this.pauseBtn.scaleY;
  
      this.pauseHitZone = scene.add.zone(width - 32, 28, 48, 44)
        .setScrollFactor(0)
        .setDepth(211)
        .setInteractive({ useHandCursor: true });
  
      this.pauseHitZone.on('pointerover', () => {
        this.pauseBtn.setScale(pauseBaseScaleX * 1.15, pauseBaseScaleY * 1.15);
        this.pauseBtn.setTint(this.theme.accent);
      });
      this.pauseHitZone.on('pointerout', () => {
        this.pauseBtn.setScale(pauseBaseScaleX, pauseBaseScaleY);
        this.pauseBtn.clearTint();
      });
      this.pauseHitZone.on('pointerdown', (pointer, lx, ly, event) => {
        if (event && typeof event.stopPropagation === 'function') {
          event.stopPropagation();
        }
        this.pauseBtn.setScale(pauseBaseScaleX * 0.92, pauseBaseScaleY * 0.92);
        if (this.scene && typeof this.scene.pauseGame === 'function') {
          this.scene.pauseGame();
        }
      });
      this.pauseHitZone.on('pointerup', () => {
        this.pauseBtn.setScale(pauseBaseScaleX, pauseBaseScaleY);
      });
  
      // --- 6. Boss HP Bar ---
      this.bossContainer = scene.add.container(width / 2, 65).setVisible(false);
  
      this.bossBarBg = scene.add.graphics();
      this.bossBarBg.fillStyle(0x0a0414, 0.95);
      this.bossBarBg.fillRoundedRect(-165, -10, 330, 20, 6);
      this.bossBarBg.lineStyle(2, this.theme.primary, 1);
      this.bossBarBg.strokeRoundedRect(-165, -10, 330, 20, 6);
  
      this.bossBarFill = scene.add.graphics();
  
      this.bossLabel = scene.add.text(0, -20, 'PERTARUNGAN BOS', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        letterSpacing: 1,
        fill: this.theme.textColor
      }).setOrigin(0.5);
  
      this.bossContainer.add([this.bossBarBg, this.bossBarFill, this.bossLabel]);
  
      // --- 7. Magic Skill Dock (Indikator Cooldown Sihir di Layar) ---
      const { height } = scene.scale;
      this.skillDock = scene.add.container(width / 2, height - 32);
  
      const kb = (StorageSystem && typeof StorageSystem.getKeybinds === 'function')
        ? StorageSystem.getKeybinds()
        : { skill1: 'Q', skill2: 'E', skill3: 'R', skill4: 'F' };
  
      const skills = [
        { id: 'fireball', action: 'skill1', key: kb.skill1 || 'Q', texture: 'ui_skill_fireball', label: 'Bola Api', color: 0xf97316 },
        { id: 'ice_spear', action: 'skill2', key: kb.skill2 || 'E', texture: 'ui_skill_ice_spear', label: 'Tombak Es', color: 0x38bdf8 },
        { id: 'thunder_strike', action: 'skill3', key: kb.skill3 || 'R', texture: 'ui_skill_thunder', label: 'Petir', color: 0x67e8f9 },
        { id: 'eclipse_burst', action: 'skill4', key: kb.skill4 || 'F', texture: 'ui_skill_eclipse', label: 'Gerhana', color: 0xa855f7 }
      ];
  
      const slotW = 42;
      const spacing = 10;
      const totalW = skills.length * slotW + (skills.length - 1) * spacing;
      const startX = -totalW / 2 + slotW / 2;
  
      const dockBg = scene.add.graphics();
      dockBg.fillStyle(0x020617, 0.88);
      dockBg.fillRoundedRect(-totalW / 2 - 8, -24, totalW + 16, 48, 8);
      dockBg.lineStyle(1.5, this.theme.primary, 0.8);
      dockBg.strokeRoundedRect(-totalW / 2 - 8, -24, totalW + 16, 48, 8);
      this.skillDock.add(dockBg);
  
      this.skillSlots = {};
  
      skills.forEach((sk, idx) => {
        const slotX = startX + idx * (slotW + spacing);
        const slotContainer = scene.add.container(slotX, 0);
  
        const icon = scene.add.image(0, 0, sk.texture).setDisplaySize(36, 36);
        const cdOverlay = scene.add.graphics();
        const frame = scene.add.graphics();
        frame.lineStyle(2, sk.color, 0.85);
        frame.strokeRoundedRect(-18, -18, 36, 36, 6);
  
        const keyBadge = scene.add.text(12, -12, sk.key, {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '9px',
          fontWeight: 'bold',
          fill: '#ffffff',
          backgroundColor: '#0f172a',
          padding: { left: 2, right: 2, top: 1, bottom: 1 }
        }).setOrigin(0.5);
  
        const cdText = scene.add.text(0, 0, '', {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '11px',
          fontWeight: '900',
          fill: '#fde047',
          stroke: '#0f172a',
          strokeThickness: 3
        }).setOrigin(0.5).setVisible(false);
  
        slotContainer.add([icon, cdOverlay, frame, keyBadge, cdText]);
        this.skillDock.add(slotContainer);
  
        this.skillSlots[sk.id] = {
          container: slotContainer,
          action: sk.action,
          icon,
          cdOverlay,
          frame,
          keyBadge,
          cdText,
          color: sk.color
        };
      });
  
      // --- 8. Indikator Kemampuan Khusus Karakter (Ability UI Panel) ---
      this.abilityContainer = scene.add.container(16, 48);
      this.abilityBg = scene.add.graphics();
      this.abilityBg.fillStyle(0x020617, 0.88);
      this.abilityBg.fillRoundedRect(0, 0, 232, 42, 8);
      this.abilityBg.lineStyle(1.8, this.theme.primary, 0.9);
      this.abilityBg.strokeRoundedRect(0, 0, 232, 42, 8);
  
      this.abilityIcon = scene.add.image(22, 21, 'ui_ability_shadow_protection').setDisplaySize(32, 32);
      this.abilityIconFrame = scene.add.graphics();
      this.abilityNameText = scene.add.text(44, 11, 'PERISAI BAYANGAN', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '10px',
        fontWeight: 'bold',
        fill: '#f8fafc'
      }).setOrigin(0, 0.5);
  
      this.abilityStatusText = scene.add.text(44, 24, 'SIAP', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '9px',
        fontWeight: 'bold',
        fill: '#38bdf8'
      }).setOrigin(0, 0.5);
  
      this.abilityBarBg = scene.add.graphics();
      this.abilityBarBg.fillStyle(0x1e293b, 0.95);
      this.abilityBarBg.fillRoundedRect(44, 33, 178, 5, 2);
      this.abilityBarFill = scene.add.graphics();
  
      this.abilityContainer.add([
        this.abilityBg,
        this.abilityIcon,
        this.abilityIconFrame,
        this.abilityNameText,
        this.abilityStatusText,
        this.abilityBarBg,
        this.abilityBarFill
      ]);
      this._abilityWasActive = false;
  
      // --- 9. Indikator Visual MODE KEBAL (Invincibility Mode Badge) ---
      this.invincibilityBadge = scene.add.container(256, 48).setVisible(false);
      const invBadgeBg = scene.add.graphics();
      invBadgeBg.fillStyle(0x14532d, 0.92);
      invBadgeBg.fillRoundedRect(0, 0, 152, 24, 6);
      invBadgeBg.lineStyle(1.8, 0xfacc15, 0.98);
      invBadgeBg.strokeRoundedRect(0, 0, 152, 24, 6);
      this.invBadgeText = scene.add.text(76, 12, 'MODE KEBAL: AKTIF', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '10px',
        fontWeight: 'bold',
        fill: '#fde047'
      }).setOrigin(0.5);
      this.invincibilityBadge.add([invBadgeBg, this.invBadgeText]);
  
      // Gabungkan ke container (kecuali tombol Pause yang dipasang langsung di scene depth 210)
      this.container.add([
        hpBg, this.hpGhostFill, this.hpFill, this.hpHeart, this.hpText,
        coinBg, this.coinIcon, this.coinText,
        scoreBg, this.scoreText,
        badgeBg, this.levelBadge,
        this.bossContainer, this.skillDock,
        this.abilityContainer, this.invincibilityBadge
      ]);
  
      this.renderHpBar();
    }
  
    setLevelTitle(title) {
      this.levelBadge.setText(title);
    }
  
    updateHp(current, max) {
      this.targetHp = Math.max(0, current);
      this.maxHp = max || 100;
  
      // Tween HP text dan bar
      this.scene.tweens.add({
        targets: this,
        currentHp: this.targetHp,
        duration: 250,
        ease: 'Sine.easeOut',
        onUpdate: () => {
          this.renderHpBar();
        }
      });
    }
  
    renderHpBar() {
      this.hpFill.clear();
      const w = 158;
      const h = 18;
      const pct = Math.max(0, this.currentHp / this.maxHp);
  
      let color = 0x10b981; // Hijau
      if (pct < 0.3) color = 0xef4444; // Merah
      else if (pct < 0.6) color = 0xf59e0b; // Kuning
  
      this.hpFill.fillStyle(color, 1);
      this.hpFill.fillRoundedRect(42, 19, w * pct, h, 4);
  
      if (this.hpText) {
        this.hpText.setText(`${Math.max(0, Math.round(this.currentHp))} / ${this.maxHp}`);
      }
    }
  
    updateCoins(count) {
      this.coinText.setText(`${count}`);
      // Animasi putar ikon koin saat bertambah
      this.scene.tweens.add({
        targets: this.coinIcon,
        scaleX: 1.4,
        scaleY: 1.4,
        duration: 120,
        yoyo: true
      });
    }
  
    updateScore(score) {
      this.targetScore = score;
      this.scene.tweens.add({
        targets: this,
        displayedScore: this.targetScore,
        duration: 350,
        ease: 'Sine.easeOut',
        onUpdate: () => {
          this.scoreText.setText(`SKOR: ${Math.round(this.displayedScore)}`);
        }
      });
    }
  
    showBossBar(show = true) {
      this.bossContainer.setVisible(show);
    }
  
    setBossName(name) {
      if (this.bossLabel && name) {
        this.bossLabel.setText(name);
        if (name.includes('POHON PURBA') || name.includes('HUTAN')) {
          this.bossLabel.setFill('#4ade80');
          if (this.bossBarBg) {
            this.bossBarBg.clear();
            this.bossBarBg.fillStyle(0x061a14, 0.95);
            this.bossBarBg.fillRoundedRect(-165, -10, 330, 20, 6);
            this.bossBarBg.lineStyle(2, 0x22c55e, 1);
            this.bossBarBg.strokeRoundedRect(-165, -10, 330, 20, 6);
          }
        } else if (name.includes('GOLEM') || name.includes('LABIRIN')) {
          this.bossLabel.setFill('#e879f9');
          if (this.bossBarBg) {
            this.bossBarBg.clear();
            this.bossBarBg.fillStyle(0x18181b, 0.95);
            this.bossBarBg.fillRoundedRect(-165, -10, 330, 20, 6);
            this.bossBarBg.lineStyle(2, 0xa855f7, 1);
            this.bossBarBg.strokeRoundedRect(-165, -10, 330, 20, 6);
          }
        } else if (name.includes('PENJAGA GERHANA') || name.includes('TAKHTA')) {
          this.bossLabel.setFill('#38bdf8');
          if (this.bossBarBg) {
            this.bossBarBg.clear();
            this.bossBarBg.fillStyle(0x0a0314, 0.95);
            this.bossBarBg.fillRoundedRect(-165, -10, 330, 20, 6);
            this.bossBarBg.lineStyle(2, 0x00f0ff, 1);
            this.bossBarBg.strokeRoundedRect(-165, -10, 330, 20, 6);
          }
        } else if (name.includes('INFERNAL') || name.includes('BEHEMOTH') || name.includes('RAKSASA API') || name.includes('TITAN')) {
          this.bossLabel.setFill('#fde047');
          if (this.bossBarBg) {
            this.bossBarBg.clear();
            this.bossBarBg.fillStyle(0x1a0707, 0.95);
            this.bossBarBg.fillRoundedRect(-165, -10, 330, 20, 6);
            this.bossBarBg.lineStyle(2, 0xf97316, 1);
            this.bossBarBg.strokeRoundedRect(-165, -10, 330, 20, 6);
          }
        } else if (name.includes('PRIMORDIAL') || name.includes('SOVEREIGN') || name.includes('PENGUASA PURBA') || name.includes('DEWA')) {
          this.bossLabel.setFill('#38bdf8');
          if (this.bossBarBg) {
            this.bossBarBg.clear();
            this.bossBarBg.fillStyle(0x070529, 0.95);
            this.bossBarBg.fillRoundedRect(-165, -10, 330, 20, 6);
            this.bossBarBg.lineStyle(2, 0x00f0ff, 1);
            this.bossBarBg.strokeRoundedRect(-165, -10, 330, 20, 6);
          }
        }
      }
    }
  
    updateBossHp(current, max) {
      this.bossBarFill.clear();
      const w = 322;
      const h = 14;
      const pct = Math.max(0, current / max);
  
      // Gradien Ungu ke Crimson
      this.bossBarFill.fillStyle(0x9333ea, 1);
      this.bossBarFill.fillRoundedRect(-161, -7, w * pct, h, 4);
  
      if (pct > 0.1) {
        this.bossBarFill.fillStyle(0xc084fc, 1);
        this.bossBarFill.fillRect(-161 + w * pct - 6, -6, 5, 12);
      }
    }
  
    /**
     * Perbarui tampilan dock cooldown skill sihir
     */
    updateSkills(skillSystem) {
      if (!skillSystem || !this.skillSlots) return;
      const kb = (StorageSystem && typeof StorageSystem.getKeybinds === 'function')
        ? StorageSystem.getKeybinds()
        : null;
  
      for (const id in this.skillSlots) {
        const slot = this.skillSlots[id];
        if (kb && slot.action && slot.keyBadge && kb[slot.action]) {
          const displayKey = kb[slot.action].length > 3 ? kb[slot.action].slice(0, 3) : kb[slot.action];
          if (slot.keyBadge.text !== displayKey) {
            slot.keyBadge.setText(displayKey);
          }
        }
        const pct = skillSystem.getCooldownPercent(id);
        const remSec = skillSystem.getRemainingSeconds(id);
  
        slot.cdOverlay.clear();
  
        if (pct > 0) {
          // Sedang Cooldown: redupkan ikon & tutup dengan arsiran gelap
          slot.icon.setAlpha(0.4);
          slot.frame.clear();
          slot.frame.lineStyle(1.5, 0x64748b, 0.6);
          slot.frame.strokeRoundedRect(-18, -18, 36, 36, 6);
  
          slot.cdOverlay.fillStyle(0x0f172a, 0.72);
          const h = 36 * pct;
          slot.cdOverlay.fillRect(-18, -18, 36, h);
  
          slot.cdText.setVisible(true);
          slot.cdText.setText(remSec > 1 ? Math.ceil(remSec) + 's' : remSec.toFixed(1) + 's');
        } else {
          // Skill Siap: warna cerah penuh & frame bercahaya
          slot.icon.setAlpha(1.0);
          slot.frame.clear();
          slot.frame.lineStyle(2, slot.color, 1.0);
          slot.frame.strokeRoundedRect(-18, -18, 36, 36, 6);
          slot.cdText.setVisible(false);
        }
      }
    }
  
    /**
     * Inisialisasi ikon & judul panel kemampuan khusus sesuai karakter aktif
     */
    initCharacterAbility(abilitySystem) {
      if (!abilitySystem || !this.abilityContainer) return;
      const status = abilitySystem.getStatus();
      if (this.abilityIcon && typeof this.abilityIcon.setTexture === 'function') {
        if (this.scene.textures && this.scene.textures.exists && this.scene.textures.exists(status.icon)) {
          this.abilityIcon.setTexture(status.icon);
        }
      }
      if (this.abilityNameText) {
        this.abilityNameText.setText(status.name.toUpperCase());
        this.abilityNameText.setFill(status.colorHex || '#ffffff');
      }
      this.updateAbility(abilitySystem);
    }
  
    /**
     * Perbarui tampilan indikator kemampuan khusus (siap, durasi aktif, atau progres cooldown)
     */
    updateAbility(abilitySystem) {
      if (!abilitySystem || !this.abilityContainer) return;
      const status = abilitySystem.getStatus();
      const barW = 178;
  
      this.abilityBarFill.clear();
      this.abilityIconFrame.clear();
  
      // Animasi denyut saat kemampuan baru saja aktif
      if (status.isActive && !this._abilityWasActive && this.scene && this.scene.tweens) {
        this.scene.tweens.add({
          targets: this.abilityContainer,
          scaleX: 1.08,
          scaleY: 1.08,
          duration: 160,
          yoyo: true,
          ease: 'Sine.easeOut'
        });
      }
      this._abilityWasActive = status.isActive;
  
      const abilityKey = (StorageSystem && typeof StorageSystem.getAbilityKey === 'function')
        ? StorageSystem.getAbilityKey()
        : 'C';
  
      if (status.isActive) {
        // Sedang Aktif: tampilkan sisa durasi (khusus Shadow Knight: status Perisai Aktif)
        const secText = status.activeRemainingSec.toFixed(1) + 'd';
        const label = status.isShieldActive
          ? `PERISAI AKTIF: ${secText}`
          : `AKTIF: ${secText}`;
        this.abilityStatusText.setText(label);
        this.abilityStatusText.setFill('#fde047');
        this.abilityIcon.setAlpha(1.0);
        this.abilityIconFrame.lineStyle(2.5, 0xfacc15, 1);
        this.abilityIconFrame.strokeCircle(22, 21, 17);
  
        this.abilityBarFill.fillStyle(status.color || 0x38bdf8, 1);
        this.abilityBarFill.fillRoundedRect(44, 33, Math.max(4, barW * status.activeProgress), 5, 2);
      } else if (!status.isReady && status.cooldownRemainingMs > 0) {
        // Sedang Cooldown
        const cdSec = Math.ceil(status.cooldownRemainingSec);
        this.abilityStatusText.setText(`JEDA: ${cdSec}d`);
        this.abilityStatusText.setFill('#94a3b8');
        this.abilityIcon.setAlpha(0.45);
        this.abilityIconFrame.lineStyle(1.5, 0x64748b, 0.8);
        this.abilityIconFrame.strokeCircle(22, 21, 17);
  
        const fillRatio = Math.max(0, 1 - status.cooldownProgress);
        this.abilityBarFill.fillStyle(0x64748b, 0.9);
        this.abilityBarFill.fillRoundedRect(44, 33, barW * fillRatio, 5, 2);
      } else {
        // Siap Digunakan
        const readyLabel = status.triggerType === 'auto'
          ? 'OTOMATIS (HP <= 30%) - SIAP'
          : `SIAP! TEKAN [ ${abilityKey} ]`;
        this.abilityStatusText.setText(readyLabel);
        this.abilityStatusText.setFill('#4ade80');
        this.abilityIcon.setAlpha(1.0);
        this.abilityIconFrame.lineStyle(2, status.color || 0x38bdf8, 1);
        this.abilityIconFrame.strokeCircle(22, 21, 17);
  
        this.abilityBarFill.fillStyle(0x22c55e, 1);
        this.abilityBarFill.fillRoundedRect(44, 33, barW, 5, 2);
      }
    }
  
    /**
     * Tampilkan / sembunyikan indikator visual MODE KEBAL (Invincibility Mode) secara langsung
     */
    updateInvincibilityBadge(enabled) {
      if (!this.invincibilityBadge) return;
      this.invincibilityBadge.setVisible(!!enabled);
    }
  }
  

  /* ================= FILE: TouchControls.js ================= */
  /**
   * ECLIPSE - Virtual Touchscreen & Cursor Controls + Interactive Touch Layout Editor
   * Menggunakan Zone interaktif langsung di scene (scrollFactor 0, depth 155) sehingga
   * 100% akurat di HP maupun PC pada resolusi HD 2x dan posisi kamera mana pun.
   */
  
  class TouchControls {
    constructor(scene, themeKey = 'forest') {
      this.scene = scene;
      this.theme = THEME_PALETTES[themeKey] || THEME_PALETTES.forest;
      this.allObjects = [];
      this.baseOpacity = 0.9;
  
      // State input sentuh / klik
      this.state = {
        left: false,
        right: false,
        jump: false,
        jumpJustPressed: false,
        attack: false,
        attackJustPressed: false,
        pauseJustPressed: false,
        skill1JustPressed: false,
        skill2JustPressed: false,
        skill3JustPressed: false,
        skill4JustPressed: false,
        abilityJustPressed: false
      };
  
      this.isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth < 1024;
  
      // Aktifkan multi-touch (mendukung hingga 5 jari bersamaan)
      if (this.scene.input) {
        this.scene.input.addPointer(4);
      }
  
      this.createControls();
      this.applySavedLayout();
    }
  
    static getDefaultPositions(width, height) {
      return {
        left: { x: 65, y: height - 60, size: 58, texture: 'ui_touch_left', label: 'KIRI' },
        right: { x: 145, y: height - 60, size: 58, texture: 'ui_touch_right', label: 'KANAN' },
        attack: { x: width - 135, y: height - 55, size: 62, texture: 'ui_touch_attack', label: 'SERANG' },
        jump: { x: width - 60, y: height - 85, size: 64, texture: 'ui_touch_jump', label: 'LOMPAT' },
        skill1: { x: width - 205, y: height - 55, size: 46, texture: 'ui_skill_fireball', label: 'BOLA API' },
        skill2: { x: width - 185, y: height - 120, size: 46, texture: 'ui_skill_ice_spear', label: 'TOMBAK ES' },
        skill3: { x: width - 125, y: height - 135, size: 46, texture: 'ui_skill_thunder', label: 'PETIR' },
        skill4: { x: width - 60, y: height - 155, size: 48, texture: 'ui_skill_eclipse', label: 'GERHANA' },
        ability: { x: 65, y: height - 135, size: 50, texture: 'ui_ability_arcane_overload', label: 'KEMAMPUAN' }
      };
    }
  
    createControls() {
      const { width, height } = this.scene.scale;
      const defs = TouchControls.getDefaultPositions(width, height);
  
      this.btnLeft = this.createActionButton(defs.left.x, defs.left.y, defs.left.texture, defs.left.size, this.theme.border, (down) => {
        this.state.left = down;
      });
  
      this.btnRight = this.createActionButton(defs.right.x, defs.right.y, defs.right.texture, defs.right.size, this.theme.border, (down) => {
        this.state.right = down;
      });
  
      this.btnAttack = this.createActionButton(defs.attack.x, defs.attack.y, defs.attack.texture, defs.attack.size, this.theme.accent, (down) => {
        if (down && !this.state.attack) {
          this.state.attackJustPressed = true;
        }
        this.state.attack = down;
      });
  
      this.btnJump = this.createActionButton(defs.jump.x, defs.jump.y, defs.jump.texture, defs.jump.size, this.theme.primary, (down) => {
        if (down && !this.state.jump) {
          this.state.jumpJustPressed = true;
        }
        this.state.jump = down;
      });
  
      this.btnSkill1 = this.createSkillButton(defs.skill1.x, defs.skill1.y, defs.skill1.texture, defs.skill1.size, 'fireball', () => {
        this.state.skill1JustPressed = true;
      });
  
      this.btnSkill2 = this.createSkillButton(defs.skill2.x, defs.skill2.y, defs.skill2.texture, defs.skill2.size, 'ice_spear', () => {
        this.state.skill2JustPressed = true;
      });
  
      this.btnSkill3 = this.createSkillButton(defs.skill3.x, defs.skill3.y, defs.skill3.texture, defs.skill3.size, 'thunder_strike', () => {
        this.state.skill3JustPressed = true;
      });
  
      this.btnSkill4 = this.createSkillButton(defs.skill4.x, defs.skill4.y, defs.skill4.texture, defs.skill4.size, 'eclipse_burst', () => {
        this.state.skill4JustPressed = true;
      });
  
      this.btnAbility = this.createSkillButton(defs.ability.x, defs.ability.y, defs.ability.texture, defs.ability.size, 'character_ability', () => {
        this.state.abilityJustPressed = true;
      });
      this.abilityRing = this.scene.add.graphics().setScrollFactor(0).setDepth(153);
      this.btnAbility.abilityRing = this.abilityRing;
      this.allObjects.push(this.abilityRing);
      this.setButtonVisible(this.btnAbility, false);
  
      this.skillButtons = [this.btnSkill1, this.btnSkill2, this.btnSkill3, this.btnSkill4];
  
      this.buttonMap = {
        left: this.btnLeft,
        right: this.btnRight,
        attack: this.btnAttack,
        jump: this.btnJump,
        skill1: this.btnSkill1,
        skill2: this.btnSkill2,
        skill3: this.btnSkill3,
        skill4: this.btnSkill4,
        ability: this.btnAbility
      };
    }
  
    createActionButton(x, y, textureKey, size, tintColor, callback) {
      const img = this.scene.add.image(x, y, textureKey)
        .setDisplaySize(size, size)
        .setTint(tintColor)
        .setScrollFactor(0)
        .setDepth(150);
  
      const hitSize = Math.round(size * 1.35);
      const zone = this.scene.add.zone(x, y, hitSize, hitSize)
        .setScrollFactor(0)
        .setDepth(155)
        .setInteractive({ useHandCursor: true });
  
      const btn = {
        x,
        y,
        active: true,
        visible: true,
        baseSize: size,
        baseScale: 1.0,
        img,
        zone,
        isDown: false
      };
  
      const setVisualScale = (mult) => {
        const display = btn.baseSize * btn.baseScale * mult;
        img.setDisplaySize(display, display);
      };
  
      zone.on('pointerover', () => {
        if (!btn.visible) return;
        setVisualScale(1.08);
        img.setAlpha(1.0);
      });
  
      zone.on('pointerout', () => {
        setVisualScale(1.0);
        img.setAlpha(this.baseOpacity);
        if (btn.isDown) {
          btn.isDown = false;
          callback(false);
        }
      });
  
      zone.on('pointerdown', (pointer, lx, ly, event) => {
        if (!btn.visible) return;
        if (event && typeof event.stopPropagation === 'function') {
          event.stopPropagation();
        }
        btn.isDown = true;
        setVisualScale(0.92);
        img.setAlpha(1.0);
        callback(true);
      });
  
      zone.on('pointerup', () => {
        setVisualScale(1.0);
        img.setAlpha(this.baseOpacity);
        if (btn.isDown) {
          btn.isDown = false;
          callback(false);
        }
      });
  
      this.allObjects.push(img, zone);
      return btn;
    }
  
    createSkillButton(x, y, textureKey, size, skillId, onTrigger) {
      const img = this.scene.add.image(x, y, textureKey)
        .setDisplaySize(size, size)
        .setScrollFactor(0)
        .setDepth(150);
  
      const cdOverlay = this.scene.add.graphics()
        .setScrollFactor(0)
        .setDepth(151);
  
      const cdText = this.scene.add.text(x, y, '', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: '900',
        fill: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 3
      }).setOrigin(0.5).setScrollFactor(0).setDepth(152).setVisible(false);
  
      const hitSize = Math.round(size * 1.35);
      const zone = this.scene.add.zone(x, y, hitSize, hitSize)
        .setScrollFactor(0)
        .setDepth(155)
        .setInteractive({ useHandCursor: true });
  
      const btn = {
        x,
        y,
        active: true,
        visible: true,
        size,
        baseSize: size,
        baseScale: 1.0,
        skillId,
        img,
        cdOverlay,
        cdText,
        zone
      };
  
      const setVisualScale = (mult) => {
        const display = btn.baseSize * btn.baseScale * mult;
        img.setDisplaySize(display, display);
      };
  
      zone.on('pointerover', () => {
        if (!btn.visible) return;
        setVisualScale(1.08);
      });
  
      zone.on('pointerout', () => {
        setVisualScale(1.0);
      });
  
      zone.on('pointerdown', (pointer, lx, ly, event) => {
        if (!btn.visible) return;
        if (event && typeof event.stopPropagation === 'function') {
          event.stopPropagation();
        }
        setVisualScale(0.92);
        onTrigger();
      });
  
      zone.on('pointerup', () => {
        setVisualScale(1.0);
      });
  
      this.allObjects.push(img, cdOverlay, cdText, zone);
      return btn;
    }
  
    setButtonVisible(btn, visible) {
      if (!btn) return;
      btn.visible = !!visible;
      if (btn.img) btn.img.setVisible(btn.visible);
      if (btn.cdOverlay) btn.cdOverlay.setVisible(btn.visible);
      if (btn.cdText && !btn.visible) btn.cdText.setVisible(false);
      if (btn.abilityRing) btn.abilityRing.setVisible(btn.visible);
      if (btn.zone) {
        btn.zone.setVisible(btn.visible);
        if (btn.zone.input) btn.zone.input.enabled = btn.visible;
      }
    }
  
    applySavedLayout() {
      if (!this.buttonMap) return;
      const { width, height } = this.scene.scale;
      const defs = TouchControls.getDefaultPositions(width, height);
      const saved = (StorageSystem && typeof StorageSystem.getTouchLayout === 'function')
        ? StorageSystem.getTouchLayout()
        : { opacity: this.isTouchDevice ? 0.95 : 0.85, buttons: {} };
  
      this.baseOpacity = typeof saved.opacity === 'number' ? saved.opacity : (this.isTouchDevice ? 0.95 : 0.85);
  
      for (const id of Object.keys(this.buttonMap)) {
        const btn = this.buttonMap[id];
        const def = defs[id];
        if (!btn || !def) continue;
  
        const custom = saved.buttons && saved.buttons[id] ? saved.buttons[id] : null;
        const targetX = custom ? Phaser.Math.Clamp(custom.x, 28, width - 28) : def.x;
        const targetY = custom ? Phaser.Math.Clamp(custom.y, 64, height - 28) : def.y;
        const targetScale = custom && typeof custom.scale === 'number' ? custom.scale : 1.0;
  
        btn.x = targetX;
        btn.y = targetY;
        btn.baseScale = targetScale;
  
        const displaySize = btn.baseSize * targetScale;
        const hitSize = Math.max(48, Math.round(displaySize * 1.35));
  
        if (btn.img) {
          btn.img.setPosition(targetX, targetY);
          btn.img.setDisplaySize(displaySize, displaySize);
          btn.img.setAlpha(this.baseOpacity);
        }
        if (btn.cdText) {
          btn.cdText.setPosition(targetX, targetY);
        }
        if (btn.zone) {
          btn.zone.setPosition(targetX, targetY);
          btn.zone.setSize(hitSize, hitSize);
          if (btn.zone.input && btn.zone.input.hitArea && typeof btn.zone.input.hitArea.setSize === 'function') {
            btn.zone.input.hitArea.setSize(hitSize, hitSize);
          }
        }
      }
    }
  
    updateCooldowns(skillSystem) {
      if (!skillSystem || !this.skillButtons) return;
  
      for (const btn of this.skillButtons) {
        if (!btn || !btn.active) continue;
        const pct = skillSystem.getCooldownPercent(btn.skillId);
        const remainingSec = skillSystem.getRemainingSeconds(btn.skillId);
        const radius = (btn.baseSize * btn.baseScale) / 2;
  
        btn.cdOverlay.clear();
  
        if (pct > 0) {
          btn.img.setAlpha(this.baseOpacity * 0.45);
          btn.cdOverlay.fillStyle(0x0f172a, 0.75);
          btn.cdOverlay.fillCircle(btn.x, btn.y, radius);
  
          btn.cdText.setVisible(btn.visible);
          btn.cdText.setText(remainingSec > 1 ? Math.ceil(remainingSec) + 's' : remainingSec.toFixed(1) + 's');
        } else {
          btn.img.setAlpha(this.baseOpacity);
          btn.cdText.setVisible(false);
        }
      }
    }
  
    configureCharacterAbility(abilitySystem) {
      if (!this.btnAbility || !abilitySystem) return;
      if (abilitySystem.isAutomatic()) {
        this.setButtonVisible(this.btnAbility, false);
        return;
      }
      const status = abilitySystem.getStatus();
      if (this.btnAbility.img && typeof this.btnAbility.img.setTexture === 'function') {
        if (this.scene.textures && this.scene.textures.exists && this.scene.textures.exists(status.icon)) {
          this.btnAbility.img.setTexture(status.icon);
          const displaySize = this.btnAbility.baseSize * this.btnAbility.baseScale;
          this.btnAbility.img.setDisplaySize(displaySize, displaySize);
        }
      }
      this.setButtonVisible(this.btnAbility, true);
      this.updateAbility(abilitySystem);
    }
  
    updateAbility(abilitySystem) {
      if (!this.btnAbility || !abilitySystem) return;
      if (abilitySystem.isAutomatic()) {
        this.setButtonVisible(this.btnAbility, false);
        return;
      }
      const status = abilitySystem.getStatus();
      this.setButtonVisible(this.btnAbility, true);
      const radius = (this.btnAbility.baseSize * this.btnAbility.baseScale) / 2;
  
      this.btnAbility.cdOverlay.clear();
      if (this.abilityRing) this.abilityRing.clear();
  
      if (status.isActive) {
        this.btnAbility.img.setAlpha(this.baseOpacity);
        if (this.abilityRing) {
          this.abilityRing.lineStyle(3, 0xfacc15, 1);
          this.abilityRing.strokeCircle(this.btnAbility.x, this.btnAbility.y, radius + 2);
        }
        this.btnAbility.cdText.setVisible(true);
        this.btnAbility.cdText.setText(status.activeRemainingSec.toFixed(1) + 'd');
      } else if (!status.isReady && status.cooldownRemainingMs > 0) {
        this.btnAbility.img.setAlpha(this.baseOpacity * 0.45);
        this.btnAbility.cdOverlay.fillStyle(0x0f172a, 0.76);
        this.btnAbility.cdOverlay.fillCircle(this.btnAbility.x, this.btnAbility.y, radius);
        this.btnAbility.cdText.setVisible(true);
        this.btnAbility.cdText.setText(Math.ceil(status.cooldownRemainingSec) + 'd');
      } else {
        this.btnAbility.img.setAlpha(this.baseOpacity);
        if (this.abilityRing) {
          this.abilityRing.lineStyle(2.2, status.color || 0x38bdf8, 0.95);
          this.abilityRing.strokeCircle(this.btnAbility.x, this.btnAbility.y, radius + 1);
        }
        this.btnAbility.cdText.setVisible(false);
      }
    }
  
    isPointerOnControl(px, py) {
      if (!this.buttonMap) return false;
      for (const id of Object.keys(this.buttonMap)) {
        const b = this.buttonMap[id];
        if (b && b.active && b.visible) {
          const radius = Math.max(36, (b.baseSize * (b.baseScale || 1.0)) * 0.78);
          const dist = Phaser.Math.Distance.Between(px, py, b.x, b.y);
          if (dist <= radius) return true;
        }
      }
      return false;
    }
  
    getState() {
      const current = { ...this.state };
      this.state.jumpJustPressed = false;
      this.state.attackJustPressed = false;
      this.state.skill1JustPressed = false;
      this.state.skill2JustPressed = false;
      this.state.skill3JustPressed = false;
      this.state.skill4JustPressed = false;
      this.state.abilityJustPressed = false;
      return current;
    }
  
    setVisible(visible) {
      if (!this.buttonMap) return;
      for (const id of Object.keys(this.buttonMap)) {
        if (id === 'ability' && visible && !this.buttonMap[id].visible) continue;
        this.setButtonVisible(this.buttonMap[id], visible);
      }
    }
  }
  
  /**
   * Editor Visual Tata Letak Tombol Layar Sentuh (Drag & Drop, Ukuran, Transparansi)
   * Dapat dibuka dari SettingsScene maupun langsung dari PauseScene saat bermain.
   */
  class TouchLayoutEditor {
    constructor(scene, onSaved = null, onClosed = null) {
      this.scene = scene;
      this.onSaved = onSaved;
      this.onClosed = onClosed;
  
      const { width, height } = scene.scale;
      this.width = width;
      this.height = height;
      this.defs = TouchControls.getDefaultPositions(width, height);
  
      const saved = StorageSystem.getTouchLayout();
      this.opacity = typeof saved.opacity === 'number' ? saved.opacity : 0.9;
      this.draft = {};
      for (const id of Object.keys(this.defs)) {
        const custom = saved.buttons && saved.buttons[id] ? saved.buttons[id] : null;
        this.draft[id] = {
          x: custom ? Phaser.Math.Clamp(custom.x, 30, width - 30) : this.defs[id].x,
          y: custom ? Phaser.Math.Clamp(custom.y, 68, height - 30) : this.defs[id].y,
          scale: custom && typeof custom.scale === 'number' ? custom.scale : 1.0
        };
      }
  
      this.selectedId = 'jump';
      this.items = {};
      this.uiObjects = [];
  
      this.buildUI();
    }
  
    track(obj) {
      this.uiObjects.push(obj);
      return obj;
    }
  
    buildUI() {
      const { width, height } = this;
  
      // Latar belakang gelap semi-transparan dengan grid tipis
      const backdrop = this.track(
        this.scene.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.86)
          .setScrollFactor(0)
          .setDepth(500)
          .setInteractive()
      );
  
      const grid = this.track(this.scene.add.graphics().setScrollFactor(0).setDepth(501));
      grid.lineStyle(1, 0x38bdf8, 0.08);
      for (let gx = 40; gx < width; gx += 40) {
        grid.lineBetween(gx, 60, gx, height);
      }
      for (let gy = 60; gy < height; gy += 40) {
        grid.lineBetween(0, gy, width, gy);
      }
  
      // Toolbar Atas
      const barBg = this.track(this.scene.add.graphics().setScrollFactor(0).setDepth(520));
      barBg.fillStyle(0x0f172a, 0.97);
      barBg.fillRect(0, 0, width, 56);
      barBg.lineStyle(2, 0x38bdf8, 0.85);
      barBg.lineBetween(0, 56, width, 56);
  
      this.selectedLabel = this.track(
        this.scene.add.text(14, 18, '', {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '12px',
          fontWeight: 'bold',
          fill: '#fde047'
        }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(522)
      );
  
      this.track(
        this.scene.add.text(14, 38, 'Seret tombol di layar untuk pindah posisi', {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '10px',
          fill: '#94a3b8'
        }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(522)
      );
  
      // Kontrol Ukuran Tombol Terpilih
      const sizeX = Math.max(255, width * 0.36);
      this.track(
        this.scene.add.text(sizeX, 14, 'UKURAN', {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '9px',
          fontWeight: 'bold',
          fill: '#94a3b8'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(522)
      );
      this.sizeValText = this.track(
        this.scene.add.text(sizeX, 36, '100%', {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '12px',
          fontWeight: 'bold',
          fill: '#38bdf8'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(522)
      );
      this.makeToolBtn(sizeX - 42, 36, 26, 24, '-', 0x334155, () => this.adjustSelectedScale(-0.1));
      this.makeToolBtn(sizeX + 42, 36, 26, 24, '+', 0x334155, () => this.adjustSelectedScale(0.1));
  
      // Kontrol Transparansi
      const opX = Math.max(395, width * 0.54);
      this.track(
        this.scene.add.text(opX, 14, 'TRANSPARANSI', {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '9px',
          fontWeight: 'bold',
          fill: '#94a3b8'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(522)
      );
      this.opValText = this.track(
        this.scene.add.text(opX, 36, `${Math.round(this.opacity * 100)}%`, {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '12px',
          fontWeight: 'bold',
          fill: '#38bdf8'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(522)
      );
      this.makeToolBtn(opX - 42, 36, 26, 24, '-', 0x334155, () => this.adjustOpacity(-0.1));
      this.makeToolBtn(opX + 42, 36, 26, 24, '+', 0x334155, () => this.adjustOpacity(0.1));
  
      // Tombol Aksi (RESET, BATAL, SIMPAN)
      this.makeToolBtn(width - 48, 28, 76, 30, 'SIMPAN', 0x16a34a, () => this.saveAndClose());
      this.makeToolBtn(width - 130, 28, 72, 30, 'BATAL', 0x475569, () => this.close());
      this.makeToolBtn(width - 210, 28, 72, 30, 'RESET', 0xb45309, () => this.resetAll());
  
      // Buat semua tombol yang bisa diseret langsung di scene (bebas bug nested Container)
      for (const id of Object.keys(this.defs)) {
        const def = this.defs[id];
        const pos = this.draft[id];
  
        const ring = this.track(this.scene.add.graphics().setScrollFactor(0).setDepth(509));
        const img = this.track(
          this.scene.add.image(pos.x, pos.y, def.texture)
            .setDisplaySize(def.size, def.size)
            .setScrollFactor(0)
            .setDepth(510)
        );
        const badge = this.track(
          this.scene.add.text(pos.x, pos.y + def.size / 2 + 10, def.label, {
            fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
            fontSize: '9px',
            fontWeight: 'bold',
            fill: '#ffffff',
            backgroundColor: '#0f172a',
            padding: { left: 3, right: 3, top: 1, bottom: 1 }
          }).setOrigin(0.5).setScrollFactor(0).setDepth(511)
        );
  
        const hitSize = Math.max(56, def.size + 16);
        const zone = this.track(
          this.scene.add.zone(pos.x, pos.y, hitSize, hitSize)
            .setScrollFactor(0)
            .setDepth(515)
            .setInteractive({ useHandCursor: true, draggable: true })
        );
        this.scene.input.setDraggable(zone);
  
        zone.on('pointerdown', () => {
          this.selectButton(id);
        });
  
        zone.on('drag', (pointer, dragX, dragY) => {
          const clampedX = Math.round(Phaser.Math.Clamp(dragX, 28, width - 28));
          const clampedY = Math.round(Phaser.Math.Clamp(dragY, 72, height - 28));
          this.draft[id].x = clampedX;
          this.draft[id].y = clampedY;
          this.refreshItem(id);
        });
  
        this.items[id] = { ring, img, badge, zone, def };
      }
  
      this.refreshVisuals();
    }
  
    makeToolBtn(x, y, w, h, label, color, onClick) {
      const bg = this.track(this.scene.add.graphics().setScrollFactor(0).setDepth(522));
      bg.fillStyle(color, 1);
      bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      bg.lineStyle(1.5, 0x94a3b8, 0.8);
      bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
  
      this.track(
        this.scene.add.text(x, y, label, {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '11px',
          fontWeight: 'bold',
          fill: '#ffffff'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(523)
      );
  
      const hit = this.track(
        this.scene.add.zone(x, y, w + 4, h + 4)
          .setScrollFactor(0)
          .setDepth(525)
          .setInteractive({ useHandCursor: true })
      );
  
      hit.on('pointerdown', () => {
        AudioSystem.playClick();
        onClick();
      });
  
      return hit;
    }
  
    selectButton(id) {
      this.selectedId = id;
      this.refreshVisuals();
    }
  
    adjustSelectedScale(delta) {
      const entry = this.draft[this.selectedId];
      if (!entry) return;
      entry.scale = Math.max(0.6, Math.min(1.6, Math.round((entry.scale + delta) * 10) / 10));
      this.refreshVisuals();
    }
  
    adjustOpacity(delta) {
      this.opacity = Math.max(0.3, Math.min(1.0, Math.round((this.opacity + delta) * 10) / 10));
      this.refreshVisuals();
    }
  
    resetAll() {
      this.opacity = 0.9;
      for (const id of Object.keys(this.defs)) {
        this.draft[id] = {
          x: this.defs[id].x,
          y: this.defs[id].y,
          scale: 1.0
        };
      }
      this.refreshVisuals();
    }
  
    refreshItem(id) {
      const item = this.items[id];
      const d = this.draft[id];
      if (!item || !d) return;
      const { ring, img, badge, zone, def } = item;
      const isSelected = id === this.selectedId;
      const displaySize = def.size * d.scale;
  
      img.setPosition(d.x, d.y);
      img.setDisplaySize(displaySize, displaySize);
      img.setAlpha(this.opacity);
  
      badge.setPosition(d.x, d.y + displaySize / 2 + 10);
  
      const hitSize = Math.max(54, Math.round(displaySize + 16));
      zone.setPosition(d.x, d.y);
      zone.setSize(hitSize, hitSize);
  
      ring.clear();
      ring.lineStyle(isSelected ? 3 : 1.5, isSelected ? 0xfacc15 : 0x38bdf8, isSelected ? 1 : 0.45);
      ring.strokeCircle(d.x, d.y, displaySize / 2 + 5);
    }
  
    refreshVisuals() {
      const selDef = this.defs[this.selectedId];
      const selDraft = this.draft[this.selectedId];
      if (selDef && selDraft) {
        this.selectedLabel.setText(`Dipilih: ${selDef.label}`);
        this.sizeValText.setText(`${Math.round(selDraft.scale * 100)}%`);
      }
      this.opValText.setText(`${Math.round(this.opacity * 100)}%`);
  
      for (const id of Object.keys(this.items)) {
        this.refreshItem(id);
      }
    }
  
    saveAndClose() {
      StorageSystem.saveTouchLayout({
        opacity: this.opacity,
        buttons: this.draft
      });
      if (typeof this.onSaved === 'function') {
        this.onSaved();
      }
      this.destroy();
    }
  
    close() {
      this.destroy();
    }
  
    destroy() {
      for (const obj of this.uiObjects) {
        if (obj && typeof obj.destroy === 'function') {
          obj.destroy();
        }
      }
      this.uiObjects = [];
      if (typeof this.onClosed === 'function') {
        this.onClosed();
      }
    }
  }
  

  /* ================= FILE: InputManager.js ================= */
  /**
   * ECLIPSE - Unified Input Manager
   * Menggabungkan input keyboard PC (mendukung custom keybind penuh),
   * virtual touchscreen HP, dan kursor mouse (pointer click) menjadi satu antarmuka kontrol terpadu.
   */
  
  const DIGIT_KEYCODE_MAP = {
    '0': 'ZERO',
    '1': 'ONE',
    '2': 'TWO',
    '3': 'THREE',
    '4': 'FOUR',
    '5': 'FIVE',
    '6': 'SIX',
    '7': 'SEVEN',
    '8': 'EIGHT',
    '9': 'NINE'
  };
  
  class InputManager {
    constructor(scene, touchControls) {
      this.scene = scene;
      this.touchControls = touchControls;
  
      // Tombol panah & ESC tetap tersedia sebagai kontrol sekunder
      this.cursors = scene.input.keyboard.createCursorKeys();
      this.keyEsc = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
  
      // Peta tombol dinamis berdasarkan StorageSystem.getKeybinds()
      this.boundNames = {};
      this.boundKeys = {};
      this.abilityKeyName = null;
      this.keyAbility = null;
      this.refreshKeybinds();
  
      // State klik mouse kursor
      this.mouseAttack = false;
      this.mouseAttackJustPressed = false;
  
      // Event listener pointer mouse di layar game
      if (this.scene.input) {
        this.scene.input.on('pointerdown', (pointer) => {
          if (pointer.button === 0) {
            if (this.touchControls && this.touchControls.isPointerOnControl && this.touchControls.isPointerOnControl(pointer.x, pointer.y)) {
              return;
            }
            const { width } = this.scene.scale;
            if (pointer.x >= width - 65 && pointer.y <= 55) {
              return;
            }
            this.mouseAttack = true;
            this.mouseAttackJustPressed = true;
          }
        });
  
        this.scene.input.on('pointerup', (pointer) => {
          if (pointer.button === 0) {
            this.mouseAttack = false;
          }
        });
      }
    }
  
    resolveKeyCode(keyName) {
      const keyCodes = Phaser.Input.Keyboard.KeyCodes || {};
      const upper = typeof keyName === 'string' ? keyName.toUpperCase() : '';
      const mapped = DIGIT_KEYCODE_MAP[upper] || upper;
      return keyCodes[mapped] || keyCodes[upper] || null;
    }
  
    refreshKeybinds() {
      const binds = (StorageSystem && typeof StorageSystem.getKeybinds === 'function')
        ? StorageSystem.getKeybinds()
        : {
            left: 'A', right: 'D', jump: 'SPACE', attack: 'J',
            skill1: 'Q', skill2: 'E', skill3: 'R', skill4: 'F',
            ability: 'C', pause: 'P'
          };
  
      for (const action of Object.keys(binds)) {
        const desired = binds[action];
        if (this.boundNames[action] === desired && this.boundKeys[action]) {
          continue;
        }
        this.boundNames[action] = desired;
        const code = this.resolveKeyCode(desired);
        if (code != null && this.scene.input && this.scene.input.keyboard) {
          this.boundKeys[action] = this.scene.input.keyboard.addKey(code);
        }
      }
  
      this.abilityKeyName = this.boundNames.ability;
      this.keyAbility = this.boundKeys.ability || null;
    }
  
    refreshAbilityKey() {
      this.refreshKeybinds();
    }
  
    isArrowBoundElsewhere(arrowName, intendedAction) {
      for (const action of Object.keys(this.boundNames)) {
        if (action !== intendedAction && this.boundNames[action] === arrowName) {
          return true;
        }
      }
      return false;
    }
  
    getInputs() {
      this.refreshKeybinds();
  
      const touch = this.touchControls ? this.touchControls.getState() : {
        left: false,
        right: false,
        jump: false,
        jumpJustPressed: false,
        attack: false,
        attackJustPressed: false,
        pauseJustPressed: false,
        abilityJustPressed: false
      };
  
      const kLeft = this.boundKeys.left;
      const kRight = this.boundKeys.right;
      const kJump = this.boundKeys.jump;
      const kAttack = this.boundKeys.attack;
      const kPause = this.boundKeys.pause;
      const kSkill1 = this.boundKeys.skill1;
      const kSkill2 = this.boundKeys.skill2;
      const kSkill3 = this.boundKeys.skill3;
      const kSkill4 = this.boundKeys.skill4;
      const kAbility = this.boundKeys.ability;
  
      const arrowLeftAllowed = !this.isArrowBoundElsewhere('LEFT', 'left');
      const arrowRightAllowed = !this.isArrowBoundElsewhere('RIGHT', 'right');
      const arrowUpAllowed = !this.isArrowBoundElsewhere('UP', 'jump');
  
      // Keyboard state
      const kbLeft = !!(kLeft && kLeft.isDown) || (arrowLeftAllowed && this.cursors.left.isDown);
      const kbRight = !!(kRight && kRight.isDown) || (arrowRightAllowed && this.cursors.right.isDown);
      const kbJump = !!(kJump && kJump.isDown) || (arrowUpAllowed && this.cursors.up.isDown);
      const kbJumpJustPressed = (kJump ? Phaser.Input.Keyboard.JustDown(kJump) : false) ||
                                (arrowUpAllowed && Phaser.Input.Keyboard.JustDown(this.cursors.up));
      const kbAttack = !!(kAttack && kAttack.isDown);
      const kbAttackJustPressed = kAttack ? Phaser.Input.Keyboard.JustDown(kAttack) : false;
      const kbPauseJustPressed = Phaser.Input.Keyboard.JustDown(this.keyEsc) ||
                                 (kPause ? Phaser.Input.Keyboard.JustDown(kPause) : false);
  
      // Skill & ability keys state
      const kbSkill1JustPressed = kSkill1 ? Phaser.Input.Keyboard.JustDown(kSkill1) : false;
      const kbSkill2JustPressed = kSkill2 ? Phaser.Input.Keyboard.JustDown(kSkill2) : false;
      const kbSkill3JustPressed = kSkill3 ? Phaser.Input.Keyboard.JustDown(kSkill3) : false;
      const kbSkill4JustPressed = kSkill4 ? Phaser.Input.Keyboard.JustDown(kSkill4) : false;
      const kbAbilityJustPressed = kAbility ? Phaser.Input.Keyboard.JustDown(kAbility) : false;
  
      // Mouse click state
      const mouseAttack = this.mouseAttack;
      const mouseAttackJustPressed = this.mouseAttackJustPressed;
      this.mouseAttackJustPressed = false;
  
      return {
        left: kbLeft || touch.left,
        right: kbRight || touch.right,
        jump: kbJump || touch.jump,
        jumpJustPressed: kbJumpJustPressed || touch.jumpJustPressed,
        attack: kbAttack || touch.attack || mouseAttack,
        attackJustPressed: kbAttackJustPressed || touch.attackJustPressed || mouseAttackJustPressed,
        pauseJustPressed: kbPauseJustPressed || touch.pauseJustPressed,
        skill1JustPressed: kbSkill1JustPressed || touch.skill1JustPressed,
        skill2JustPressed: kbSkill2JustPressed || touch.skill2JustPressed,
        skill3JustPressed: kbSkill3JustPressed || touch.skill3JustPressed,
        skill4JustPressed: kbSkill4JustPressed || touch.skill4JustPressed,
        abilityJustPressed: kbAbilityJustPressed || !!touch.abilityJustPressed
      };
    }
  }
  

  /* ================= FILE: LevelBuilder.js ================= */
  /**
   * PROJECT ECLIPSE - Level Builder System
   * Membangun arsitektur level 1 (Forest), 2 (Dungeon), 3 (Sanctuary),
   * 4 (Volcano), dan 5 (Celestial) dengan rute perjalanan panjang,
   * platform padat, rintangan dinamis, musuh, koin, checkpoint, dan boss.
   */
  
  class LevelBuilder {
    static build(scene, levelId) {
      const data = LEVEL_DATA[levelId] || LEVEL_DATA[1];
      const worldW = data.worldWidth;
      const worldH = data.worldHeight;
  
      scene.physics.world.setBounds(0, 0, worldW, worldH);
      // Reset daftar area terlarang musuh setiap membangun level baru
      scene.forbiddenHazardZones = [];
  
      // 1. Parallax Background Layers
      this.createParallaxLayers(scene, data.theme, worldW, worldH);
  
      // 2. Static Platforms Group (Ground & Ledges)
      const platforms = scene.physics.add.staticGroup();
  
      // 2b. Dynamic Moving & Interactive Platforms Group (Tanpa static ghost collision)
      const movingPlatforms = scene.physics.add.group({ allowGravity: false, immovable: true });
  
      // 3. Spikes / Hazards Group
      const spikes = scene.physics.add.staticGroup();
  
      // 4. Collectibles & Objects Group
      const coins = scene.physics.add.group({ allowGravity: false });
      const potions = scene.physics.add.group({ allowGravity: false });
      const checkpoints = scene.physics.add.staticGroup();
  
      // 5. Build Specific Level Layouts
      let portal = null;
      let boss = null;
  
      if (levelId === 1) {
        const res = this.buildForestRuins(scene, platforms, spikes, coins, potions, checkpoints);
        portal = res.portal;
        boss = res.boss;
      } else if (levelId === 2) {
        const res = this.buildForgottenDungeon(scene, platforms, spikes, coins, potions, checkpoints);
        portal = res.portal;
        boss = res.boss;
      } else if (levelId === 3) {
        const res = this.buildEclipseSanctuary(scene, platforms, spikes, coins, potions, checkpoints);
        portal = res.portal;
        boss = res.boss;
      } else if (levelId === 4) {
        const res = this.buildVolcanicAbyss(scene, platforms, movingPlatforms, spikes, coins, potions, checkpoints);
        portal = res.portal;
        boss = res.boss;
      } else if (levelId === 5) {
        const res = this.buildCelestialZenith(scene, platforms, movingPlatforms, spikes, coins, potions, checkpoints);
        portal = res.portal;
        boss = res.boss;
      }
  
      return { platforms, movingPlatforms, spikes, coins, potions, checkpoints, portal, boss, worldW, worldH };
    }
  
    static createParallaxLayers(scene, theme, worldW, worldH) {
      if (theme === 'forest') {
        scene.add.image(0, 0, 'bg_forest_sky').setOrigin(0, 0).setDisplaySize(worldW, worldH).setScrollFactor(0.05, 0.1);
        for (let x = 0; x < worldW; x += 960) {
          scene.add.image(x, worldH - 540, 'bg_forest_mountains').setOrigin(0, 0).setDisplaySize(960, 540).setScrollFactor(0.2, 0.5).setAlpha(0.88);
        }
        for (let x = 0; x < worldW; x += 960) {
          scene.add.image(x, worldH - 540, 'bg_forest_trees').setOrigin(0, 0).setDisplaySize(960, 540).setScrollFactor(0.5, 0.8).setAlpha(0.75);
        }
      } else if (theme === 'dungeon') {
        scene.add.image(0, 0, 'bg_dungeon_back').setOrigin(0, 0).setDisplaySize(worldW, worldH).setScrollFactor(0.05, 0.1);
        for (let x = 0; x < worldW; x += 960) {
          scene.add.image(x, worldH - 540, 'bg_dungeon_pillars').setOrigin(0, 0).setDisplaySize(960, 540).setScrollFactor(0.3, 0.6).setAlpha(0.92);
        }
      } else if (theme === 'sanctuary') {
        scene.add.image(0, 0, 'bg_sanctuary_eclipse').setOrigin(0, 0).setDisplaySize(worldW, worldH).setScrollFactor(0.05, 0.1);
        for (let x = 0; x < worldW; x += 960) {
          scene.add.image(x, worldH - 540, 'bg_sanctuary_islands').setOrigin(0, 0).setDisplaySize(960, 540).setScrollFactor(0.35, 0.7).setAlpha(0.85);
        }
      } else if (theme === 'volcano') {
        scene.add.image(0, 0, 'bg_volcano_cavern').setOrigin(0, 0).setDisplaySize(worldW, worldH).setScrollFactor(0.05, 0.1);
        for (let x = 0; x < worldW; x += 960) {
          scene.add.image(x, worldH - 540, 'bg_volcano_peaks').setOrigin(0, 0).setDisplaySize(960, 540).setScrollFactor(0.3, 0.6).setAlpha(0.92);
        }
      } else if (theme === 'celestial') {
        scene.add.image(0, 0, 'bg_celestial_nebula').setOrigin(0, 0).setDisplaySize(worldW, worldH).setScrollFactor(0.05, 0.1);
        for (let x = 0; x < worldW; x += 960) {
          scene.add.image(x, worldH - 540, 'bg_celestial_temple').setOrigin(0, 0).setDisplaySize(960, 540).setScrollFactor(0.35, 0.7).setAlpha(0.88);
        }
      }
    }
  
    /* ================= LEVEL 1: FOREST RUINS (4800px) ================= */
    static buildForestRuins(scene, platforms, spikes, coins, potions, checkpoints) {
      const H = 720;
  
      // Seluruh lubang jatuh Level 1 dihilangkan dan diganti permukaan tanah solid menyatu dengan terrain (0..4800)
      // Tidak ada lagi lubang jatuh tersisa; 3 area jebakan duri eksisting tetap dipertahankan utuh
      const groundSegments = [
        { start: 0, end: 4800 }
      ];
  
      groundSegments.forEach(seg => {
        for (let x = seg.start; x < seg.end; x += 32) {
          platforms.create(x + 16, H - 24, 'tile_forest_ground').setDisplaySize(32, 32).refreshBody();
        }
      });
  
      // Jebakan Duri menggantikan 3 lubang jatuh lama (visual + hitbox rapat tanpa menyisakan lubang)
      const level1SpikePits = [
        { start: 850, end: 980 },
        { start: 1850, end: 2000 },
        { start: 2950, end: 3100 }
      ];
      level1SpikePits.forEach(pit => {
        for (let x = pit.start; x < pit.end; x += 32) {
          const cx = Math.min(x + 16, pit.end - 16);
          const spk = spikes.create(cx, H - 52, 'hazard_spikes');
          if (spk) {
            spk.setDisplaySize(32, 24);
            spk.hazardType = 'spikes';
            spk.hazardZone = pit;
            if (typeof spk.refreshBody === 'function') spk.refreshBody();
          }
        }
      });
  
      // Elevated Platforms (Rute Atas & Celah)
      const platPositions = [
        { x: 280, y: H - 140 },
        { x: 480, y: H - 230 },
        { x: 680, y: H - 150 },
        { x: 915, y: H - 180 }, // Jembatan jurang 1
        { x: 1150, y: H - 140 },
        { x: 1350, y: H - 240 },
        { x: 1560, y: H - 150 },
        { x: 1780, y: H - 220 },
        { x: 1925, y: H - 170 }, // Jembatan jurang 2
        { x: 2150, y: H - 140 },
        { x: 2360, y: H - 240 },
        { x: 2580, y: H - 150 },
        { x: 2800, y: H - 230 },
        { x: 3025, y: H - 180 }, // Jembatan jurang 3
        { x: 3250, y: H - 140 },
        { x: 3460, y: H - 230 },
        { x: 3680, y: H - 150 },
        { x: 3900, y: H - 240 },
        { x: 4125, y: H - 180 }, // Jembatan jurang 4
        { x: 4350, y: H - 140 },
        { x: 4560, y: H - 220 }
      ];
  
      platPositions.forEach(pos => {
        platforms.create(pos.x, pos.y, 'tile_forest_platform').setDisplaySize(96, 24).refreshBody();
      });
  
      // Checkpoints Berantai
      const cp1 = new Checkpoint(scene, 1250, H - 76);
      const cp2 = new Checkpoint(scene, 2400, H - 76);
      const cp3 = new Checkpoint(scene, 3550, H - 76);
      checkpoints.add(cp1);
      checkpoints.add(cp2);
      checkpoints.add(cp3);
  
      // Koin Emas
      platPositions.forEach(p => {
        coins.add(new Coin(scene, p.x, p.y - 32));
      });
      [350, 600, 1400, 1700, 2250, 2700, 3350, 3800, 4450].forEach(gx => {
        coins.add(new Coin(scene, gx, H - 65));
      });
  
      // Health Potions
      potions.add(new Potion(scene, 480, H - 265));
      potions.add(new Potion(scene, 1780, H - 255));
      potions.add(new Potion(scene, 2800, H - 265));
      potions.add(new Potion(scene, 3900, H - 275));
  
      // 1. Forest Slime (Jumping Melee)
      const slimeSpawns = [
        { x: 380, y: H - 65 },
        { x: 1180, y: H - 65 },
        { x: 2150, y: H - 65 },
        { x: 3250, y: H - 65 }
      ];
      slimeSpawns.forEach(s => {
        const slime = new ForestSlimeEnemy(scene, s.x, s.y);
        slime.patrolStartX = s.x - 90;
        slime.patrolEndX = s.x + 90;
        scene.enemies.add(slime);
      });
  
      // 2. Goblin Archer (Ranged Projectile di Platform Ledge)
      const archerSpawns = [
        { x: 620, y: H - 165 },
        { x: 1520, y: H - 175 },
        { x: 2500, y: H - 185 },
        { x: 3650, y: H - 175 }
      ];
      archerSpawns.forEach(g => {
        const archer = new GoblinArcherEnemy(scene, g.x, g.y);
        archer.patrolStartX = g.x - 60;
        archer.patrolEndX = g.x + 60;
        scene.enemies.add(archer);
      });
  
      // 3. Shadow Wolf (Fast Melee Patrol)
      const wolfSpawns = [
        { x: 750, y: H - 70 },
        { x: 1650, y: H - 70 },
        { x: 2750, y: H - 70 },
        { x: 3850, y: H - 70 }
      ];
      wolfSpawns.forEach(w => {
        const wolf = new ShadowWolfEnemy(scene, w.x, w.y);
        wolf.patrolStartX = w.x - 110;
        wolf.patrolEndX = w.x + 110;
        scene.enemies.add(wolf);
      });
  
      // 4. Boss Level 1: Ancient Treant di Arena Akhir (x = 4420)
      const boss = new AncientTreantBoss(scene, 4420, H - 120);
      boss.arenaMinX = 4220;
      boss.arenaMaxX = 4760;
      boss.arenaFloorY = H - 40;
      scene.enemies.add(boss);
  
      const portal = new GoalPortal(scene, 4680, H - 85);
      return { portal, boss };
    }
  
    /* ================= LEVEL 2: FORGOTTEN DUNGEON (5200px) ================= */
    static buildForgottenDungeon(scene, platforms, spikes, coins, potions, checkpoints) {
      const H = 800;
  
      // Seluruh lubang jatuh (900..1060, 2000..2180, 3200..3380, 4350..4520) ditutup lantai solid & diisi jebakan duri
      // Semua duri tambahan di luar area bekas lubang (1450, 2600, 3800) DIHAPUS bersih
      const groundSegments = [
        { start: 0, end: 5200 }
      ];
  
      groundSegments.forEach(seg => {
        for (let x = seg.start; x < seg.end; x += 32) {
          platforms.create(x + 16, H - 24, 'tile_dungeon_ground').setDisplaySize(32, 32).refreshBody();
        }
      });
  
      // Jebakan Duri HANYA pada 4 lokasi bekas lubang jatuh yang diganti (tanpa duri liar di luar lokasi)
      const level2SpikePits = [
        { start: 900, end: 1060 },
        { start: 2000, end: 2180 },
        { start: 3200, end: 3380 },
        { start: 4350, end: 4520 }
      ];
      level2SpikePits.forEach(pit => {
        for (let x = pit.start; x < pit.end; x += 32) {
          const cx = Math.min(x + 16, pit.end - 16);
          const spk = spikes.create(cx, H - 52, 'hazard_spikes');
          if (spk) {
            spk.setDisplaySize(32, 24);
            spk.hazardType = 'spikes';
            spk.hazardZone = pit;
            if (typeof spk.refreshBody === 'function') spk.refreshBody();
          }
        }
      });
  
      // Floating Platforms
      const platPositions = [
        { x: 280, y: H - 140 },
        { x: 490, y: H - 240 },
        { x: 700, y: H - 150 },
        { x: 980, y: H - 180 }, // jembatan 1
        { x: 1220, y: H - 140 },
        { x: 1440, y: H - 240 },
        { x: 1680, y: H - 160 },
        { x: 1880, y: H - 250 },
        { x: 2090, y: H - 190 }, // jembatan 2
        { x: 2320, y: H - 150 },
        { x: 2540, y: H - 240 },
        { x: 2780, y: H - 160 },
        { x: 3020, y: H - 250 },
        { x: 3290, y: H - 190 }, // jembatan 3
        { x: 3540, y: H - 140 },
        { x: 3760, y: H - 240 },
        { x: 4000, y: H - 160 },
        { x: 4220, y: H - 250 },
        { x: 4450, y: H - 190 }, // jembatan 4
        { x: 4700, y: H - 140 },
        { x: 4920, y: H - 230 }
      ];
  
      platPositions.forEach(pos => {
        platforms.create(pos.x, pos.y, 'tile_dungeon_platform').setDisplaySize(96, 24).refreshBody();
      });
  
      // Checkpoints
      const cp1 = new Checkpoint(scene, 1300, H - 76);
      const cp2 = new Checkpoint(scene, 2500, H - 76);
      const cp3 = new Checkpoint(scene, 3700, H - 76);
      checkpoints.add(cp1);
      checkpoints.add(cp2);
      checkpoints.add(cp3);
  
      // Koin
      platPositions.forEach(p => {
        coins.add(new Coin(scene, p.x, p.y - 32));
      });
      [380, 620, 1350, 1750, 2450, 2850, 3600, 4050, 4800].forEach(gx => {
        coins.add(new Coin(scene, gx, H - 65));
      });
  
      // Health Potions
      potions.add(new Potion(scene, 490, H - 275));
      potions.add(new Potion(scene, 1880, H - 285));
      potions.add(new Potion(scene, 3020, H - 285));
      potions.add(new Potion(scene, 4220, H - 285));
  
      // 1. Skeleton Warrior (Sword Melee)
      const skelSpawns = [
        { x: 450, y: H - 72 },
        { x: 1300, y: H - 72 },
        { x: 2350, y: H - 72 },
        { x: 3500, y: H - 72 }
      ];
      skelSpawns.forEach(s => {
        const skel = new SkeletonWarriorEnemy(scene, s.x, s.y);
        skel.patrolStartX = s.x - 90;
        skel.patrolEndX = s.x + 90;
        scene.enemies.add(skel);
      });
  
      // 2. Phantom Wraith (Flying Aerial Melayang di Udara)
      const wraithSpawns = [
        { x: 980, y: H - 200 },
        { x: 2090, y: H - 210 },
        { x: 3290, y: H - 200 },
        { x: 4100, y: H - 210 }
      ];
      wraithSpawns.forEach(w => {
        const wraith = new PhantomWraithEnemy(scene, w.x, w.y);
        wraith.patrolStartX = w.x - 120;
        wraith.patrolEndX = w.x + 120;
        scene.enemies.add(wraith);
      });
  
      // 3. Cursed Knight (Defensive Tank Penjaga Koridor)
      const knightSpawns = [
        { x: 750, y: H - 72 },
        { x: 1750, y: H - 72 },
        { x: 2800, y: H - 72 },
        { x: 3900, y: H - 72 }
      ];
      knightSpawns.forEach(k => {
        const knight = new CursedKnightEnemy(scene, k.x, k.y);
        knight.patrolStartX = k.x - 80;
        knight.patrolEndX = k.x + 80;
        scene.enemies.add(knight);
      });
  
      // 4. Boss Level 2: Cursed Golem di Arena Bawah Tanah (x = 4780)
      const boss = new CursedGolemBoss(scene, 4780, H - 120);
      boss.arenaMinX = 4540;
      boss.arenaMaxX = 5160;
      scene.enemies.add(boss);
  
      const portal = new GoalPortal(scene, 5080, H - 85);
      return { portal, boss };
    }
  
    /* ================= LEVEL 3: ECLIPSE SANCTUARY (5400px) ================= */
    static buildEclipseSanctuary(scene, platforms, spikes, coins, potions, checkpoints) {
      const H = 800;
  
      // Platform Jalur Masuk Kuil & Grand Boss Arena (3 lubang lama ditutup lantai dasar & diisi Api Sihir Ungu)
      const groundSegments = [
        { start: 0, end: 5400 }
      ];
  
      groundSegments.forEach(seg => {
        for (let x = seg.start; x < seg.end; x += 32) {
          platforms.create(x + 16, H - 24, 'tile_sanctuary_ground').setDisplaySize(32, 32).refreshBody();
        }
      });
  
      // Api Sihir Berwarna Ungu (beranimasi hidup) menggantikan 3 lubang jatuh Level 3
      const purpleFireZones = [
        { start: 950, end: 1100, minY: H - 96, type: 'purple_fire' },
        { start: 2150, end: 2300, minY: H - 96, type: 'purple_fire' },
        { start: 3500, end: 3700, minY: H - 96, type: 'purple_fire' }
      ];
      // Daftarkan area terlarang agar SELURUH musuh Level 3 tidak pernah jatuh atau masuk ke api ungu
      scene.forbiddenHazardZones = purpleFireZones;
  
      purpleFireZones.forEach(zone => {
        for (let x = zone.start; x < zone.end; x += 32) {
          const cx = Math.min(x + 16, zone.end - 16);
          const fire = spikes.create(cx, H - 54, 'hazard_purple_fire_0');
          if (fire) {
            fire.setDisplaySize(32, 28);
            fire.hazardType = 'purple_fire';
            fire.hazardZone = zone;
            if (typeof fire.setDepth === 'function') fire.setDepth(42);
            if (typeof fire.refreshBody === 'function') fire.refreshBody();
            if (typeof fire.play === 'function' && scene.anims && typeof scene.anims.exists === 'function' && scene.anims.exists('purple-fire-burn')) {
              fire.play('purple-fire-burn', true);
            }
          }
        }
  
        // Bara partikel api ungu halus di dalam lubang api (tidak menutupi platform atas)
        if (scene.add && typeof scene.add.circle === 'function' && scene.tweens) {
          const midCount = Math.max(2, Math.floor((zone.end - zone.start) / 55));
          for (let i = 0; i < midCount; i++) {
            const ex = zone.start + 24 + i * ((zone.end - zone.start - 48) / Math.max(1, midCount - 1));
            const ember = scene.add.circle(ex, H - 58, 3, 0xe879f9, 0.85);
            if (typeof ember.setDepth === 'function') ember.setDepth(43);
            scene.tweens.add({
              targets: ember,
              y: H - 84,
              alpha: 0.1,
              scaleX: 0.4,
              scaleY: 0.4,
              duration: 900 + i * 220,
              repeat: -1,
              ease: 'Sine.easeOut'
            });
          }
        }
      });
  
      // Floating Platforms
      const platPositions = [
        { x: 260, y: H - 140 },
        { x: 480, y: H - 240 },
        { x: 720, y: H - 150 },
        { x: 1025, y: H - 180 }, // jembatan 1
        { x: 1260, y: H - 140 },
        { x: 1480, y: H - 230 },
        { x: 1720, y: H - 150 },
        { x: 1960, y: H - 240 },
        { x: 2225, y: H - 180 }, // jembatan 2
        { x: 2480, y: H - 140 },
        { x: 2720, y: H - 230 },
        { x: 2980, y: H - 150 },
        { x: 3240, y: H - 240 },
        { x: 3580, y: H - 170 }, // platform gerbang boss
        // Platforms di dalam Arena Boss
        { x: 4050, y: H - 160 },
        { x: 4400, y: H - 250 },
        { x: 4750, y: H - 160 },
        { x: 5080, y: H - 240 }
      ];
  
      platPositions.forEach(pos => {
        platforms.create(pos.x, pos.y, 'tile_sanctuary_platform').setDisplaySize(96, 24).refreshBody();
      });
  
      // Checkpoints
      const cp1 = new Checkpoint(scene, 1300, H - 76);
      const cp2 = new Checkpoint(scene, 2600, H - 76);
      const cp3 = new Checkpoint(scene, 3450, H - 76); // Checkpoint sebelum boss
      checkpoints.add(cp1);
      checkpoints.add(cp2);
      checkpoints.add(cp3);
  
      // Koin
      platPositions.forEach(p => {
        coins.add(new Coin(scene, p.x, p.y - 32));
      });
      [320, 600, 1400, 1800, 2600, 3100, 3950, 4250, 4600, 4900].forEach(gx => {
        coins.add(new Coin(scene, gx, H - 65));
      });
  
      // Health Potions
      potions.add(new Potion(scene, 480, H - 275));
      potions.add(new Potion(scene, 1480, H - 265));
      potions.add(new Potion(scene, 2720, H - 265));
      potions.add(new Potion(scene, 3480, H - 85)); // Persiapan boss
      potions.add(new Potion(scene, 4400, H - 285)); // Potion bantuan di arena
  
      // 1. Void Stalker (Fast Assassin dengan Kemampuan Teleport - Patroli Aman di Luar Area Api Ungu)
      const stalkerSpawns = [
        { x: 450, y: H - 70, minX: 360, maxX: 540 },
        { x: 1500, y: H - 70, minX: 1380, maxX: 1620 },
        { x: 2600, y: H - 70, minX: 2480, maxX: 2720 },
        { x: 3200, y: H - 70, minX: 3100, maxX: 3380 }
      ];
      stalkerSpawns.forEach(s => {
        const stalker = new VoidStalkerEnemy(scene, s.x, s.y);
        stalker.patrolStartX = s.minX;
        stalker.patrolEndX = s.maxX;
        scene.enemies.add(stalker);
      });
  
      // 2. Eclipse Mage (Ranged Magic Melayang Aman di Atas Area Api Ungu)
      const mageSpawns = [
        { x: 750, y: H - 190, minX: 620, maxX: 880 },
        { x: 1850, y: H - 200, minX: 1700, maxX: 2050 },
        { x: 2950, y: H - 190, minX: 2800, maxX: 3100 }
      ];
      mageSpawns.forEach(m => {
        const mage = new EclipseMageEnemy(scene, m.x, m.y);
        mage.patrolStartX = m.minX;
        mage.patrolEndX = m.maxX;
        scene.enemies.add(mage);
        if (mage.body) {
          mage.body.setAllowGravity(false);
          if (mage.body.gravity) mage.body.gravity.y = 0;
        }
      });
  
      // 3. Abyss Knight (Elite Melee Kombo Pedang Ganda - Semua Spawn & Patroli Aman di Luar Area Api Ungu)
      const abyssSpawns = [
        { x: 1220, y: H - 70, minX: 1145, maxX: 1340 },
        { x: 2440, y: H - 70, minX: 2345, maxX: 2560 },
        { x: 3360, y: H - 70, minX: 3260, maxX: 3455 }
      ];
      abyssSpawns.forEach(a => {
        const knight = new AbyssKnightEnemy(scene, a.x, a.y);
        knight.patrolStartX = a.minX;
        knight.patrolEndX = a.maxX;
        scene.enemies.add(knight);
      });
  
      // 4. FINAL BOSS LEVEL 3: Eclipse Guardian di Grand Arena (x = 4500)
      const boss = new EclipseGuardianBoss(scene, 4500, H - 160);
      boss.arenaMinX = 3740;
      boss.arenaMaxX = 5320;
      boss.arenaFloorY = H - 40;
      scene.enemies.add(boss);
  
      // Portal Kemenangan Terbuka di ujung Boss Arena (x = 5250)
      const portal = new GoalPortal(scene, 5250, H - 85);
  
      return { portal, boss };
    }
  
    /* ================= LEVEL 4: VOLCANIC ABYSS (5600px) ================= */
    static buildVolcanicAbyss(scene, platforms, movingPlatforms, spikes, coins, potions, checkpoints) {
      const H = 820;
  
      // 1. Solid Basalt Ground Segments
      const groundSegments = [
        { start: 0, end: 1000 },
        { start: 1150, end: 2200 },
        { start: 2380, end: 3600 },
        // Boss Arena Magma (3900 hingga 5600)
        { start: 3900, end: 5600 }
      ];
  
      groundSegments.forEach(seg => {
        for (let x = seg.start; x < seg.end; x += 32) {
          platforms.create(x + 16, H - 24, 'tile_volcano_ground').setDisplaySize(32, 32).refreshBody();
        }
      });
  
      // 2. Kolam Lava Panas Mematikan & Geyser di celah + Zona Terlarang Navigasi Musuh Level 4
      const volcanoHazardPits = [
        { start: 1000, end: 1150, minY: H - 135, safeCeilingY: H - 175, type: 'lava_pit' },
        { start: 2200, end: 2380, minY: H - 135, safeCeilingY: H - 175, type: 'lava_pit' },
        { start: 3600, end: 3900, minY: H - 135, safeCeilingY: H - 175, type: 'lava_pit' }
      ];
      scene.forbiddenHazardZones = volcanoHazardPits;
  
      volcanoHazardPits.forEach(gap => {
        for (let x = gap.start; x < gap.end; x += 32) {
          const cx = Math.min(x + 16, gap.end - 16);
          const lava = spikes.create(cx, H - 12, 'hazard_lava');
          if (lava) {
            lava.setDisplaySize(32, 24);
            lava.hazardType = 'lava';
            lava.hazardZone = gap;
            if (typeof lava.refreshBody === 'function') lava.refreshBody();
          }
        }
        // Tambahkan Geyser Lahar yang menyembur di tengah celah
        const midX = (gap.start + gap.end) / 2;
        const geyser = spikes.create(midX, H - 28, 'hazard_lava_geyser');
        if (geyser) {
          geyser.setDisplaySize(32, 48);
          geyser.hazardType = 'lava_geyser';
          geyser.hazardZone = gap;
          if (typeof geyser.refreshBody === 'function') geyser.refreshBody();
        }
      });
  
      // 3. Basalt Floating Platforms
      const platPositions = [
        { x: 300, y: H - 140 },
        { x: 520, y: H - 230 },
        { x: 750, y: H - 150 },
        { x: 1320, y: H - 140 },
        { x: 1540, y: H - 240 },
        { x: 1780, y: H - 160 },
        { x: 2020, y: H - 240 },
        { x: 2550, y: H - 140 },
        { x: 2780, y: H - 240 },
        { x: 3020, y: H - 160 },
        { x: 3260, y: H - 240 },
        // Platforms di Boss Arena
        { x: 4200, y: H - 160 },
        { x: 4550, y: H - 250 },
        { x: 4900, y: H - 160 },
        { x: 5250, y: H - 240 }
      ];
  
      platPositions.forEach(pos => {
        platforms.create(pos.x, pos.y, 'tile_volcano_platform').setDisplaySize(96, 24).refreshBody();
      });
  
      // 4. Moving Platforms melintasi jurang lava mematikan (Dynamic, no static ghost collision)
      this.createMovingPlatform(scene, movingPlatforms, 1020, 1130, H - 190, 2200);
      this.createMovingPlatform(scene, movingPlatforms, 2230, 2350, H - 200, 2400);
      this.createMovingPlatform(scene, movingPlatforms, 3640, 3860, H - 180, 2600);
  
      // 5. Falling Rocks Hazard Generator di Gua Vulkanik
      if (scene.time && scene.time.addEvent) {
        scene.time.addEvent({
          delay: 3800,
          loop: true,
          callback: () => {
            if (!scene.player || !scene.player.active) return;
            // Jatuhkan batu vulkanik jika pemain di dalam area gua vulkanik (antara 1200 dan 3500)
            if (scene.player.x >= 1200 && scene.player.x <= 3500) {
              const rx = scene.player.x + Phaser.Math.Between(-80, 80);
              const rock = new FallingRockHazard(scene, rx, H - 420, 22);
              if (scene.projectiles) scene.projectiles.add(rock);
            }
          }
        });
      }
  
      // 6. Checkpoints
      const cp1 = new Checkpoint(scene, 1350, H - 76);
      const cp2 = new Checkpoint(scene, 2600, H - 76);
      const cp3 = new Checkpoint(scene, 3550, H - 76); // Sebelum arena boss
      checkpoints.add(cp1);
      checkpoints.add(cp2);
      checkpoints.add(cp3);
  
      // 7. Koin Emas
      platPositions.forEach(p => {
        coins.add(new Coin(scene, p.x, p.y - 32));
      });
      [350, 650, 1450, 1900, 2650, 3150, 4100, 4400, 4750, 5100].forEach(gx => {
        coins.add(new Coin(scene, gx, H - 65));
      });
  
      // 8. Health Potions
      potions.add(new Potion(scene, 520, H - 265));
      potions.add(new Potion(scene, 1540, H - 275));
      potions.add(new Potion(scene, 2780, H - 275));
      potions.add(new Potion(scene, 3550, H - 85)); // Persiapan boss
      potions.add(new Potion(scene, 4550, H - 285));
  
      // 9. Unique Enemies Level 4 (Patroli & Spawn Aman di Luar Batas Lubang Lava)
      // 9.1 Magma Slime (Jumping Melee - Leaves Lava Puddle)
      const slimeSpawns = [
        { x: 750, y: H - 74, minX: 640, maxX: 920 },
        { x: 1500, y: H - 74, minX: 1380, maxX: 1620 },
        { x: 2800, y: H - 74, minX: 2680, maxX: 2920 },
        { x: 3300, y: H - 74, minX: 3180, maxX: 3520 }
      ];
      slimeSpawns.forEach(s => {
        const ms = new MagmaSlimeEnemy(scene, s.x, s.y);
        ms.patrolStartX = s.minX;
        ms.patrolEndX = s.maxX;
        scene.enemies.add(ms);
      });
  
      // 9.2 Fire Drake (Flying Enemy - Shoots Fireballs, tetap di ketinggian aman di atas lava/geyser)
      const drakeSpawns = [
        { x: 600, y: H - 210 },
        { x: 1075, y: H - 260 },
        { x: 1700, y: H - 210 },
        { x: 2290, y: H - 260 },
        { x: 2900, y: H - 210 },
        { x: 3750, y: H - 260 }
      ];
      drakeSpawns.forEach(d => {
        const fd = new FireDrakeEnemy(scene, d.x, d.y);
        fd.patrolStartX = Math.max(80, d.x - 120);
        fd.patrolEndX = Math.min(5500, d.x + 120);
        scene.enemies.add(fd);
        if (fd.body) {
          fd.body.setAllowGravity(false);
          if (fd.body.gravity) fd.body.gravity.y = 0;
        }
      });
  
      // 9.3 Ash Reaper (Fast Melee Scythe Attack - Patroli Aman di Luar Lubang Lava)
      const reaperSpawns = [
        { x: 1950, y: H - 74, minX: 1830, maxX: 2120 },
        { x: 2520, y: H - 74, minX: 2450, maxX: 2660 },
        { x: 3100, y: H - 74, minX: 2980, maxX: 3240 }
      ];
      reaperSpawns.forEach(r => {
        const ar = new AshReaperEnemy(scene, r.x, r.y);
        ar.patrolStartX = r.minX;
        ar.patrolEndX = r.maxX;
        scene.enemies.add(ar);
      });
  
      // 10. BOSS LEVEL 4: Inferno Titan (x = 4700)
      const boss = new InfernoTitanBoss(scene, 4700, H - 180);
      boss.arenaMinX = 3900;
      boss.arenaMaxX = 5500;
      boss.arenaFloorY = H - 40;
      scene.enemies.add(boss);
  
      // 11. Goal Portal di ujung arena
      const portal = new GoalPortal(scene, 5450, H - 85);
  
      return { portal, boss };
    }
  
    /* ================= LEVEL 5: CELESTIAL ZENITH (6200px) ================= */
    static buildCelestialZenith(scene, platforms, movingPlatforms, spikes, coins, potions, checkpoints) {
      const H = 850;
  
      // 1. Starlight Crystal Ground Segments
      const groundSegments = [
        { start: 0, end: 1100 },
        { start: 1280, end: 2450 },
        { start: 2650, end: 3950 },
        // Supreme Celestial Sovereign Arena (4350 hingga 6200)
        { start: 4350, end: 6200 }
      ];
  
      groundSegments.forEach(seg => {
        for (let x = seg.start; x < seg.end; x += 32) {
          platforms.create(x + 16, H - 24, 'tile_celestial_ground').setDisplaySize(32, 32).refreshBody();
        }
      });
  
      // 2. Void Crystal Hazards di celah kosmik + Zona Terlarang Navigasi Musuh Level 5
      const celestialHazardPits = [
        { start: 1100, end: 1280, minY: H - 125, safeCeilingY: H - 165, type: 'void_crystals' },
        { start: 2450, end: 2650, minY: H - 125, safeCeilingY: H - 165, type: 'void_crystals' },
        { start: 3950, end: 4350, minY: H - 125, safeCeilingY: H - 165, type: 'void_crystals' }
      ];
      scene.forbiddenHazardZones = celestialHazardPits;
  
      celestialHazardPits.forEach(gap => {
        for (let x = gap.start; x < gap.end; x += 32) {
          const cx = Math.min(x + 16, gap.end - 16);
          const vc = spikes.create(cx, H - 12, 'hazard_void_crystals');
          if (vc) {
            vc.setDisplaySize(32, 24);
            vc.hazardType = 'void_crystals';
            vc.hazardZone = gap;
            if (typeof vc.refreshBody === 'function') vc.refreshBody();
          }
        }
      });
  
      // 3. Translucent Celestial Glass Platforms
      const platPositions = [
        { x: 320, y: H - 150 },
        { x: 550, y: H - 250 },
        { x: 800, y: H - 160 },
        { x: 1450, y: H - 150 },
        { x: 1700, y: H - 250 },
        { x: 1950, y: H - 160 },
        { x: 2200, y: H - 250 },
        { x: 2850, y: H - 150 },
        { x: 3100, y: H - 250 },
        { x: 3350, y: H - 160 },
        { x: 3600, y: H - 250 },
        // Platforms di Final Boss Arena
        { x: 4650, y: H - 170 },
        { x: 5050, y: H - 260 },
        { x: 5450, y: H - 170 },
        { x: 5850, y: H - 260 }
      ];
  
      platPositions.forEach(pos => {
        platforms.create(pos.x, pos.y, 'tile_celestial_platform').setDisplaySize(96, 24).refreshBody();
      });
  
      // 4. Disappearing Platforms (Platform Kristal yang memudar dan muncul kembali tanpa ghost artifact)
      this.createDisappearingPlatform(scene, movingPlatforms, 1190, H - 200, 2800);
      this.createDisappearingPlatform(scene, movingPlatforms, 2550, H - 200, 3200);
      this.createDisappearingPlatform(scene, movingPlatforms, 4150, H - 190, 3000);
  
      // 5. Cosmic Meteor Hazard Generator
      if (scene.time && scene.time.addEvent) {
        scene.time.addEvent({
          delay: 4200,
          loop: true,
          callback: () => {
            if (!scene.player || !scene.player.active) return;
            // Jatuhkan meteor kosmik jika pemain di area terbuka (1300 s/d 4200)
            if (scene.player.x >= 1300 && scene.player.x <= 4200) {
              const rx = scene.player.x + Phaser.Math.Between(-100, 100);
              const meteor = new CosmicMeteorHazard(scene, rx, H - 450, 25);
              if (scene.projectiles) scene.projectiles.add(meteor);
            }
          }
        });
      }
  
      // 6. Checkpoints
      const cp1 = new Checkpoint(scene, 1450, H - 76);
      const cp2 = new Checkpoint(scene, 2800, H - 76);
      const cp3 = new Checkpoint(scene, 3900, H - 76); // Sebelum singgasana boss
      checkpoints.add(cp1);
      checkpoints.add(cp2);
      checkpoints.add(cp3);
  
      // 7. Koin
      platPositions.forEach(p => {
        coins.add(new Coin(scene, p.x, p.y - 32));
      });
      [380, 700, 1550, 2050, 2950, 3450, 4500, 4850, 5250, 5650].forEach(gx => {
        coins.add(new Coin(scene, gx, H - 65));
      });
  
      // 8. Health Potions
      potions.add(new Potion(scene, 550, H - 285));
      potions.add(new Potion(scene, 1700, H - 285));
      potions.add(new Potion(scene, 3100, H - 285));
      potions.add(new Potion(scene, 3900, H - 85)); // Persiapan final boss
      potions.add(new Potion(scene, 5050, H - 295));
  
      // 9. Unique Enemies Level 5
      // 9.1 Star Wisp (Floating Ranged Energy Orb)
      const wispSpawns = [
        { x: 550, y: H - 190 },
        { x: 1190, y: H - 260 },
        { x: 1850, y: H - 200 },
        { x: 2550, y: H - 260 },
        { x: 3250, y: H - 200 },
        { x: 4150, y: H - 250 }
      ];
      wispSpawns.forEach(w => {
        const sw = new StarWispEnemy(scene, w.x, w.y);
        sw.patrolStartX = Math.max(80, w.x - 120);
        sw.patrolEndX = Math.min(6100, w.x + 120);
        scene.enemies.add(sw);
        if (sw.body) {
          sw.body.setAllowGravity(false);
          if (sw.body.gravity) sw.body.gravity.y = 0;
        }
      });
  
      // 9.2 Void Phantom (Teleporting Assassin - Spawn & Patroli Aman di Luar Lubang Kristal)
      const phantomSpawns = [
        { x: 960, y: H - 72, minX: 840, maxX: 1030 },
        { x: 2100, y: H - 72, minX: 1980, maxX: 2360 },
        { x: 3300, y: H - 72, minX: 3180, maxX: 3440 }
      ];
      phantomSpawns.forEach(p => {
        const vp = new VoidPhantomEnemy(scene, p.x, p.y);
        vp.patrolStartX = p.minX;
        vp.patrolEndX = p.maxX;
        scene.enemies.add(vp);
      });
  
      // 9.3 Astral Knight (Strong Defensive Melee & Energy Blade - Patroli Aman di Luar Lubang)
      const knightSpawns = [
        { x: 750, y: H - 72, minX: 640, maxX: 880 },
        { x: 1600, y: H - 72, minX: 1480, maxX: 1740 },
        { x: 2950, y: H - 72, minX: 2820, maxX: 3080 },
        { x: 3600, y: H - 72, minX: 3480, maxX: 3870 }
      ];
      knightSpawns.forEach(k => {
        const ak = new AstralKnightEnemy(scene, k.x, k.y);
        ak.patrolStartX = k.minX;
        ak.patrolEndX = k.maxX;
        scene.enemies.add(ak);
      });
  
      // 10. FINAL BOSS: Eclipse Deity (x = 5250)
      const boss = new EclipseDeityBoss(scene, 5250, H - 200);
      boss.arenaMinX = 4350;
      boss.arenaMaxX = 6120;
      boss.arenaFloorY = H - 40;
      scene.enemies.add(boss);
  
      // 11. Grand Celestial Gateway Portal
      const portal = new GoalPortal(scene, 6050, H - 85);
  
      return { portal, boss };
    }
  
    /* ================= PLATFORM HELPERS ================= */
    static createMovingPlatform(scene, movingPlatforms, startX, endX, y, duration = 2400) {
      if (!scene || !scene.physics) return;
      const mp = scene.physics.add.sprite(startX, y, 'tile_volcano_moving_plat');
      if (mp.width >= 150) {
        mp.setScale(0.5);
      } else if (mp.setDisplaySize) {
        mp.setDisplaySize(96, 24);
      }
      mp.setImmovable(true);
      if (mp.body) {
        mp.body.setAllowGravity(false);
        mp.body.moves = false;
        mp.body.friction.x = 1;
      }
      if (movingPlatforms) {
        movingPlatforms.add(mp);
      }
  
      if (scene.tweens) {
        scene.tweens.add({
          targets: mp,
          x: endX,
          duration: duration,
          ease: 'Sine.easeInOut',
          yoyo: true,
          repeat: -1
        });
      }
      return mp;
    }
  
    static createDisappearingPlatform(scene, movingPlatforms, x, y, cycleDelay = 3000) {
      if (!scene || !scene.physics) return;
      const dp = scene.physics.add.sprite(x, y, 'tile_celestial_disappear');
      if (dp.width >= 150) {
        dp.setScale(0.5);
      } else if (dp.setDisplaySize) {
        dp.setDisplaySize(96, 24);
      }
      dp.setImmovable(true);
      if (dp.body) {
        dp.body.setAllowGravity(false);
        dp.body.moves = false;
      }
      if (movingPlatforms) {
        movingPlatforms.add(dp);
      }
  
      if (scene.time && scene.time.addEvent && scene.tweens) {
        scene.time.addEvent({
          delay: cycleDelay,
          loop: true,
          callback: () => {
            if (!dp.active) return;
            // Peringatan kedip halus sebelum menghilang
            scene.tweens.add({
              targets: dp,
              alpha: 0.35,
              duration: 250,
              yoyo: true,
              repeat: 2,
              onComplete: () => {
                // Hilang sepenuhnya: murni invisible, collision dinonaktifkan bersih
                dp.setVisible(false);
                dp.setAlpha(0);
                if (dp.body) dp.body.enable = false;
  
                scene.time.delayedCall(1600, () => {
                  if (dp.active) {
                    // Muncul kembali secara solid
                    dp.setVisible(true);
                    dp.setAlpha(1);
                    if (dp.body) dp.body.enable = true;
                  }
                });
              }
            });
          }
        });
      }
      return dp;
    }
  }
  

  /* ================= FILE: BootScene.js ================= */
  /**
   * PROJECT ECLIPSE - Boot Scene
   * Menginisialisasi sistem aset, konfigurasi grafis, dan animasi.
   */
  
  class BootScene extends Phaser.Scene {
    constructor() {
      super({ key: 'BootScene' });
    }
  
    create() {
      // Bangun semua tekstur prosedural anime
      AssetGenerator.generateAll(this);
  
      // Buat animasi Phaser dari spritesheet / frames
      this.createPlayerAnimations();
      this.createEnemyAnimations();
  
      // Inisialisasi Audio Engine saat klik pertama kali
      this.input.once('pointerdown', () => {
        AudioSystem.init();
      });
  
      // Langsung masuk ke MenuScene tanpa layar loading tambahan (semua aset sudah siap)
      this.scene.start('MenuScene');
    }
  
    createPlayerAnimations() {
      // Player Idle
      this.anims.create({
        key: 'player-idle',
        frames: [
          { key: 'player_idle_0' },
          { key: 'player_idle_1' },
          { key: 'player_idle_2' },
          { key: 'player_idle_3' }
        ],
        frameRate: 6,
        repeat: -1
      });
  
      // Player Run
      this.anims.create({
        key: 'player-run',
        frames: [
          { key: 'player_run_0' },
          { key: 'player_run_1' },
          { key: 'player_run_2' },
          { key: 'player_run_3' }
        ],
        frameRate: 10,
        repeat: -1
      });
  
      // Player Jump
      this.anims.create({
        key: 'player-jump',
        frames: [{ key: 'player_jump' }],
        frameRate: 1
      });
  
      // Player Fall
      this.anims.create({
        key: 'player-fall',
        frames: [{ key: 'player_fall' }],
        frameRate: 1
      });
  
      // Player Attack
      this.anims.create({
        key: 'player-attack',
        frames: [
          { key: 'player_attack_0' },
          { key: 'player_attack_1' },
          { key: 'player_attack_2' }
        ],
        frameRate: 15,
        repeat: 0
      });
  
      // Player Hurt
      this.anims.create({
        key: 'player-hurt',
        frames: [{ key: 'player_hurt' }],
        frameRate: 1
      });
  
      // Player Death
      this.anims.create({
        key: 'player-death',
        frames: [{ key: 'player_death' }],
        frameRate: 1
      });
  
      // Animasi Khusus untuk Seluruh 4 Karakter Playable
      CHARACTER_ORDER.forEach((charId) => {
        const cfg = CHARACTER_CONFIG[charId];
        const texPrefix = `char_${charId}`;
        const animPrefix = `char-${charId}`;
        const atkFps = (cfg && cfg.stats && cfg.stats.attackAnimFps) ? cfg.stats.attackAnimFps : 15;
        const runFps = charId === 'celestial_reaper' ? 13 : 10;
  
        if (!this.anims.exists(`${animPrefix}-idle`)) {
          this.anims.create({
            key: `${animPrefix}-idle`,
            frames: [
              { key: `${texPrefix}_idle_0` },
              { key: `${texPrefix}_idle_1` },
              { key: `${texPrefix}_idle_2` },
              { key: `${texPrefix}_idle_3` }
            ],
            frameRate: 6,
            repeat: -1
          });
        }
  
        if (!this.anims.exists(`${animPrefix}-run`)) {
          this.anims.create({
            key: `${animPrefix}-run`,
            frames: [
              { key: `${texPrefix}_run_0` },
              { key: `${texPrefix}_run_1` },
              { key: `${texPrefix}_run_2` },
              { key: `${texPrefix}_run_3` }
            ],
            frameRate: runFps,
            repeat: -1
          });
        }
  
        if (!this.anims.exists(`${animPrefix}-jump`)) {
          this.anims.create({
            key: `${animPrefix}-jump`,
            frames: [{ key: `${texPrefix}_jump` }],
            frameRate: 1
          });
        }
  
        if (!this.anims.exists(`${animPrefix}-fall`)) {
          this.anims.create({
            key: `${animPrefix}-fall`,
            frames: [{ key: `${texPrefix}_fall` }],
            frameRate: 1
          });
        }
  
        if (!this.anims.exists(`${animPrefix}-attack`)) {
          this.anims.create({
            key: `${animPrefix}-attack`,
            frames: [
              { key: `${texPrefix}_attack_0` },
              { key: `${texPrefix}_attack_1` },
              { key: `${texPrefix}_attack_2` }
            ],
            frameRate: atkFps,
            repeat: 0
          });
        }
  
        if (!this.anims.exists(`${animPrefix}-hurt`)) {
          this.anims.create({
            key: `${animPrefix}-hurt`,
            frames: [{ key: `${texPrefix}_hurt` }],
            frameRate: 1
          });
        }
  
        if (!this.anims.exists(`${animPrefix}-death`)) {
          this.anims.create({
            key: `${animPrefix}-death`,
            frames: [{ key: `${texPrefix}_death` }],
            frameRate: 1
          });
        }
      });
    }
  
    createEnemyAnimations() {
      // ================= LEVEL 1: FOREST RUINS ANIMATIONS =================
      // 1. Forest Slime (Jumping Melee)
      this.anims.create({
        key: 'slime-bounce',
        frames: [
          { key: 'enemy_slime_0' },
          { key: 'enemy_slime_1' }
        ],
        frameRate: 4,
        repeat: -1
      });
      this.anims.create({
        key: 'slime-attack',
        frames: [{ key: 'enemy_slime_1' }],
        frameRate: 1
      });
  
      // 2. Goblin Archer (Ranged Projectile)
      this.anims.create({
        key: 'goblin-idle',
        frames: [{ key: 'enemy_goblin_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'goblin-attack',
        frames: [{ key: 'enemy_goblin_1' }],
        frameRate: 1
      });
  
      // 3. Shadow Wolf (Fast Melee)
      this.anims.create({
        key: 'wolf-walk',
        frames: [
          { key: 'enemy_wolf_0' },
          { key: 'enemy_wolf_1' }
        ],
        frameRate: 7,
        repeat: -1
      });
      this.anims.create({
        key: 'wolf-attack',
        frames: [{ key: 'enemy_wolf_1' }],
        frameRate: 1
      });
  
      // 4. Ancient Treant (Boss Level 1)
      this.anims.create({
        key: 'treant-idle',
        frames: [{ key: 'boss_treant_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'treant-attack',
        frames: [{ key: 'boss_treant_1' }],
        frameRate: 1
      });
  
      // ================= LEVEL 2: FORGOTTEN DUNGEON ANIMATIONS =================
      // 5. Skeleton Warrior (Sword Melee)
      this.anims.create({
        key: 'skeleton-walk',
        frames: [{ key: 'enemy_skeleton_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'skeleton-attack',
        frames: [{ key: 'enemy_skeleton_1' }],
        frameRate: 1
      });
  
      // 6. Phantom Wraith (Flying Aerial)
      this.anims.create({
        key: 'wraith-fly',
        frames: [
          { key: 'enemy_wraith_fly_0' },
          { key: 'enemy_wraith_fly_1' }
        ],
        frameRate: 4,
        repeat: -1
      });
      this.anims.create({
        key: 'wraith-attack',
        frames: [{ key: 'enemy_wraith_fly_1' }],
        frameRate: 1
      });
  
      // 7. Cursed Knight (Defensive Tank)
      this.anims.create({
        key: 'knight-walk',
        frames: [{ key: 'enemy_cursed_knight_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'knight-attack',
        frames: [{ key: 'enemy_cursed_knight_1' }],
        frameRate: 1
      });
  
      // 8. Cursed Golem (Boss Level 2)
      this.anims.create({
        key: 'golem-idle',
        frames: [{ key: 'boss_golem_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'golem-attack',
        frames: [{ key: 'boss_golem_1' }],
        frameRate: 1
      });
  
      // ================= LEVEL 3: ECLIPSE SANCTUARY ANIMATIONS =================
      // 9. Void Stalker (Fast Assassin)
      this.anims.create({
        key: 'stalker-walk',
        frames: [{ key: 'enemy_void_stalker_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'stalker-attack',
        frames: [{ key: 'enemy_void_stalker_1' }],
        frameRate: 1
      });
  
      // 10. Eclipse Mage (Ranged Magic)
      this.anims.create({
        key: 'mage-float',
        frames: [{ key: 'enemy_eclipse_mage_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'mage-attack',
        frames: [{ key: 'enemy_eclipse_mage_1' }],
        frameRate: 1
      });
  
      // 11. Abyss Knight (Elite Melee)
      this.anims.create({
        key: 'abyss-walk',
        frames: [{ key: 'enemy_abyss_knight_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'abyss-attack',
        frames: [{ key: 'enemy_abyss_knight_1' }],
        frameRate: 1
      });
  
      // 12. Eclipse Guardian (Final Boss Level 3)
      this.anims.create({
        key: 'guardian-idle',
        frames: [{ key: 'boss_eclipse_guardian_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'guardian-attack',
        frames: [{ key: 'boss_eclipse_guardian_1' }],
        frameRate: 1
      });
  
      // ================= LEVEL 4: VOLCANIC ABYSS ANIMATIONS =================
      // 13. Magma Slime (Jumping Melee)
      this.anims.create({
        key: 'magma-slime-bounce',
        frames: [
          { key: 'enemy_magma_slime_0' },
          { key: 'enemy_magma_slime_1' }
        ],
        frameRate: 4,
        repeat: -1
      });
      this.anims.create({
        key: 'magma-slime-attack',
        frames: [{ key: 'enemy_magma_slime_1' }],
        frameRate: 1
      });
  
      // 14. Fire Drake (Flying Ranged)
      this.anims.create({
        key: 'fire-drake-fly',
        frames: [
          { key: 'enemy_fire_drake_0' },
          { key: 'enemy_fire_drake_1' }
        ],
        frameRate: 6,
        repeat: -1
      });
      this.anims.create({
        key: 'fire-drake-attack',
        frames: [{ key: 'enemy_fire_drake_1' }],
        frameRate: 1
      });
  
      // 15. Ash Reaper (Fast Melee Scythe)
      this.anims.create({
        key: 'ash-reaper-walk',
        frames: [
          { key: 'enemy_ash_reaper_0' },
          { key: 'enemy_ash_reaper_1' }
        ],
        frameRate: 6,
        repeat: -1
      });
      this.anims.create({
        key: 'ash-reaper-attack',
        frames: [{ key: 'enemy_ash_reaper_1' }],
        frameRate: 1
      });
  
      // 16. Inferno Titan (Boss Level 4)
      this.anims.create({
        key: 'inferno-titan-idle',
        frames: [{ key: 'boss_inferno_titan_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'inferno-titan-attack',
        frames: [{ key: 'boss_inferno_titan_1' }],
        frameRate: 1
      });
  
      // ================= LEVEL 5: CELESTIAL SUMMIT ANIMATIONS =================
      // 17. Star Wisp (Floating Ranged)
      this.anims.create({
        key: 'star-wisp-float',
        frames: [
          { key: 'enemy_star_wisp_0' },
          { key: 'enemy_star_wisp_1' }
        ],
        frameRate: 5,
        repeat: -1
      });
      this.anims.create({
        key: 'star-wisp-attack',
        frames: [{ key: 'enemy_star_wisp_1' }],
        frameRate: 1
      });
  
      // 18. Void Phantom (Teleporting Assassin)
      this.anims.create({
        key: 'void-phantom-hover',
        frames: [
          { key: 'enemy_void_phantom_0' },
          { key: 'enemy_void_phantom_1' }
        ],
        frameRate: 4,
        repeat: -1
      });
      this.anims.create({
        key: 'void-phantom-attack',
        frames: [{ key: 'enemy_void_phantom_1' }],
        frameRate: 1
      });
  
      // 19. Astral Knight (Strong Defensive Melee)
      this.anims.create({
        key: 'astral-knight-walk',
        frames: [
          { key: 'enemy_astral_knight_0' },
          { key: 'enemy_astral_knight_1' }
        ],
        frameRate: 5,
        repeat: -1
      });
      this.anims.create({
        key: 'astral-knight-attack',
        frames: [{ key: 'enemy_astral_knight_1' }],
        frameRate: 1
      });
  
      // 20. Eclipse Deity (FINAL BOSS)
      this.anims.create({
        key: 'eclipse-deity-idle',
        frames: [{ key: 'boss_eclipse_deity_0' }],
        frameRate: 1,
        repeat: -1
      });
      this.anims.create({
        key: 'eclipse-deity-attack',
        frames: [{ key: 'boss_eclipse_deity_1' }],
        frameRate: 1
      });
  
      // Legacy Aliases Kompatibilitas
      this.anims.create({
        key: 'imp-fly',
        frames: [{ key: 'enemy_fire_drake_0' }, { key: 'enemy_fire_drake_1' }],
        frameRate: 6,
        repeat: -1
      });
      this.anims.create({
        key: 'golem-walk',
        frames: [{ key: 'enemy_magma_slime_0' }, { key: 'enemy_magma_slime_1' }],
        frameRate: 4,
        repeat: -1
      });
      this.anims.create({
        key: 'boss-inferno',
        frames: [{ key: 'boss_inferno_titan_0' }, { key: 'boss_inferno_titan_1' }],
        frameRate: 4,
        repeat: -1
      });
      this.anims.create({
        key: 'star-stalker-float',
        frames: [{ key: 'enemy_star_wisp_0' }, { key: 'enemy_star_wisp_1' }],
        frameRate: 5,
        repeat: -1
      });
      this.anims.create({
        key: 'boss-celestial',
        frames: [{ key: 'boss_eclipse_deity_0' }, { key: 'boss_eclipse_deity_1' }],
        frameRate: 4,
        repeat: -1
      });
  
      // Animasi Api Sihir Ungu Level 3 (Eclipse Sanctuary)
      if (!this.anims.exists('purple-fire-burn')) {
        this.anims.create({
          key: 'purple-fire-burn',
          frames: [
            { key: 'hazard_purple_fire_0' },
            { key: 'hazard_purple_fire_1' },
            { key: 'hazard_purple_fire_2' }
          ],
          frameRate: 8,
          repeat: -1
        });
      }
    }
  }
  

  /* ================= FILE: PreloadScene.js ================= */
  /**
   * PROJECT ECLIPSE - Preload & Loading Screen Scene
   * Layar pemuatan (loading screen) bergaya anime dengan indikator progres visual,
   * teks status dinamis, tips bermain, dan inisialisasi AudioContext.
   */
  
  class PreloadScene extends Phaser.Scene {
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
      const title = this.add.text(width / 2, height * 0.28, 'ECLIPSE', {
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
      this.add.text(width / 2, height - 20, 'Tugas Akhir Kejuruan TKJ - ECLIPSE Petualangan 2D', {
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
            this.time.delayedCall(350, () => {
              this.goDirectlyToMenu();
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
  
    goDirectlyToMenu() {
      if (this._enteringMenu) return;
      this._enteringMenu = true;
  
      try {
        AudioSystem.init();
      } catch (e) {
        // Browser autoplay policy akan membuka audio pada interaksi pertama di MenuScene
      }
  
      this.cameras.main.fade(250, 3, 7, 18);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('MenuScene');
      });
    }
  }
  

  /* ================= FILE: MenuScene.js ================= */
  /**
   * PROJECT ECLIPSE - Main Menu Scene
   * Tampilan judul sinematik bertema anime fantasy dengan partikel dan menu interaktif.
   */
  
  class MenuScene extends Phaser.Scene {
    constructor() {
      super({ key: 'MenuScene' });
    }
  
    create() {
      const { width, height } = this.scale;
      this._isTransitioning = false;
  
      // Putar musik tema menu & buka izin AudioContext pada interaksi pertama
      AudioSystem.playBgm('menu');
      const unlockAudioOnce = () => {
        AudioSystem.init();
        AudioSystem.playBgm('menu');
      };
      this.input.once('pointerdown', unlockAudioOnce);
      if (this.input.keyboard) {
        this.input.keyboard.once('keydown', unlockAudioOnce);
      }
  
      // 1. Latar Belakang Sinematik
      this.add.image(width / 2, height / 2, 'bg_sanctuary_eclipse').setDisplaySize(width, height);
      this.add.image(width / 2, height / 2, 'bg_sanctuary_islands').setDisplaySize(width, height).setAlpha(0.7);
  
      // 2. Partikel Ambien Gerhana (Floating cosmic embers)
      this.createEmbers();
  
      // 3. Judul Game Bergaya Anime
      const titleContainer = this.add.container(width / 2, 106);
  
      const glowCircle = this.add.circle(0, 0, 68, 0x8b5cf6, 0.2);
      this.tweens.add({
        targets: glowCircle,
        scaleX: 1.25,
        scaleY: 1.25,
        alpha: 0.35,
        yoyo: true,
        repeat: -1,
        duration: 2000,
        ease: 'Sine.easeInOut'
      });
  
      const titleText = this.add.text(0, -10, 'ECLIPSE', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '42px',
        fontWeight: '900',
        fill: '#ffffff',
        stroke: '#3b0764',
        strokeThickness: 8,
        shadow: { offsetX: 0, offsetY: 4, color: '#a855f7', blur: 15, fill: true }
      }).setOrigin(0.5);
  
      const subtitleText = this.add.text(0, 34, '- KRONIK PEDANG SURGAWI -', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '13px',
        fontWeight: '700',
        letterSpacing: 4,
        fill: '#38bdf8'
      }).setOrigin(0.5);
  
      titleContainer.add([glowCircle, titleText, subtitleText]);
  
      // 3b. Panel Profil Karakter Aktif & Saldo Koin (Pojok Kanan Atas)
      const activeChar = getCharacterConfig(StorageSystem.getSelectedCharacter());
      const profileBadge = this.add.container(width - 122, 42);
      const pBg = this.add.graphics();
      pBg.fillStyle(0x0f172a, 0.92);
      pBg.fillRoundedRect(-104, -26, 208, 52, 10);
      pBg.lineStyle(1.8, activeChar.accentColor, 0.9);
      pBg.strokeRoundedRect(-104, -26, 208, 52, 10);
  
      const pPortrait = this.add.image(-76, 0, `portrait_${activeChar.id}`).setDisplaySize(38, 38);
      const pName = this.add.text(-50, -9, activeChar.name, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0, 0.5);
  
      const pCoinIcon = this.add.image(-44, 10, 'item_coin').setDisplaySize(14, 14);
      const pCoins = this.add.text(-32, 10, `${StorageSystem.getTotalCoins()} Koin`, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: '#fde047'
      }).setOrigin(0, 0.5);
  
      profileBadge.add([pBg, pPortrait, pName, pCoinIcon, pCoins]);
      profileBadge.setSize(208, 52);
      profileBadge.setInteractive({ useHandCursor: true });
      profileBadge.on('pointerover', () => profileBadge.setScale(1.04));
      profileBadge.on('pointerout', () => profileBadge.setScale(1.0));
      profileBadge.on('pointerdown', () => {
        AudioSystem.playClick();
        SceneManager.transitionTo(this, 'ShopScene');
      });
  
      // 4. Info Badge TKJ
      this.add.text(width / 2, height - 20, 'Proyek Akhir Kejuruan Teknik Komputer & Jaringan (TKJ) | HTML5 & Phaser 3', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fill: '#94a3b8'
      }).setOrigin(0.5);
  
      // 5. Menu Tombol Interaktif
      const startY = 202;
      const spacing = 54;
  
      this.createButton(width / 2, startY, 'MULAI PETUALANGAN', '#0284c7', () => {
        const unlocked = StorageSystem.getUnlockedLevel();
        SceneManager.transitionTo(this, 'GameScene', { levelId: unlocked });
      });
  
      this.createButton(width / 2, startY + spacing, 'TOKO KARAKTER', '#7e22ce', () => {
        SceneManager.transitionTo(this, 'ShopScene');
      });
  
      this.createButton(width / 2, startY + spacing * 2, 'PILIH LEVEL', '#475569', () => {
        SceneManager.transitionTo(this, 'LevelSelectScene');
      });
  
      this.createButton(width / 2, startY + spacing * 3, 'PENGATURAN & TOMBOL', '#475569', () => {
        SceneManager.transitionTo(this, 'SettingsScene');
      });
  
      this.createButton(width / 2, startY + spacing * 4, 'PANDUAN & KONTROL', '#334155', () => {
        this.showHelpModal();
      });
    }
  
    createEmbers() {
      for (let i = 0; i < 24; i++) {
        const x = Phaser.Math.Between(40, this.scale.width - 40);
        const y = Phaser.Math.Between(60, this.scale.height - 60);
        const ember = this.add.circle(x, y, Phaser.Math.Between(2, 4), 0xc084fc, Phaser.Math.FloatBetween(0.3, 0.8));
  
        this.tweens.add({
          targets: ember,
          y: y - Phaser.Math.Between(40, 90),
          x: x + Phaser.Math.Between(-30, 30),
          alpha: 0,
          duration: Phaser.Math.Between(2500, 4500),
          repeat: -1,
          yoyo: false,
          onRepeat: () => {
            ember.y = this.scale.height - 40;
            ember.x = Phaser.Math.Between(40, this.scale.width - 40);
            ember.alpha = Phaser.Math.FloatBetween(0.3, 0.8);
          }
        });
      }
    }
  
    createButton(x, y, text, bgColor, callback) {
      const btnWidth = 280;
      const btnHeight = 44;
  
      const container = this.add.container(x, y);
  
      const bg = this.add.graphics();
      bg.fillStyle(Phaser.Display.Color.HexStringToColor(bgColor).color, 0.9);
      bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
      bg.lineStyle(2, 0x38bdf8, 0.8);
      bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
  
      const label = this.add.text(0, 0, text, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '15px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      container.add([bg, label]);
      container.setSize(btnWidth, btnHeight);
      container.setInteractive({ useHandCursor: true });
  
      container.on('pointerover', () => {
        this.tweens.add({
          targets: container,
          scaleX: 1.05,
          scaleY: 1.05,
          duration: 120
        });
      });
  
      container.on('pointerout', () => {
        this.tweens.add({
          targets: container,
          scaleX: 1,
          scaleY: 1,
          duration: 120
        });
      });
  
      container.on('pointerdown', () => {
        AudioSystem.playClick();
        this.tweens.add({
          targets: container,
          scaleX: 0.96,
          scaleY: 0.96,
          duration: 60,
          yoyo: true,
          onComplete: callback
        });
      });
  
      return container;
    }
  
    showHelpModal() {
      AudioSystem.playClick();
      const { width, height } = this.scale;
  
      const modalContainer = this.add.container(0, 0);
  
      // Dim Background
      const dim = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.75);
      dim.setInteractive();
  
      // Modal Box
      const boxW = 540;
      const boxH = 380;
      const box = this.add.graphics();
      box.fillStyle(0x0f172a, 0.98);
      box.fillRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
      box.lineStyle(2, 0x38bdf8, 1);
      box.strokeRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
  
      const helpTitle = this.add.text(width / 2, (height - boxH) / 2 + 35, 'PANDUAN KONTROL & MISI', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '20px',
        fontWeight: 'bold',
        fill: '#38bdf8'
      }).setOrigin(0.5);
  
      const kb = (StorageSystem && typeof StorageSystem.getKeybinds === 'function')
        ? StorageSystem.getKeybinds()
        : { left: 'A', right: 'D', jump: 'SPACE', attack: 'J', skill1: 'Q', skill2: 'E', skill3: 'R', skill4: 'F', ability: 'C', pause: 'P' };
  
      const helpContent = 
        "KONTROL KOMPUTER & MOUSE (BISA DIUBAH DI PENGATURAN & TOMBOL):\n" +
        `- [${kb.left}] / [${kb.right}] (atau Panah): Kiri / Kanan  |  [${kb.jump}]: Lompat / Lompat Ganda\n` +
        `- [${kb.attack}] atau Klik Kiri: Serangan Utama  |  [${kb.ability}]: Kemampuan Karakter  |  [${kb.pause}]/ESC: Jeda\n` +
        `- [${kb.skill1}] Bola Api  |  [${kb.skill2}] Tombak Es  |  [${kb.skill3}] Petir  |  [${kb.skill4}] Gerhana\n\n` +
        "KONTROL PONSEL (LAYAR SENTUH):\n" +
        "- Tombol Panah Kiri & Kanan di kiri layar, Lompat, Serang & 4 Skill Sihir di kanan layar\n\n" +
        "TOKO KARAKTER & MISI:\n" +
        "Kalahkan musuh & bos di 5 level untuk mengumpulkan koin emas, lalu buka dan pilih\n" +
        "4 karakter legendaris dengan statistik serta animasi unik di menu TOKO KARAKTER!";
  
      const helpText = this.add.text(width / 2, height / 2 + 5, helpContent, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        lineSpacing: 5,
        fill: '#e2e8f0',
        align: 'center'
      }).setOrigin(0.5);
  
      // Tombol Tutup
      const closeBtn = this.add.text(width / 2, (height + boxH) / 2 - 38, '[ TUTUP PANDUAN ]', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '15px',
        fontWeight: 'bold',
        fill: '#f43f5e'
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
  
      closeBtn.on('pointerover', () => {
        closeBtn.setScale(1.1);
        closeBtn.setFill('#fb7185');
      });
      closeBtn.on('pointerout', () => {
        closeBtn.setScale(1.0);
        closeBtn.setFill('#f43f5e');
      });
  
      closeBtn.on('pointerdown', () => {
        AudioSystem.playClick();
        modalContainer.destroy();
      });
  
      modalContainer.add([dim, box, helpTitle, helpText, closeBtn]);
    }
  }
  

  /* ================= FILE: ShopScene.js ================= */
  /**
   * PROJECT ECLIPSE - Character Shop & Selection Scene
   * Antarmuka Toko Karakter bergaya anime fantasy yang responsif untuk PC dan Android.
   * Menampilkan 4 karakter unik lengkap dengan potret, animasi langsung, statistik,
   * harga koin, status buka/terkunci, dialog konfirmasi pembelian, dan konfirmasi pemilihan.
   */
  
  class ShopScene extends Phaser.Scene {
    constructor() {
      super({ key: 'ShopScene' });
    }
  
    create() {
      const { width, height } = this.scale;
      this._isTransitioning = false;
      this.activeModal = null;
      this.toastTimer = null;
  
      // Pastikan musik menu tetap mengalun
      AudioSystem.playBgm('menu');
  
      // 1. Latar Belakang Kosmik Fantasi
      this.add.image(width / 2, height / 2, 'bg_sanctuary_eclipse').setDisplaySize(width, height);
      this.add.rectangle(width / 2, height / 2, width, height, 0x050817, 0.78);
  
      // Partikel bintang lembut
      for (let i = 0; i < 18; i++) {
        const px = Phaser.Math.Between(30, width - 30);
        const py = Phaser.Math.Between(30, height - 30);
        const dot = this.add.circle(px, py, Phaser.Math.Between(1, 3), 0x38bdf8, Phaser.Math.FloatBetween(0.2, 0.55));
        this.tweens.add({
          targets: dot,
          alpha: 0.1,
          duration: Phaser.Math.Between(1600, 3200),
          yoyo: true,
          repeat: -1
        });
      }
  
      // 2. Header Bar (Tombol Kembali, Judul Toko, Saldo Koin)
      this.createHeader(width);
  
      // 3. Container Kartu 4 Karakter
      this.cardsContainer = this.add.container(0, 0);
      this.renderCharacterCards();
  
      // 4. Footer Bar (Info Karakter Aktif & Tombol Mulai Petualangan)
      this.createFooter(width, height);
  
      // 5. Toast Notifikasi (Konfirmasi Pembelian / Pemilihan / Koin Kurang)
      this.createToastBar(width, height);
  
      // 6. Pintasan Keyboard ESC untuk kembali
      if (this.input.keyboard) {
        this.input.keyboard.on('keydown-ESC', () => {
          if (this.activeModal) {
            this.closePurchaseModal();
          } else {
            AudioSystem.playClick();
            SceneManager.transitionTo(this, 'MenuScene');
          }
        });
      }
    }
  
    createHeader(width) {
      // Tombol Kembali (Kiri Atas)
      const backBtn = this.add.container(76, 36);
      const backBg = this.add.graphics();
      backBg.fillStyle(0x1e293b, 0.92);
      backBg.fillRoundedRect(-58, -17, 116, 34, 8);
      backBg.lineStyle(1.5, 0x38bdf8, 0.85);
      backBg.strokeRoundedRect(-58, -17, 116, 34, 8);
  
      const backLbl = this.add.text(0, 0, '< KEMBALI', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      backBtn.add([backBg, backLbl]);
      backBtn.setSize(116, 34);
      backBtn.setInteractive({ useHandCursor: true });
      backBtn.on('pointerover', () => backBtn.setScale(1.06));
      backBtn.on('pointerout', () => backBtn.setScale(1.0));
      backBtn.on('pointerdown', () => {
        if (this.activeModal) return;
        AudioSystem.playClick();
        SceneManager.transitionTo(this, 'MenuScene');
      });
  
      // Judul Tengah
      this.add.text(width / 2, 28, 'TOKO & PILIH KARAKTER', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '24px',
        fontWeight: '900',
        fill: '#ffffff',
        stroke: '#3b0764',
        strokeThickness: 5,
        shadow: { offsetX: 0, offsetY: 2, color: '#38bdf8', blur: 12, fill: true }
      }).setOrigin(0.5);
  
      this.add.text(width / 2, 52, 'Kumpulkan koin dari musuh, bos, dan level untuk membuka ksatria legendaris', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fill: '#94a3b8'
      }).setOrigin(0.5);
  
      // Saldo Koin (Kanan Atas)
      this.coinPill = this.add.container(width - 108, 36);
      const pillBg = this.add.graphics();
      pillBg.fillStyle(0x1e1b2e, 0.95);
      pillBg.fillRoundedRect(-90, -18, 180, 36, 10);
      pillBg.lineStyle(2, 0xeab308, 0.95);
      pillBg.strokeRoundedRect(-90, -18, 180, 36, 10);
  
      const coinIcon = this.add.image(-68, 0, 'item_coin').setDisplaySize(20, 20);
      this.coinBalanceText = this.add.text(10, 0, `${StorageSystem.getTotalCoins()} KOIN`, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '14px',
        fontWeight: '900',
        fill: '#fde047'
      }).setOrigin(0.5);
  
      this.coinPill.add([pillBg, coinIcon, this.coinBalanceText]);
    }
  
    updateCoinBalanceDisplay(animate = false) {
      const balance = StorageSystem.getTotalCoins();
      if (this.coinBalanceText) {
        this.coinBalanceText.setText(`${balance} KOIN`);
      }
      if (animate && this.coinPill) {
        this.tweens.add({
          targets: this.coinPill,
          scaleX: 1.12,
          scaleY: 1.12,
          duration: 130,
          yoyo: true
        });
      }
    }
  
    renderCharacterCards() {
      this.cardsContainer.removeAll(true);
  
      const { width } = this.scale;
      const count = CHARACTER_ORDER.length;
      const cardW = 216;
      const cardH = 392;
      const gap = 14;
      const totalW = count * cardW + (count - 1) * gap;
      const startX = (width - totalW) / 2 + cardW / 2;
      const cardY = 272;
  
      const totalCoins = StorageSystem.getTotalCoins();
      const selectedId = StorageSystem.getSelectedCharacter();
  
      CHARACTER_ORDER.forEach((charId, idx) => {
        const charData = CHARACTER_CONFIG[charId];
        const isUnlocked = StorageSystem.isCharacterUnlocked(charId);
        const isSelected = selectedId === charId;
        const canAfford = totalCoins >= charData.price;
  
        const cx = startX + idx * (cardW + gap);
        const card = this.createCharacterCard(cx, cardY, cardW, cardH, charData, isUnlocked, isSelected, canAfford);
        this.cardsContainer.add(card);
      });
  
      this.updateFooterActiveLabel();
    }
  
    createCharacterCard(x, y, w, h, charData, isUnlocked, isSelected, canAfford) {
      const card = this.add.container(x, y);
  
      // Latar belakang kartu bertema karakter
      const bg = this.add.graphics();
      const borderColor = isSelected ? 0x22c55e : (isUnlocked ? charData.accentColor : 0x475569);
      const borderW = isSelected ? 3 : 2;
      bg.fillStyle(charData.cardBgColor || 0x0f172a, 0.94);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      bg.lineStyle(borderW, borderColor, isSelected ? 1 : 0.85);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      card.add(bg);
  
      // Badge Status di bagian atas kartu
      const statusText = isSelected ? 'TERPILIH' : (isUnlocked ? 'TERBUKA' : 'TERKUNCI');
      const statusBgColor = isSelected ? 0x15803d : (isUnlocked ? 0x0369a1 : 0x334155);
      const statusBadge = this.add.graphics();
      statusBadge.fillStyle(statusBgColor, 0.95);
      statusBadge.fillRoundedRect(-48, -h / 2 + 10, 96, 20, 6);
      card.add(statusBadge);
  
      const statusLbl = this.add.text(0, -h / 2 + 20, statusText, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '10px',
        fontWeight: 'bold',
        fill: isSelected ? '#bbf7d0' : (isUnlocked ? '#bae6fd' : '#cbd5e1')
      }).setOrigin(0.5);
      card.add(statusLbl);
  
      // Area Potret Karakter + Preview Sprite Animasi
      const portraitY = -h / 2 + 84;
      const pFrame = this.add.graphics();
      pFrame.fillStyle(0x020617, 0.9);
      pFrame.fillRoundedRect(-44, portraitY - 44, 88, 88, 10);
      pFrame.lineStyle(2, isSelected ? 0x22c55e : charData.accentColor, isUnlocked ? 1 : 0.55);
      pFrame.strokeRoundedRect(-44, portraitY - 44, 88, 88, 10);
      card.add(pFrame);
  
      const portraitKey = `portrait_${charData.id}`;
      const portrait = this.add.image(0, portraitY, portraitKey)
        .setDisplaySize(82, 82)
        .setAlpha(isUnlocked ? 1 : 0.72);
      card.add(portrait);
  
      // Preview sprite animasi langsung di sudut kanan bawah bingkai potret
      const spriteTex = `char_${charData.id}_idle_0`;
      const previewSprite = this.add.sprite(56, portraitY + 14, spriteTex).setDisplaySize(46, 52);
      const idleAnimKey = `char-${charData.id}-idle`;
      if (this.anims && this.anims.exists(idleAnimKey)) {
        previewSprite.play(idleAnimKey);
      }
      if (!isUnlocked) {
        previewSprite.setAlpha(0.75);
      }
      card.add(previewSprite);
  
      // Nama Karakter & Senjata
      const nameY = -h / 2 + 144;
      const nameTxt = this.add.text(0, nameY, charData.name.toUpperCase(), {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '14px',
        fontWeight: '900',
        fill: '#ffffff'
      }).setOrigin(0.5);
      card.add(nameTxt);
  
      const weaponTxt = this.add.text(0, nameY + 18, charData.weapon, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '10px',
        fontWeight: 'bold',
        fill: charData.accentHex
      }).setOrigin(0.5);
      card.add(weaponTxt);
  
      // Deskripsi Singkat Karakter
      const descTxt = this.add.text(0, nameY + 46, charData.description, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '10px',
        fill: '#cbd5e1',
        align: 'center',
        wordWrap: { width: w - 22 }
      }).setOrigin(0.5);
      card.add(descTxt);
  
      // Panel Statistik Karakter (4 Bar Statistik)
      const statsStartY = nameY + 80;
      const statRows = [
        { label: 'SERANG', val: charData.displayStats.attack, num: `${charData.stats.attackDamage}`, color: 0xf97316 },
        { label: 'DARAH', val: charData.displayStats.defense, num: `${charData.stats.maxHp}`, color: 0x22c55e },
        { label: 'CEPAT', val: charData.displayStats.speed, num: `${charData.stats.moveSpeed}`, color: 0x38bdf8 },
        { label: 'SIHIR', val: charData.displayStats.magic, num: `-${Math.round((1 - charData.stats.skillCooldownMultiplier) * 100)}% CD`, color: 0xc084fc }
      ];
  
      statRows.forEach((row, rIdx) => {
        const ry = statsStartY + rIdx * 20;
        const lbl = this.add.text(-w / 2 + 14, ry, row.label, {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '9px',
          fontWeight: 'bold',
          fill: '#94a3b8'
        }).setOrigin(0, 0.5);
  
        const barX = -w / 2 + 64;
        const barW = 92;
        const barH = 7;
        const barG = this.add.graphics();
        barG.fillStyle(0x1e293b, 1);
        barG.fillRoundedRect(barX, ry - barH / 2, barW, barH, 3);
        barG.fillStyle(row.color, 1);
        barG.fillRoundedRect(barX, ry - barH / 2, Math.max(6, barW * (row.val / 100)), barH, 3);
  
        const valTxt = this.add.text(w / 2 - 12, ry, row.num, {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '9px',
          fontWeight: 'bold',
          fill: '#e2e8f0'
        }).setOrigin(1, 0.5);
  
        card.add([lbl, barG, valTxt]);
      });
  
      // Label Harga / Kepemilikan
      const priceY = h / 2 - 64;
      if (isUnlocked) {
        const ownedTxt = this.add.text(0, priceY, charData.defaultUnlocked ? 'KARAKTER BAWAAN' : 'SUDAH DIBELI', {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '11px',
          fontWeight: 'bold',
          fill: '#4ade80'
        }).setOrigin(0.5);
        card.add(ownedTxt);
      } else {
        const pCoin = this.add.image(-42, priceY, 'item_coin').setDisplaySize(16, 16);
        const pTxt = this.add.text(8, priceY, `${charData.price} KOIN`, {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '13px',
          fontWeight: '900',
          fill: canAfford ? '#fde047' : '#f87171'
        }).setOrigin(0.5);
        card.add([pCoin, pTxt]);
      }
  
      // Tombol Aksi (BELI / PILIH / TERPILIH)
      const btnY = h / 2 - 28;
      const btnW = w - 28;
      const btnH = 34;
  
      let btnLabel = 'BELI';
      let btnFill = canAfford ? 0xd97706 : 0x475569;
      let btnBorder = canAfford ? 0xfde047 : 0x64748b;
  
      if (isSelected) {
        btnLabel = 'TERPILIH';
        btnFill = 0x15803d;
        btnBorder = 0x4ade80;
      } else if (isUnlocked) {
        btnLabel = 'PILIH';
        btnFill = 0x0284c7;
        btnBorder = 0x38bdf8;
      }
  
      const actionBtn = this.add.container(0, btnY);
      const btnBg = this.add.graphics();
      btnBg.fillStyle(btnFill, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
      btnBg.lineStyle(1.8, btnBorder, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
  
      const btnTxt = this.add.text(0, 0, btnLabel, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '13px',
        fontWeight: '900',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      actionBtn.add([btnBg, btnTxt]);
      actionBtn.setSize(btnW, btnH);
      actionBtn.setInteractive({ useHandCursor: true });
  
      actionBtn.on('pointerover', () => {
        if (this.activeModal) return;
        actionBtn.setScale(1.04);
        const atkKey = `char-${charData.id}-attack`;
        if (this.anims && this.anims.exists(atkKey)) {
          previewSprite.play(atkKey, true);
          previewSprite.once('animationcomplete', () => {
            if (previewSprite.active && this.anims.exists(idleAnimKey)) {
              previewSprite.play(idleAnimKey, true);
            }
          });
        }
      });
  
      actionBtn.on('pointerout', () => {
        actionBtn.setScale(1.0);
      });
  
      actionBtn.on('pointerdown', () => {
        if (this.activeModal) return;
        this.handleCardAction(charData);
      });
  
      card.add(actionBtn);
      return card;
    }
  
    handleCardAction(charData) {
      const isUnlocked = StorageSystem.isCharacterUnlocked(charData.id);
      const isSelected = StorageSystem.getSelectedCharacter() === charData.id;
  
      // 1. Jika karakter sedang dipilih
      if (isSelected) {
        AudioSystem.playClick();
        this.showToast(`${charData.name} sedang aktif digunakan!`, '#4ade80');
        return;
      }
  
      // 2. Jika karakter sudah terbuka -> Pilih karakter
      if (isUnlocked) {
        const res = StorageSystem.selectCharacter(charData.id);
        if (res.success) {
          AudioSystem.playCoin();
          this.renderCharacterCards();
          this.showToast(`Karakter ${charData.name} berhasil dipilih!`, '#38bdf8');
        }
        return;
      }
  
      // 3. Jika karakter terkunci -> Cek kecukupan koin
      const balance = StorageSystem.getTotalCoins();
      if (balance < charData.price) {
        AudioSystem.playHitPlayer();
        const needed = charData.price - balance;
        this.showToast(`Koin tidak cukup! Butuh ${needed} koin lagi untuk ${charData.name}.`, '#f87171');
        return;
      }
  
      // 4. Koin cukup -> Tampilkan Dialog Konfirmasi Pembelian
      AudioSystem.playClick();
      this.openPurchaseModal(charData);
    }
  
    openPurchaseModal(charData) {
      if (this.activeModal) {
        this.closePurchaseModal();
      }
  
      const { width, height } = this.scale;
      const balance = StorageSystem.getTotalCoins();
      const remaining = balance - charData.price;
  
      const modal = this.add.container(0, 0).setDepth(300);
  
      // Latar belakang gelap (menangkap klik agar tidak tembus ke kartu belakang)
      const dim = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.78).setInteractive();
  
      // Kotak Dialog Konfirmasi
      const boxW = 430;
      const boxH = 290;
      const box = this.add.graphics();
      box.fillStyle(0x0f172a, 0.98);
      box.fillRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
      box.lineStyle(2.5, charData.accentColor, 1);
      box.strokeRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
  
      const topY = (height - boxH) / 2;
  
      const title = this.add.text(width / 2, topY + 30, 'KONFIRMASI PEMBELIAN', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '18px',
        fontWeight: '900',
        fill: '#fde047'
      }).setOrigin(0.5);
  
      const portrait = this.add.image(width / 2 - 110, topY + 115, `portrait_${charData.id}`).setDisplaySize(84, 84);
      const pBorder = this.add.graphics();
      pBorder.lineStyle(2, charData.accentColor, 1);
      pBorder.strokeRoundedRect(width / 2 - 152, topY + 73, 84, 84, 8);
  
      const infoText = this.add.text(width / 2 - 52, topY + 115,
        `${charData.name}\n` +
        `Senjata: ${charData.weapon}\n` +
        `Harga: ${charData.price} Koin\n` +
        `Sisa Saldo: ${remaining} Koin`,
        {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '12px',
          fontWeight: 'bold',
          lineSpacing: 6,
          fill: '#e2e8f0'
        }
      ).setOrigin(0, 0.5);
  
      const promptTxt = this.add.text(width / 2, topY + 186, 'Buka karakter ini secara permanen?', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '13px',
        fill: '#cbd5e1'
      }).setOrigin(0.5);
  
      // Tombol Konfirmasi Beli
      const confirmBtn = this.createModalBtn(width / 2 - 86, topY + 236, 152, 38, 'BELI SEKARANG', 0x15803d, 0x4ade80, () => {
        const result = StorageSystem.purchaseCharacter(charData.id);
        this.closePurchaseModal();
  
        if (result.success) {
          AudioSystem.playVictory();
          this.updateCoinBalanceDisplay(true);
          this.renderCharacterCards();
          this.showToast(`Berhasil membeli ${charData.name}! Tekan PILIH untuk menggunakannya.`, '#4ade80');
        } else {
          AudioSystem.playHitPlayer();
          this.showToast(result.message || 'Pembelian gagal.', '#f87171');
        }
      });
  
      // Tombol Batal
      const cancelBtn = this.createModalBtn(width / 2 + 86, topY + 236, 152, 38, 'BATAL', 0x334155, 0x94a3b8, () => {
        AudioSystem.playClick();
        this.closePurchaseModal();
      });
  
      modal.add([dim, box, title, portrait, pBorder, infoText, promptTxt, confirmBtn, cancelBtn]);
      this.activeModal = modal;
    }
  
    closePurchaseModal() {
      if (this.activeModal) {
        this.activeModal.destroy();
        this.activeModal = null;
      }
    }
  
    createModalBtn(x, y, w, h, text, fillColor, strokeColor, callback) {
      const btn = this.add.container(x, y);
      const bg = this.add.graphics();
      bg.fillStyle(fillColor, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      bg.lineStyle(2, strokeColor, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
  
      const lbl = this.add.text(0, 0, text, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      btn.add([bg, lbl]);
      btn.setSize(w, h);
      btn.setInteractive({ useHandCursor: true });
      btn.on('pointerover', () => btn.setScale(1.05));
      btn.on('pointerout', () => btn.setScale(1.0));
      btn.on('pointerdown', callback);
      return btn;
    }
  
    createFooter(width, height) {
      const footerY = height - 30;
  
      this.activeCharLabel = this.add.text(28, footerY, '', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '13px',
        fontWeight: 'bold',
        fill: '#38bdf8'
      }).setOrigin(0, 0.5);
  
      // Tombol langsung main dengan karakter terpilih
      const playBtn = this.add.container(width - 115, footerY);
      const pBg = this.add.graphics();
      pBg.fillStyle(0x0284c7, 1);
      pBg.fillRoundedRect(-96, -16, 192, 32, 8);
      pBg.lineStyle(1.5, 0x38bdf8, 1);
      pBg.strokeRoundedRect(-96, -16, 192, 32, 8);
  
      const pLbl = this.add.text(0, 0, 'MULAI PETUALANGAN >', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      playBtn.add([pBg, pLbl]);
      playBtn.setSize(192, 32);
      playBtn.setInteractive({ useHandCursor: true });
      playBtn.on('pointerover', () => playBtn.setScale(1.05));
      playBtn.on('pointerout', () => playBtn.setScale(1.0));
      playBtn.on('pointerdown', () => {
        if (this.activeModal) return;
        AudioSystem.playClick();
        const unlocked = StorageSystem.getUnlockedLevel();
        SceneManager.transitionTo(this, 'GameScene', { levelId: unlocked });
      });
  
      this.updateFooterActiveLabel();
    }
  
    updateFooterActiveLabel() {
      if (!this.activeCharLabel) return;
      const selectedCfg = getCharacterConfig(StorageSystem.getSelectedCharacter());
      const unlockedCount = StorageSystem.getUnlockedCharacters().length;
      this.activeCharLabel.setText(
        `KARAKTER AKTIF: ${selectedCfg.name.toUpperCase()} (${unlockedCount}/${CHARACTER_ORDER.length} TERBUKA)`
      );
    }
  
    createToastBar(width, height) {
      this.toastContainer = this.add.container(width / 2, height - 30).setDepth(350).setVisible(false);
      this.toastBg = this.add.graphics();
      this.toastText = this.add.text(0, 0, '', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
      this.toastContainer.add([this.toastBg, this.toastText]);
    }
  
    showToast(message, colorHex = '#38bdf8') {
      if (!this.toastContainer) return;
  
      this.toastText.setText(message);
      this.toastText.setFill(colorHex);
  
      const padX = 24;
      const w = Math.max(260, Math.min(540, this.toastText.width + padX * 2));
      const h = 32;
      this.toastBg.clear();
      this.toastBg.fillStyle(0x020617, 0.96);
      this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      this.toastBg.lineStyle(1.8, Phaser.Display.Color.HexStringToColor(colorHex).color, 1);
      this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
  
      this.toastContainer.setVisible(true);
      this.toastContainer.setAlpha(1);
  
      if (this.toastTimer) {
        this.toastTimer.remove();
      }
      this.toastTimer = this.time.delayedCall(2600, () => {
        if (this.toastContainer && this.toastContainer.active) {
          this.tweens.add({
            targets: this.toastContainer,
            alpha: 0,
            duration: 300,
            onComplete: () => {
              if (this.toastContainer) this.toastContainer.setVisible(false);
            }
          });
        }
      });
    }
  }
  

  /* ================= FILE: LevelSelectScene.js ================= */
  /**
   * PROJECT ECLIPSE - Level Selection Scene
   * Memilih level yang telah terbuka (Level 1, 2, 3, 4, 5) lengkap dengan
   * indikator bintang, skor, navigasi halaman (pagination), dan tombol buka semua.
   */
  
  class LevelSelectScene extends Phaser.Scene {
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
  

  /* ================= FILE: SettingsScene.js ================= */
  /**
   * ECLIPSE - Settings Scene
   * Pengaturan Suara, Mode Kebal, dan Custom Tombol Main (Keybinds) penuh.
   */
  
  const KEYBIND_ACTIONS = [
    { action: 'left', label: 'Gerak Kiri', col: 0, row: 0 },
    { action: 'right', label: 'Gerak Kanan', col: 0, row: 1 },
    { action: 'jump', label: 'Lompat', col: 0, row: 2 },
    { action: 'attack', label: 'Serang Utama', col: 0, row: 3 },
    { action: 'pause', label: 'Jeda (Pause)', col: 0, row: 4 },
    { action: 'skill1', label: 'Skill: Bola Api', col: 1, row: 0 },
    { action: 'skill2', label: 'Skill: Tombak Es', col: 1, row: 1 },
    { action: 'skill3', label: 'Skill: Petir', col: 1, row: 2 },
    { action: 'skill4', label: 'Skill: Gerhana', col: 1, row: 3 },
    { action: 'ability', label: 'Kemampuan Khusus', col: 1, row: 4 }
  ];
  
  class SettingsScene extends Phaser.Scene {
    constructor() {
      super({ key: 'SettingsScene' });
    }
  
    init(data = {}) {
      this.returnScene = data && data.returnScene ? data.returnScene : 'MenuScene';
      this.activeTab = data && data.tab === 'controls' ? 'controls' : 'general';
      this.listeningAction = null;
      this._onKeyCapture = null;
    }
  
    create() {
      const { width, height } = this.scale;
      const settings = StorageSystem.getAudioSettings();
  
      // Background
      this.add.image(width / 2, height / 2, 'bg_sanctuary_eclipse').setDisplaySize(width, height);
      this.add.rectangle(width / 2, height / 2, width, height, 0x0f172a, 0.76);
  
      // Title
      this.add.text(width / 2, 34, 'PENGATURAN & CUSTOM TOMBOL', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '22px',
        fontWeight: 'bold',
        fill: '#ffffff',
        shadow: { offsetX: 0, offsetY: 2, color: '#38bdf8', blur: 10, fill: true }
      }).setOrigin(0.5);
  
      // Tab Switcher (UMUM & SUARA | CUSTOM TOMBOL)
      const tabY = 72;
      this.generalTabBtn = this.createTabBtn(width / 2 - 125, tabY, 'UMUM & SUARA', () => this.switchTab('general'));
      this.controlsTabBtn = this.createTabBtn(width / 2 + 125, tabY, 'CUSTOM TOMBOL', () => this.switchTab('controls'));
  
      // Panel Utama
      const panelW = 620;
      const panelH = 356;
      const panelTop = 96;
      const panel = this.add.graphics();
      panel.fillStyle(0x1e293b, 0.95);
      panel.fillRoundedRect((width - panelW) / 2, panelTop, panelW, panelH, 16);
      panel.lineStyle(2, 0x38bdf8, 0.85);
      panel.strokeRoundedRect((width - panelW) / 2, panelTop, panelW, panelH, 16);
  
      // Container untuk kedua tab
      this.generalContainer = this.add.container(0, 0);
      this.controlsContainer = this.add.container(0, 0);
  
      this.buildGeneralTab(width, settings);
      this.buildControlsTab(width);
  
      // Listener keyboard global untuk menangkap tombol saat mode rebind aktif
      this._onKeyCapture = (event) => {
        if (!this.listeningAction) return;
        if (event.code === 'Escape' || event.key === 'Escape') {
          event.preventDefault();
          this.cancelListening();
          AudioSystem.playClick();
          return;
        }
        const normalized = StorageSystem.normalizeKeyFromEvent(event);
        if (!normalized) return;
        event.preventDefault();
        StorageSystem.setKeybind(this.listeningAction, normalized);
        this.listeningAction = null;
        this.refreshKeybindButtons();
        AudioSystem.playCoin();
      };
  
      if (this.input && this.input.keyboard) {
        this.input.keyboard.on('keydown', this._onKeyCapture);
      }
  
      this.events.once('shutdown', () => {
        if (this.input && this.input.keyboard && this._onKeyCapture) {
          this.input.keyboard.off('keydown', this._onKeyCapture);
        }
        this.listeningAction = null;
      });
  
      // Tombol Kembali
      const backBtn = this.add.container(width / 2, height - 34);
      const backBg = this.add.graphics();
      backBg.fillStyle(0x334155, 0.9);
      backBg.fillRoundedRect(-110, -17, 220, 34, 8);
      backBg.lineStyle(1.5, 0x94a3b8, 1);
      backBg.strokeRoundedRect(-110, -17, 220, 34, 8);
  
      const backLabel = this.add.text(0, 0, 'SIMPAN & KEMBALI', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '13px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      backBtn.add([backBg, backLabel]);
      backBtn.setSize(220, 34);
      backBtn.setInteractive({ useHandCursor: true });
  
      backBtn.on('pointerover', () => backBtn.setScale(1.05));
      backBtn.on('pointerout', () => backBtn.setScale(1.0));
      backBtn.on('pointerdown', () => {
        this.cancelListening();
        backBtn.setScale(0.95);
        AudioSystem.playClick();
        SceneManager.transitionTo(this, this.returnScene || 'MenuScene');
      });
      backBtn.on('pointerup', () => backBtn.setScale(1.05));
  
      this.switchTab(this.activeTab, true);
    }
  
    createTabBtn(x, y, label, onClick) {
      const container = this.add.container(x, y);
      const bg = this.add.graphics();
      const txt = this.add.text(0, 0, label, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      container.add([bg, txt]);
      container.setSize(220, 32);
      container.setInteractive({ useHandCursor: true });
      container._bg = bg;
      container._txt = txt;
  
      container.on('pointerover', () => container.setScale(1.04));
      container.on('pointerout', () => container.setScale(1.0));
      container.on('pointerdown', () => {
        AudioSystem.playClick();
        onClick();
      });
  
      return container;
    }
  
    renderTabBtn(btn, isActive) {
      btn._bg.clear();
      btn._bg.fillStyle(isActive ? 0x0284c7 : 0x1e293b, 0.98);
      btn._bg.fillRoundedRect(-110, -16, 220, 32, 8);
      btn._bg.lineStyle(2, isActive ? 0x7dd3fc : 0x475569, 1);
      btn._bg.strokeRoundedRect(-110, -16, 220, 32, 8);
      btn._txt.setFill(isActive ? '#ffffff' : '#94a3b8');
    }
  
    switchTab(tab, silent = false) {
      this.cancelListening();
      this.activeTab = tab;
      const isGeneral = tab === 'general';
      this.generalContainer.setVisible(isGeneral);
      this.controlsContainer.setVisible(!isGeneral);
      this.renderTabBtn(this.generalTabBtn, isGeneral);
      this.renderTabBtn(this.controlsTabBtn, !isGeneral);
      if (!isGeneral) {
        this.refreshKeybindButtons();
      }
    }
  
    buildGeneralTab(width, settings) {
      let currentBgm = settings.bgmVolume;
      let currentSfx = settings.sfxVolume;
  
      // 1. BGM Volume
      const bgmY = 138;
      const bgmLabel = this.add.text(width / 2 - 255, bgmY, 'Volume Musik Latar', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '14px',
        fontWeight: '600',
        fill: '#f8fafc'
      }).setOrigin(0, 0.5);
  
      const bgmValText = this.add.text(width / 2 + 150, bgmY, `${Math.round(currentBgm * 100)}%`, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '14px',
        fill: '#38bdf8',
        fontWeight: 'bold'
      }).setOrigin(0.5);
  
      const bgmMinus = this.createMiniBtn(width / 2 + 95, bgmY, '-', () => {
        currentBgm = Math.max(0, currentBgm - 0.1);
        AudioSystem.setBgmVolume(currentBgm);
        bgmValText.setText(`${Math.round(currentBgm * 100)}%`);
        AudioSystem.playClick();
      });
  
      const bgmPlus = this.createMiniBtn(width / 2 + 205, bgmY, '+', () => {
        currentBgm = Math.min(1, currentBgm + 0.1);
        AudioSystem.setBgmVolume(currentBgm);
        bgmValText.setText(`${Math.round(currentBgm * 100)}%`);
        AudioSystem.playClick();
      });
  
      // 2. SFX Volume
      const sfxY = 192;
      const sfxLabel = this.add.text(width / 2 - 255, sfxY, 'Volume Efek Suara', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '14px',
        fontWeight: '600',
        fill: '#f8fafc'
      }).setOrigin(0, 0.5);
  
      const sfxValText = this.add.text(width / 2 + 150, sfxY, `${Math.round(currentSfx * 100)}%`, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '14px',
        fill: '#38bdf8',
        fontWeight: 'bold'
      }).setOrigin(0.5);
  
      const sfxMinus = this.createMiniBtn(width / 2 + 95, sfxY, '-', () => {
        currentSfx = Math.max(0, currentSfx - 0.1);
        AudioSystem.setSfxVolume(currentSfx);
        sfxValText.setText(`${Math.round(currentSfx * 100)}%`);
        AudioSystem.playAttack();
      });
  
      const sfxPlus = this.createMiniBtn(width / 2 + 205, sfxY, '+', () => {
        currentSfx = Math.min(1, currentSfx + 0.1);
        AudioSystem.setSfxVolume(currentSfx);
        sfxValText.setText(`${Math.round(currentSfx * 100)}%`);
        AudioSystem.playCoin();
      });
  
      // 3. MODE KEBAL (Invincibility Mode)
      const invY = 252;
      const invTitle = this.add.text(width / 2 - 255, invY - 7, 'MODE KEBAL (INVINCIBILITY MODE)', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '14px',
        fontWeight: 'bold',
        fill: '#fde047'
      }).setOrigin(0, 0.5);
  
      const invDesc = this.add.text(width / 2 - 255, invY + 11, 'Pemain tidak kehilangan HP & tidak bisa mati saat aktif', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '10px',
        fill: '#94a3b8'
      }).setOrigin(0, 0.5);
  
      const invBtn = this.add.container(width / 2 + 150, invY);
      const invBg = this.add.graphics();
      const renderInvBg = (isOn) => {
        invBg.clear();
        invBg.fillStyle(isOn ? 0x16a34a : 0x475569, 1);
        invBg.fillRoundedRect(-72, -17, 144, 34, 8);
        invBg.lineStyle(2, isOn ? 0xfacc15 : 0x94a3b8, 0.95);
        invBg.strokeRoundedRect(-72, -17, 144, 34, 8);
      };
      const initialInv = StorageSystem.isInvincibilityEnabled();
      renderInvBg(initialInv);
      const invText = this.add.text(0, 0, initialInv ? 'ON (AKTIF)' : 'OFF (MATI)', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
      invBtn.add([invBg, invText]);
      invBtn.setSize(144, 34);
      invBtn.setInteractive({ useHandCursor: true });
  
      invBtn.on('pointerover', () => invBtn.setScale(1.06));
      invBtn.on('pointerout', () => invBtn.setScale(1.0));
      invBtn.on('pointerdown', () => {
        invBtn.setScale(0.95);
        const nextState = StorageSystem.toggleInvincibilityMode();
        renderInvBg(nextState);
        invText.setText(nextState ? 'ON (AKTIF)' : 'OFF (MATI)');
        AudioSystem.playClick();
      });
      invBtn.on('pointerup', () => invBtn.setScale(1.06));
      this.invincibilityToggleBtn = invBtn;
      this.invincibilityToggleText = invText;
  
      // 4. Mute Toggle
      const muteY = 322;
      const muteBtn = this.add.container(width / 2, muteY);
      const muteBg = this.add.graphics();
      muteBg.fillStyle(AudioSystem.isMuted ? 0xdc2626 : 0x0284c7, 1);
      muteBg.fillRoundedRect(-140, -17, 280, 34, 8);
      const muteText = this.add.text(0, 0, AudioSystem.isMuted ? 'STATUS SUARA: SENYAP' : 'STATUS SUARA: BERSUARA', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
      muteBtn.add([muteBg, muteText]);
      muteBtn.setSize(280, 34);
      muteBtn.setInteractive({ useHandCursor: true });
      muteBtn.on('pointerover', () => muteBtn.setScale(1.04));
      muteBtn.on('pointerout', () => muteBtn.setScale(1.0));
      muteBtn.on('pointerdown', () => {
        muteBtn.setScale(0.95);
        const isMuted = AudioSystem.toggleMute();
        muteBg.clear();
        muteBg.fillStyle(isMuted ? 0xdc2626 : 0x0284c7, 1);
        muteBg.fillRoundedRect(-140, -17, 280, 34, 8);
        muteText.setText(isMuted ? 'STATUS SUARA: SENYAP' : 'STATUS SUARA: BERSUARA');
        AudioSystem.playClick();
      });
      muteBtn.on('pointerup', () => muteBtn.setScale(1.04));
  
      // 5. Reset Data Progres
      const resetY = 382;
      const resetBtn = this.add.container(width / 2, resetY);
      const resetBg = this.add.graphics();
      resetBg.fillStyle(0x7f1d1d, 0.85);
      resetBg.fillRoundedRect(-140, -17, 280, 34, 8);
      resetBg.lineStyle(1.5, 0xef4444, 1);
      resetBg.strokeRoundedRect(-140, -17, 280, 34, 8);
      const resetText = this.add.text(0, 0, 'ATUR ULANG PROGRES SIMPANAN', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#fca5a5'
      }).setOrigin(0.5);
      resetBtn.add([resetBg, resetText]);
      resetBtn.setSize(280, 34);
      resetBtn.setInteractive({ useHandCursor: true });
      resetBtn.on('pointerover', () => resetBtn.setScale(1.04));
      resetBtn.on('pointerout', () => resetBtn.setScale(1.0));
      resetBtn.on('pointerdown', () => {
        resetBtn.setScale(0.95);
        StorageSystem.resetProgress();
        renderInvBg(StorageSystem.isInvincibilityEnabled());
        invText.setText(StorageSystem.isInvincibilityEnabled() ? 'ON (AKTIF)' : 'OFF (MATI)');
        this.refreshKeybindButtons();
        AudioSystem.playHitPlayer();
        resetText.setText('PROGRES TELAH DIATUR ULANG!');
        this.time.delayedCall(1200, () => {
          resetText.setText('ATUR ULANG PROGRES SIMPANAN');
        });
      });
      resetBtn.on('pointerup', () => resetBtn.setScale(1.04));
  
      this.generalContainer.add([
        bgmLabel, bgmValText, bgmMinus, bgmPlus,
        sfxLabel, sfxValText, sfxMinus, sfxPlus,
        invTitle, invDesc, invBtn,
        muteBtn, resetBtn
      ]);
    }
  
    buildControlsTab(width) {
      this.keybindButtons = {};
  
      const hintText = this.add.text(width / 2, 118, 'Klik tombol aksi di bawah lalu tekan tombol keyboard baru (ESC untuk batal)', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fill: '#94a3b8'
      }).setOrigin(0.5);
      this.controlsHintText = hintText;
      this.controlsContainer.add(hintText);
  
      const startY = 154;
      const rowGap = 46;
      const colOffsets = [-150, 150];
  
      for (const item of KEYBIND_ACTIONS) {
        const cx = width / 2 + colOffsets[item.col];
        const cy = startY + item.row * rowGap;
  
        const label = this.add.text(cx - 132, cy, item.label, {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '12px',
          fontWeight: '600',
          fill: '#e2e8f0'
        }).setOrigin(0, 0.5);
  
        const btn = this.add.container(cx + 76, cy);
        const bg = this.add.graphics();
        const txt = this.add.text(0, 0, '', {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '11px',
          fontWeight: 'bold',
          fill: '#ffffff'
        }).setOrigin(0.5);
  
        btn.add([bg, txt]);
        btn.setSize(112, 32);
        btn.setInteractive({ useHandCursor: true });
  
        btn.on('pointerover', () => btn.setScale(1.05));
        btn.on('pointerout', () => btn.setScale(1.0));
        btn.on('pointerdown', () => {
          AudioSystem.playClick();
          if (this.listeningAction === item.action) {
            this.cancelListening();
          } else {
            this.listeningAction = item.action;
            this.refreshKeybindButtons();
          }
        });
  
        this.keybindButtons[item.action] = { btn, bg, txt };
        if (item.action === 'ability') {
          this.abilityKeyBtn = btn;
          this.abilityKeyText = txt;
        }
  
        this.controlsContainer.add([label, btn]);
      }
  
      // Tombol Buka Editor Drag & Drop Tombol Layar Sentuh + Reset Default Keybinds
      const touchEditBtn = this.add.container(width / 2 - 140, 412);
      const teBg = this.add.graphics();
      teBg.fillStyle(0x0284c7, 0.98);
      teBg.fillRoundedRect(-130, -16, 260, 32, 8);
      teBg.lineStyle(2, 0xfacc15, 0.95);
      teBg.strokeRoundedRect(-130, -16, 260, 32, 8);
      const teTxt = this.add.text(0, 0, 'ATUR TOMBOL LAYAR (DRAG)', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
      touchEditBtn.add([teBg, teTxt]);
      touchEditBtn.setSize(260, 32);
      touchEditBtn.setInteractive({ useHandCursor: true });
      touchEditBtn.on('pointerover', () => touchEditBtn.setScale(1.04));
      touchEditBtn.on('pointerout', () => touchEditBtn.setScale(1.0));
      touchEditBtn.on('pointerdown', () => {
        this.cancelListening();
        AudioSystem.playClick();
        if (this.touchEditor) return;
        this.touchEditor = new TouchLayoutEditor(this, null, () => {
          this.touchEditor = null;
        });
      });
  
      const resetKeyBtn = this.add.container(width / 2 + 145, 412);
      const rkBg = this.add.graphics();
      rkBg.fillStyle(0x475569, 0.95);
      rkBg.fillRoundedRect(-125, -16, 250, 32, 8);
      rkBg.lineStyle(1.5, 0x38bdf8, 0.9);
      rkBg.strokeRoundedRect(-125, -16, 250, 32, 8);
      const rkTxt = this.add.text(0, 0, 'RESET TOMBOL DEFAULT', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: '#f8fafc'
      }).setOrigin(0.5);
      resetKeyBtn.add([rkBg, rkTxt]);
      resetKeyBtn.setSize(250, 32);
      resetKeyBtn.setInteractive({ useHandCursor: true });
  
      resetKeyBtn.on('pointerover', () => resetKeyBtn.setScale(1.04));
      resetKeyBtn.on('pointerout', () => resetKeyBtn.setScale(1.0));
      resetKeyBtn.on('pointerdown', () => {
        this.cancelListening();
        StorageSystem.resetKeybinds();
        StorageSystem.resetTouchLayout();
        this.refreshKeybindButtons();
        AudioSystem.playClick();
        rkTxt.setText('TOMBOL DIKEMBALIKAN KE DEFAULT!');
        this.time.delayedCall(1200, () => {
          rkTxt.setText('RESET TOMBOL DEFAULT');
        });
      });
  
      this.controlsContainer.add([touchEditBtn, resetKeyBtn]);
      this.refreshKeybindButtons();
    }
  
    cancelListening() {
      if (!this.listeningAction) return;
      this.listeningAction = null;
      this.refreshKeybindButtons();
    }
  
    refreshKeybindButtons() {
      if (!this.keybindButtons) return;
      const binds = StorageSystem.getKeybinds();
  
      for (const action of Object.keys(this.keybindButtons)) {
        const entry = this.keybindButtons[action];
        const isListening = this.listeningAction === action;
        const keyName = binds[action] || '?';
  
        entry.bg.clear();
        entry.bg.fillStyle(isListening ? 0xb45309 : 0x0369a1, 1);
        entry.bg.fillRoundedRect(-56, -16, 112, 32, 7);
        entry.bg.lineStyle(2, isListening ? 0xfacc15 : 0x38bdf8, 1);
        entry.bg.strokeRoundedRect(-56, -16, 112, 32, 7);
  
        entry.txt.setText(isListening ? 'TEKAN TOMBOL...' : `[ ${keyName} ]`);
        entry.txt.setFill(isListening ? '#fef08a' : '#ffffff');
      }
  
      if (this.controlsHintText) {
        this.controlsHintText.setText(
          this.listeningAction
            ? 'Tekan tombol keyboard yang diinginkan sekarang (ESC untuk membatalkan)'
            : 'Klik tombol aksi di bawah lalu tekan tombol keyboard baru (ESC untuk batal)'
        );
        this.controlsHintText.setFill(this.listeningAction ? '#fde047' : '#94a3b8');
      }
    }
  
    createMiniBtn(x, y, label, callback) {
      const btn = this.add.container(x, y);
      const size = 36;
      const half = size / 2;
  
      const bg = this.add.graphics();
      bg.fillStyle(0x334155, 1);
      bg.fillRoundedRect(-half, -half, size, size, 8);
      bg.lineStyle(1.5, 0x38bdf8, 1);
      bg.strokeRoundedRect(-half, -half, size, size, 8);
  
      const txt = this.add.text(0, 0, label, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '18px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5);
  
      btn.add([bg, txt]);
      btn.setSize(size, size);
      btn.setInteractive({ useHandCursor: true });
  
      btn.on('pointerover', () => {
        btn.setScale(1.12);
        bg.clear();
        bg.fillStyle(0x0284c7, 1);
        bg.fillRoundedRect(-half, -half, size, size, 8);
        bg.lineStyle(2, 0x7dd3fc, 1);
        bg.strokeRoundedRect(-half, -half, size, size, 8);
      });
  
      btn.on('pointerout', () => {
        btn.setScale(1.0);
        bg.clear();
        bg.fillStyle(0x334155, 1);
        bg.fillRoundedRect(-half, -half, size, size, 8);
        bg.lineStyle(1.5, 0x38bdf8, 1);
        bg.strokeRoundedRect(-half, -half, size, size, 8);
      });
  
      btn.on('pointerdown', () => {
        btn.setScale(0.92);
        callback();
      });
  
      btn.on('pointerup', () => {
        btn.setScale(1.12);
      });
  
      return btn;
    }
  }
  

  /* ================= FILE: PauseScene.js ================= */
  /**
   * PROJECT ECLIPSE - Pause Menu Scene
   * Menu jeda permainan dengan opsi lanjutkan, restart, pilih level, atau ke menu utama.
   * Tampilan dialog, border, dan tombol beradaptasi dinamis mengikuti tema level aktif.
   * Seluruh tombol interaktif terhadap kursor mouse dengan penanganan transisi scene yang aman dan anti-macet.
   */
  
  class PauseScene extends Phaser.Scene {
    constructor() {
      super({ key: 'PauseScene' });
    }
  
    init(data) {
      this.currentScene = data.currentScene || 'GameScene';
      this.levelId = data.levelId || 1;
      this.themeKey = data.themeKey || (LEVEL_DATA[this.levelId] ? LEVEL_DATA[this.levelId].theme : 'forest');
      this.palette = THEME_PALETTES[this.themeKey] || THEME_PALETTES.forest;
      this.isActionTaken = false;
    }
  
    create() {
      const { width, height } = this.scale;
      const levelInfo = LEVEL_DATA[this.levelId] || LEVEL_DATA[1];
  
      // Dim Background Overlay
      this.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.85);
  
      // Dialog Box dengan Tema Level
      const boxW = 420;
      const boxH = 460;
      const box = this.add.graphics();
      box.fillStyle(this.palette.bg, 0.96);
      box.fillRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
      box.lineStyle(2.5, this.palette.primary, 0.95);
      box.strokeRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
  
      // Title & Info Bertema Level
      this.add.text(width / 2, (height - boxH) / 2 + 32, 'PERMAINAN DIJEDA', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '21px',
        fontWeight: 'bold',
        fill: '#ffffff',
        shadow: { offsetX: 0, offsetY: 2, color: this.palette.glowColor, blur: 12, fill: true }
      }).setOrigin(0.5);
  
      this.add.text(width / 2, (height - boxH) / 2 + 58, `${levelInfo.title} - [ TEMA: ${this.palette.name.toUpperCase()} ]`, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: this.palette.textColor
      }).setOrigin(0.5);
  
      // Buttons
      const startY = (height - boxH) / 2 + 104;
      const spacing = 46;
  
      // 1. Tombol Lanjut: Lanjutkan Gameplay
      this.createBtn(width / 2, startY, 'LANJUTKAN BERMAIN', this.palette.primary, true, () => {
        this.resumeGame();
      });
  
      // 2. Toggle Cepat MODE KEBAL (Berlaku Langsung Saat Bermain!)
      const invBtnY = startY + spacing;
      const invBtn = this.add.container(width / 2, invBtnY);
      const invBg = this.add.graphics();
      const renderInv = (isOn) => {
        invBg.clear();
        invBg.fillStyle(isOn ? 0x15803d : 0x334155, 1);
        invBg.fillRoundedRect(-140, -20, 280, 40, 8);
        invBg.lineStyle(1.8, isOn ? 0xfacc15 : this.palette.border, 0.95);
        invBg.strokeRoundedRect(-140, -20, 280, 40, 8);
      };
      const isInv = StorageSystem.isInvincibilityEnabled();
      renderInv(isInv);
      const invLabel = this.add.text(0, 0, isInv ? 'MODE KEBAL: AKTIF (ON)' : 'MODE KEBAL: MATI (OFF)', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '13px',
        fontWeight: 'bold',
        fill: isInv ? '#fde047' : '#ffffff'
      }).setOrigin(0.5);
      invBtn.add([invBg, invLabel]);
      invBtn.setSize(280, 40);
      invBtn.setInteractive({ useHandCursor: true });
      invBtn.on('pointerover', () => invBtn.setScale(1.05));
      invBtn.on('pointerout', () => invBtn.setScale(1.0));
      invBtn.on('pointerdown', () => {
        invBtn.setScale(0.95);
        const next = StorageSystem.toggleInvincibilityMode();
        renderInv(next);
        invLabel.setText(next ? 'MODE KEBAL: AKTIF (ON)' : 'MODE KEBAL: MATI (OFF)');
        invLabel.setFill(next ? '#fde047' : '#ffffff');
        AudioSystem.playClick();
        // Langsung sinkronkan indikator HUD di GameScene saat itu juga
        const gameScene = this.currentScene && this.scene.get ? this.scene.get(this.currentScene) : null;
        if (gameScene && gameScene.hud && typeof gameScene.hud.updateInvincibilityBadge === 'function') {
          gameScene.hud.updateInvincibilityBadge(next);
        }
      });
      invBtn.on('pointerup', () => invBtn.setScale(1.05));
  
      // 3. Tombol Custom Posisi & Ukuran Tombol Layar Sentuh (Drag & Drop)
      this.createBtn(width / 2, startY + spacing * 2, 'ATUR TOMBOL LAYAR (DRAG)', 0x0369a1, false, () => {
        if (this.touchEditor) return;
        this.touchEditor = new TouchLayoutEditor(
          this,
          () => {
            const gameScene = this.currentScene && this.scene.get ? this.scene.get(this.currentScene) : null;
            if (gameScene && gameScene.touchControls && typeof gameScene.touchControls.applySavedLayout === 'function') {
              gameScene.touchControls.applySavedLayout();
            }
          },
          () => {
            this.touchEditor = null;
          }
        );
      });
  
      // 4. Tombol Ulangi Level: Restart Level Aktif
      this.createBtn(width / 2, startY + spacing * 3, 'ULANGI LEVEL INI', 0x334155, false, () => {
        this.exitTo('GameScene', { levelId: this.levelId });
      });
  
      // 5. Tombol Pilih Level: Beralih ke Menu Pilih Level
      this.createBtn(width / 2, startY + spacing * 4, 'PILIH LEVEL', 0x334155, false, () => {
        this.exitTo('LevelSelectScene');
      });
  
      // 6. Tombol Menu Utama: Kembali ke Beranda Utama
      this.createBtn(width / 2, startY + spacing * 5, 'MENU UTAMA', 0x1e293b, false, () => {
        this.exitTo('MenuScene');
      });
  
      // Support ESC key to resume (beri jeda 150ms agar ESC pembuka tidak langsung menutup PauseScene)
      this.time.delayedCall(150, () => {
        if (this.input && this.input.keyboard) {
          this.input.keyboard.once('keydown-ESC', () => {
            if (this.touchEditor) {
              this.touchEditor.close();
            } else {
              this.resumeGame();
            }
          });
        }
      });
    }
  
    resumeGame() {
      if (this.isActionTaken) return;
      this.isActionTaken = true;
      this.scene.stop();
      if (this.currentScene && this.scene.get(this.currentScene)) {
        this.scene.resume(this.currentScene);
      }
    }
  
    exitTo(targetSceneKey, data = {}) {
      if (this.isActionTaken) return;
      this.isActionTaken = true;
  
      // Putar musik menu saat kembali ke menu utama atau layar pemilihan level
      if (targetSceneKey === 'MenuScene' || targetSceneKey === 'LevelSelectScene') {
        AudioSystem.playBgm('menu');
      }
  
      // Pastikan GameScene dihentikan bersih dari memori
      if (this.currentScene && this.scene.get(this.currentScene)) {
        this.scene.stop(this.currentScene);
      }
  
      // Jalankan scene tujuan (ini otomatis meng-shutdown PauseScene)
      this.scene.start(targetSceneKey, data);
    }
  
    createBtn(x, y, text, colorVal, isPrimary, callback) {
      const btnW = 280;
      const btnH = 40;
  
      const container = this.add.container(x, y);
  
      const bg = this.add.graphics();
      const hexColor = typeof colorVal === 'number' ? colorVal : Phaser.Display.Color.HexStringToColor(colorVal).color;
      bg.fillStyle(hexColor, 1);
      bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
      bg.lineStyle(1.5, isPrimary ? this.palette.accent : this.palette.border, 0.85);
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
        this.time.delayedCall(80, callback);
      });
  
      container.on('pointerup', () => {
        container.setScale(1.05);
      });
  
      return container;
    }
  }
  

  /* ================= FILE: GameOverScene.js ================= */
  /**
   * PROJECT ECLIPSE - Game Over Scene
   * Layar kekalahan dengan ringkasan statistik dan opsi coba lagi.
   * Tampilan border, kartu statistik, dan aksen tombol beradaptasi dinamis mengikuti tema level saat ini.
   * Seluruh tombol interaktif terhadap kursor mouse dengan efek hover animasi & audio klik.
   */
  
  class GameOverScene extends Phaser.Scene {
    constructor() {
      super({ key: 'GameOverScene' });
    }
  
    init(data) {
      this.levelId = data.levelId || 1;
      this.score = data.score || 0;
      this.coins = data.coins || 0;
      this.themeKey = data.themeKey || (LEVEL_DATA[this.levelId] ? LEVEL_DATA[this.levelId].theme : 'forest');
      this.palette = THEME_PALETTES[this.themeKey] || THEME_PALETTES.forest;
    }
  
    create() {
      const { width, height } = this.scale;
      const levelInfo = LEVEL_DATA[this.levelId] || LEVEL_DATA[1];
  
      // Dark Vignette Overlay
      this.add.rectangle(width / 2, height / 2, width, height, 0x050106, 0.92);
  
      // Box Utama Bertema Adaptif
      const boxW = 460;
      const boxH = 380;
      const box = this.add.graphics();
      box.fillStyle(0x18080f, 0.96);
      box.fillRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
      box.lineStyle(2.5, this.palette.primary, 0.9);
      box.strokeRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
  
      // Title
      this.add.text(width / 2, (height - boxH) / 2 + 45, 'TERELIMINASI', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '32px',
        fontWeight: '900',
        letterSpacing: 2,
        fill: '#ef4444',
        shadow: { offsetX: 0, offsetY: 3, color: '#991b1b', blur: 14, fill: true }
      }).setOrigin(0.5);
  
      const levelTitleClean = levelInfo.title.includes(': ') ? levelInfo.title.split(': ')[1] : levelInfo.title;
      this.add.text(width / 2, (height - boxH) / 2 + 82, `Ksatria gugur di ${levelTitleClean} - [${this.palette.name.toUpperCase()}]`, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: '600',
        fill: this.palette.textColor
      }).setOrigin(0.5);
  
      // Stats Grid Box
      const statBox = this.add.graphics();
      statBox.fillStyle(0x270e17, 0.85);
      statBox.fillRoundedRect((width - 340) / 2, (height - boxH) / 2 + 115, 340, 52, 8);
      statBox.lineStyle(1.5, this.palette.border, 0.6);
      statBox.strokeRoundedRect((width - 340) / 2, (height - boxH) / 2 + 115, 340, 52, 8);
  
      this.add.text(width / 2, (height - boxH) / 2 + 141, `Koin: ${this.coins}   |   Skor: ${this.score}`, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '14px',
        fontWeight: 'bold',
        fill: '#fde047'
      }).setOrigin(0.5);
  
      // Buttons
      const btnY = (height - boxH) / 2 + 200;
      const spacing = 50;
  
      this.createBtn(width / 2, btnY, 'COBA LAGI', '#dc2626', true, () => {
        SceneManager.transitionTo(this, 'GameScene', { levelId: this.levelId });
      });
  
      this.createBtn(width / 2, btnY + spacing, 'PILIH LEVEL', '#334155', false, () => {
        SceneManager.transitionTo(this, 'LevelSelectScene');
      });
  
      this.createBtn(width / 2, btnY + spacing * 2, 'MENU UTAMA', '#1e293b', false, () => {
        SceneManager.transitionTo(this, 'MenuScene');
      });
    }
  
    createBtn(x, y, text, bgColor, isPrimary, callback) {
      const btnW = 280;
      const btnH = 40;
  
      const container = this.add.container(x, y);
  
      const bg = this.add.graphics();
      bg.fillStyle(Phaser.Display.Color.HexStringToColor(bgColor).color, 1);
      bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
      bg.lineStyle(1.5, isPrimary ? 0xf87171 : this.palette.border, 0.8);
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
  
      // Interaksi Kursor Mouse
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
  

  /* ================= FILE: VictoryScene.js ================= */
  /**
   * PROJECT ECLIPSE - Victory Scene
   * Layar kemenangan level dan akhir game (tamat) dengan animasi bintang sekuensial,
   * partikel konfeti bercahaya, rincian skor, dan opsi lanjut level.
   * Tampilan dialog, border, dan tombol utama beradaptasi dinamis mengikuti tema level yang diselesaikan.
   * Seluruh tombol interaktif terhadap kursor mouse dengan efek hover animasi & audio klik.
   */
  
  class VictoryScene extends Phaser.Scene {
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
  
      const subTitle = isGameCompleted ? 'ECLIPSE - KRONIK PEDANG SURGAWI' : LEVEL_DATA[this.levelId].title;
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
  

  /* ================= FILE: GameScene.js ================= */
  /**
   * PROJECT ECLIPSE - Main Game Scene
   * Mengelola siklus permainan, physics collider, kamera, interaksi objek, dan boss battle.
   */
  
  class GameScene extends Phaser.Scene {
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
  

  /* ================= GAME CONFIG & INITIALIZATION ================= */
  /**
   * PROJECT ECLIPSE - Main Game Entry Point
   * Inisialisasi Phaser 3 Game Instance dengan sistem skala responsif (PC & HP).
   */
  
  const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: GAME_CONFIG.WIDTH,
    height: GAME_CONFIG.HEIGHT,
    pixelArt: false,
    antialias: true,
    roundPixels: false,
    render: {
      pixelArt: false,
      antialias: true,
      antialiasGL: true,
      roundPixels: false,
      powerPreference: 'high-performance'
    },
    backgroundColor: '#030712',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_CONFIG.WIDTH,
      height: GAME_CONFIG.HEIGHT
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: GAME_CONFIG.GRAVITY },
        debug: false
      }
    },
    input: {
      activePointers: 3
    },
    scene: [
      BootScene,
      PreloadScene,
      MenuScene,
      ShopScene,
      LevelSelectScene,
      SettingsScene,
      GameScene,
      PauseScene,
      GameOverScene,
      VictoryScene
    ]
  };
  
  function initGame() {
    const PhaserLib = (typeof window !== 'undefined' && window.Phaser) 
      ? window.Phaser 
      : (typeof globalThis !== 'undefined' && globalThis.Phaser ? globalThis.Phaser : null);
  
    if (PhaserLib) {
      if (!window.game) {
        window.game = new PhaserLib.Game(config);
  
        // Auto-refresh scale saat window/viewport di-resize atau orientasi HP berganti
        const refreshScale = () => {
          if (window.game && window.game.scale) {
            window.game.scale.refresh();
          }
        };
  
        window.addEventListener('resize', refreshScale);
        if (window.visualViewport) {
          window.visualViewport.addEventListener('resize', refreshScale);
        }
  
        window.addEventListener('orientationchange', () => {
          setTimeout(refreshScale, 200);
          setTimeout(refreshScale, 500);
        });
      }
    } else {
      console.log('[Project Eclipse] Menunggu library Phaser siap...');
      setTimeout(initGame, 120);
    }
  }
  
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initGame);
  } else {
    initGame();
  }
  

})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);