/**
 * PROJECT ECLIPSE - Boot Scene
 * Menginisialisasi sistem aset, konfigurasi grafis, dan animasi.
 */
import Phaser from '../lib/phaser.js';
import { CHARACTER_CONFIG, CHARACTER_ORDER } from '../config/characterConfig.js';
import { AssetGenerator } from '../systems/AssetGenerator.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class BootScene extends Phaser.Scene {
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
