/**
 * ECLIPSE - Settings Scene
 * Pengaturan Suara, Mode Kebal, dan Custom Tombol Main (Keybinds) penuh.
 */
import Phaser from '../lib/phaser.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SceneManager } from '../systems/SceneManager.js';
import { TouchLayoutEditor } from '../ui/TouchControls.js';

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

export class SettingsScene extends Phaser.Scene {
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
