/**
 * PROJECT ECLIPSE - Virtual Touchscreen & Cursor Controls
 * Menyediakan tombol D-pad (Kiri, Kanan) dan tombol aksi (Jump, Attack) yang dapat
 * dipencet baik menggunakan layar sentuh (touchscreen) maupun kursor mouse (click & hover).
 * Tampilan tombol secara dinamis menyesuaikan tema map masing-masing level (forest, dungeon, sanctuary, volcano, celestial).
 */
import Phaser from '../lib/phaser.js';
import { THEME_PALETTES } from '../config/constants.js';

export class TouchControls {
  constructor(scene, themeKey = 'forest') {
    this.scene = scene;
    this.theme = THEME_PALETTES[themeKey] || THEME_PALETTES.forest;
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(150);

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

    // Deteksi apakah perangkat mendukung sentuhan
    this.isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth < 1024;

    this.createControls();

    // Aktifkan multi-touch (mendukung hingga 4 jari bersamaan)
    if (this.scene.input) {
      this.scene.input.addPointer(3);
    }
  }

  createControls() {
    const { width, height } = this.scene.scale;

    // --- Sisi Kiri: D-Pad Kiri & Kanan ---
    const dpadY = height - 60;
    const leftX = 65;
    const rightX = 145;

    this.btnLeft = this.createButton(leftX, dpadY, 'ui_touch_left', 58, this.theme.border, (down) => {
      this.state.left = down;
    });

    this.btnRight = this.createButton(rightX, dpadY, 'ui_touch_right', 58, this.theme.border, (down) => {
      this.state.right = down;
    });

    // --- Sisi Kanan: Attack & Jump ---
    const attackX = width - 135;
    const attackY = height - 55;
    const jumpX = width - 60;
    const jumpY = height - 85;

    this.btnAttack = this.createButton(attackX, attackY, 'ui_touch_attack', 62, this.theme.accent, (down) => {
      if (down && !this.state.attack) {
        this.state.attackJustPressed = true;
      }
      this.state.attack = down;
    });

    this.btnJump = this.createButton(jumpX, jumpY, 'ui_touch_jump', 64, this.theme.primary, (down) => {
      if (down && !this.state.jump) {
        this.state.jumpJustPressed = true;
      }
      this.state.jump = down;
    });

    // --- 4 Tombol Skill Sihir (Tata letak ergonomis melengkung di sisi kanan) ---
    // Q: Bola Api
    this.btnSkill1 = this.createSkillButton(width - 205, height - 55, 'ui_skill_fireball', 46, 'fireball', () => {
      this.state.skill1JustPressed = true;
    });

    // E: Tombak Es
    this.btnSkill2 = this.createSkillButton(width - 185, height - 120, 'ui_skill_ice_spear', 46, 'ice_spear', () => {
      this.state.skill2JustPressed = true;
    });

    // R: Sambaran Petir
    this.btnSkill3 = this.createSkillButton(width - 125, height - 135, 'ui_skill_thunder', 46, 'thunder_strike', () => {
      this.state.skill3JustPressed = true;
    });

    // F: Ledakan Gerhana (Ultimate)
    this.btnSkill4 = this.createSkillButton(width - 60, height - 155, 'ui_skill_eclipse', 48, 'eclipse_burst', () => {
      this.state.skill4JustPressed = true;
    });

    // --- Tombol Kemampuan Khusus Karakter (Mobile Multitouch - Hanya Tampil untuk Kemampuan Manual) ---
    this.btnAbility = this.createSkillButton(65, height - 135, 'ui_ability_arcane_overload', 50, 'character_ability', () => {
      this.state.abilityJustPressed = true;
    });
    this.btnAbility.setVisible(false);
    this.abilityRing = this.scene.add.graphics();
    this.btnAbility.add(this.abilityRing);

    this.skillButtons = [this.btnSkill1, this.btnSkill2, this.btnSkill3, this.btnSkill4];

    this.container.add([
      this.btnLeft, this.btnRight, this.btnAttack, this.btnJump,
      this.btnSkill1, this.btnSkill2, this.btnSkill3, this.btnSkill4,
      this.btnAbility
    ]);

    // Visibilitas default: selalu terlihat jelas di HP (0.95) maupun Desktop (0.85) untuk klik kursor mouse
    this.container.setAlpha(this.isTouchDevice ? 0.95 : 0.85);
  }

