/**
 * ECLIPSE - Virtual Touchscreen & Cursor Controls + Interactive Touch Layout Editor
 * Menyediakan tombol D-pad (Kiri, Kanan), aksi (Jump, Attack), 4 Skill Sihir, dan Kemampuan Karakter
 * yang posisinya, ukurannya, serta transparansinya dapat dikustomisasi (drag & drop) oleh pemain.
 */
import Phaser from '../lib/phaser.js';
import { THEME_PALETTES } from '../config/constants.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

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
    this.applySavedLayout();

    // Aktifkan multi-touch (mendukung hingga 4 jari bersamaan)
    if (this.scene.input) {
      this.scene.input.addPointer(3);
    }
  }

  static getDefaultPositions(width, height) {
    return {
      left: { x: 65, y: height - 60, size: 58, texture: 'ui_touch_left', label: 'KIRI' },
      right: { x: 145, y: height - 60, size: 58, texture: 'ui_touch_right', label: 'KANAN' },
      attack: { x: width - 135, y: height - 55, size: 62, texture: 'ui_touch_attack', label: 'SERANG' },
      jump: { x: width - 60, y: height - 85, size: 64, texture: 'ui_touch_jump', label: 'LOMPAT' },
      skill1: { x: width - 205, y: height - 55, size: 46, texture: 'ui_skill_fireball', label: 'BOLA API' },
      skill2: { x: width - 185, y: height - 120, size: 46, texture: 'ui_skill_ice_spear', label: 'TOMBAK ES' },
      skill3: { x: width - 125, y: height - 135, size: 46, texture: 'ui_skill_thunder', label: 'PETIR' },
      skill4: { x: width - 60, y: height - 155, size: 48, texture: 'ui_skill_eclipse', label: 'GERHANA' },
      ability: { x: 65, y: height - 135, size: 50, texture: 'ui_ability_arcane_overload', label: 'KEMAMPUAN' }
    };
  }

  createControls() {
    const { width, height } = this.scene.scale;
    const defs = TouchControls.getDefaultPositions(width, height);

    this.btnLeft = this.createButton(defs.left.x, defs.left.y, defs.left.texture, defs.left.size, this.theme.border, (down) => {
      this.state.left = down;
    });

    this.btnRight = this.createButton(defs.right.x, defs.right.y, defs.right.texture, defs.right.size, this.theme.border, (down) => {
      this.state.right = down;
    });

    this.btnAttack = this.createButton(defs.attack.x, defs.attack.y, defs.attack.texture, defs.attack.size, this.theme.accent, (down) => {
      if (down && !this.state.attack) {
        this.state.attackJustPressed = true;
      }
      this.state.attack = down;
    });

    this.btnJump = this.createButton(defs.jump.x, defs.jump.y, defs.jump.texture, defs.jump.size, this.theme.primary, (down) => {
      if (down && !this.state.jump) {
        this.state.jumpJustPressed = true;
      }
      this.state.jump = down;
    });

    this.btnSkill1 = this.createSkillButton(defs.skill1.x, defs.skill1.y, defs.skill1.texture, defs.skill1.size, 'fireball', () => {
      this.state.skill1JustPressed = true;
    });

    this.btnSkill2 = this.createSkillButton(defs.skill2.x, defs.skill2.y, defs.skill2.texture, defs.skill2.size, 'ice_spear', () => {
      this.state.skill2JustPressed = true;
    });

    this.btnSkill3 = this.createSkillButton(defs.skill3.x, defs.skill3.y, defs.skill3.texture, defs.skill3.size, 'thunder_strike', () => {
      this.state.skill3JustPressed = true;
    });

    this.btnSkill4 = this.createSkillButton(defs.skill4.x, defs.skill4.y, defs.skill4.texture, defs.skill4.size, 'eclipse_burst', () => {
      this.state.skill4JustPressed = true;
    });

    this.btnAbility = this.createSkillButton(defs.ability.x, defs.ability.y, defs.ability.texture, defs.ability.size, 'character_ability', () => {
      this.state.abilityJustPressed = true;
    });
    this.btnAbility.setVisible(false);
    this.abilityRing = this.scene.add.graphics();
    this.btnAbility.add(this.abilityRing);

    this.skillButtons = [this.btnSkill1, this.btnSkill2, this.btnSkill3, this.btnSkill4];

    this.buttonMap = {
      left: this.btnLeft,
      right: this.btnRight,
      attack: this.btnAttack,
      jump: this.btnJump,
      skill1: this.btnSkill1,
      skill2: this.btnSkill2,
      skill3: this.btnSkill3,
      skill4: this.btnSkill4,
      ability: this.btnAbility
    };

    this.container.add([
      this.btnLeft, this.btnRight, this.btnAttack, this.btnJump,
      this.btnSkill1, this.btnSkill2, this.btnSkill3, this.btnSkill4,
      this.btnAbility
    ]);

    this.container.setAlpha(this.isTouchDevice ? 0.95 : 0.85);
  }

  applySavedLayout() {
    if (!this.buttonMap) return;
    const { width, height } = this.scene.scale;
    const defs = TouchControls.getDefaultPositions(width, height);
    const saved = (StorageSystem && typeof StorageSystem.getTouchLayout === 'function')
      ? StorageSystem.getTouchLayout()
      : { opacity: this.isTouchDevice ? 0.95 : 0.85, buttons: {} };

    const opacity = typeof saved.opacity === 'number' ? saved.opacity : (this.isTouchDevice ? 0.95 : 0.85);
    this.container.setAlpha(opacity);

    for (const id of Object.keys(this.buttonMap)) {
      const btn = this.buttonMap[id];
      const def = defs[id];
      if (!btn || !def) continue;

      const custom = saved.buttons && saved.buttons[id] ? saved.buttons[id] : null;
      const targetX = custom ? Phaser.Math.Clamp(custom.x, 28, width - 28) : def.x;
      const targetY = custom ? Phaser.Math.Clamp(custom.y, 64, height - 28) : def.y;
      const targetScale = custom && typeof custom.scale === 'number' ? custom.scale : 1.0;

      btn.setPosition(targetX, targetY);
      btn.baseScale = targetScale;
      if (btn.isImageButton && btn.baseSize) {
        btn.setDisplaySize(btn.baseSize * targetScale, btn.baseSize * targetScale);
        btn.baseScaleX = btn.scaleX;
        btn.baseScaleY = btn.scaleY;
      } else {
        btn.setScale(targetScale);
      }
    }
  }

  createSkillButton(x, y, textureKey, size, skillId, onTrigger) {
    const btn = this.scene.add.container(x, y);
    btn.baseScale = 1.0;

    const img = this.scene.add.image(0, 0, textureKey)
      .setDisplaySize(size, size)
      .setInteractive({
        useHandCursor: true,
        hitArea: new Phaser.Geom.Circle(size / 2, size / 2, (size / 2) * 1.25),
        hitAreaCallback: Phaser.Geom.Circle.Contains
      });

    const cdOverlay = this.scene.add.graphics();
    const cdText = this.scene.add.text(0, 0, '', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fontWeight: '900',
      fill: '#fde047',
      stroke: '#0f172a',
      strokeThickness: 3
    }).setOrigin(0.5).setVisible(false);

    img.on('pointerover', () => {
      btn.setScale((btn.baseScale || 1.0) * 1.1);
    });

    img.on('pointerout', () => {
      btn.setScale(btn.baseScale || 1.0);
    });

    img.on('pointerdown', () => {
      btn.setScale((btn.baseScale || 1.0) * 0.92);
      onTrigger();
    });

    img.on('pointerup', () => {
      btn.setScale(btn.baseScale || 1.0);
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
        btn.img.setAlpha(0.45);
        btn.cdOverlay.fillStyle(0x0f172a, 0.75);
        btn.cdOverlay.fillCircle(0, 0, btn.size / 2);

        btn.cdText.setVisible(true);
        btn.cdText.setText(remainingSec > 1 ? Math.ceil(remainingSec) + 's' : remainingSec.toFixed(1) + 's');
      } else {
        btn.img.setAlpha(1.0);
        btn.cdText.setVisible(false);
      }
    }
  }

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
        hitArea: new Phaser.Geom.Circle(size / 2, size / 2, (size / 2) * 1.25),
        hitAreaCallback: Phaser.Geom.Circle.Contains
      });

    btn.isImageButton = true;
    btn.baseSize = size;
    btn.baseScale = 1.0;
    btn.baseScaleX = btn.scaleX;
    btn.baseScaleY = btn.scaleY;

    btn.on('pointerover', () => {
      btn.setScale((btn.baseScaleX || 1) * 1.1, (btn.baseScaleY || 1) * 1.1);
      btn.setAlpha(1.0);
    });

    btn.on('pointerout', () => {
      btn.setScale(btn.baseScaleX || 1, btn.baseScaleY || 1);
      btn.setAlpha(1.0);
      callback(false);
    });

    btn.on('pointerdown', () => {
      btn.setScale((btn.baseScaleX || 1) * 0.92, (btn.baseScaleY || 1) * 0.92);
      btn.setAlpha(1.0);
      callback(true);
    });

    btn.on('pointerup', () => {
      btn.setScale(btn.baseScaleX || 1, btn.baseScaleY || 1);
      btn.setAlpha(1.0);
      callback(false);
    });

    return btn;
  }

  isPointerOnControl(px, py) {
    const buttons = [this.btnLeft, this.btnRight, this.btnAttack, this.btnJump];
    for (const b of buttons) {
      if (b && b.active) {
        const radius = 48 * (b.baseScale || 1.0);
        const dist = Phaser.Math.Distance.Between(px, py, b.x, b.y);
        if (dist <= radius) return true;
      }
    }
    if (this.skillButtons) {
      for (const sb of this.skillButtons) {
        if (sb && sb.active) {
          const radius = 36 * (sb.baseScale || 1.0);
          const dist = Phaser.Math.Distance.Between(px, py, sb.x, sb.y);
          if (dist <= radius) return true;
        }
      }
    }
    if (this.btnAbility && this.btnAbility.active && this.btnAbility.visible) {
      const radius = 38 * (this.btnAbility.baseScale || 1.0);
      const dist = Phaser.Math.Distance.Between(px, py, this.btnAbility.x, this.btnAbility.y);
      if (dist <= radius) return true;
    }
    return false;
  }

  getState() {
    const current = { ...this.state };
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

/**
 * Editor Visual Tata Letak Tombol Layar Sentuh (Drag & Drop, Ukuran, Transparansi)
 * Dapat dibuka dari SettingsScene maupun langsung dari PauseScene saat bermain.
 */
export class TouchLayoutEditor {
  constructor(scene, onSaved = null, onClosed = null) {
    this.scene = scene;
    this.onSaved = onSaved;
    this.onClosed = onClosed;

    const { width, height } = scene.scale;
    this.width = width;
    this.height = height;
    this.defs = TouchControls.getDefaultPositions(width, height);

    const saved = StorageSystem.getTouchLayout();
    this.opacity = typeof saved.opacity === 'number' ? saved.opacity : 0.9;
    this.draft = {};
    for (const id of Object.keys(this.defs)) {
      const custom = saved.buttons && saved.buttons[id] ? saved.buttons[id] : null;
      this.draft[id] = {
        x: custom ? Phaser.Math.Clamp(custom.x, 30, width - 30) : this.defs[id].x,
        y: custom ? Phaser.Math.Clamp(custom.y, 68, height - 30) : this.defs[id].y,
        scale: custom && typeof custom.scale === 'number' ? custom.scale : 1.0
      };
    }

    this.selectedId = 'jump';
    this.items = {};
    this.root = scene.add.container(0, 0).setScrollFactor(0).setDepth(500);

    this.buildUI();
  }

  buildUI() {
    const { width, height } = this;

    // Latar belakang gelap semi-transparan dengan grid tipis
    const backdrop = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.84)
      .setInteractive();
    this.root.add(backdrop);

    const grid = this.scene.add.graphics();
    grid.lineStyle(1, 0x38bdf8, 0.08);
    for (let gx = 40; gx < width; gx += 40) {
      grid.lineBetween(gx, 60, gx, height);
    }
    for (let gy = 60; gy < height; gy += 40) {
      grid.lineBetween(0, gy, width, gy);
    }
    this.root.add(grid);

    // Toolbar Atas
    const barBg = this.scene.add.graphics();
    barBg.fillStyle(0x0f172a, 0.97);
    barBg.fillRect(0, 0, width, 56);
    barBg.lineStyle(2, 0x38bdf8, 0.85);
    barBg.lineBetween(0, 56, width, 56);
    this.root.add(barBg);

    this.selectedLabel = this.scene.add.text(14, 18, '', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#fde047'
    }).setOrigin(0, 0.5);

    const tipText = this.scene.add.text(14, 38, 'Seret tombol di layar untuk pindah posisi', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '10px',
      fill: '#94a3b8'
    }).setOrigin(0, 0.5);
    this.root.add([this.selectedLabel, tipText]);

    // Kontrol Ukuran Tombol Terpilih
    const sizeX = Math.max(255, width * 0.36);
    const sizeTitle = this.scene.add.text(sizeX, 14, 'UKURAN', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '9px',
      fontWeight: 'bold',
      fill: '#94a3b8'
    }).setOrigin(0.5);
    this.sizeValText = this.scene.add.text(sizeX, 36, '100%', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#38bdf8'
    }).setOrigin(0.5);
    const sizeMinus = this.makeToolBtn(sizeX - 42, 36, 26, 24, '-', 0x334155, () => this.adjustSelectedScale(-0.1));
    const sizePlus = this.makeToolBtn(sizeX + 42, 36, 26, 24, '+', 0x334155, () => this.adjustSelectedScale(0.1));
    this.root.add([sizeTitle, this.sizeValText, sizeMinus, sizePlus]);

    // Kontrol Transparansi
    const opX = Math.max(395, width * 0.54);
    const opTitle = this.scene.add.text(opX, 14, 'TRANSPARANSI', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '9px',
      fontWeight: 'bold',
      fill: '#94a3b8'
    }).setOrigin(0.5);
    this.opValText = this.scene.add.text(opX, 36, `${Math.round(this.opacity * 100)}%`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#38bdf8'
    }).setOrigin(0.5);
    const opMinus = this.makeToolBtn(opX - 42, 36, 26, 24, '-', 0x334155, () => this.adjustOpacity(-0.1));
    const opPlus = this.makeToolBtn(opX + 42, 36, 26, 24, '+', 0x334155, () => this.adjustOpacity(0.1));
    this.root.add([opTitle, this.opValText, opMinus, opPlus]);

    // Tombol Aksi (RESET, BATAL, SIMPAN)
    const btnSave = this.makeToolBtn(width - 48, 28, 76, 30, 'SIMPAN', 0x16a34a, () => this.saveAndClose());
    const btnCancel = this.makeToolBtn(width - 130, 28, 72, 30, 'BATAL', 0x475569, () => this.close());
    const btnReset = this.makeToolBtn(width - 210, 28, 72, 30, 'RESET', 0xb45309, () => this.resetAll());
    this.root.add([btnReset, btnCancel, btnSave]);

    // Buat semua tombol yang bisa diseret
    for (const id of Object.keys(this.defs)) {
      const def = this.defs[id];
      const pos = this.draft[id];

      const holder = this.scene.add.container(pos.x, pos.y);
      const ring = this.scene.add.graphics();
      const img = this.scene.add.image(0, 0, def.texture).setDisplaySize(def.size, def.size);
      const badge = this.scene.add.text(0, def.size / 2 + 10, def.label, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '9px',
        fontWeight: 'bold',
        fill: '#ffffff',
        backgroundColor: '#0f172a',
        padding: { left: 3, right: 3, top: 1, bottom: 1 }
      }).setOrigin(0.5);

      holder.add([ring, img, badge]);
      const hitSize = Math.max(54, def.size + 14);
      holder.setSize(hitSize, hitSize);
      holder.setInteractive({ useHandCursor: true, draggable: true });
      this.scene.input.setDraggable(holder);

      holder.on('pointerdown', () => {
        this.selectButton(id);
      });

      holder.on('drag', (pointer, dragX, dragY) => {
        const clampedX = Math.round(Phaser.Math.Clamp(dragX, 28, width - 28));
        const clampedY = Math.round(Phaser.Math.Clamp(dragY, 72, height - 28));
        holder.setPosition(clampedX, clampedY);
        this.draft[id].x = clampedX;
        this.draft[id].y = clampedY;
      });

      this.items[id] = { holder, ring, img, badge, def };
      this.root.add(holder);
    }

    this.refreshVisuals();
  }

  makeToolBtn(x, y, w, h, label, color, onClick) {
    const c = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 6);
    bg.lineStyle(1.5, 0x94a3b8, 0.8);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 6);
    const txt = this.scene.add.text(0, 0, label, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);
    c.add([bg, txt]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => c.setScale(1.06));
    c.on('pointerout', () => c.setScale(1.0));
    c.on('pointerdown', () => {
      AudioSystem.playClick();
      onClick();
    });
    return c;
  }

  selectButton(id) {
    this.selectedId = id;
    this.refreshVisuals();
  }

  adjustSelectedScale(delta) {
    const entry = this.draft[this.selectedId];
    if (!entry) return;
    entry.scale = Math.max(0.6, Math.min(1.6, Math.round((entry.scale + delta) * 10) / 10));
    this.refreshVisuals();
  }

  adjustOpacity(delta) {
    this.opacity = Math.max(0.3, Math.min(1.0, Math.round((this.opacity + delta) * 10) / 10));
    this.refreshVisuals();
  }

  resetAll() {
    this.opacity = 0.9;
    for (const id of Object.keys(this.defs)) {
      this.draft[id] = {
        x: this.defs[id].x,
        y: this.defs[id].y,
        scale: 1.0
      };
    }
    this.refreshVisuals();
  }

  refreshVisuals() {
    const selDef = this.defs[this.selectedId];
    const selDraft = this.draft[this.selectedId];
    if (selDef && selDraft) {
      this.selectedLabel.setText(`Dipilih: ${selDef.label}`);
      this.sizeValText.setText(`${Math.round(selDraft.scale * 100)}%`);
    }
    this.opValText.setText(`${Math.round(this.opacity * 100)}%`);

    for (const id of Object.keys(this.items)) {
      const { holder, ring, img, def } = this.items[id];
      const d = this.draft[id];
      const isSelected = id === this.selectedId;

      holder.setPosition(d.x, d.y);
      holder.setScale(d.scale);
      img.setAlpha(this.opacity);

      ring.clear();
      ring.lineStyle(isSelected ? 3 : 1.5, isSelected ? 0xfacc15 : 0x38bdf8, isSelected ? 1 : 0.45);
      ring.strokeCircle(0, 0, def.size / 2 + 5);
    }
  }

  saveAndClose() {
    StorageSystem.saveTouchLayout({
      opacity: this.opacity,
      buttons: this.draft
    });
    if (typeof this.onSaved === 'function') {
      this.onSaved();
    }
    this.destroy();
  }

  close() {
    this.destroy();
  }

  destroy() {
    if (this.root) {
      this.root.destroy(true);
      this.root = null;
    }
    if (typeof this.onClosed === 'function') {
      this.onClosed();
    }
  }
}
