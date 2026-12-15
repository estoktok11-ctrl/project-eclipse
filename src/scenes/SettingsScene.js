/**
 * PROJECT ECLIPSE - Settings Scene
 * Pengaturan volume BGM, efek suara (SFX), mute, dan reset data penyimpanan.
 * Seluruh tombol interaktif terhadap kursor mouse dengan ukuran hit-area optimal (36x36) & efek hover visual.
 */
import Phaser from '../lib/phaser.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SceneManager } from '../systems/SceneManager.js';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SettingsScene' });
  }

  init(data = {}) {
    this.returnScene = data && data.returnScene ? data.returnScene : 'MenuScene';
  }

  create() {
    const { width, height } = this.scale;
    const settings = StorageSystem.getAudioSettings();

    // Background
    this.add.image(width / 2, height / 2, 'bg_sanctuary_eclipse').setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0x0f172a, 0.72);

    // Title
    this.add.text(width / 2, 46, 'PENGATURAN SUARA & PERMAINAN', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '24px',
      fontWeight: 'bold',
      fill: '#ffffff',
      shadow: { offsetX: 0, offsetY: 2, color: '#38bdf8', blur: 10, fill: true }
    }).setOrigin(0.5);

    const panelW = 540;
    const panelH = 384;
    const panelTop = 78;
    const panel = this.add.graphics();
    panel.fillStyle(0x1e293b, 0.95);
    panel.fillRoundedRect((width - panelW) / 2, panelTop, panelW, panelH, 16);
    panel.lineStyle(2, 0x38bdf8, 0.8);
    panel.strokeRoundedRect((width - panelW) / 2, panelTop, panelW, panelH, 16);

    let currentBgm = settings.bgmVolume;
    let currentSfx = settings.sfxVolume;

    // --- 1. BGM Volume Row ---
    const bgmY = 114;
    this.add.text(width / 2 - 220, bgmY, 'Volume Musik Latar', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fontWeight: '600',
      fill: '#f8fafc'
    }).setOrigin(0, 0.5);

    const bgmValText = this.add.text(width / 2 + 125, bgmY, `${Math.round(currentBgm * 100)}%`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fill: '#38bdf8',
      fontWeight: 'bold'
    }).setOrigin(0.5);

    this.createMiniBtn(width / 2 + 72, bgmY, '-', () => {
      currentBgm = Math.max(0, currentBgm - 0.1);
      AudioSystem.setBgmVolume(currentBgm);
      bgmValText.setText(`${Math.round(currentBgm * 100)}%`);
      AudioSystem.playClick();
    });

    this.createMiniBtn(width / 2 + 178, bgmY, '+', () => {
      currentBgm = Math.min(1, currentBgm + 0.1);
      AudioSystem.setBgmVolume(currentBgm);
      bgmValText.setText(`${Math.round(currentBgm * 100)}%`);
      AudioSystem.playClick();
    });

    // --- 2. SFX Volume Row ---
    const sfxY = 164;
    this.add.text(width / 2 - 220, sfxY, 'Volume Efek Suara', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fontWeight: '600',
      fill: '#f8fafc'
    }).setOrigin(0, 0.5);

    const sfxValText = this.add.text(width / 2 + 125, sfxY, `${Math.round(currentSfx * 100)}%`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fill: '#38bdf8',
      fontWeight: 'bold'
    }).setOrigin(0.5);

    this.createMiniBtn(width / 2 + 72, sfxY, '-', () => {
      currentSfx = Math.max(0, currentSfx - 0.1);
      AudioSystem.setSfxVolume(currentSfx);
      sfxValText.setText(`${Math.round(currentSfx * 100)}%`);
      AudioSystem.playAttack();
    });

    this.createMiniBtn(width / 2 + 178, sfxY, '+', () => {
      currentSfx = Math.min(1, currentSfx + 0.1);
      AudioSystem.setSfxVolume(currentSfx);
      sfxValText.setText(`${Math.round(currentSfx * 100)}%`);
      AudioSystem.playCoin();
    });

    // --- 3. INVINCIBILITY MODE (MODE KEBAL) Toggle ---
    const invY = 220;
    this.add.text(width / 2 - 220, invY - 7, 'MODE KEBAL (INVINCIBILITY MODE)', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fontWeight: 'bold',
      fill: '#fde047'
    }).setOrigin(0, 0.5);

    this.add.text(width / 2 - 220, invY + 11, 'Pemain tidak kehilangan HP & tidak bisa mati saat aktif', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '10px',
      fill: '#94a3b8'
    }).setOrigin(0, 0.5);

    const invBtn = this.add.container(width / 2 + 145, invY);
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

    // --- 4. Konfigurasi Tombol Kemampuan Khusus (PC) ---
    const keyY = 278;
    this.add.text(width / 2 - 220, keyY - 6, 'Tombol Kemampuan Khusus (PC)', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fontWeight: '600',
      fill: '#f8fafc'
    }).setOrigin(0, 0.5);

    this.add.text(width / 2 - 220, keyY + 11, 'Klik untuk mengganti tombol aktivasi (C / V / X / T / SHIFT)', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '10px',
      fill: '#94a3b8'
    }).setOrigin(0, 0.5);

    const keyBtn = this.add.container(width / 2 + 145, keyY);
    const keyBg = this.add.graphics();
    keyBg.fillStyle(0x0369a1, 1);
    keyBg.fillRoundedRect(-72, -17, 144, 34, 8);
    keyBg.lineStyle(1.5, 0x38bdf8, 0.95);
    keyBg.strokeRoundedRect(-72, -17, 144, 34, 8);
    const keyText = this.add.text(0, 0, `TOMBOL: [ ${StorageSystem.getAbilityKey()} ]`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);
    keyBtn.add([keyBg, keyText]);
    keyBtn.setSize(144, 34);
    keyBtn.setInteractive({ useHandCursor: true });

    keyBtn.on('pointerover', () => keyBtn.setScale(1.06));
    keyBtn.on('pointerout', () => keyBtn.setScale(1.0));
    keyBtn.on('pointerdown', () => {
      keyBtn.setScale(0.95);
      const nextKey = StorageSystem.cycleAbilityKey();
      keyText.setText(`TOMBOL: [ ${nextKey} ]`);
      AudioSystem.playClick();
    });
    keyBtn.on('pointerup', () => keyBtn.setScale(1.06));
    this.abilityKeyBtn = keyBtn;
    this.abilityKeyText = keyText;

    // --- 5. Mute Toggle ---
    const muteY = 338;
    const muteBtn = this.add.container(width / 2, muteY);
    const muteBg = this.add.graphics();
    muteBg.fillStyle(AudioSystem.isMuted ? 0xdc2626 : 0x0284c7, 1);
    muteBg.fillRoundedRect(-130, -17, 260, 34, 8);
    const muteText = this.add.text(0, 0, AudioSystem.isMuted ? 'STATUS SUARA: SENYAP' : 'STATUS SUARA: BERSUARA', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);
    muteBtn.add([muteBg, muteText]);
    muteBtn.setSize(260, 34);
    muteBtn.setInteractive({ useHandCursor: true });

    muteBtn.on('pointerover', () => muteBtn.setScale(1.05));
    muteBtn.on('pointerout', () => muteBtn.setScale(1.0));

    muteBtn.on('pointerdown', () => {
      muteBtn.setScale(0.95);
      const isMuted = AudioSystem.toggleMute();
      muteBg.clear();
      muteBg.fillStyle(isMuted ? 0xdc2626 : 0x0284c7, 1);
      muteBg.fillRoundedRect(-130, -17, 260, 34, 8);
      muteText.setText(isMuted ? 'STATUS SUARA: SENYAP' : 'STATUS SUARA: BERSUARA');
      AudioSystem.playClick();
    });
    muteBtn.on('pointerup', () => muteBtn.setScale(1.05));

    // --- 6. Reset Data Progres ---
    const resetY = 394;
    const resetBtn = this.add.container(width / 2, resetY);
    const resetBg = this.add.graphics();
    resetBg.fillStyle(0x7f1d1d, 0.85);
    resetBg.fillRoundedRect(-130, -17, 260, 34, 8);
    resetBg.lineStyle(1.5, 0xef4444, 1);
    resetBg.strokeRoundedRect(-130, -17, 260, 34, 8);
    const resetText = this.add.text(0, 0, 'ATUR ULANG PROGRES SIMPANAN', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#fca5a5'
    }).setOrigin(0.5);
    resetBtn.add([resetBg, resetText]);
    resetBtn.setSize(260, 34);
    resetBtn.setInteractive({ useHandCursor: true });

    resetBtn.on('pointerover', () => resetBtn.setScale(1.05));
    resetBtn.on('pointerout', () => resetBtn.setScale(1.0));

    resetBtn.on('pointerdown', () => {
      resetBtn.setScale(0.95);
      StorageSystem.resetProgress();
      renderInvBg(StorageSystem.isInvincibilityEnabled());
      invText.setText(StorageSystem.isInvincibilityEnabled() ? 'ON (AKTIF)' : 'OFF (MATI)');
      keyText.setText(`TOMBOL: [ ${StorageSystem.getAbilityKey()} ]`);
      AudioSystem.playHitPlayer();
      resetText.setText('PROGRES TELAH DIATUR ULANG!');
      this.time.delayedCall(1200, () => {
        resetText.setText('ATUR ULANG PROGRES SIMPANAN');
      });
    });
    resetBtn.on('pointerup', () => resetBtn.setScale(1.05));

    // --- 7. Tombol Kembali ---
    const backBtn = this.add.container(width / 2, height - 38);
    const backBg = this.add.graphics();
    backBg.fillStyle(0x334155, 0.85);
    backBg.fillRoundedRect(-100, -17, 200, 34, 8);
    backBg.lineStyle(1.5, 0x94a3b8, 1);
    backBg.strokeRoundedRect(-100, -17, 200, 34, 8);

    const backLabel = this.add.text(0, 0, 'SIMPAN & KEMBALI', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);

    backBtn.add([backBg, backLabel]);
    backBtn.setSize(200, 34);
    backBtn.setInteractive({ useHandCursor: true });

    backBtn.on('pointerover', () => backBtn.setScale(1.05));
    backBtn.on('pointerout', () => backBtn.setScale(1.0));

    backBtn.on('pointerdown', () => {
      backBtn.setScale(0.95);
      AudioSystem.playClick();
      SceneManager.transitionTo(this, this.returnScene || 'MenuScene');
    });
    backBtn.on('pointerup', () => backBtn.setScale(1.05));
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

    // Efek Hover Kursor Mouse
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
