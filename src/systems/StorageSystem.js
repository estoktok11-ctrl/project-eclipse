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
        abilityKey: 'C'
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
    const allowedAbilityKeys = ['C', 'V', 'X', 'T', 'SHIFT'];
    const rawAbilityKey = typeof rawSettings.abilityKey === 'string' ? rawSettings.abilityKey.toUpperCase() : 'C';
    const abilityKey = allowedAbilityKeys.includes(rawAbilityKey) ? rawAbilityKey : 'C';
    const settings = {
      bgmVolume: (Number.isFinite(bgmVol) && bgmVol >= 0 && bgmVol <= 1) ? bgmVol : defaults.settings.bgmVolume,
      sfxVolume: (Number.isFinite(sfxVol) && sfxVol >= 0 && sfxVol <= 1) ? sfxVol : defaults.settings.sfxVolume,
      muted: !!rawSettings.muted,
      touchControlsAlways: !!rawSettings.touchControlsAlways,
      invincibilityMode: !!rawSettings.invincibilityMode,
      abilityKey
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

  getAbilityKey() {
    const allowed = ['C', 'V', 'X', 'T', 'SHIFT'];
    const current = (this.cache && this.cache.settings && typeof this.cache.settings.abilityKey === 'string')
      ? this.cache.settings.abilityKey.toUpperCase()
      : 'C';
    return allowed.includes(current) ? current : 'C';
  }

  setAbilityKey(keyName) {
    const allowed = ['C', 'V', 'X', 'T', 'SHIFT'];
    const normalized = typeof keyName === 'string' ? keyName.toUpperCase() : 'C';
    const valid = allowed.includes(normalized) ? normalized : 'C';
    if (!this.cache.settings) {
      this.cache.settings = this.createDefaultData().settings;
    }
    this.cache.settings.abilityKey = valid;
    this.save();
    return valid;
  }

  cycleAbilityKey() {
    const allowed = ['C', 'V', 'X', 'T', 'SHIFT'];
    const current = this.getAbilityKey();
    const nextIdx = (allowed.indexOf(current) + 1) % allowed.length;
    return this.setAbilityKey(allowed[nextIdx]);
  }

  resetProgress() {
    this.cache = this.createDefaultData();
    this.save();
  }
}

export const StorageSystem = new StorageManager();
