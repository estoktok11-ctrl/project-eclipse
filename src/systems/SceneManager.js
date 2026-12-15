/**
 * PROJECT ECLIPSE - Scene Manager & Transition Controller
 * Mengatur transisi antar scene secara sinematik dengan efek kamera fade dan data passing.
 * Dilengkapi pengaman anti-stuck (fallback timer) dan pembersihan scene overlay otomatis.
 */
import Phaser from '../lib/phaser.js';

export class SceneManager {
  /**
   * Berpindah dari satu scene ke scene lain dengan efek fade out & fade in yang aman
   * @param {Phaser.Scene} fromScene - Scene asal
   * @param {string} toSceneKey - Kunci scene tujuan
   * @param {object} data - Data parameter opsional
   * @param {number} duration - Durasi transisi (ms)
   */
  static transitionTo(fromScene, toSceneKey, data = {}, duration = 240) {
    if (!fromScene || !fromScene.scene) return;

    if (!fromScene.cameras || !fromScene.cameras.main) {
      fromScene.scene.start(toSceneKey, data);
      return;
    }

    // Hindari double transition yang macet
    if (fromScene._isTransitioning) return;
    fromScene._isTransitioning = true;

    // Pastikan PauseScene ditutup jika masih aktif
    if (fromScene.scene.isActive && fromScene.scene.isActive('PauseScene')) {
      fromScene.scene.stop('PauseScene');
    }

    let hasTransitioned = false;
    const executeTransition = () => {
      if (hasTransitioned) return;
      hasTransitioned = true;
      fromScene._isTransitioning = false;
      fromScene.scene.start(toSceneKey, data);
    };

    // Timeout pengaman darurat jika event camera fade terhalang/glitch
    if (fromScene.time && fromScene.time.delayedCall) {
      fromScene.time.delayedCall(duration + 60, executeTransition);
    } else {
      setTimeout(executeTransition, duration + 60);
    }

    fromScene.cameras.main.fade(duration, 3, 7, 18);
    fromScene.cameras.main.once('camerafadeoutcomplete', executeTransition);
  }

  /**
   * Menjeda scene saat ini dan membuka dialog overlay scene
   */
  static openOverlay(parentScene, overlaySceneKey, data = {}) {
    parentScene.scene.pause();
    parentScene.scene.launch(overlaySceneKey, {
      parentSceneKey: parentScene.scene.key,
      ...data
    });
  }

  /**
   * Menutup overlay dan melanjutkan scene utama
   */
  static closeOverlay(overlayScene, parentSceneKey) {
    overlayScene.scene.stop();
    if (parentSceneKey) {
      overlayScene.scene.resume(parentSceneKey);
    }
  }
}