  createSkillButton(x, y, textureKey, size, skillId, onTrigger) {
    const btn = this.scene.add.container(x, y);

    const img = this.scene.add.image(0, 0, textureKey)
      .setDisplaySize(size, size)
      .setInteractive({
        useHandCursor: true,
        hitArea: new Phaser.Geom.Circle(size / 2, size / 2, (size / 2) * 1.25),
        hitAreaCallback: Phaser.Geom.Circle.Contains
      });

    // Overlay gelap saat cooldown
    const cdOverlay = this.scene.add.graphics();
    // Teks sisa detik cooldown
    const cdText = this.scene.add.text(0, 0, '', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fontWeight: '900',
      fill: '#fde047',
      stroke: '#0f172a',
      strokeThickness: 3
    }).setOrigin(0.5).setVisible(false);

    img.on('pointerover', () => {
      btn.setScale(1.1);
    });

    img.on('pointerout', () => {
      btn.setScale(1.0);
    });

    img.on('pointerdown', () => {
      btn.setScale(0.92);
      onTrigger();
    });

    img.on('pointerup', () => {
      btn.setScale(1.0);
    });

    btn.add([img, cdOverlay, cdText]);
    btn.size = size;
    btn.skillId = skillId;
    btn.img = img;
    btn.cdOverlay = cdOverlay;
    btn.cdText = cdText;

