/**
 * PROJECT ECLIPSE - Heads Up Display (HUD)
 * Menampilkan bar HP pemain (animasi halus), koin berputar, skor terinterpolasi,
 * nama level, tombol pause, dan Boss HP Bar bertema anime.
 */
import Phaser from '../lib/phaser.js';
import { THEME_PALETTES } from '../config/constants.js';
import { StorageSystem } from '../systems/StorageSystem.js';

export class HUD {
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
