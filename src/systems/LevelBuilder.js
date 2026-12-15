/**
 * PROJECT ECLIPSE - Level Builder System
 * Membangun arsitektur level 1 (Forest), 2 (Dungeon), 3 (Sanctuary),
 * 4 (Volcano), dan 5 (Celestial) dengan rute perjalanan panjang,
 * platform padat, rintangan dinamis, musuh, koin, checkpoint, dan boss.
 */
import Phaser from '../lib/phaser.js';
import { LEVEL_DATA } from '../config/constants.js';
import {
  ForestSlimeEnemy, GoblinArcherEnemy, ShadowWolfEnemy, AncientTreantBoss,
  SkeletonWarriorEnemy, PhantomWraithEnemy, CursedKnightEnemy, CursedGolemBoss,
  VoidStalkerEnemy, EclipseMageEnemy, AbyssKnightEnemy, EclipseGuardianBoss,
  MagmaSlimeEnemy, FireDrakeEnemy, AshReaperEnemy, InfernoTitanBoss,
  StarWispEnemy, VoidPhantomEnemy, AstralKnightEnemy, EclipseDeityBoss,
  FireImpEnemy, MagmaGolemEnemy, InfernoBoss,
  StarStalkerEnemy, CelestialOverlordBoss,
  FallingRockHazard, CosmicMeteorHazard
} from '../entities/Enemy.js';
import { Coin, Potion, Checkpoint, GoalPortal } from '../entities/Objects.js';

export class LevelBuilder {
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