    return btn;
  }

  updateCooldowns(skillSystem) {
    if (!skillSystem || !this.skillButtons) return;

    for (const btn of this.skillButtons) {
      if (!btn || !btn.active) continue;
      const pct = skillSystem.getCooldownPercent(btn.skillId);
      const remainingSec = skillSystem.getRemainingSeconds(btn.skillId);

      btn.cdOverlay.clear();

      if (pct > 0) {
        // Efek dimming dan pie overlay saat cooldown
        btn.img.setAlpha(0.45);
        btn.cdOverlay.fillStyle(0x0f172a, 0.75);
        btn.cdOverlay.fillCircle(0, 0, btn.size / 2);

        btn.cdText.setVisible(true);
        btn.cdText.setText(remainingSec > 1 ? Math.ceil(remainingSec) + 's' : remainingSec.toFixed(1) + 's');
      } else {
        // Skill Siap Pakai
        btn.img.setAlpha(1.0);
        btn.cdText.setVisible(false);
      }
    }
  }

  /**
   * Konfigurasi tombol sentuh kemampuan khusus sesuai karakter aktif:
   * - Shadow Knight (otomatis): tombol disembunyikan (tidak perlu tombol manual).
   * - Arcane Mage / Inferno Blade / Celestial Reaper (manual): tombol ditampilkan dengan ikon unik.
   */
  configureCharacterAbility(abilitySystem) {
    if (!this.btnAbility || !abilitySystem) return;
    if (abilitySystem.isAutomatic()) {
      this.btnAbility.setVisible(false);
      return;
    }
    const status = abilitySystem.getStatus();
    if (this.btnAbility.img && typeof this.btnAbility.img.setTexture === 'function') {
      if (this.scene.textures && this.scene.textures.exists && this.scene.textures.exists(status.icon)) {
        this.btnAbility.img.setTexture(status.icon);
      }
    }
    this.btnAbility.setVisible(true);
    this.updateAbility(abilitySystem);
  }

  updateAbility(abilitySystem) {
    if (!this.btnAbility || !abilitySystem) return;
    if (abilitySystem.isAutomatic()) {
      this.btnAbility.setVisible(false);
      return;
    }
    const status = abilitySystem.getStatus();
    this.btnAbility.setVisible(true);
    this.btnAbility.cdOverlay.clear();
    if (this.abilityRing) this.abilityRing.clear();

    if (status.isActive) {
      this.btnAbility.img.setAlpha(1.0);
      if (this.abilityRing) {
        this.abilityRing.lineStyle(3, 0xfacc15, 1);
        this.abilityRing.strokeCircle(0, 0, this.btnAbility.size / 2 + 2);
      }
      this.btnAbility.cdText.setVisible(true);
      this.btnAbility.cdText.setText(status.activeRemainingSec.toFixed(1) + 'd');
    } else if (!status.isReady && status.cooldownRemainingMs > 0) {
      this.btnAbility.img.setAlpha(0.45);
      this.btnAbility.cdOverlay.fillStyle(0x0f172a, 0.76);
      this.btnAbility.cdOverlay.fillCircle(0, 0, this.btnAbility.size / 2);
      this.btnAbility.cdText.setVisible(true);
      this.btnAbility.cdText.setText(Math.ceil(status.cooldownRemainingSec) + 'd');
    } else {
      this.btnAbility.img.setAlpha(1.0);
      if (this.abilityRing) {
        this.abilityRing.lineStyle(2.2, status.color || 0x38bdf8, 0.95);
        this.abilityRing.strokeCircle(0, 0, this.btnAbility.size / 2 + 1);
      }
      this.btnAbility.cdText.setVisible(false);
    }
  }

  createButton(x, y, textureKey, size, tintColor, callback) {
    const btn = this.scene.add.image(x, y, textureKey)
      .setDisplaySize(size, size)
      .setTint(tintColor)
      .setInteractive({
        useHandCursor: true,
        // Area klik diperluas 25% agar mudah dipencet kursor atau jempol
        hitArea: new Phaser.Geom.Circle(size / 2, size / 2, (size / 2) * 1.25),
        hitAreaCallback: Phaser.Geom.Circle.Contains
      });

    // Efek Hover Kursor Mouse (Pointer Over)
    btn.on('pointerover', () => {
      btn.setScale(1.1);
      btn.setAlpha(1.0);
    });

    // Efek Kursor Keluar (Pointer Out)
    btn.on('pointerout', () => {
      btn.setScale(1.0);
      btn.setAlpha(this.isTouchDevice ? 0.95 : 0.85);
      callback(false);
    });

    // Tekan Tombol (Pointer Down)
    btn.on('pointerdown', () => {
      btn.setScale(0.92);
      btn.setAlpha(1.0);
      callback(true);
    });

    // Lepas Tombol (Pointer Up)
    btn.on('pointerup', () => {
      btn.setScale(1.0);
      btn.setAlpha(this.isTouchDevice ? 0.95 : 0.85);
      callback(false);
    });

    return btn;
  }

  /**
   * Cek apakah koordinat klik berada di area tombol kontrol sentuh/kursor
   * Digunakan oleh InputManager agar klik pada tombol tidak bertabrakan dengan klik serang bebas di layar
   */
  isPointerOnControl(px, py) {
    const buttons = [this.btnLeft, this.btnRight, this.btnAttack, this.btnJump];
    for (const b of buttons) {
      if (b && b.active) {
        const dist = Phaser.Math.Distance.Between(px, py, b.x, b.y);
        if (dist <= 48) return true;
      }
    }
    if (this.skillButtons) {
      for (const sb of this.skillButtons) {
        if (sb && sb.active) {
          const dist = Phaser.Math.Distance.Between(px, py, sb.x, sb.y);
          if (dist <= 36) return true;
        }
      }
    }
    if (this.btnAbility && this.btnAbility.active && this.btnAbility.visible) {
      const dist = Phaser.Math.Distance.Between(px, py, this.btnAbility.x, this.btnAbility.y);
      if (dist <= 38) return true;
    }
    return false;
  }

  getState() {
    const current = { ...this.state };
    // Reset justPressed flag setelah dibaca pada frame ini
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
    this.container.setVisible(visible);
  }
}
