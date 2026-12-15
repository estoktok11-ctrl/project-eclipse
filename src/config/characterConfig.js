/**
 * PROJECT ECLIPSE - Playable Character Configuration & Coin Rewards
 * Mendefinisikan 4 karakter playable unik beserta statistik, harga, deskripsi,
 * tipe senjata, warna efek, dan konfigurasi hadiah koin level & bos.
 */

export const DEFAULT_CHARACTER_ID = 'shadow_knight';

export const CHARACTER_ORDER = [
  'shadow_knight',
  'arcane_mage',
  'inferno_blade',
  'celestial_reaper'
];

export const CHARACTER_CONFIG = {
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
export const LEVEL_COMPLETION_REWARDS = {
  1: 250,
  2: 350,
  3: 500,
  4: 650,
  5: 1000
};

// Hadiah Koin Satu Kali saat Mengalahkan Bos Pertama Kali
export const BOSS_FIRST_CLEAR_REWARDS = {
  1: 150,
  2: 200,
  3: 300,
  4: 400,
  5: 500
};

export function getCharacterConfig(charId) {
  return CHARACTER_CONFIG[charId] || CHARACTER_CONFIG[DEFAULT_CHARACTER_ID];
}
