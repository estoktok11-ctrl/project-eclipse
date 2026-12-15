/**
 * ECLIPSE - Virtual Touchscreen & Cursor Controls + Interactive Touch Layout Editor
 * Menggunakan Zone interaktif langsung di scene (scrollFactor 0, depth 155) sehingga
 * 100% akurat di HP maupun PC pada resolusi HD 2x dan posisi kamera mana pun.
 */
import Phaser from '../lib/phaser.js';
import { THEME_PALETTES } from '../config/constants.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class TouchControls {
  constructor(scene, themeKey = 'forest') {
    this.scene = scene;
    this.theme = THEME_PALETTES[themeKey] || THEME_PALETTES.forest;
    this.allObjects = [];
    this.baseOpacity = 0.9;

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

    this.isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth < 1024;

    // Aktifkan multi-touch (mendukung hingga 5 jari bersamaan)
    if (this.scene.input) {
      this.scene.input.addPointer(4);
    }

    this.createControls();
    this.applySavedLayout();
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

    this.btnLeft = this.createActionButton(defs.left.x, defs.left.y, defs.left.texture, defs.left.size, this.theme.border, (down) => {
      this.state.left = down;
    });

    this.btnRight = this.createActionButton(defs.right.x, defs.right.y, defs.right.texture, defs.right.size, this.theme.border, (down) => {
      this.state.right = down;
    });

    this.btnAttack = this.createActionButton(defs.attack.x, defs.attack.y, defs.attack.texture, defs.attack.size, this.theme.accent, (down) => {
      if (down && !this.state.attack) {
        this.state.attackJustPressed = true;
      }
      this.state.attack = down;
    });

    this.btnJump = this.createActionButton(defs.jump.x, defs.jump.y, defs.jump.texture, defs.jump.size, this.theme.primary, (down) => {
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
    this.abilityRing = this.scene.add.graphics().setScrollFactor(0).setDepth(153);
    this.btnAbility.abilityRing = this.abilityRing;
    this.allObjects.push(this.abilityRing);
    this.setButtonVisible(this.btnAbility, false);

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
  }

  createActionButton(x, y, textureKey, size, tintColor, callback) {
    const img = this.scene.add.image(x, y, textureKey)
      .setDisplaySize(size, size)
      .setTint(tintColor)
      .setScrollFactor(0)
      .setDepth(150);

    const hitSize = Math.round(size * 1.35);
    const zone = this.scene.add.zone(x, y, hitSize, hitSize)
      .setScrollFactor(0)
      .setDepth(155)
      .setInteractive({ useHandCursor: true });

    const btn = {
      x,
      y,
      active: true,
      visible: true,
      baseSize: size,
      baseScale: 1.0,
      img,
      zone,
      isDown: false
    };

    const setVisualScale = (mult) => {
      const display = btn.baseSize * btn.baseScale * mult;
      img.setDisplaySize(display, display);
    };

    zone.on('pointerover', () => {
      if (!btn.visible) return;
      setVisualScale(1.08);
      img.setAlpha(1.0);
    });

    zone.on('pointerout', () => {
      setVisualScale(1.0);
      img.setAlpha(this.baseOpacity);
      if (btn.isDown) {
        btn.isDown = false;
        callback(false);
      }
    });

    zone.on('pointerdown', (pointer, lx, ly, event) => {
      if (!btn.visible) return;
      if (event && typeof event.stopPropagation === 'function') {
        event.stopPropagation();
      }
      btn.isDown = true;
      setVisualScale(0.92);
      img.setAlpha(1.0);
      callback(true);
    });

    zone.on('pointerup', () => {
      setVisualScale(1.0);
      img.setAlpha(this.baseOpacity);
      if (btn.isDown) {
        btn.isDown = false;
        callback(false);
      }
    });

    this.allObjects.push(img, zone);
    return btn;
  }

  createSkillButton(x, y, textureKey, size, skillId, onTrigger) {
    const img = this.scene.add.image(x, y, textureKey)
      .setDisplaySize(size, size)
      .setScrollFactor(0)
      .setDepth(150);

    const cdOverlay = this.scene.add.graphics()
      .setScrollFactor(0)
      .setDepth(151);

    const cdText = this.scene.add.text(x, y, '', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fontWeight: '900',
      fill: '#fde047',
      stroke: '#0f172a',
      strokeThickness: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(152).setVisible(false);

    const hitSize = Math.round(size * 1.35);
    const zone = this.scene.add.zone(x, y, hitSize, hitSize)
      .setScrollFactor(0)
      .setDepth(155)
      .setInteractive({ useHandCursor: true });

    const btn = {
      x,
      y,
      active: true,
      visible: true,
      size,
      baseSize: size,
      baseScale: 1.0,
      skillId,
      img,
      cdOverlay,
      cdText,
      zone
    };

    const setVisualScale = (mult) => {
      const display = btn.baseSize * btn.baseScale * mult;
      img.setDisplaySize(display, display);
    };

    zone.on('pointerover', () => {
      if (!btn.visible) return;
      setVisualScale(1.08);
    });

    zone.on('pointerout', () => {
      setVisualScale(1.0);
    });

    zone.on('pointerdown', (pointer, lx, ly, event) => {
      if (!btn.visible) return;
      if (event && typeof event.stopPropagation === 'function') {
        event.stopPropagation();
      }
      setVisualScale(0.92);
      onTrigger();
    });

    zone.on('pointerup', () => {
      setVisualScale(1.0);
    });

    this.allObjects.push(img, cdOverlay, cdText, zone);
    return btn;
  }

  setButtonVisible(btn, visible) {
    if (!btn) return;
    btn.visible = !!visible;
    if (btn.img) btn.img.setVisible(btn.visible);
    if (btn.cdOverlay) btn.cdOverlay.setVisible(btn.visible);
    if (btn.cdText && !btn.visible) btn.cdText.setVisible(false);
    if (btn.abilityRing) btn.abilityRing.setVisible(btn.visible);
    if (btn.zone) {
      btn.zone.setVisible(btn.visible);
      if (btn.zone.input) btn.zone.input.enabled = btn.visible;
    }
  }

  applySavedLayout() {
    if (!this.buttonMap) return;
    const { width, height } = this.scene.scale;
    const defs = TouchControls.getDefaultPositions(width, height);
    const saved = (StorageSystem && typeof StorageSystem.getTouchLayout === 'function')
      ? StorageSystem.getTouchLayout()
      : { opacity: this.isTouchDevice ? 0.95 : 0.85, buttons: {} };

    this.baseOpacity = typeof saved.opacity === 'number' ? saved.opacity : (this.isTouchDevice ? 0.95 : 0.85);

    for (const id of Object.keys(this.buttonMap)) {
      const btn = this.buttonMap[id];
      const def = defs[id];
      if (!btn || !def) continue;

      const custom = saved.buttons && saved.buttons[id] ? saved.buttons[id] : null;
      const targetX = custom ? Phaser.Math.Clamp(custom.x, 28, width - 28) : def.x;
      const targetY = custom ? Phaser.Math.Clamp(custom.y, 64, height - 28) : def.y;
      const targetScale = custom && typeof custom.scale === 'number' ? custom.scale : 1.0;

      btn.x = targetX;
      btn.y = targetY;
      btn.baseScale = targetScale;

      const displaySize = btn.baseSize * targetScale;
      const hitSize = Math.max(48, Math.round(displaySize * 1.35));

      if (btn.img) {
        btn.img.setPosition(targetX, targetY);
        btn.img.setDisplaySize(displaySize, displaySize);
        btn.img.setAlpha(this.baseOpacity);
      }
      if (btn.cdText) {
        btn.cdText.setPosition(targetX, targetY);
      }
      if (btn.zone) {
        btn.zone.setPosition(targetX, targetY);
        btn.zone.setSize(hitSize, hitSize);
        if (btn.zone.input && btn.zone.input.hitArea && typeof btn.zone.input.hitArea.setSize === 'function') {
          btn.zone.input.hitArea.setSize(hitSize, hitSize);
        }
      }
    }
  }

  updateCooldowns(skillSystem) {
    if (!skillSystem || !this.skillButtons) return;

    for (const btn of this.skillButtons) {
      if (!btn || !btn.active) continue;
      const pct = skillSystem.getCooldownPercent(btn.skillId);
      const remainingSec = skillSystem.getRemainingSeconds(btn.skillId);
      const radius = (btn.baseSize * btn.baseScale) / 2;

      btn.cdOverlay.clear();

      if (pct > 0) {
        btn.img.setAlpha(this.baseOpacity * 0.45);
        btn.cdOverlay.fillStyle(0x0f172a, 0.75);
        btn.cdOverlay.fillCircle(btn.x, btn.y, radius);

        btn.cdText.setVisible(btn.visible);
        btn.cdText.setText(remainingSec > 1 ? Math.ceil(remainingSec) + 's' : remainingSec.toFixed(1) + 's');
      } else {
        btn.img.setAlpha(this.baseOpacity);
        btn.cdText.setVisible(false);
      }
    }
  }

  configureCharacterAbility(abilitySystem) {
    if (!this.btnAbility || !abilitySystem) return;
    if (abilitySystem.isAutomatic()) {
      this.setButtonVisible(this.btnAbility, false);
      return;
    }
    const status = abilitySystem.getStatus();
    if (this.btnAbility.img && typeof this.btnAbility.img.setTexture === 'function') {
      if (this.scene.textures && this.scene.textures.exists && this.scene.textures.exists(status.icon)) {
        this.btnAbility.img.setTexture(status.icon);
        const displaySize = this.btnAbility.baseSize * this.btnAbility.baseScale;
        this.btnAbility.img.setDisplaySize(displaySize, displaySize);
      }
    }
    this.setButtonVisible(this.btnAbility, true);
    this.updateAbility(abilitySystem);
  }

  updateAbility(abilitySystem) {
    if (!this.btnAbility || !abilitySystem) return;
    if (abilitySystem.isAutomatic()) {
      this.setButtonVisible(this.btnAbility, false);
      return;
    }
    const status = abilitySystem.getStatus();
    this.setButtonVisible(this.btnAbility, true);
    const radius = (this.btnAbility.baseSize * this.btnAbility.baseScale) / 2;

    this.btnAbility.cdOverlay.clear();
    if (this.abilityRing) this.abilityRing.clear();

    if (status.isActive) {
      this.btnAbility.img.setAlpha(this.baseOpacity);
      if (this.abilityRing) {
        this.abilityRing.lineStyle(3, 0xfacc15, 1);
        this.abilityRing.strokeCircle(this.btnAbility.x, this.btnAbility.y, radius + 2);
      }
      this.btnAbility.cdText.setVisible(true);
      this.btnAbility.cdText.setText(status.activeRemainingSec.toFixed(1) + 'd');
    } else if (!status.isReady && status.cooldownRemainingMs > 0) {
      this.btnAbility.img.setAlpha(this.baseOpacity * 0.45);
      this.btnAbility.cdOverlay.fillStyle(0x0f172a, 0.76);
      this.btnAbility.cdOverlay.fillCircle(this.btnAbility.x, this.btnAbility.y, radius);
      this.btnAbility.cdText.setVisible(true);
      this.btnAbility.cdText.setText(Math.ceil(status.cooldownRemainingSec) + 'd');
    } else {
      this.btnAbility.img.setAlpha(this.baseOpacity);
      if (this.abilityRing) {
        this.abilityRing.lineStyle(2.2, status.color || 0x38bdf8, 0.95);
        this.abilityRing.strokeCircle(this.btnAbility.x, this.btnAbility.y, radius + 1);
      }
      this.btnAbility.cdText.setVisible(false);
    }
  }

  isPointerOnControl(px, py) {
    if (!this.buttonMap) return false;
    for (const id of Object.keys(this.buttonMap)) {
      const b = this.buttonMap[id];
      if (b && b.active && b.visible) {
        const radius = Math.max(36, (b.baseSize * (b.baseScale || 1.0)) * 0.78);
        const dist = Phaser.Math.Distance.Between(px, py, b.x, b.y);
        if (dist <= radius) return true;
      }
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
    if (!this.buttonMap) return;
    for (const id of Object.keys(this.buttonMap)) {
      if (id === 'ability' && visible && !this.buttonMap[id].visible) continue;
      this.setButtonVisible(this.buttonMap[id], visible);
    }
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
    this.uiObjects = [];

    this.buildUI();
  }

  track(obj) {
    this.uiObjects.push(obj);
    return obj;
  }

  buildUI() {
    const { width, height } = this;

    // Latar belakang gelap semi-transparan dengan grid tipis
    const backdrop = this.track(
      this.scene.add.rectangle(width / 2, height / 2, width, height, 0x020617, 0.86)
        .setScrollFactor(0)
        .setDepth(500)
        .setInteractive()
    );

    const grid = this.track(this.scene.add.graphics().setScrollFactor(0).setDepth(501));
    grid.lineStyle(1, 0x38bdf8, 0.08);
    for (let gx = 40; gx < width; gx += 40) {
      grid.lineBetween(gx, 60, gx, height);
    }
    for (let gy = 60; gy < height; gy += 40) {
      grid.lineBetween(0, gy, width, gy);
    }

    // Toolbar Atas
    const barBg = this.track(this.scene.add.graphics().setScrollFactor(0).setDepth(520));
    barBg.fillStyle(0x0f172a, 0.97);
    barBg.fillRect(0, 0, width, 56);
    barBg.lineStyle(2, 0x38bdf8, 0.85);
    barBg.lineBetween(0, 56, width, 56);

    this.selectedLabel = this.track(
      this.scene.add.text(14, 18, '', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#fde047'
      }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(522)
    );

    this.track(
      this.scene.add.text(14, 38, 'Seret tombol di layar untuk pindah posisi', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '10px',
        fill: '#94a3b8'
      }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(522)
    );

    // Kontrol Ukuran Tombol Terpilih
    const sizeX = Math.max(255, width * 0.36);
    this.track(
      this.scene.add.text(sizeX, 14, 'UKURAN', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '9px',
        fontWeight: 'bold',
        fill: '#94a3b8'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(522)
    );
    this.sizeValText = this.track(
      this.scene.add.text(sizeX, 36, '100%', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#38bdf8'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(522)
    );
    this.makeToolBtn(sizeX - 42, 36, 26, 24, '-', 0x334155, () => this.adjustSelectedScale(-0.1));
    this.makeToolBtn(sizeX + 42, 36, 26, 24, '+', 0x334155, () => this.adjustSelectedScale(0.1));

    // Kontrol Transparansi
    const opX = Math.max(395, width * 0.54);
    this.track(
      this.scene.add.text(opX, 14, 'TRANSPARANSI', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '9px',
        fontWeight: 'bold',
        fill: '#94a3b8'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(522)
    );
    this.opValText = this.track(
      this.scene.add.text(opX, 36, `${Math.round(this.opacity * 100)}%`, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        fill: '#38bdf8'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(522)
    );
    this.makeToolBtn(opX - 42, 36, 26, 24, '-', 0x334155, () => this.adjustOpacity(-0.1));
    this.makeToolBtn(opX + 42, 36, 26, 24, '+', 0x334155, () => this.adjustOpacity(0.1));

    // Tombol Aksi (RESET, BATAL, SIMPAN)
    this.makeToolBtn(width - 48, 28, 76, 30, 'SIMPAN', 0x16a34a, () => this.saveAndClose());
    this.makeToolBtn(width - 130, 28, 72, 30, 'BATAL', 0x475569, () => this.close());
    this.makeToolBtn(width - 210, 28, 72, 30, 'RESET', 0xb45309, () => this.resetAll());

    // Buat semua tombol yang bisa diseret langsung di scene (bebas bug nested Container)
    for (const id of Object.keys(this.defs)) {
      const def = this.defs[id];
      const pos = this.draft[id];

      const ring = this.track(this.scene.add.graphics().setScrollFactor(0).setDepth(509));
      const img = this.track(
        this.scene.add.image(pos.x, pos.y, def.texture)
          .setDisplaySize(def.size, def.size)
          .setScrollFactor(0)
          .setDepth(510)
      );
      const badge = this.track(
        this.scene.add.text(pos.x, pos.y + def.size / 2 + 10, def.label, {
          fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
          fontSize: '9px',
          fontWeight: 'bold',
          fill: '#ffffff',
          backgroundColor: '#0f172a',
          padding: { left: 3, right: 3, top: 1, bottom: 1 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(511)
      );

      const hitSize = Math.max(56, def.size + 16);
      const zone = this.track(
        this.scene.add.zone(pos.x, pos.y, hitSize, hitSize)
          .setScrollFactor(0)
          .setDepth(515)
          .setInteractive({ useHandCursor: true, draggable: true })
      );
      this.scene.input.setDraggable(zone);

      zone.on('pointerdown', () => {
        this.selectButton(id);
      });

      zone.on('drag', (pointer, dragX, dragY) => {
        const clampedX = Math.round(Phaser.Math.Clamp(dragX, 28, width - 28));
        const clampedY = Math.round(Phaser.Math.Clamp(dragY, 72, height - 28));
        this.draft[id].x = clampedX;
        this.draft[id].y = clampedY;
        this.refreshItem(id);
      });

      this.items[id] = { ring, img, badge, zone, def };
    }

    this.refreshVisuals();
  }

  makeToolBtn(x, y, w, h, label, color, onClick) {
    const bg = this.track(this.scene.add.graphics().setScrollFactor(0).setDepth(522));
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    bg.lineStyle(1.5, 0x94a3b8, 0.8);
    bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);

    this.track(
      this.scene.add.text(x, y, label, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: '#ffffff'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(523)
    );

    const hit = this.track(
      this.scene.add.zone(x, y, w + 4, h + 4)
        .setScrollFactor(0)
        .setDepth(525)
        .setInteractive({ useHandCursor: true })
    );

    hit.on('pointerdown', () => {
      AudioSystem.playClick();
      onClick();
    });

    return hit;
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

  refreshItem(id) {
    const item = this.items[id];
    const d = this.draft[id];
    if (!item || !d) return;
    const { ring, img, badge, zone, def } = item;
    const isSelected = id === this.selectedId;
    const displaySize = def.size * d.scale;

    img.setPosition(d.x, d.y);
    img.setDisplaySize(displaySize, displaySize);
    img.setAlpha(this.opacity);

    badge.setPosition(d.x, d.y + displaySize / 2 + 10);

    const hitSize = Math.max(54, Math.round(displaySize + 16));
    zone.setPosition(d.x, d.y);
    zone.setSize(hitSize, hitSize);

    ring.clear();
    ring.lineStyle(isSelected ? 3 : 1.5, isSelected ? 0xfacc15 : 0x38bdf8, isSelected ? 1 : 0.45);
    ring.strokeCircle(d.x, d.y, displaySize / 2 + 5);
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
      this.refreshItem(id);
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
    for (const obj of this.uiObjects) {
      if (obj && typeof obj.destroy === 'function') {
        obj.destroy();
      }
    }
    this.uiObjects = [];
    if (typeof this.onClosed === 'function') {
      this.onClosed();
    }
  }
}
