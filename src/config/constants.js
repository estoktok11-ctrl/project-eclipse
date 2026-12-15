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

export const GAME_CONFIG = {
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

export const PLAYER_STATS = {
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

export const LEVEL_DATA = {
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

export const THEME_PALETTES = {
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
