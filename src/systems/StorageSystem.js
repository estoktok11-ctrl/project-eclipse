/**
 * PROJECT ECLIPSE - LocalStorage Manager
 * Mengatur penyimpanan progres level, skor, saldo koin, status karakter terbuka,
 * karakter terpilih, hadiah level/bos satu kali, dan preferensi pengaturan.
 * Kompatibel penuh dengan data simpanan versi sebelumnya tanpa mereset progres pemain.
 */
import { GAME_CONFIG } from '../config/constants.js';
import {
  CHARACTER_CONFIG,
  DEFAULT_CHARACTER_ID,
  LEVEL_COMPLETION_REWARDS,
  BOSS_FIRST_CLEAR_REWARDS
} from '../config/characterConfig.js';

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

export const StorageSystem = new StorageManager();
