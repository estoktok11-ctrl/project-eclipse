/**
 * ECLIPSE - Unified Input Manager
 * Menggabungkan input keyboard PC (mendukung custom keybind penuh),
 * virtual touchscreen HP, dan kursor mouse (pointer click) menjadi satu antarmuka kontrol terpadu.
 */
import Phaser from '../lib/phaser.js';
import { StorageSystem } from './StorageSystem.js';

const DIGIT_KEYCODE_MAP = {
  '0': 'ZERO',
  '1': 'ONE',
  '2': 'TWO',
  '3': 'THREE',
  '4': 'FOUR',
  '5': 'FIVE',
  '6': 'SIX',
  '7': 'SEVEN',
  '8': 'EIGHT',
  '9': 'NINE'
};

export class InputManager {
  constructor(scene, touchControls) {
    this.scene = scene;
    this.touchControls = touchControls;

    // Tombol panah & ESC tetap tersedia sebagai kontrol sekunder
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.keyEsc = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    // Peta tombol dinamis berdasarkan StorageSystem.getKeybinds()
    this.boundNames = {};
    this.boundKeys = {};
    this.abilityKeyName = null;
    this.keyAbility = null;
    this.refreshKeybinds();

    // State klik mouse kursor
    this.mouseAttack = false;
    this.mouseAttackJustPressed = false;

    // Event listener pointer mouse di layar game
    if (this.scene.input) {
      this.scene.input.on('pointerdown', (pointer) => {
        if (pointer.button === 0) {
          if (this.touchControls && this.touchControls.isPointerOnControl && this.touchControls.isPointerOnControl(pointer.x, pointer.y)) {
            return;
          }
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

  resolveKeyCode(keyName) {
    const keyCodes = Phaser.Input.Keyboard.KeyCodes || {};
    const upper = typeof keyName === 'string' ? keyName.toUpperCase() : '';
    const mapped = DIGIT_KEYCODE_MAP[upper] || upper;
    return keyCodes[mapped] || keyCodes[upper] || null;
  }

  refreshKeybinds() {
    const binds = (StorageSystem && typeof StorageSystem.getKeybinds === 'function')
      ? StorageSystem.getKeybinds()
      : {
          left: 'A', right: 'D', jump: 'SPACE', attack: 'J',
          skill1: 'Q', skill2: 'E', skill3: 'R', skill4: 'F',
          ability: 'C', pause: 'P'
        };

    for (const action of Object.keys(binds)) {
      const desired = binds[action];
      if (this.boundNames[action] === desired && this.boundKeys[action]) {
        continue;
      }
      this.boundNames[action] = desired;
      const code = this.resolveKeyCode(desired);
      if (code != null && this.scene.input && this.scene.input.keyboard) {
        this.boundKeys[action] = this.scene.input.keyboard.addKey(code);
      }
    }

    this.abilityKeyName = this.boundNames.ability;
    this.keyAbility = this.boundKeys.ability || null;
  }

  refreshAbilityKey() {
    this.refreshKeybinds();
  }

  isArrowBoundElsewhere(arrowName, intendedAction) {
    for (const action of Object.keys(this.boundNames)) {
      if (action !== intendedAction && this.boundNames[action] === arrowName) {
        return true;
      }
    }
    return false;
  }

  getInputs() {
    this.refreshKeybinds();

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

    const kLeft = this.boundKeys.left;
    const kRight = this.boundKeys.right;
    const kJump = this.boundKeys.jump;
    const kAttack = this.boundKeys.attack;
    const kPause = this.boundKeys.pause;
    const kSkill1 = this.boundKeys.skill1;
    const kSkill2 = this.boundKeys.skill2;
    const kSkill3 = this.boundKeys.skill3;
    const kSkill4 = this.boundKeys.skill4;
    const kAbility = this.boundKeys.ability;

    const arrowLeftAllowed = !this.isArrowBoundElsewhere('LEFT', 'left');
    const arrowRightAllowed = !this.isArrowBoundElsewhere('RIGHT', 'right');
    const arrowUpAllowed = !this.isArrowBoundElsewhere('UP', 'jump');

    // Keyboard state
    const kbLeft = !!(kLeft && kLeft.isDown) || (arrowLeftAllowed && this.cursors.left.isDown);
    const kbRight = !!(kRight && kRight.isDown) || (arrowRightAllowed && this.cursors.right.isDown);
    const kbJump = !!(kJump && kJump.isDown) || (arrowUpAllowed && this.cursors.up.isDown);
    const kbJumpJustPressed = (kJump ? Phaser.Input.Keyboard.JustDown(kJump) : false) ||
                              (arrowUpAllowed && Phaser.Input.Keyboard.JustDown(this.cursors.up));
    const kbAttack = !!(kAttack && kAttack.isDown);
    const kbAttackJustPressed = kAttack ? Phaser.Input.Keyboard.JustDown(kAttack) : false;
    const kbPauseJustPressed = Phaser.Input.Keyboard.JustDown(this.keyEsc) ||
                               (kPause ? Phaser.Input.Keyboard.JustDown(kPause) : false);

    // Skill & ability keys state
    const kbSkill1JustPressed = kSkill1 ? Phaser.Input.Keyboard.JustDown(kSkill1) : false;
    const kbSkill2JustPressed = kSkill2 ? Phaser.Input.Keyboard.JustDown(kSkill2) : false;
    const kbSkill3JustPressed = kSkill3 ? Phaser.Input.Keyboard.JustDown(kSkill3) : false;
    const kbSkill4JustPressed = kSkill4 ? Phaser.Input.Keyboard.JustDown(kSkill4) : false;
    const kbAbilityJustPressed = kAbility ? Phaser.Input.Keyboard.JustDown(kAbility) : false;

    // Mouse click state
    const mouseAttack = this.mouseAttack;
    const mouseAttackJustPressed = this.mouseAttackJustPressed;
    this.mouseAttackJustPressed = false;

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
