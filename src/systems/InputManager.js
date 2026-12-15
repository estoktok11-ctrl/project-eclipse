/**
 * PROJECT ECLIPSE - Unified Input Manager
 * Menggabungkan input keyboard PC, virtual touchscreen HP, dan kursor mouse (pointer click)
 * menjadi satu antarmuka kontrol terpadu.
 * Pemain dapat mengklik tombol-tombol di layar atau mengklik layar secara langsung untuk menebas pedang.
 */
import Phaser from '../lib/phaser.js';
import { StorageSystem } from './StorageSystem.js';

export class InputManager {
  constructor(scene, touchControls) {
    this.scene = scene;
    this.touchControls = touchControls;

    // Inisialisasi keyboard cursors & keys
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.keyA = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keySpace = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyJ = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.keyK = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K);
    this.keyZ = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.keyEsc = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.keyP = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);

    // Tombol Skill Sihir (Q: Bola Api, E: Tombak Es, R: Sambaran Petir, F: Ledakan Gerhana)
    this.keyQ = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
    this.keyE = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.keyR = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    this.keyF = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);

    // Tombol Kemampuan Khusus Karakter (Dapat Dikonfigurasi di Pengaturan, Default: C)
    this.abilityKeyName = null;
    this.keyAbility = null;
    this.refreshAbilityKey();

    // State klik mouse kursor
    this.mouseAttack = false;
    this.mouseAttackJustPressed = false;

    // Event listener pointer mouse di layar game
    if (this.scene.input) {
      this.scene.input.on('pointerdown', (pointer) => {
        // Hanya responsif terhadap klik kiri mouse (button === 0)
        if (pointer.button === 0) {
          // Jangan picu serangan bebas jika mengklik tombol virtual di layar
          if (this.touchControls && this.touchControls.isPointerOnControl && this.touchControls.isPointerOnControl(pointer.x, pointer.y)) {
            return;
          }
          // Jangan picu serangan bebas jika mengklik tombol pause di pojok kanan atas
          const { width } = this.scene.scale;
          if (pointer.x >= width - 65 && pointer.y <= 55) {
            return;
          }
          this.mouseAttack = true;
          this.mouseAttackJustPressed = true;
        }
      });

      this.scene.input.on('pointerup', (pointer) => {
        if (pointer.button === 0) {
          this.mouseAttack = false;
        }
      });
    }
  }

  refreshAbilityKey() {
    const desired = (StorageSystem && typeof StorageSystem.getAbilityKey === 'function')
      ? StorageSystem.getAbilityKey()
      : 'C';
    if (this.abilityKeyName === desired && this.keyAbility) return;
    this.abilityKeyName = desired;
    const keyCodes = Phaser.Input.Keyboard.KeyCodes || {};
    const code = keyCodes[desired] || keyCodes.C || 67;
    this.keyAbility = this.scene.input.keyboard.addKey(code);
  }

  getInputs() {
    this.refreshAbilityKey();

    const touch = this.touchControls ? this.touchControls.getState() : {
      left: false,
      right: false,
      jump: false,
      jumpJustPressed: false,
      attack: false,
      attackJustPressed: false,
      pauseJustPressed: false,
      abilityJustPressed: false
    };

    // Keyboard state
    const kbLeft = this.cursors.left.isDown || this.keyA.isDown;
    const kbRight = this.cursors.right.isDown || this.keyD.isDown;
    const kbJump = this.cursors.up.isDown || this.keyW.isDown || this.keySpace.isDown;
    const kbJumpJustPressed = Phaser.Input.Keyboard.JustDown(this.cursors.up) || 
                              Phaser.Input.Keyboard.JustDown(this.keyW) || 
                              Phaser.Input.Keyboard.JustDown(this.keySpace);
    const kbAttack = this.keyJ.isDown || this.keyK.isDown || this.keyZ.isDown;
    const kbAttackJustPressed = Phaser.Input.Keyboard.JustDown(this.keyJ) || 
                                Phaser.Input.Keyboard.JustDown(this.keyK) || 
                                Phaser.Input.Keyboard.JustDown(this.keyZ);
    const kbPauseJustPressed = Phaser.Input.Keyboard.JustDown(this.keyEsc) || Phaser.Input.Keyboard.JustDown(this.keyP);

    // Skill keys state
    const kbSkill1JustPressed = Phaser.Input.Keyboard.JustDown(this.keyQ);
    const kbSkill2JustPressed = Phaser.Input.Keyboard.JustDown(this.keyE);
    const kbSkill3JustPressed = Phaser.Input.Keyboard.JustDown(this.keyR);
    const kbSkill4JustPressed = Phaser.Input.Keyboard.JustDown(this.keyF);
    const kbAbilityJustPressed = this.keyAbility ? Phaser.Input.Keyboard.JustDown(this.keyAbility) : false;

    // Mouse click state
    const mouseAttack = this.mouseAttack;
    const mouseAttackJustPressed = this.mouseAttackJustPressed;
    this.mouseAttackJustPressed = false; // Reset trigger 1 frame

    return {
      left: kbLeft || touch.left,
      right: kbRight || touch.right,
      jump: kbJump || touch.jump,
      jumpJustPressed: kbJumpJustPressed || touch.jumpJustPressed,
      attack: kbAttack || touch.attack || mouseAttack,
      attackJustPressed: kbAttackJustPressed || touch.attackJustPressed || mouseAttackJustPressed,
      pauseJustPressed: kbPauseJustPressed || touch.pauseJustPressed,
      skill1JustPressed: kbSkill1JustPressed || touch.skill1JustPressed,
      skill2JustPressed: kbSkill2JustPressed || touch.skill2JustPressed,
      skill3JustPressed: kbSkill3JustPressed || touch.skill3JustPressed,
      skill4JustPressed: kbSkill4JustPressed || touch.skill4JustPressed,
      abilityJustPressed: kbAbilityJustPressed || !!touch.abilityJustPressed
    };
  }
}
