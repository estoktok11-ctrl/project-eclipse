/**
 * PROJECT ECLIPSE - HD 2D Anime Fantasy Asset Upgrader (2x Supersampled Cel-Shaded Vector Engine)
 * Menggantikan tampilan rendah/kotak menjadi ilustrasi HD 2D anime fantasi:
 * - Resolusi 2x supersampled untuk karakter (96x108), musuh, bos (hingga 200x220), ubin (64x64 / 192x48), dan potret (208x208)
 * - Latar belakang paralaks HD 1280x720 berlapis dengan pencahayaan atmosferik untuk seluruh 5 level
 * - Garis tepi tinta anime halus (clean cel-ink outlines), 3-tone shading, specular highlight, & rim lighting
 * - 100% kompatibel dengan kotak tabrakan (hitbox) dan skala fisika permainan yang sudah ada
 */

export const HD_CONFIG = Object.freeze({
  ENABLED: true,
  SPRITE_SCALE: 2,        // 2x supersampling untuk karakter, musuh, bos, objek
  TILE_SCALE: 2,          // 2x supersampling untuk ubin & platform
  PORTRAIT_SIZE: 208,     // Potret HD 208x208
  BG_WIDTH: 1280,         // Latar belakang paralaks HD 1280x720
  BG_HEIGHT: 720,
  INK_COLOR: '#0b0f1e'    // Warna tinta cel-shading anime konsisten
});

export class HDAssetUpgrader {
  /**
   * Membuat kanvas HD terskala 2x dengan konteks gambar yang sudah disetel anti-aliasing halus
   */
  static createCanvas(logicalW, logicalH, scale = HD_CONFIG.SPRITE_SCALE) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(logicalW * scale);
    canvas.height = Math.round(logicalH * scale);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.scale(scale, scale);
    }
    return { canvas, ctx };
  }

  /**
   * Mengganti tekstur lama dengan versi HD 2D secara aman tanpa merusak referensi kunci tekstur
   */
  static replaceTexture(scene, key, canvas) {
    if (!scene || !scene.textures || !canvas) return;
    let sourceCanvas = canvas;
    if (typeof sourceCanvas.getSourceImage === 'function') {
      sourceCanvas = sourceCanvas.getSourceImage();
    }
    if (!sourceCanvas || typeof sourceCanvas.getContext !== 'function') {
      return;
    }
    if (scene.textures.exists(key) && typeof scene.textures.remove === 'function') {
      scene.textures.remove(key);
    }
    scene.textures.addCanvas(key, sourceCanvas);
  }

  /**
   * Jalankan peningkatan grafis HD penuh secara bertahap (non-destruktif terhadap aset dasar)
   */
  static upgradeAll(scene, options = {}) {
    const levels = options.levels || [1, 2, 3, 4, 5];
    const runSafe = (label, fn) => {
      try {
        fn();
      } catch (err) {
        if (typeof console !== 'undefined' && console.error) {
          console.error(`[HDAssetUpgrader] Gagal pada tahap ${label}:`, err);
        }
      }
    };

    runSafe('playableCharacters', () => this.upgradePlayableCharacters(scene));
    runSafe('characterPortraits', () => this.upgradeCharacterPortraits(scene));
    runSafe('collectiblesAndMagic', () => this.upgradeCollectiblesAndMagic(scene));

    for (const lvl of levels) {
      runSafe(`levelEnvironment_${lvl}`, () => this.upgradeLevelEnvironment(scene, lvl));
      runSafe(`levelEnemiesAndBoss_${lvl}`, () => this.upgradeLevelEnemiesAndBoss(scene, lvl));
    }
  }

  /* =========================================================================
     HELPER CEL-SHADING ANIME (OUTLINE, SHADING, HIGHLIGHT, MATA ANIME)
     ========================================================================= */
  static drawAnimeEye(ctx, x, y, w, h, irisColor, glowColor = '#ffffff') {
    // Sklera putih halus
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w * 0.55, h * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris berwarna gradien
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.45, irisColor);
    grad.addColorStop(1, glowColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.55, y + h * 0.52, w * 0.42, h * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bulu mata atas tebal khas anime
    ctx.strokeStyle = HD_CONFIG.INK_COLOR;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x - 0.5, y + 0.6);
    ctx.quadraticCurveTo(x + w * 0.5, y - 0.8, x + w + 0.6, y + 0.7);
    ctx.stroke();

    // Kilau mata ganda (catchlight anime)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + w * 0.38, y + h * 0.32, Math.max(0.7, w * 0.2), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w * 0.72, y + h * 0.68, Math.max(0.4, w * 0.1), 0, Math.PI * 2);
    ctx.fill();
  }

  static strokeCel(ctx, width = 1.1, color = HD_CONFIG.INK_COLOR) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  /* =========================================================================
     1. UPGRADE 4 KARAKTER PLAYABLE (96x108 HD 2x CEL-SHADED ANIME)
     ========================================================================= */
  static upgradePlayableCharacters(scene) {
    const W = 48;
    const H = 54;

    const registerHDChar = (prefix, drawerFn) => {
      for (let i = 0; i < 4; i++) {
        this.replaceTexture(scene, `${prefix}_idle_${i}`, drawerFn('idle', i));
        this.replaceTexture(scene, `${prefix}_run_${i}`, drawerFn('run', i));
      }
      this.replaceTexture(scene, `${prefix}_jump`, drawerFn('jump', 0));
      this.replaceTexture(scene, `${prefix}_fall`, drawerFn('fall', 0));
      for (let i = 0; i < 3; i++) {
        this.replaceTexture(scene, `${prefix}_attack_${i}`, drawerFn('attack', i));
      }
      this.replaceTexture(scene, `${prefix}_hurt`, drawerFn('hurt', 0));
      this.replaceTexture(scene, `${prefix}_death`, drawerFn('death', 0));
    };

    const drawHDHero = (charId) => (frameType, frameIndex = 0) => {
      const { canvas, ctx } = this.createCanvas(W, H, HD_CONFIG.SPRITE_SCALE);
      ctx.save();
      ctx.translate(W / 2, H / 2);

      let bobY = 0;
      let legOffset = 0;
      let cloakWave = 0;
      let weaponAngle = 0;
      let isAttacking = false;
      const isHurt = frameType === 'hurt';
      const isDead = frameType === 'death';

      if (frameType === 'idle') {
        const phase = (frameIndex / 4) * Math.PI * 2;
        bobY = Math.sin(phase) * 1.4;
        cloakWave = Math.sin(phase) * 2.2;
      } else if (frameType === 'run') {
        const phase = (frameIndex / 4) * Math.PI * 2;
        bobY = Math.abs(Math.sin(phase)) * -2.8;
        legOffset = Math.sin(phase) * 7.5;
        cloakWave = Math.cos(phase) * 4.0 + 3.5;
        weaponAngle = Math.sin(phase) * 14;
      } else if (frameType === 'jump') {
        bobY = -4.2;
        legOffset = -4.5;
        cloakWave = 5;
        weaponAngle = -15;
      } else if (frameType === 'fall') {
        bobY = 1.8;
        legOffset = 3.5;
        cloakWave = -4;
        weaponAngle = 12;
      } else if (frameType === 'attack') {
        isAttacking = true;
        weaponAngle = frameIndex === 0 ? -52 : (frameIndex === 1 ? 38 : 88);
        cloakWave = 4 + frameIndex * 1.5;
      }

      if (isDead) {
        ctx.rotate(Math.PI / 2.4);
        ctx.translate(6, 12);
        ctx.globalAlpha = 0.65;
      }

      // Bayangan pijakan halus di bawah kaki (grounding contact shadow)
      if (!isDead && frameType !== 'jump' && frameType !== 'fall') {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
        ctx.beginPath();
        ctx.ellipse(0, 23.5, 11, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Palet & Gaya Siluet Khusus Per Karakter
      if (charId === 'shadow_knight') {
        // --- Jubah Anime Berlapis dengan Rim Cahaya Cyan ---
        const capeGrad = ctx.createLinearGradient(-18, -6 + bobY, 2, 20 + bobY);
        capeGrad.addColorStop(0, '#1e1b4b');
        capeGrad.addColorStop(0.6, '#0f172a');
        capeGrad.addColorStop(1, '#312e81');
        ctx.fillStyle = capeGrad;
        ctx.beginPath();
        ctx.moveTo(-6, -6 + bobY);
        ctx.quadraticCurveTo(-18 - cloakWave, 4 + bobY, -19 - cloakWave, 17 + bobY);
        ctx.lineTo(-10 - cloakWave * 0.4, 15 + bobY);
        ctx.lineTo(-4, 19 + bobY);
        ctx.lineTo(3, 7 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        // Garis rune cyan bercahaya di tepi jubah
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-18 - cloakWave, 16.2 + bobY);
        ctx.lineTo(-5, 18.2 + bobY);
        ctx.stroke();

        // --- Kaki & Sepatu Zirah Baja Bergradasi ---
        this.drawCelLeg(ctx, -7.5 - legOffset * 0.65, 8 + bobY, 5.2, 14, '#1e293b', '#94a3b8', '#38bdf8');
        this.drawCelLeg(ctx, 2.5 + legOffset * 0.85, 8 + bobY, 5.2, 14, '#1e293b', '#cbd5e1', '#38bdf8');

        // --- Tubuh Zirah Ksatria Cel-Shaded ---
        const armorGrad = ctx.createLinearGradient(-8, -9 + bobY, 8, 9 + bobY);
        armorGrad.addColorStop(0, '#64748b');
        armorGrad.addColorStop(0.45, '#334155');
        armorGrad.addColorStop(1, '#1e293b');
        ctx.fillStyle = armorGrad;
        ctx.beginPath();
        ctx.roundRect(-8, -8.5 + bobY, 16, 17.5, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.05);

        // Pelat dada baja perak + highlight kilau
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(-6.5, -7 + bobY);
        ctx.lineTo(6.5, -7 + bobY);
        ctx.lineTo(5, 2 + bobY);
        ctx.lineTo(0, 4.5 + bobY);
        ctx.lineTo(-5, 2 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.85);
        // Specular highlight pada pelat dada
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillRect(-4.5, -5.5 + bobY, 3, 4.5);

        // Bros Emas & Sabuk
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -3 + bobY, 2.4, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 0.7);

        // --- Kepala Anime & Wajah Bershading ---
        this.drawAnimeHead(ctx, bobY, '#fde8d7', '#f5cbb0', '#00e5ff', '#e0f2fe');

        // --- Rambut Perak Runcing Berlapis dengan Highlight Halo ---
        const hairGrad = ctx.createLinearGradient(0, -27 + bobY, 0, -11 + bobY);
        hairGrad.addColorStop(0, '#ffffff');
        hairGrad.addColorStop(0.5, '#cbd5e1');
        hairGrad.addColorStop(1, '#64748b');
        ctx.fillStyle = hairGrad;
        ctx.beginPath();
        ctx.moveTo(-9, -16 + bobY);
        ctx.lineTo(-13, -22 + bobY);
        ctx.lineTo(-6, -25.5 + bobY);
        ctx.lineTo(1.5, -26.5 + bobY);
        ctx.lineTo(9.5, -23.5 + bobY);
        ctx.lineTo(12.5, -17.5 + bobY);
        ctx.lineTo(8, -12.5 + bobY);
        ctx.lineTo(5.5, -16 + bobY);
        ctx.lineTo(1.2, -12 + bobY);
        ctx.lineTo(-3, -16.8 + bobY);
        ctx.lineTo(-7.2, -13.5 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.95);
        // Anime hair shine ribbon
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-6, -21 + bobY);
        ctx.quadraticCurveTo(1, -23.5 + bobY, 7, -20.5 + bobY);
        ctx.stroke();

        // --- Pedang Baja Surgawi HD ---
        ctx.save();
        ctx.translate(6.5, bobY);
        ctx.rotate((weaponAngle * Math.PI) / 180);
        // Gagang & Pelindung Emas
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-1.3, -2, 2.6, 6.5);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(-5, -3.5);
        ctx.lineTo(5, -3.5);
        ctx.lineTo(3.5, -1);
        ctx.lineTo(-3.5, -1);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.8);
        // Bilah pedang bercahaya dua sisi
        const bladeGrad = ctx.createLinearGradient(-2, -4, 2, -26);
        bladeGrad.addColorStop(0, '#ffffff');
        bladeGrad.addColorStop(0.55, '#38bdf8');
        bladeGrad.addColorStop(1, '#e0f2fe');
        ctx.fillStyle = bladeGrad;
        ctx.beginPath();
        ctx.moveTo(-2.4, -3.8);
        ctx.lineTo(2.4, -3.8);
        ctx.lineTo(1.6, -23.5);
        ctx.lineTo(0, -27.5);
        ctx.lineTo(-1.6, -23.5);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.85, '#0369a1');
        // Garis tengah kilau bilah
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(0, -25);
        ctx.stroke();
        ctx.restore();

        if (isAttacking) {
          this.drawHDAttackArc(ctx, 8, bobY, 26, '#00f0ff', '#ffffff', 4.2);
        }
      } else if (charId === 'arcane_mage') {
        // --- Lingkaran Rune Arkana Halus di Belakang ---
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.42)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(-1, -2 + bobY, 15, 0, Math.PI * 2);
        ctx.stroke();

        // --- Jubah Panjang Penyihir Berlapis dengan Lipatan Cel-Shading ---
        const robeGrad = ctx.createLinearGradient(-10, -8 + bobY, 10, 22 + bobY);
        robeGrad.addColorStop(0, '#6d28d9');
        robeGrad.addColorStop(0.5, '#3b0764');
        robeGrad.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = robeGrad;
        ctx.beginPath();
        ctx.moveTo(-7.5, -6.5 + bobY);
        ctx.lineTo(7.5, -6.5 + bobY);
        ctx.quadraticCurveTo(10 + cloakWave * 0.4, 8 + bobY, 12 + cloakWave * 0.5, 21.5 + bobY);
        ctx.lineTo(-12.5 - cloakWave * 0.6, 21.5 + bobY);
        ctx.quadraticCurveTo(-10 - cloakWave * 0.3, 8 + bobY, -7.5, -6.5 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.05);

        // Kain panel tengah & pita emas bawah
        ctx.fillStyle = '#9333ea';
        ctx.beginPath();
        ctx.moveTo(-3.2, -4 + bobY);
        ctx.lineTo(3.2, -4 + bobY);
        ctx.lineTo(5 + cloakWave * 0.2, 20.5 + bobY);
        ctx.lineTo(-5 - cloakWave * 0.2, 20.5 + bobY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-11 - cloakWave * 0.5, 19 + bobY);
        ctx.lineTo(10.5 + cloakWave * 0.4, 19 + bobY);
        ctx.stroke();

        // Mantel bahu & bros bintang emas
        ctx.fillStyle = '#5b21b6';
        ctx.beginPath();
        ctx.roundRect(-10, -8.5 + bobY, 20, 8.5, 4);
        ctx.fill();
        this.strokeCel(ctx, 0.95);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-7, 2 + bobY, 14, 2.2);
        ctx.beginPath();
        ctx.arc(0, -4 + bobY, 2.5, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 0.7);

        // Rambut Pirang Bergelombang Panjang di Belakang
        const bHair = ctx.createLinearGradient(0, -18 + bobY, 0, 2 + bobY);
        bHair.addColorStop(0, '#fef08a');
        bHair.addColorStop(1, '#eab308');
        ctx.fillStyle = bHair;
        ctx.beginPath();
        ctx.moveTo(-7.5, -16 + bobY);
        ctx.quadraticCurveTo(-13 - cloakWave * 0.2, -8 + bobY, -11, 1 + bobY);
        ctx.lineTo(-5, -1 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.85);

        // Kepala Anime & Mata Violet Bercahaya
        this.drawAnimeHead(ctx, bobY, '#fde8d7', '#f5cbb0', '#c084fc', '#f5d0fe');

        // Poni Pirang
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(-7, -17 + bobY);
        ctx.lineTo(7, -17 + bobY);
        ctx.lineTo(5.5, -12.5 + bobY);
        ctx.lineTo(1.5, -15 + bobY);
        ctx.lineTo(-2.5, -11.5 + bobY);
        ctx.lineTo(-6, -15 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.8);

        // Topi Penyihir Runcing Melengkung HD
        const hatGrad = ctx.createLinearGradient(-10, -27 + bobY, 10, -16 + bobY);
        hatGrad.addColorStop(0, '#6b21a8');
        hatGrad.addColorStop(1, '#2e1065');
        ctx.fillStyle = hatGrad;
        ctx.beginPath();
        ctx.ellipse(0, -17 + bobY, 13.5, 3.8, -0.06, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        ctx.beginPath();
        ctx.moveTo(-9, -17.5 + bobY);
        ctx.lineTo(8.5, -17.5 + bobY);
        ctx.quadraticCurveTo(4, -24 + bobY, -10.5, -26 + bobY);
        ctx.quadraticCurveTo(-5, -22 + bobY, -9, -17.5 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-7.5, -18.2 + bobY);
        ctx.lineTo(7.5, -18.2 + bobY);
        ctx.stroke();

        // Tongkat Kristal Arkana HD
        ctx.save();
        ctx.translate(8.5, 2 + bobY);
        ctx.rotate((weaponAngle * Math.PI) / 180);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-1.5, -18, 3, 27);
        this.strokeCel(ctx, 0.75);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-2.8, -18, 5.6, 3.2);
        // Aura kristal & berlian bercahaya
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(0, -22, 6.5, 0, Math.PI * 2);
        ctx.fill();
        const crysGrad = ctx.createLinearGradient(-4, -27, 4, -17);
        crysGrad.addColorStop(0, '#ffffff');
        crysGrad.addColorStop(0.5, '#38bdf8');
        crysGrad.addColorStop(1, '#a855f7');
        ctx.fillStyle = crysGrad;
        ctx.beginPath();
        ctx.moveTo(0, -27.5);
        ctx.lineTo(4.2, -22);
        ctx.lineTo(0, -16.5);
        ctx.lineTo(-4.2, -22);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.8, '#0284c7');
        ctx.restore();

        if (isAttacking) {
          this.drawHDAttackArc(ctx, 13, -3 + bobY, 16 + frameIndex * 3, '#c084fc', '#38bdf8', 3.2);
        }
      } else if (charId === 'inferno_blade') {
        // --- Syal Bara Api Berkibar Dinamis ---
        const scarfGrad = ctx.createLinearGradient(-4, -8 + bobY, -22, 10 + bobY);
        scarfGrad.addColorStop(0, '#991b1b');
        scarfGrad.addColorStop(0.55, '#f97316');
        scarfGrad.addColorStop(1, '#fef08a');
        ctx.fillStyle = scarfGrad;
        ctx.beginPath();
        ctx.moveTo(-4, -8 + bobY);
        ctx.quadraticCurveTo(-15 - cloakWave * 0.6, -5 + bobY, -21 - cloakWave * 0.7, -1 + bobY);
        ctx.lineTo(-15 - cloakWave * 0.4, 5 + bobY);
        ctx.lineTo(-21 - cloakWave * 0.5, 11 + bobY);
        ctx.lineTo(-6, 4.5 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.95);

        // --- Kaki Zirah Obsidian & Baja Merah ---
        this.drawCelLeg(ctx, -8.5 - legOffset * 0.65, 8 + bobY, 6, 14, '#1c1917', '#b91c1c', '#f97316');
        this.drawCelLeg(ctx, 2.5 + legOffset * 0.85, 8 + bobY, 6, 14, '#1c1917', '#dc2626', '#f97316');

        // --- Zirah Naga Obsidian Kekar + Retakan Magma ---
        const obsGrad = ctx.createLinearGradient(-10, -9 + bobY, 10, 9 + bobY);
        obsGrad.addColorStop(0, '#44403c');
        obsGrad.addColorStop(0.5, '#292524');
        obsGrad.addColorStop(1, '#1c1917');
        ctx.fillStyle = obsGrad;
        ctx.beginPath();
        ctx.roundRect(-10, -9 + bobY, 20, 18, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.1);

        // Inti magma menyala di dada
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(0, -6.5 + bobY);
        ctx.lineTo(4.5, -1 + bobY);
        ctx.lineTo(0, 4.5 + bobY);
        ctx.lineTo(-4.5, -1 + bobY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, -1 + bobY, 2.0, 0, Math.PI * 2);
        ctx.fill();

        // Pelindung Bahu Berduri Naga
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.moveTo(-11, -3 + bobY);
        ctx.lineTo(-15.5, -13.5 + bobY);
        ctx.lineTo(-6, -9 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.95);
        ctx.beginPath();
        ctx.moveTo(11, -3 + bobY);
        ctx.lineTo(15, -13.5 + bobY);
        ctx.lineTo(6, -9 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.95);

        // Kepala & Mata Emas Tegas
        this.drawAnimeHead(ctx, bobY, '#fde8d7', '#f1be9e', '#f59e0b', '#fef08a');

        // Rambut Api Liar Berlapis
        const fHair = ctx.createLinearGradient(0, -27 + bobY, 0, -12 + bobY);
        fHair.addColorStop(0, '#fef08a');
        fHair.addColorStop(0.4, '#f97316');
        fHair.addColorStop(1, '#991b1b');
        ctx.fillStyle = fHair;
        ctx.beginPath();
        ctx.moveTo(-9, -17 + bobY);
        ctx.lineTo(-14.5, -24.5 + bobY);
        ctx.lineTo(-6.5, -24 + bobY);
        ctx.lineTo(-3, -27.5 + bobY);
        ctx.lineTo(3, -26 + bobY);
        ctx.lineTo(10.5, -24 + bobY);
        ctx.lineTo(12.5, -17.5 + bobY);
        ctx.lineTo(7, -13.5 + bobY);
        ctx.lineTo(3, -17 + bobY);
        ctx.lineTo(0, -12.5 + bobY);
        ctx.lineTo(-4.5, -17 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.95);

        // Pedang Besar Api Bergerigi HD
        ctx.save();
        ctx.translate(7.5, bobY);
        ctx.rotate((weaponAngle * Math.PI) / 180);
        ctx.fillStyle = '#44403c';
        ctx.fillRect(-1.6, -2, 3.2, 7);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(-6.5, -5.5);
        ctx.lineTo(6.5, -5.5);
        ctx.lineTo(4, -2);
        ctx.lineTo(-4, -2);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.85);

        const fireBlade = ctx.createLinearGradient(0, -4, 0, -28);
        fireBlade.addColorStop(0, '#991b1b');
        fireBlade.addColorStop(0.5, '#f97316');
        fireBlade.addColorStop(0.85, '#facc15');
        fireBlade.addColorStop(1, '#ffffff');
        ctx.fillStyle = fireBlade;
        ctx.beginPath();
        ctx.moveTo(-3.8, -5.5);
        ctx.lineTo(3.8, -5.5);
        ctx.lineTo(4.8, -13.5);
        ctx.lineTo(2.8, -16.5);
        ctx.lineTo(4.2, -22.5);
        ctx.lineTo(0, -28);
        ctx.lineTo(-3.8, -22.5);
        ctx.lineTo(-2.6, -14.5);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.9, '#7c2d12');
        ctx.restore();

        if (isAttacking) {
          this.drawHDAttackArc(ctx, 8, bobY, 27, '#f97316', '#fef08a', 5.6);
        }
      } else {
        // CELESTIAL REAPER: Sayap Energi Kosmik, Halo Emas, Tudung Astral, Sabit-Pedang Kosmik
        const wingBeat = Math.sin((frameIndex / 4) * Math.PI * 2) * 3.5;
        const wingGrad = ctx.createLinearGradient(-4, -8 + bobY, -23, 8 + bobY);
        wingGrad.addColorStop(0, 'rgba(0, 240, 255, 0.95)');
        wingGrad.addColorStop(0.55, 'rgba(99, 102, 241, 0.8)');
        wingGrad.addColorStop(1, 'rgba(192, 132, 252, 0.3)');
        ctx.fillStyle = wingGrad;
        // Sayap Utama Atas
        ctx.beginPath();
        ctx.moveTo(-4, -6 + bobY);
        ctx.quadraticCurveTo(-15, -18 + bobY + wingBeat, -23, -15 + bobY + wingBeat);
        ctx.lineTo(-17, -4 + bobY + wingBeat * 0.4);
        ctx.lineTo(-6, -1 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.85, '#38bdf8');
        // Sayap Bawah
        ctx.beginPath();
        ctx.moveTo(-4, -1 + bobY);
        ctx.quadraticCurveTo(-16, 4 + bobY - wingBeat * 0.5, -20, 7 + bobY - wingBeat * 0.5);
        ctx.lineTo(-13, 12 + bobY);
        ctx.lineTo(-5, 4 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.8, '#818cf8');

        // Halo Bintang Emas Bercahaya
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(0, -24.5 + bobY, 8.5, 2.4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Kaki & Sepatu Astral
        this.drawCelLeg(ctx, -7 - legOffset * 0.6, 9 + bobY, 4.8, 13, '#0f172a', '#e0f2fe', '#facc15');
        this.drawCelLeg(ctx, 2.5 + legOffset * 0.8, 9 + bobY, 4.8, 13, '#0f172a', '#f8fafc', '#facc15');

        // Jubah Astral Putih-Biru Malam
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(-8, -8 + bobY);
        ctx.lineTo(8, -8 + bobY);
        ctx.lineTo(10.5, 14.5 + bobY);
        ctx.lineTo(-10.5, 14.5 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0);

        const cChest = ctx.createLinearGradient(-7, -8 + bobY, 7, 5 + bobY);
        cChest.addColorStop(0, '#ffffff');
        cChest.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = cChest;
        ctx.beginPath();
        ctx.roundRect(-7, -8 + bobY, 14, 12.5, 3.5);
        ctx.fill();
        this.strokeCel(ctx, 0.9);
        ctx.fillStyle = '#00f0ff';
        ctx.beginPath();
        ctx.arc(0, -2 + bobY, 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Tudung Kosmik & Wajah Mata Emas
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, -14 + bobY, 9.2, Math.PI * 0.75, Math.PI * 2.25);
        ctx.lineTo(8.5, -8 + bobY);
        ctx.lineTo(-8.5, -8 + bobY);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0, '#00f0ff');

        this.drawAnimeHead(ctx, bobY + 1, '#e2e8f0', '#cbd5e1', '#facc15', '#ffffff');

        // Bilah Sabit-Pedang Energi Kosmik HD
        ctx.save();
        ctx.translate(7.5, 1 + bobY);
        ctx.rotate((weaponAngle * Math.PI) / 180);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-1.1, -10, 2.2, 18);
        this.strokeCel(ctx, 0.7);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -9, 3, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 0.7);

        const cosmicGrad = ctx.createLinearGradient(-2, -10, 11, -27);
        cosmicGrad.addColorStop(0, '#ffffff');
        cosmicGrad.addColorStop(0.35, '#00f0ff');
        cosmicGrad.addColorStop(1, '#818cf8');
        ctx.fillStyle = cosmicGrad;
        ctx.beginPath();
        ctx.moveTo(-1, -10);
        ctx.quadraticCurveTo(11, -16, 4.5, -28);
        ctx.quadraticCurveTo(3.2, -18, -3.2, -12);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.85, '#0284c7');
        ctx.restore();

        if (isAttacking) {
          this.drawHDAttackArc(ctx, 9, bobY, 27, '#00f0ff', '#facc15', 4.8);
        }
      }

      // Efek kilatan merah tipis saat Hurt
      if (isHurt) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.beginPath();
        ctx.arc(0, bobY, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      return canvas;
    };

    // Terapkan pada keempat karakter + alias legacy player_*
    const shadowDrawer = drawHDHero('shadow_knight');
    registerHDChar('player', shadowDrawer);
    registerHDChar('char_shadow_knight', shadowDrawer);
    registerHDChar('char_arcane_mage', drawHDHero('arcane_mage'));
    registerHDChar('char_inferno_blade', drawHDHero('inferno_blade'));
    registerHDChar('char_celestial_reaper', drawHDHero('celestial_reaper'));
  }

  static drawCelLeg(ctx, x, y, w, h, pantsColor, bootColor, trimColor) {
    ctx.fillStyle = pantsColor;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 2);
    ctx.fill();
    this.strokeCel(ctx, 0.85);

    ctx.fillStyle = bootColor;
    ctx.beginPath();
    ctx.roundRect(x - 0.5, y + h * 0.55, w + 1, h * 0.45, 2);
    ctx.fill();
    this.strokeCel(ctx, 0.85);

    ctx.fillStyle = trimColor;
    ctx.fillRect(x, y + h * 0.58, w, 1.4);
  }

  static drawAnimeHead(ctx, bobY, skinLight, skinShadow, eyeColor, eyeGlow) {
    // Leher dengan bayangan dagu
    ctx.fillStyle = skinShadow;
    ctx.fillRect(-2.6, -11 + bobY, 5.2, 4);

    // Bentuk rahang lancip khas anime
    const faceGrad = ctx.createLinearGradient(-6, -19 + bobY, 6, -7 + bobY);
    faceGrad.addColorStop(0, skinLight);
    faceGrad.addColorStop(1, skinShadow);
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.moveTo(-6.5, -18.5 + bobY);
    ctx.lineTo(6.5, -18.5 + bobY);
    ctx.lineTo(5.8, -11 + bobY);
    ctx.quadraticCurveTo(3, -8 + bobY, 0, -7.2 + bobY);
    ctx.quadraticCurveTo(-3, -8 + bobY, -5.8, -11 + bobY);
    ctx.closePath();
    ctx.fill();
    this.strokeCel(ctx, 0.9);

    // Mata anime kanan (hadap kanan)
    this.drawAnimeEye(ctx, 0.8, -14.8 + bobY, 3.6, 4.2, eyeColor, eyeGlow);

    // Rona pipi halus
    ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0.5, -10.2 + bobY, 1.8, 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  static drawHDAttackArc(ctx, x, y, radius, outerColor, innerColor, lineW) {
    ctx.save();
    ctx.strokeStyle = outerColor;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = lineW + 4;
    ctx.beginPath();
    ctx.arc(x, y, radius, -0.68 * Math.PI, 0.45 * Math.PI, false);
    ctx.stroke();

    ctx.globalAlpha = 0.92;
    ctx.lineWidth = lineW;
    ctx.beginPath();
    ctx.arc(x, y, radius, -0.65 * Math.PI, 0.42 * Math.PI, false);
    ctx.stroke();

    ctx.strokeStyle = innerColor;
    ctx.lineWidth = Math.max(1.5, lineW * 0.45);
    ctx.beginPath();
    ctx.arc(x, y, radius - 2.5, -0.58 * Math.PI, 0.35 * Math.PI, false);
    ctx.stroke();
    ctx.restore();
  }

  /* =========================================================================
     2. UPGRADE 4 POTRET KARAKTER HD (208x208 ANIME FANTASY PORTRAITS)
     ========================================================================= */
  static upgradeCharacterPortraits(scene) {
    const logicalS = 104;
    const drawHDPortrait = (charId) => {
      const { canvas, ctx } = this.createCanvas(logicalS, logicalS, 2); // 208x208 HD!

      // Latar belakang gradien sinematik + sinar halo anime
      const bgGrad = ctx.createRadialGradient(52, 46, 8, 52, 52, 70);
      if (charId === 'shadow_knight') {
        bgGrad.addColorStop(0, '#0ea5e9');
        bgGrad.addColorStop(0.45, '#1e3a8a');
        bgGrad.addColorStop(1, '#050918');
      } else if (charId === 'arcane_mage') {
        bgGrad.addColorStop(0, '#c084fc');
        bgGrad.addColorStop(0.45, '#581c87');
        bgGrad.addColorStop(1, '#100522');
      } else if (charId === 'inferno_blade') {
        bgGrad.addColorStop(0, '#fb923c');
        bgGrad.addColorStop(0.45, '#991b1b');
        bgGrad.addColorStop(1, '#180504');
      } else {
        bgGrad.addColorStop(0, '#22d3ee');
        bgGrad.addColorStop(0.45, '#312e81');
        bgGrad.addColorStop(1, '#040617');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, logicalS, logicalS);

      // Sinar diagonal anime di latar belakang
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.lineTo(104, 0);
      ctx.lineTo(104, 34);
      ctx.lineTo(0, 56);
      ctx.closePath();
      ctx.fill();

      // Partikel cahaya bintang
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      [[14, 16, 1.8], [88, 18, 1.4], [18, 84, 1.2], [86, 80, 1.6], [52, 10, 1.3]].forEach(([px, py, pr]) => {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.save();
      ctx.translate(52, 60);

      if (charId === 'shadow_knight') {
        // Pedang surgawi di belakang bahu
        ctx.save();
        ctx.rotate(0.48);
        const sb = ctx.createLinearGradient(0, -54, 0, 0);
        sb.addColorStop(0, '#ffffff');
        sb.addColorStop(1, '#0284c7');
        ctx.fillStyle = sb;
        ctx.fillRect(-3.5, -54, 7, 50);
        this.strokeCel(ctx, 1.2);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-10, -7, 20, 4.5);
        this.strokeCel(ctx, 1.0);
        ctx.restore();

        // Jubah & Zirah Bahu Cel-Shaded
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(-40, 46);
        ctx.lineTo(-26, 12);
        ctx.lineTo(26, 12);
        ctx.lineTo(40, 46);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.4);

        const pArm = ctx.createLinearGradient(-22, 12, 22, 44);
        pArm.addColorStop(0, '#94a3b8');
        pArm.addColorStop(1, '#334155');
        ctx.fillStyle = pArm;
        ctx.beginPath();
        ctx.roundRect(-22, 14, 44, 32, 8);
        ctx.fill();
        this.strokeCel(ctx, 1.3);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, 23, 5.5, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.0);

        // Wajah & Mata Anime HD
        this.drawPortraitFace(ctx, '#fde8d7', '#f5cbb0', '#00e5ff', '#e0f2fe');

        // Rambut Perak Runcing + Highlight
        const hGrad = ctx.createLinearGradient(0, -40, 0, -4);
        hGrad.addColorStop(0, '#ffffff');
        hGrad.addColorStop(0.55, '#cbd5e1');
        hGrad.addColorStop(1, '#64748b');
        ctx.fillStyle = hGrad;
        ctx.beginPath();
        ctx.moveTo(-23, -10);
        ctx.lineTo(-28, -25);
        ctx.lineTo(-13, -33);
        ctx.lineTo(0, -40);
        ctx.lineTo(15, -33);
        ctx.lineTo(27, -23);
        ctx.lineTo(22, -8);
        ctx.lineTo(14, -16);
        ctx.lineTo(4, -7);
        ctx.lineTo(-2, -18);
        ctx.lineTo(-11, -8);
        ctx.lineTo(-17, -17);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.3);
      } else if (charId === 'arcane_mage') {
        // Cincin sihir arkana
        ctx.strokeStyle = 'rgba(216, 180, 254, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -6, 38, 0, Math.PI * 2);
        ctx.stroke();

        // Tongkat kristal
        ctx.fillStyle = '#78350f';
        ctx.fillRect(25, -18, 5, 64);
        this.strokeCel(ctx, 1.0);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(27.5, -36);
        ctx.lineTo(36, -23);
        ctx.lineTo(27.5, -10);
        ctx.lineTo(19, -23);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.1, '#0284c7');

        // Jubah Penyihir
        ctx.fillStyle = '#4c1d95';
        ctx.beginPath();
        ctx.moveTo(-36, 46);
        ctx.lineTo(-22, 12);
        ctx.lineTo(22, 12);
        ctx.lineTo(36, 46);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.4);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, 21, 5.5, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.0);

        // Rambut pirang panjang
        const mHair = ctx.createLinearGradient(0, -18, 0, 24);
        mHair.addColorStop(0, '#fef08a');
        mHair.addColorStop(1, '#eab308');
        ctx.fillStyle = mHair;
        ctx.beginPath();
        ctx.roundRect(-22, -15, 44, 36, 12);
        ctx.fill();
        this.strokeCel(ctx, 1.2);

        this.drawPortraitFace(ctx, '#fde8d7', '#f5cbb0', '#c084fc', '#f5d0fe');

        // Topi penyihir melengkung
        const hatG = ctx.createLinearGradient(-20, -46, 20, -16);
        hatG.addColorStop(0, '#7e22ce');
        hatG.addColorStop(1, '#2e1065');
        ctx.fillStyle = hatG;
        ctx.beginPath();
        ctx.ellipse(0, -17, 34, 8.5, -0.05, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.3);
        ctx.beginPath();
        ctx.moveTo(-19, -18);
        ctx.lineTo(19, -18);
        ctx.quadraticCurveTo(6, -34, -17, -42);
        ctx.quadraticCurveTo(-8, -28, -19, -18);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.3);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-17, -19);
        ctx.lineTo(17, -19);
        ctx.stroke();
      } else if (charId === 'inferno_blade') {
        ctx.save();
        ctx.rotate(-0.42);
        const fb = ctx.createLinearGradient(0, -56, 0, 0);
        fb.addColorStop(0, '#fef08a');
        fb.addColorStop(0.5, '#f97316');
        fb.addColorStop(1, '#991b1b');
        ctx.fillStyle = fb;
        ctx.fillRect(-6.5, -56, 13, 56);
        this.strokeCel(ctx, 1.3);
        ctx.restore();

        // Pelindung bahu berduri
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.moveTo(-38, 32);
        ctx.lineTo(-44, 4);
        ctx.lineTo(-18, 14);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.3);
        ctx.beginPath();
        ctx.moveTo(38, 32);
        ctx.lineTo(44, 4);
        ctx.lineTo(18, 14);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.3);

        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.roundRect(-24, 14, 48, 32, 6);
        ctx.fill();
        this.strokeCel(ctx, 1.3);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.roundRect(-19, 8, 38, 12, 5);
        ctx.fill();
        this.strokeCel(ctx, 1.2);

        this.drawPortraitFace(ctx, '#fde8d7', '#efc0a0', '#f59e0b', '#fef08a');

        const fHair = ctx.createLinearGradient(0, -44, 0, -8);
        fHair.addColorStop(0, '#fef08a');
        fHair.addColorStop(0.45, '#f97316');
        fHair.addColorStop(1, '#991b1b');
        ctx.fillStyle = fHair;
        ctx.beginPath();
        ctx.moveTo(-23, -8);
        ctx.lineTo(-31, -29);
        ctx.lineTo(-14, -27);
        ctx.lineTo(-6, -44);
        ctx.lineTo(4, -33);
        ctx.lineTo(17, -40);
        ctx.lineTo(29, -23);
        ctx.lineTo(21, -8);
        ctx.lineTo(12, -17);
        ctx.lineTo(0, -7);
        ctx.lineTo(-11, -17);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.3);
      } else {
        // Sayap kosmik ganda
        ctx.fillStyle = 'rgba(0, 240, 255, 0.55)';
        ctx.beginPath();
        ctx.moveTo(-10, 10);
        ctx.lineTo(-47, -26);
        ctx.lineTo(-37, 15);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0, '#38bdf8');
        ctx.beginPath();
        ctx.moveTo(10, 10);
        ctx.lineTo(47, -26);
        ctx.lineTo(37, 15);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0, '#38bdf8');

        // Halo bintang emas
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(0, -37, 23, 6.2, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Jubah astral
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(-36, 46);
        ctx.lineTo(-22, 12);
        ctx.lineTo(22, 12);
        ctx.lineTo(36, 46);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.3);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(-16, 14, 32, 32, 6);
        ctx.fill();
        this.strokeCel(ctx, 1.1);
        ctx.fillStyle = '#00f0ff';
        ctx.beginPath();
        ctx.arc(0, 24, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Tudung astral
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, -9, 23, Math.PI * 0.85, Math.PI * 2.15);
        ctx.lineTo(21, 14);
        ctx.lineTo(-21, 14);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.6, '#00f0ff');

        this.drawPortraitFace(ctx, '#e2e8f0', '#cbd5e1', '#facc15', '#ffffff');
      }

      ctx.restore();

      // Bingkai anime elegan di tepi potret
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(1.5, 1.5, logicalS - 3, logicalS - 3);
      return canvas;
    };

    ['shadow_knight', 'arcane_mage', 'inferno_blade', 'celestial_reaper'].forEach((id) => {
      this.replaceTexture(scene, `portrait_${id}`, drawHDPortrait(id));
    });
  }

  static drawPortraitFace(ctx, skinLight, skinShadow, eyeColor, eyeGlow) {
    ctx.fillStyle = skinShadow;
    ctx.fillRect(-6, 4, 12, 12);

    const fg = ctx.createLinearGradient(-14, -18, 14, 12);
    fg.addColorStop(0, skinLight);
    fg.addColorStop(1, skinShadow);
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-15, -18);
    ctx.lineTo(15, -18);
    ctx.lineTo(13, 3);
    ctx.quadraticCurveTo(6, 10, 0, 12);
    ctx.quadraticCurveTo(-6, 10, -13, 3);
    ctx.closePath();
    ctx.fill();
    this.strokeCel(ctx, 1.2);

    this.drawAnimeEye(ctx, -10.5, -8.5, 6.5, 7, eyeColor, eyeGlow);
    this.drawAnimeEye(ctx, 4, -8.5, 6.5, 7, eyeColor, eyeGlow);

    // Mulut tegas khas pahlawan anime
    ctx.strokeStyle = '#9f6b56';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-3.5, 5.5);
    ctx.quadraticCurveTo(0, 6.8, 3.5, 5.2);
    ctx.stroke();
  }

  /* =========================================================================
     3. UPGRADE KOLEKTIBEL, PORTAL & PARTIKEL HD (2x SUPERSAMPLED)
     ========================================================================= */
  static upgradeCollectiblesAndMagic(scene) {
    // 1. Koin Emas HD (24x24 -> 48x48)
    {
      const { canvas, ctx } = this.createCanvas(24, 24, 2);
      const grad = ctx.createRadialGradient(9, 9, 2, 12, 12, 11);
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.5, '#facc15');
      grad.addColorStop(1, '#b45309');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(12, 12, 10, 0, Math.PI * 2);
      ctx.fill();
      this.strokeCel(ctx, 1.1, '#78350f');
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(12, 12, 7.2, 0, Math.PI * 2);
      ctx.stroke();
      // Simbol bintang di tengah koin
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.moveTo(12, 7);
      ctx.lineTo(13.8, 10.5);
      ctx.lineTo(17, 12);
      ctx.lineTo(13.8, 13.5);
      ctx.lineTo(12, 17);
      ctx.lineTo(10.2, 13.5);
      ctx.lineTo(7, 12);
      ctx.lineTo(10.2, 10.5);
      ctx.closePath();
      ctx.fill();
      this.replaceTexture(scene, 'item_coin', canvas);
    }

    // 2. Ramuan Darah HD (22x26 -> 44x52)
    {
      const { canvas, ctx } = this.createCanvas(22, 26, 2);
      // Leher botol & tutup kayu
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(8, 5, 6, 6);
      this.strokeCel(ctx, 0.9);
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.roundRect(7.5, 2, 7, 4, 1.5);
      ctx.fill();
      this.strokeCel(ctx, 0.9);
      // Botol kaca berisi cairan ruby bercahaya
      const potG = ctx.createRadialGradient(9, 15, 2, 11, 17, 9);
      potG.addColorStop(0, '#fda4af');
      potG.addColorStop(0.45, '#ef4444');
      potG.addColorStop(1, '#881337');
      ctx.fillStyle = potG;
      ctx.beginPath();
      ctx.arc(11, 17, 8, 0, Math.PI * 2);
      ctx.fill();
      this.strokeCel(ctx, 1.1);
      // Kilau kaca lengkung
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(11, 17, 5.5, Math.PI * 1.1, Math.PI * 1.5);
      ctx.stroke();
      this.replaceTexture(scene, 'item_potion', canvas);
    }

    // 3. Portal Kemenangan HD (56x76 -> 112x152)
    {
      const { canvas, ctx } = this.createCanvas(56, 76, 2);
      // Gerbang batu kuno berlapis
      const pGrad = ctx.createLinearGradient(0, 0, 56, 76);
      pGrad.addColorStop(0, '#4338ca');
      pGrad.addColorStop(0.5, '#1e1b4b');
      pGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(4, 14, 11, 62, 3);
      ctx.roundRect(41, 14, 11, 62, 3);
      ctx.roundRect(0, 7, 56, 11, 4);
      ctx.roundRect(5, 2, 46, 7, 3);
      ctx.fill();
      this.strokeCel(ctx, 1.2);

      // Pusaran galaksi bercahaya di dalam gerbang
      const vort = ctx.createRadialGradient(28, 45, 3, 28, 45, 24);
      vort.addColorStop(0, '#ffffff');
      vort.addColorStop(0.3, '#00f0ff');
      vort.addColorStop(0.65, '#8b5cf6');
      vort.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = vort;
      ctx.beginPath();
      ctx.ellipse(28, 45, 19, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cincin pusaran kosmik
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(28, 45, 12, 20, 0.2, 0, Math.PI * 1.6);
      ctx.stroke();

      // Ukiran rune bercahaya di pilar
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(7.5, 24, 4, 12);
      ctx.strokeRect(44.5, 24, 4, 12);
      this.replaceTexture(scene, 'goal_portal', canvas);
    }
  }

  /* =========================================================================
     4. UPGRADE LINGKUNGAN 5 LEVEL (1280x720 HD PARALLAX + 2x HD TILES)
     ========================================================================= */
  static upgradeLevelEnvironment(scene, levelId) {
    const W = HD_CONFIG.BG_WIDTH;
    const H = HD_CONFIG.BG_HEIGHT;

    if (levelId === 1) {
      // --- LEVEL 1: FOREST RUINS (Hutan Anime & Reruntuhan Kuno HD) ---
      // 1a. Langit Senja Zamrud, Bintang, Bulan Bercincin & Sinar Cahaya Volumetrik
      const { canvas: fSky, ctx: sc } = this.createCanvas(W, H, 1);
      const skyG = sc.createLinearGradient(0, 0, 0, H);
      skyG.addColorStop(0, '#040d18');
      skyG.addColorStop(0.35, '#0b2232');
      skyG.addColorStop(0.72, '#13403c');
      skyG.addColorStop(1, '#1f5b4a');
      sc.fillStyle = skyG;
      sc.fillRect(0, 0, W, H);

      // Bintang berkelip & awan senja lembut
      for (let i = 0; i < 65; i++) {
        const sx = (i * 197 + 43) % W;
        const sy = (i * 89 + 19) % Math.round(H * 0.52);
        sc.fillStyle = i % 3 === 0 ? 'rgba(167, 243, 208, 0.85)' : 'rgba(255, 255, 255, 0.65)';
        sc.beginPath();
        sc.arc(sx, sy, (i % 4 === 0) ? 2.0 : 1.1, 0, Math.PI * 2);
        sc.fill();
      }
      // Bulan besar purnama anime + halo berlapis
      const moonHalo = sc.createRadialGradient(980, 145, 28, 980, 145, 190);
      moonHalo.addColorStop(0, 'rgba(209, 250, 229, 0.95)');
      moonHalo.addColorStop(0.28, 'rgba(110, 231, 183, 0.35)');
      moonHalo.addColorStop(1, 'rgba(16, 185, 129, 0)');
      sc.fillStyle = moonHalo;
      sc.beginPath();
      sc.arc(980, 145, 190, 0, Math.PI * 2);
      sc.fill();
      sc.fillStyle = '#ecfdf5';
      sc.beginPath();
      sc.arc(980, 145, 52, 0, Math.PI * 2);
      sc.fill();
      // Kawah halus bulan
      sc.fillStyle = 'rgba(167, 243, 208, 0.35)';
      sc.beginPath();
      sc.arc(964, 134, 11, 0, Math.PI * 2);
      sc.arc(998, 158, 15, 0, Math.PI * 2);
      sc.fill();

      // Sinar cahaya volumetrik (god rays) menembus kabut hutan
      sc.save();
      for (let r = 0; r < 5; r++) {
        const rx = 180 + r * 240;
        const rayG = sc.createLinearGradient(rx, 0, rx - 140, H);
        rayG.addColorStop(0, 'rgba(167, 243, 208, 0.12)');
        rayG.addColorStop(1, 'rgba(167, 243, 208, 0)');
        sc.fillStyle = rayG;
        sc.beginPath();
        sc.moveTo(rx, 0);
        sc.lineTo(rx + 85, 0);
        sc.lineTo(rx - 90, H);
        sc.lineTo(rx - 190, H);
        sc.closePath();
        sc.fill();
      }
      sc.restore();
      this.replaceTexture(scene, 'bg_forest_sky', fSky);

      // 1b. Pegunungan Berkabut & Menara Reruntuhan Kuno di Kejauhan
      const { canvas: fMtn, ctx: mc } = this.createCanvas(W, H, 1);
      const mGrad = mc.createLinearGradient(0, 180, 0, H);
      mGrad.addColorStop(0, '#133736');
      mGrad.addColorStop(1, '#081b1d');
      mc.fillStyle = mGrad;
      mc.beginPath();
      mc.moveTo(0, H);
      mc.lineTo(0, 390);
      mc.quadraticCurveTo(140, 250, 290, 340);
      mc.quadraticCurveTo(460, 195, 640, 360);
      mc.quadraticCurveTo(840, 210, 1020, 330);
      mc.quadraticCurveTo(1160, 240, W, 350);
      mc.lineTo(W, H);
      mc.closePath();
      mc.fill();

      // Siluet menara reruntuhan batu kuno di puncak bukit
      mc.fillStyle = '#0c2627';
      [[445, 225, 36, 95], [825, 240, 44, 105]].forEach(([rx, ry, rw, rh]) => {
        mc.fillRect(rx, ry, rw, rh);
        // Gerbang lengkung & retakan puncak
        mc.fillStyle = '#1f5b4a';
        mc.beginPath();
        mc.arc(rx + rw / 2, ry + 32, 8, Math.PI, 0);
        mc.lineTo(rx + rw / 2 + 8, ry + 54);
        mc.lineTo(rx + rw / 2 - 8, ry + 54);
        mc.closePath();
        mc.fill();
        mc.fillStyle = '#0c2627';
      });
      // Lapisan kabut tipis dasar gunung
      const mistG = mc.createLinearGradient(0, H - 220, 0, H);
      mistG.addColorStop(0, 'rgba(52, 211, 153, 0)');
      mistG.addColorStop(1, 'rgba(16, 185, 129, 0.22)');
      mc.fillStyle = mistG;
      mc.fillRect(0, H - 220, W, 220);
      this.replaceTexture(scene, 'bg_forest_mountains', fMtn);

      // 1c. Pepohonan Hutan Fantasi Berlapis & Pilar Reruntuhan Berlumut
      const { canvas: fTree, ctx: tc } = this.createCanvas(W, H, 1);
      for (let i = 0; i < 8; i++) {
        const tx = 70 + i * 162;
        const trunkH = 260 + (i % 3) * 55;
        const trunkW = 24 + (i % 2) * 8;
        // Batang pohon melengkung & berakar
        const trG = tc.createLinearGradient(tx - trunkW, H - trunkH, tx + trunkW, H);
        trG.addColorStop(0, '#132a24');
        trG.addColorStop(1, '#071412');
        tc.fillStyle = trG;
        tc.beginPath();
        tc.moveTo(tx - trunkW * 0.9, H);
        tc.quadraticCurveTo(tx - trunkW * 0.4, H - trunkH * 0.5, tx - trunkW * 0.35, H - trunkH);
        tc.lineTo(tx + trunkW * 0.35, H - trunkH);
        tc.quadraticCurveTo(tx + trunkW * 0.4, H - trunkH * 0.5, tx + trunkW * 1.1, H);
        tc.closePath();
        tc.fill();

        // Kanopi daun anime berlapis 3 warna (bayangan, dasar, rim cahaya bulan)
        const cy = H - trunkH;
        const puffs = [[-42, 12, 46], [44, 14, 44], [0, -16, 56], [-22, -4, 42], [24, -2, 42]];
        puffs.forEach(([ox, oy, rad]) => {
          tc.fillStyle = '#09211d';
          tc.beginPath();
          tc.arc(tx + ox, cy + oy + 8, rad, 0, Math.PI * 2);
          tc.fill();
          tc.fillStyle = '#0f382e';
          tc.beginPath();
          tc.arc(tx + ox, cy + oy, rad * 0.92, 0, Math.PI * 2);
          tc.fill();
          // Rim cahaya zamrud di sisi atas daun
          tc.fillStyle = 'rgba(52, 211, 153, 0.24)';
          tc.beginPath();
          tc.arc(tx + ox - 4, cy + oy - rad * 0.25, rad * 0.65, Math.PI * 1.1, Math.PI * 1.9);
          tc.fill();
        });

        // Sulur bercahaya menggantung dari dahan
        if (i % 2 === 0) {
          tc.strokeStyle = 'rgba(52, 211, 153, 0.45)';
          tc.lineWidth = 2;
          tc.beginPath();
          tc.moveTo(tx + 34, cy + 28);
          tc.quadraticCurveTo(tx + 42, cy + 95, tx + 30, cy + 150);
          tc.stroke();
        }
      }
      // Pilar batu reruntuhan kuno berlumut di sela pohon
      [280, 740, 1120].forEach((px) => {
        tc.fillStyle = '#193232';
        tc.fillRect(px, H - 210, 38, 210);
        tc.fillStyle = '#274c48';
        tc.fillRect(px - 6, H - 222, 50, 14);
        tc.strokeStyle = '#34d399';
        tc.lineWidth = 1.6;
        tc.strokeRect(px + 9, H - 170, 20, 44);
      });
      this.replaceTexture(scene, 'bg_forest_trees', fTree);

      // 1d. Ubin Tanah & Platform Hutan HD 2x (64x64 & 192x48)
      this.buildHDForestTiles(scene);
    } else if (levelId === 2) {
      // --- LEVEL 2: FORGOTTEN DUNGEON (Labirin Batu Bawah Tanah HD) ---
      const { canvas: dSky, ctx: sc } = this.createCanvas(W, H, 1);
      const dg = sc.createLinearGradient(0, 0, 0, H);
      dg.addColorStop(0, '#07070c');
      dg.addColorStop(0.5, '#151221');
      dg.addColorStop(1, '#22182d');
      sc.fillStyle = dg;
      sc.fillRect(0, 0, W, H);
      // Dinding bata batu kuno di latar belakang
      sc.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      sc.lineWidth = 1.5;
      for (let row = 0; row < H; row += 48) {
        const shift = (row / 48) % 2 === 0 ? 0 : 48;
        for (let col = -48; col < W; col += 96) {
          sc.strokeRect(col + shift, row, 96, 48);
        }
      }
      // Kubah lengkung gotik bawah tanah
      sc.strokeStyle = 'rgba(245, 158, 11, 0.14)';
      sc.lineWidth = 4;
      for (let ax = 160; ax < W; ax += 320) {
        sc.beginPath();
        sc.arc(ax, 280, 130, Math.PI, 0);
        sc.stroke();
      }
      this.replaceTexture(scene, 'bg_dungeon_back', dSky);

      const { canvas: dPil, ctx: pc } = this.createCanvas(W, H, 1);
      for (let x = 80; x < W; x += 250) {
        // Pilar batu gotik berukir
        const pg = pc.createLinearGradient(x, 0, x + 64, 0);
        pg.addColorStop(0, '#111019');
        pg.addColorStop(0.45, '#272336');
        pg.addColorStop(1, '#0e0d15');
        pc.fillStyle = pg;
        pc.fillRect(x, 0, 64, H);
        // Lis besi & penyangga obor
        pc.fillStyle = '#3f3f46';
        pc.fillRect(x - 6, 90, 76, 16);
        pc.fillRect(x - 6, H - 120, 76, 20);
        // Obor dinding menyala dengan cahaya oranye hangat berlapis
        const glow = pc.createRadialGradient(x + 32, 260, 4, x + 32, 260, 95);
        glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        glow.addColorStop(0.22, 'rgba(249, 115, 22, 0.7)');
        glow.addColorStop(0.6, 'rgba(234, 88, 12, 0.22)');
        glow.addColorStop(1, 'rgba(234, 88, 12, 0)');
        pc.fillStyle = glow;
        pc.beginPath();
        pc.arc(x + 32, 260, 95, 0, Math.PI * 2);
        pc.fill();
        // Mangkuk besi obor
        pc.fillStyle = '#18181b';
        pc.fillRect(x + 22, 270, 20, 14);
        // Api obor
        pc.fillStyle = '#fef08a';
        pc.beginPath();
        pc.moveTo(x + 32, 238);
        pc.quadraticCurveTo(x + 42, 258, x + 32, 270);
        pc.quadraticCurveTo(x + 22, 258, x + 32, 238);
        pc.fill();
      }
      this.replaceTexture(scene, 'bg_dungeon_pillars', dPil);
      this.buildHDDungeonTiles(scene);
    } else if (levelId === 3) {
      // --- LEVEL 3: ECLIPSE SANCTUARY (Kuil Gerhana Gelap Fantasi HD) ---
      const { canvas: sSky, ctx: sc } = this.createCanvas(W, H, 1);
      const sg = sc.createLinearGradient(0, 0, 0, H);
      sg.addColorStop(0, '#06020e');
      sg.addColorStop(0.45, '#1d0838');
      sg.addColorStop(0.85, '#3b0764');
      sg.addColorStop(1, '#581c87');
      sc.fillStyle = sg;
      sc.fillRect(0, 0, W, H);

      // Nebula ungu-crimson & bintang
      for (let i = 0; i < 70; i++) {
        const sx = (i * 211 + 31) % W;
        const sy = (i * 113 + 17) % Math.round(H * 0.7);
        sc.fillStyle = i % 3 === 0 ? '#f472b6' : '#e9d5ff';
        sc.beginPath();
        sc.arc(sx, sy, (i % 5 === 0) ? 2.2 : 1.1, 0, Math.PI * 2);
        sc.fill();
      }

      // Gerhana Total Raksasa dengan Korona Plasma & Cincin Rune Melayang
      const cx = W / 2;
      const cy = 195;
      const corona = sc.createRadialGradient(cx, cy, 62, cx, cy, 240);
      corona.addColorStop(0, '#05010a');
      corona.addColorStop(0.32, '#7e22ce');
      corona.addColorStop(0.55, '#ec4899');
      corona.addColorStop(0.75, 'rgba(244, 63, 94, 0.25)');
      corona.addColorStop(1, 'rgba(244, 63, 94, 0)');
      sc.fillStyle = corona;
      sc.beginPath();
      sc.arc(cx, cy, 240, 0, Math.PI * 2);
      sc.fill();

      // Lingkaran rune sihir berputar di sekeliling gerhana
      sc.strokeStyle = 'rgba(232, 121, 249, 0.45)';
      sc.lineWidth = 2;
      sc.beginPath();
      sc.arc(cx, cy, 118, 0, Math.PI * 2);
      sc.stroke();
      sc.beginPath();
      sc.arc(cx, cy, 134, 0, Math.PI * 2);
      sc.stroke();

      // Inti gerhana hitam pekat + cincin api merah muda
      sc.fillStyle = '#05010d';
      sc.beginPath();
      sc.arc(cx, cy, 74, 0, Math.PI * 2);
      sc.fill();
      sc.strokeStyle = '#f43f5e';
      sc.lineWidth = 4;
      sc.stroke();
      this.replaceTexture(scene, 'bg_sanctuary_eclipse', sSky);

      // Pulau Melayang Obsidian & Menara Kuil Gotik
      const { canvas: sIsl, ctx: ic } = this.createCanvas(W, H, 1);
      [
        { x: 160, y: 410, w: 230, h: 55, spire: true },
        { x: 560, y: 340, w: 280, h: 68, spire: true },
        { x: 1020, y: 430, w: 240, h: 58, spire: true }
      ].forEach((isl) => {
        // Bagian batu bawah runcing mengambang
        const ig = ic.createLinearGradient(isl.x, isl.y - 20, isl.x, isl.y + 130);
        ig.addColorStop(0, '#2e1065');
        ig.addColorStop(1, '#090314');
        ic.fillStyle = ig;
        ic.beginPath();
        ic.moveTo(isl.x - isl.w / 2, isl.y);
        ic.lineTo(isl.x + isl.w / 2, isl.y);
        ic.lineTo(isl.x + isl.w * 0.25, isl.y + 85);
        ic.lineTo(isl.x, isl.y + 125);
        ic.lineTo(isl.x - isl.w * 0.28, isl.y + 78);
        ic.closePath();
        ic.fill();
        // Tepi atas bercahaya ungu
        ic.fillStyle = '#c084fc';
        ic.fillRect(isl.x - isl.w / 2 + 12, isl.y - 3, isl.w - 24, 5);
        // Menara kuil gotik di atas pulau
        if (isl.spire) {
          ic.fillStyle = '#1b0836';
          ic.beginPath();
          ic.moveTo(isl.x - 28, isl.y);
          ic.lineTo(isl.x - 16, isl.y - 125);
          ic.lineTo(isl.x, isl.y - 170);
          ic.lineTo(isl.x + 16, isl.y - 125);
          ic.lineTo(isl.x + 28, isl.y);
          ic.closePath();
          ic.fill();
          // Jendela kristal menyala
          ic.fillStyle = '#e879f9';
          ic.fillRect(isl.x - 5, isl.y - 95, 10, 32);
        }
      });
      this.replaceTexture(scene, 'bg_sanctuary_islands', sIsl);
      this.buildHDSanctuaryTiles(scene);
    } else if (levelId === 4) {
      // --- LEVEL 4: VOLCANIC ABYSS (Jurang Gunung Berapi & Sungai Lahar HD) ---
      const { canvas: vSky, ctx: sc } = this.createCanvas(W, H, 1);
      const vg = sc.createLinearGradient(0, 0, 0, H);
      vg.addColorStop(0, '#0f0303');
      vg.addColorStop(0.38, '#2b0907');
      vg.addColorStop(0.75, '#5c120d');
      vg.addColorStop(1, '#9a200e');
      sc.fillStyle = vg;
      sc.fillRect(0, 0, W, H);

      // Gunung berapi raksasa aktif meletus di kejauhan
      const vGlow = sc.createRadialGradient(W * 0.62, 190, 20, W * 0.62, 190, 260);
      vGlow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      vGlow.addColorStop(0.3, 'rgba(249, 115, 22, 0.55)');
      vGlow.addColorStop(1, 'rgba(234, 88, 12, 0)');
      sc.fillStyle = vGlow;
      sc.beginPath();
      sc.arc(W * 0.62, 190, 260, 0, Math.PI * 2);
      sc.fill();

      // Kepulan awan abu vulkanik
      sc.fillStyle = 'rgba(28, 12, 12, 0.65)';
      [[780, 120, 88], [860, 95, 76], [710, 145, 70], [260, 140, 82]].forEach(([ax, ay, ar]) => {
        sc.beginPath();
        sc.arc(ax, ay, ar, 0, Math.PI * 2);
        sc.fill();
      });

      // Kerucut gunung berapi utama + aliran lahar kaldera
      sc.fillStyle = '#1a0706';
      sc.beginPath();
      sc.moveTo(480, H);
      sc.lineTo(745, 195);
      sc.lineTo(835, 195);
      sc.lineTo(1140, H);
      sc.closePath();
      sc.fill();
      sc.strokeStyle = '#fb923c';
      sc.lineWidth = 6;
      sc.beginPath();
      sc.moveTo(790, 198);
      sc.quadraticCurveTo(760, 340, 830, 520);
      sc.stroke();
      sc.strokeStyle = '#fef08a';
      sc.lineWidth = 2.5;
      sc.stroke();
      this.replaceTexture(scene, 'bg_volcano_cavern', vSky);

      // Tebing Obsidian Tajam & Air Terjun Lahar Membara
      const { canvas: vP, ctx: pc } = this.createCanvas(W, H, 1);
      const pkG = pc.createLinearGradient(0, 200, 0, H);
      pkG.addColorStop(0, '#290d0a');
      pkG.addColorStop(1, '#120404');
      pc.fillStyle = pkG;
      pc.beginPath();
      pc.moveTo(0, H);
      pc.lineTo(0, 410);
      pc.lineTo(210, 240);
      pc.lineTo(420, 405);
      pc.lineTo(660, 215);
      pc.lineTo(900, 385);
      pc.lineTo(1120, 245);
      pc.lineTo(W, 390);
      pc.lineTo(W, H);
      pc.closePath();
      pc.fill();

      // Aliran sungai lahar bercabang di tebing
      [210, 660, 1120].forEach((lx) => {
        pc.strokeStyle = 'rgba(249, 115, 22, 0.45)';
        pc.lineWidth = 14;
        pc.beginPath();
        pc.moveTo(lx, 260);
        pc.quadraticCurveTo(lx + 28, 430, lx - 14, H);
        pc.stroke();
        pc.strokeStyle = '#f97316';
        pc.lineWidth = 6;
        pc.stroke();
        pc.strokeStyle = '#fef08a';
        pc.lineWidth = 2.2;
        pc.stroke();
      });
      this.replaceTexture(scene, 'bg_volcano_peaks', vP);
      this.buildHDVolcanoTiles(scene);
    } else if (levelId === 5) {
      // --- LEVEL 5: CELESTIAL SUMMIT (Puncak Semesta & Kuil Bintang HD) ---
      const { canvas: cSky, ctx: sc } = this.createCanvas(W, H, 1);
      const cg = sc.createLinearGradient(0, 0, 0, H);
      cg.addColorStop(0, '#020312');
      cg.addColorStop(0.45, '#0b1038');
      cg.addColorStop(0.82, '#1e1b5e');
      cg.addColorStop(1, '#312e81');
      sc.fillStyle = cg;
      sc.fillRect(0, 0, W, H);

      // Pita Nebula Aurora Kosmik Berwarna Cyan-Ungu-Emas
      const neb1 = sc.createRadialGradient(340, 240, 20, 340, 240, 320);
      neb1.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
      neb1.addColorStop(0.5, 'rgba(139, 92, 246, 0.18)');
      neb1.addColorStop(1, 'rgba(15, 23, 42, 0)');
      sc.fillStyle = neb1;
      sc.fillRect(0, 0, W, H);

      const neb2 = sc.createRadialGradient(960, 290, 25, 960, 290, 300);
      neb2.addColorStop(0, 'rgba(232, 121, 249, 0.3)');
      neb2.addColorStop(0.55, 'rgba(59, 130, 246, 0.15)');
      neb2.addColorStop(1, 'rgba(15, 23, 42, 0)');
      sc.fillStyle = neb2;
      sc.fillRect(0, 0, W, H);

      // Planet Bercincin Kosmik di Kejauhan
      const pGrad = sc.createRadialGradient(940, 150, 10, 960, 165, 68);
      pGrad.addColorStop(0, '#bae6fd');
      pGrad.addColorStop(0.5, '#6366f1');
      pGrad.addColorStop(1, '#1e1b4b');
      sc.fillStyle = pGrad;
      sc.beginPath();
      sc.arc(960, 165, 58, 0, Math.PI * 2);
      sc.fill();
      sc.strokeStyle = 'rgba(250, 204, 21, 0.72)';
      sc.lineWidth = 4;
      sc.beginPath();
      sc.ellipse(960, 165, 112, 22, -0.22, 0, Math.PI * 2);
      sc.stroke();

      // Ribuan titik bintang kosmik tajam
      for (let i = 0; i < 110; i++) {
        const sx = (i * 173 + 29) % W;
        const sy = (i * 97 + 13) % Math.round(H * 0.85);
        const r = (i % 7 === 0) ? 2.4 : (i % 3 === 0 ? 1.5 : 0.9);
        sc.fillStyle = i % 5 === 0 ? '#fde047' : (i % 3 === 0 ? '#7dd3fc' : '#ffffff');
        sc.beginPath();
        sc.arc(sx, sy, r, 0, Math.PI * 2);
        sc.fill();
      }
      this.replaceTexture(scene, 'bg_celestial_nebula', cSky);

      // Pulau Kristal Melayang & Kuil Pilar Langit Emas-Putih
      const { canvas: cTmp, ctx: tc } = this.createCanvas(W, H, 1);
      [
        { x: 220, y: 420, w: 260 },
        { x: 640, y: 350, w: 320 },
        { x: 1060, y: 430, w: 250 }
      ].forEach((isl) => {
        // Dasar kristal melayang
        const crG = tc.createLinearGradient(isl.x, isl.y, isl.x, isl.y + 130);
        crG.addColorStop(0, '#312e81');
        crG.addColorStop(0.5, '#1e1b4b');
        crG.addColorStop(1, '#00f0ff');
        tc.fillStyle = crG;
        tc.beginPath();
        tc.moveTo(isl.x - isl.w / 2, isl.y);
        tc.lineTo(isl.x + isl.w / 2, isl.y);
        tc.lineTo(isl.x + isl.w * 0.2, isl.y + 95);
        tc.lineTo(isl.x, isl.y + 135);
        tc.lineTo(isl.x - isl.w * 0.22, isl.y + 90);
        tc.closePath();
        tc.fill();

        // Lantai kuil marmer emas
        tc.fillStyle = '#e2e8f0';
        tc.fillRect(isl.x - isl.w * 0.42, isl.y - 12, isl.w * 0.84, 12);
        tc.fillStyle = '#facc15';
        tc.fillRect(isl.x - isl.w * 0.42, isl.y - 14, isl.w * 0.84, 3);

        // Pilar-pilar kuil surgawi & atap segitiga klasik
        const colW = 16;
        [-70, -25, 25, 70].forEach((ox) => {
          if (Math.abs(ox) < isl.w * 0.36) {
            tc.fillStyle = '#cbd5e1';
            tc.fillRect(isl.x + ox - colW / 2, isl.y - 115, colW, 103);
            tc.fillStyle = '#facc15';
            tc.fillRect(isl.x + ox - colW / 2 - 2, isl.y - 118, colW + 4, 6);
          }
        });
        tc.fillStyle = '#1e293b';
        tc.beginPath();
        tc.moveTo(isl.x - isl.w * 0.38, isl.y - 118);
        tc.lineTo(isl.x, isl.y - 165);
        tc.lineTo(isl.x + isl.w * 0.38, isl.y - 118);
        tc.closePath();
        tc.fill();
        tc.strokeStyle = '#00f0ff';
        tc.lineWidth = 2.5;
        tc.stroke();
      });
      this.replaceTexture(scene, 'bg_celestial_temple', cTmp);
      this.buildHDCelestialTiles(scene);
    }
  }

  /* ================= 2x HD TILES BUILDERS ================= */
  static buildHDForestTiles(scene) {
    // Forest Ground (32x32 logical -> 64x64 HD)
    const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
    const bg = gc.createLinearGradient(0, 0, 0, 32);
    bg.addColorStop(0, '#2a3d33');
    bg.addColorStop(1, '#14201b');
    gc.fillStyle = bg;
    gc.fillRect(0, 0, 32, 32);
    // Batu bata berlumut berdimensi
    gc.fillStyle = '#1d2d25';
    gc.beginPath();
    gc.roundRect(2, 8, 13, 10, 2);
    gc.roundRect(17, 10, 13, 11, 2);
    gc.roundRect(5, 21, 18, 9, 2);
    gc.fill();
    this.strokeCel(gc, 0.7, '#0b1410');
    // Rumput zamrud lembut & helai rumput anime
    const grG = gc.createLinearGradient(0, 0, 0, 8);
    grG.addColorStop(0, '#6ee7b7');
    grG.addColorStop(0.55, '#10b981');
    grG.addColorStop(1, '#047857');
    gc.fillStyle = grG;
    gc.fillRect(0, 0, 32, 5.5);
    for (let x = 1; x < 31; x += 5) {
      gc.beginPath();
      gc.moveTo(x, 5);
      gc.lineTo(x + 2, 9);
      gc.lineTo(x + 4, 5);
      gc.fill();
    }
    this.replaceTexture(scene, 'tile_forest_ground', g);

    // Forest Platform (96x24 logical -> 192x48 HD)
    const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
    const pg = pc.createLinearGradient(0, 0, 0, 24);
    pg.addColorStop(0, '#3b4d47');
    pg.addColorStop(1, '#182420');
    pc.fillStyle = pg;
    pc.beginPath();
    pc.roundRect(0.5, 1, 95, 22, 5);
    pc.fill();
    this.strokeCel(pc, 1.0, '#0a1411');
    // Lapisan rumput atas + bunga kecil
    const tpG = pc.createLinearGradient(0, 0, 0, 6);
    tpG.addColorStop(0, '#6ee7b7');
    tpG.addColorStop(1, '#059669');
    pc.fillStyle = tpG;
    pc.beginPath();
    pc.roundRect(1, 1, 94, 5.5, 3);
    pc.fill();
    // Ukiran batu kuno menyala halus
    pc.strokeStyle = 'rgba(52, 211, 153, 0.7)';
    pc.lineWidth = 1.2;
    pc.strokeRect(10, 9.5, 22, 8);
    pc.strokeRect(38, 9.5, 20, 8);
    pc.strokeRect(64, 9.5, 22, 8);
    this.replaceTexture(scene, 'tile_forest_platform', p);

    // Spikes HD (32x24 -> 64x48)
    const { canvas: sp, ctx: spc } = this.createCanvas(32, 24, HD_CONFIG.TILE_SCALE);
    for (let x = 0; x < 32; x += 8) {
      const sg = spc.createLinearGradient(x, 2, x + 8, 24);
      sg.addColorStop(0, '#f8fafc');
      sg.addColorStop(0.5, '#94a3b8');
      sg.addColorStop(1, '#334155');
      spc.fillStyle = sg;
      spc.beginPath();
      spc.moveTo(x + 0.5, 24);
      spc.lineTo(x + 4, 2);
      spc.lineTo(x + 7.5, 24);
      spc.closePath();
      spc.fill();
      this.strokeCel(spc, 0.75);
      // Ujung merah bahaya
      spc.fillStyle = '#ef4444';
      spc.beginPath();
      spc.moveTo(x + 2.4, 9);
      spc.lineTo(x + 4, 2.5);
      spc.lineTo(x + 5.6, 9);
      spc.closePath();
      spc.fill();
    }
    this.replaceTexture(scene, 'hazard_spikes', sp);
  }

  static buildHDDungeonTiles(scene) {
    const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
    const bg = gc.createLinearGradient(0, 0, 0, 32);
    bg.addColorStop(0, '#33313f');
    bg.addColorStop(1, '#171620');
    gc.fillStyle = bg;
    gc.fillRect(0, 0, 32, 32);
    gc.strokeStyle = '#52525b';
    gc.lineWidth = 1.2;
    gc.strokeRect(1.5, 1.5, 29, 29);
    // Paku besi & retakan halus
    gc.fillStyle = '#a1a1aa';
    [[4.5, 4.5], [27.5, 4.5], [4.5, 27.5], [27.5, 27.5]].forEach(([px, py]) => {
      gc.beginPath();
      gc.arc(px, py, 1.6, 0, Math.PI * 2);
      gc.fill();
    });
    gc.fillStyle = '#f59e0b';
    gc.fillRect(0, 0, 32, 2.5);
    this.replaceTexture(scene, 'tile_dungeon_ground', g);

    const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
    const pg = pc.createLinearGradient(0, 0, 0, 24);
    pg.addColorStop(0, '#3f3d4f');
    pg.addColorStop(1, '#1a1924');
    pc.fillStyle = pg;
    pc.beginPath();
    pc.roundRect(0.5, 1, 95, 22, 4);
    pc.fill();
    this.strokeCel(pc, 1.1, '#71717a');
    pc.fillStyle = '#f59e0b';
    pc.fillRect(4, 2, 88, 2.2);
    pc.fillStyle = '#d4d4d8';
    for (let x = 12; x < 90; x += 18) {
      pc.beginPath();
      pc.arc(x, 12, 2.2, 0, Math.PI * 2);
      pc.fill();
    }
    this.replaceTexture(scene, 'tile_dungeon_platform', p);
  }

  static buildHDSanctuaryTiles(scene) {
    const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
    const bg = gc.createLinearGradient(0, 0, 0, 32);
    bg.addColorStop(0, '#271042');
    bg.addColorStop(1, '#10051e');
    gc.fillStyle = bg;
    gc.fillRect(0, 0, 32, 32);
    gc.strokeStyle = '#c084fc';
    gc.lineWidth = 1.4;
    gc.beginPath();
    gc.moveTo(16, 7);
    gc.lineTo(25, 24);
    gc.lineTo(7, 24);
    gc.closePath();
    gc.stroke();
    gc.fillStyle = '#e879f9';
    gc.fillRect(0, 0, 32, 3);
    this.replaceTexture(scene, 'tile_sanctuary_ground', g);

    const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
    const pg = pc.createLinearGradient(0, 0, 0, 24);
    pg.addColorStop(0, '#3b1066');
    pg.addColorStop(1, '#17062b');
    pc.fillStyle = pg;
    pc.beginPath();
    pc.roundRect(0.5, 1, 95, 22, 5);
    pc.fill();
    this.strokeCel(pc, 1.3, '#a855f7');
    pc.fillStyle = '#f0abfc';
    pc.fillRect(8, 2.5, 80, 2.2);
    this.replaceTexture(scene, 'tile_sanctuary_platform', p);
  }

  static buildHDVolcanoTiles(scene) {
    const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
    const bg = gc.createLinearGradient(0, 0, 0, 32);
    bg.addColorStop(0, '#2c1e1a');
    bg.addColorStop(1, '#140b09');
    gc.fillStyle = bg;
    gc.fillRect(0, 0, 32, 32);
    // Urat lava menyala
    gc.strokeStyle = '#f97316';
    gc.lineWidth = 2.4;
    gc.beginPath();
    gc.moveTo(4, 32);
    gc.lineTo(13, 18);
    gc.lineTo(24, 22);
    gc.lineTo(28, 4);
    gc.stroke();
    gc.strokeStyle = '#fef08a';
    gc.lineWidth = 1.0;
    gc.stroke();
    gc.fillStyle = '#f97316';
    gc.fillRect(0, 0, 32, 3.8);
    this.replaceTexture(scene, 'tile_volcano_ground', g);

    const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
    const pg = pc.createLinearGradient(0, 0, 0, 24);
    pg.addColorStop(0, '#3c2520');
    pg.addColorStop(1, '#1a0e0c');
    pc.fillStyle = pg;
    pc.beginPath();
    pc.roundRect(0.5, 1, 95, 22, 4);
    pc.fill();
    this.strokeCel(pc, 1.3, '#ea580c');
    pc.fillStyle = '#f97316';
    pc.fillRect(3, 2, 90, 3);
    pc.fillStyle = '#fef08a';
    pc.fillRect(14, 2.5, 68, 1.6);
    this.replaceTexture(scene, 'tile_volcano_platform', p);

    // Volcano Moving Platform HD (96x24 -> 192x48)
    const { canvas: mp, ctx: mpc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
    mpc.fillStyle = '#29201c';
    mpc.beginPath();
    mpc.roundRect(0.5, 1, 95, 22, 4);
    mpc.fill();
    this.strokeCel(mpc, 1.4, '#f97316');
    mpc.fillStyle = '#fde047';
    mpc.fillRect(10, 3.5, 76, 3);
    mpc.fillStyle = '#ea580c';
    mpc.beginPath();
    mpc.arc(16, 15, 4.5, 0, Math.PI * 2);
    mpc.arc(80, 15, 4.5, 0, Math.PI * 2);
    mpc.fill();
    this.replaceTexture(scene, 'tile_volcano_moving_plat', mp);
  }

  static buildHDCelestialTiles(scene) {
    const { canvas: g, ctx: gc } = this.createCanvas(32, 32, HD_CONFIG.TILE_SCALE);
    const bg = gc.createLinearGradient(0, 0, 0, 32);
    bg.addColorStop(0, '#162048');
    bg.addColorStop(1, '#070b1f');
    gc.fillStyle = bg;
    gc.fillRect(0, 0, 32, 32);
    gc.strokeStyle = '#38bdf8';
    gc.lineWidth = 1.2;
    gc.strokeRect(3, 6, 26, 22);
    gc.fillStyle = '#facc15';
    gc.fillRect(0, 0, 32, 3.2);
    this.replaceTexture(scene, 'tile_celestial_ground', g);

    const { canvas: p, ctx: pc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
    const pg = pc.createLinearGradient(0, 0, 0, 24);
    pg.addColorStop(0, '#1e2b5e');
    pg.addColorStop(1, '#0a102b');
    pc.fillStyle = pg;
    pc.beginPath();
    pc.roundRect(0.5, 1, 95, 22, 5);
    pc.fill();
    this.strokeCel(pc, 1.4, '#00f0ff');
    const sheen = pc.createLinearGradient(6, 0, 90, 0);
    sheen.addColorStop(0, '#38bdf8');
    sheen.addColorStop(0.5, '#facc15');
    sheen.addColorStop(1, '#38bdf8');
    pc.fillStyle = sheen;
    pc.fillRect(6, 2.5, 84, 2.5);
    this.replaceTexture(scene, 'tile_celestial_platform', p);

    // Disappearing Celestial Platform HD (96x24 -> 192x48)
    const { canvas: dp, ctx: dpc } = this.createCanvas(96, 24, HD_CONFIG.TILE_SCALE);
    dpc.fillStyle = '#171542';
    dpc.beginPath();
    dpc.roundRect(0.5, 1, 95, 22, 5);
    dpc.fill();
    this.strokeCel(dpc, 1.5, '#e879f9');
    dpc.fillStyle = '#38bdf8';
    dpc.fillRect(10, 3, 76, 2.5);
    this.replaceTexture(scene, 'tile_celestial_disappear', dp);
  }

  /* =========================================================================
     5. UPGRADE SELURUH 15 MUSUH & 5 BOS DI 5 LEVEL (2x HD CEL-SHADED ANIME)
     ========================================================================= */
  static upgradeLevelEnemiesAndBoss(scene, levelId) {
    // Helper pendaftaran 2 frame utama + 2 frame halus tambahan (_0, _1)
    const reg2 = (prefix, fn) => {
      this.replaceTexture(scene, `${prefix}_0`, fn(0));
      this.replaceTexture(scene, `${prefix}_1`, fn(1));
    };

    if (levelId === 1) {
      // 1. Forest Slime (38x32 -> 76x64 HD)
      reg2('enemy_slime', (step) => {
        const { canvas, ctx } = this.createCanvas(38, 32, 2);
        const sq = step === 1;
        const cx = 19;
        const cy = sq ? 22 : 19;
        const rx = sq ? 15.5 : 13.5;
        const ry = sq ? 8.5 : 11.5;

        // Bayangan bawah
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(cx, 30, rx * 0.9, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();

        const g = ctx.createRadialGradient(cx - 4, cy - 5, 2, cx, cy, rx);
        g.addColorStop(0, '#bbf7d0');
        g.addColorStop(0.5, '#10b981');
        g.addColorStop(1, '#065f46');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, false);
        ctx.quadraticCurveTo(cx + rx, cy + 8, cx, cy + 8);
        ctx.quadraticCurveTo(cx - rx, cy + 8, cx - rx, cy);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.15);

        // Kilau gel anime
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.ellipse(cx - 5, cy - 4, 3.8, 2.1, -0.35, 0, Math.PI * 2);
        ctx.fill();

        // Mata kuning tajam
        this.drawAnimeEye(ctx, cx - 7, cy - 1, 4.2, 4.4, '#f59e0b', '#fef08a');
        this.drawAnimeEye(ctx, cx + 2.8, cy - 1, 4.2, 4.4, '#f59e0b', '#fef08a');

        // Daun tunas di puncak kepala
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.ellipse(cx + 2, cy - ry - 1, 4.5, 2.2, -0.45, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 0.8);
        return canvas;
      });

      // 2. Goblin Archer (36x44 -> 72x88 HD)
      reg2('enemy_goblin', (step) => {
        const { canvas, ctx } = this.createCanvas(36, 44, 2);
        const isAtk = step === 1;
        ctx.save();
        ctx.translate(18, 23);
        // Kaki & celana kulit
        this.drawCelLeg(ctx, -6, 6, 4.5, 13, '#451a03', '#78350f', '#a16207');
        this.drawCelLeg(ctx, 2, 6, 4.5, 13, '#451a03', '#78350f', '#a16207');
        // Tubuh & rompi kulit pemburu
        const vestG = ctx.createLinearGradient(-7, -6, 7, 8);
        vestG.addColorStop(0, '#92400e');
        vestG.addColorStop(1, '#451a03');
        ctx.fillStyle = vestG;
        ctx.beginPath();
        ctx.roundRect(-7, -6, 14, 14, 3);
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        // Telinga lancip goblin & kepala hijau zamrud
        const gSkin = ctx.createRadialGradient(-2, -13, 2, 0, -11, 9);
        gSkin.addColorStop(0, '#86efac');
        gSkin.addColorStop(1, '#15803d');
        ctx.fillStyle = gSkin;
        ctx.beginPath();
        ctx.moveTo(-7, -14);
        ctx.lineTo(-15, -17);
        ctx.lineTo(-7, -10);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.85);
        ctx.beginPath();
        ctx.ellipse(0, -12, 7.5, 6.8, 0, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        // Tudung hutan
        ctx.fillStyle = '#064e3b';
        ctx.beginPath();
        ctx.arc(0, -14, 8, Math.PI, 0);
        ctx.fill();
        this.strokeCel(ctx, 0.9);
        // Mata merah tajam
        this.drawAnimeEye(ctx, 1, -14, 3.6, 3.6, '#ef4444', '#fca5a5');
        // Busur kayu lengkung & anak panah
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(isAtk ? 10 : 8, -2, 11, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(isAtk ? 12 : 10, -12);
        ctx.lineTo(isAtk ? 4 : 9, -2);
        ctx.lineTo(isAtk ? 12 : 10, 8);
        ctx.stroke();
        if (isAtk) {
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(4, -2);
          ctx.lineTo(17, -2);
          ctx.stroke();
        }
        ctx.restore();
        return canvas;
      });

      // 3. Shadow Wolf (48x36 -> 96x72 HD)
      reg2('enemy_wolf', (step) => {
        const { canvas, ctx } = this.createCanvas(48, 36, 2);
        const stride = step === 1 ? 5 : -3;
        ctx.save();
        ctx.translate(24, 20);
        // Ekor bayangan berapi ungu-gelap
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.moveTo(-14, -2);
        ctx.quadraticCurveTo(-23, -10, -21, -2);
        ctx.quadraticCurveTo(-18, 4, -12, 2);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.9);
        // Kaki serigala lincah
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(-13 - stride * 0.6, 3, 4.2, 11);
        ctx.fillRect(-6 + stride * 0.5, 3, 4.2, 11);
        ctx.fillRect(6 - stride * 0.5, 3, 4.2, 11);
        ctx.fillRect(11 + stride * 0.7, 3, 4.2, 11);
        // Tubuh ramping serigala
        const wG = ctx.createLinearGradient(-15, -8, 15, 6);
        wG.addColorStop(0, '#4338ca');
        wG.addColorStop(0.5, '#1e1b4b');
        wG.addColorStop(1, '#09090b');
        ctx.fillStyle = wG;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15.5, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.05);
        // Kepala & telinga serigala tajam
        ctx.beginPath();
        ctx.moveTo(8, -7);
        ctx.lineTo(13, -15);
        ctx.lineTo(17, -7);
        ctx.lineTo(23, -2);
        ctx.lineTo(17, 3);
        ctx.lineTo(8, 2);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        // Mata merah menyala + taring putih
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(16, -4.5, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(19, 0.5, 1.8, 2.6);
        ctx.restore();
        return canvas;
      });

      // 4. Ancient Treant Boss (90x100 -> 180x200 HD)
      reg2('boss_treant', (step) => {
        const { canvas, ctx } = this.createCanvas(90, 100, 2);
        const slam = step === 1;
        ctx.save();
        ctx.translate(45, 52);
        // Kanopi mahkota hutan raksasa berlapis
        const crownPuffs = [[-22, -32, 18], [22, -32, 18], [0, -38, 22], [-10, -24, 16], [12, -24, 16]];
        crownPuffs.forEach(([ox, oy, r]) => {
          ctx.fillStyle = '#065f46';
          ctx.beginPath();
          ctx.arc(ox, oy, r, 0, Math.PI * 2);
          ctx.fill();
          this.strokeCel(ctx, 1.1);
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(ox - 3, oy - 4, r * 0.55, Math.PI, Math.PI * 1.9);
          ctx.fill();
        });
        // Batang tubuh pohon kuno beralur
        const barkG = ctx.createLinearGradient(-24, -22, 24, 44);
        barkG.addColorStop(0, '#5c3a21');
        barkG.addColorStop(0.5, '#3e2715');
        barkG.addColorStop(1, '#231409');
        ctx.fillStyle = barkG;
        ctx.beginPath();
        ctx.moveTo(-22, -22);
        ctx.lineTo(22, -22);
        ctx.lineTo(28, 44);
        ctx.lineTo(12, 34);
        ctx.lineTo(0, 46);
        ctx.lineTo(-12, 34);
        ctx.lineTo(-28, 44);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.4);
        // Lengan dahan besar
        const armY = slam ? 12 : -4;
        ctx.beginPath();
        ctx.roundRect(-42, armY - 6, 22, 14, 5);
        ctx.roundRect(20, armY - 6, 22, 14, 5);
        ctx.fill();
        this.strokeCel(ctx, 1.2);
        // Inti kristal kehidupan zamrud di dada
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(9, 10);
        ctx.lineTo(0, 22);
        ctx.lineTo(-9, 10);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0, '#6ee7b7');
        // Mata raksasa menyala emas-hijau
        this.drawAnimeEye(ctx, -13, -15, 8, 6, '#facc15', '#fef08a');
        this.drawAnimeEye(ctx, 5, -15, 8, 6, '#facc15', '#fef08a');
        ctx.restore();
        return canvas;
      });
    } else if (levelId === 2) {
      // LEVEL 2: Skeleton Warrior, Phantom Wraith, Cursed Knight, Cursed Golem Boss
      reg2('enemy_skeleton', (step) => {
        const { canvas, ctx } = this.createCanvas(40, 48, 2);
        const atk = step === 1;
        ctx.save();
        ctx.translate(20, 25);
        // Tulang kaki & tulang rusuk cel-shaded
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-6, 7, 3.5, 14);
        ctx.fillRect(3, 7, 3.5, 14);
        ctx.beginPath();
        ctx.roundRect(-7, -7, 14, 14, 3);
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-5, -3, 10, 2);
        ctx.fillRect(-5, 1, 10, 2);
        // Tengkorak tajam + mata biru api
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.05);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-2.5, -14, 2, 0, Math.PI * 2);
        ctx.arc(3, -14, 2, 0, Math.PI * 2);
        ctx.fill();
        // Pedang karat berkilau
        ctx.save();
        ctx.translate(8, -2);
        ctx.rotate(atk ? 0.95 : -0.35);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-1.8, -20, 3.6, 20);
        this.strokeCel(ctx, 0.85);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-5, -2, 10, 2.5);
        ctx.restore();
        ctx.restore();
        return canvas;
      });

      reg2('enemy_wraith_fly', (step) => {
        const { canvas, ctx } = this.createCanvas(42, 46, 2);
        const wave = step === 1 ? 3 : -3;
        ctx.save();
        ctx.translate(21, 22);
        const wGrad = ctx.createLinearGradient(0, -18, 0, 20);
        wGrad.addColorStop(0, '#c084fc');
        wGrad.addColorStop(0.55, '#4c1d95');
        wGrad.addColorStop(1, 'rgba(30, 27, 75, 0.15)');
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.moveTo(0, -19);
        ctx.quadraticCurveTo(15, -12, 14 + wave * 0.4, 16);
        ctx.lineTo(5, 10);
        ctx.lineTo(0, 19);
        ctx.lineTo(-6, 11);
        ctx.lineTo(-14 - wave * 0.4, 16);
        ctx.quadraticCurveTo(-15, -12, 0, -19);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0, '#e879f9');
        // Mata bercahaya neon cyan
        ctx.fillStyle = '#00f0ff';
        ctx.beginPath();
        ctx.ellipse(-4, -7, 2.5, 1.5, 0.2, 0, Math.PI * 2);
        ctx.ellipse(4, -7, 2.5, 1.5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return canvas;
      });

      reg2('enemy_cursed_knight', (step) => {
        const { canvas, ctx } = this.createCanvas(46, 52, 2);
        const atk = step === 1;
        ctx.save();
        ctx.translate(23, 27);
        this.drawCelLeg(ctx, -8, 8, 6, 15, '#18181b', '#52525b', '#a855f7');
        this.drawCelLeg(ctx, 2, 8, 6, 15, '#18181b', '#52525b', '#a855f7');
        // Zirah berat berlapis
        const kG = ctx.createLinearGradient(-11, -10, 11, 10);
        kG.addColorStop(0, '#52525b');
        kG.addColorStop(1, '#18181b');
        ctx.fillStyle = kG;
        ctx.beginPath();
        ctx.roundRect(-11, -10, 22, 20, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.15);
        // Helm bertanduk + visor ungu menyala
        ctx.beginPath();
        ctx.roundRect(-8, -22, 16, 13, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.1);
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(-5, -16, 10, 2.6);
        // Perisai menara besar di depan
        ctx.fillStyle = '#27272a';
        ctx.beginPath();
        ctx.roundRect(atk ? 10 : 7, -10, 9, 24, 3);
        ctx.fill();
        this.strokeCel(ctx, 1.2, '#a855f7');
        ctx.restore();
        return canvas;
      });

      reg2('boss_golem', (step) => {
        const { canvas, ctx } = this.createCanvas(92, 100, 2);
        const smash = step === 1;
        ctx.save();
        ctx.translate(46, 52);
        const gGrad = ctx.createLinearGradient(-34, -40, 34, 42);
        gGrad.addColorStop(0, '#52525b');
        gGrad.addColorStop(0.55, '#27272a');
        gGrad.addColorStop(1, '#09090b');
        ctx.fillStyle = gGrad;
        // Tubuh batu raksasa bersegi
        ctx.beginPath();
        ctx.roundRect(-28, -28, 56, 52, 8);
        ctx.fill();
        this.strokeCel(ctx, 1.6);
        // Kaki batu kolosal
        ctx.beginPath();
        ctx.roundRect(-24, 22, 18, 22, 4);
        ctx.roundRect(6, 22, 18, 22, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.4);
        // Tinju batu besar
        const fy = smash ? 14 : -4;
        ctx.beginPath();
        ctx.roundRect(-44, fy - 12, 18, 28, 6);
        ctx.roundRect(26, fy - 12, 18, 28, 6);
        ctx.fill();
        this.strokeCel(ctx, 1.5);
        // Inti rune ungu membara di dada & mata
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(0, -2, 10, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.2, '#f0abfc');
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(-14, -22, 10, 4.5);
        ctx.fillRect(4, -22, 10, 4.5);
        ctx.restore();
        return canvas;
      });
    } else if (levelId === 3) {
      // LEVEL 3: Void Stalker, Eclipse Mage, Abyss Knight, Eclipse Guardian Boss
      reg2('enemy_void_stalker', (step) => {
        const { canvas, ctx } = this.createCanvas(42, 48, 2);
        const atk = step === 1;
        ctx.save();
        ctx.translate(21, 25);
        this.drawCelLeg(ctx, -6, 7, 4.5, 13, '#0f0722', '#3b0764', '#e879f9');
        this.drawCelLeg(ctx, 2, 7, 4.5, 13, '#0f0722', '#3b0764', '#e879f9');
        ctx.fillStyle = '#1e0a3c';
        ctx.beginPath();
        ctx.roundRect(-8, -8, 16, 16, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.05, '#a855f7');
        ctx.beginPath();
        ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.0, '#c084fc');
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(1, -15, 4.5, 2.5);
        // Belati energi kembar
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        ctx.moveTo(8, -2);
        ctx.lineTo(atk ? 20 : 16, -8);
        ctx.lineTo(12, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        return canvas;
      });

      reg2('enemy_eclipse_mage', (step) => {
        const { canvas, ctx } = this.createCanvas(40, 50, 2);
        const cast = step === 1;
        ctx.save();
        ctx.translate(20, 26);
        // Jubah melayang penyihir gerhana
        const mG = ctx.createLinearGradient(0, -14, 0, 20);
        mG.addColorStop(0, '#581c87');
        mG.addColorStop(0.65, '#2e1065');
        mG.addColorStop(1, '#090314');
        ctx.fillStyle = mG;
        ctx.beginPath();
        ctx.moveTo(-7, -10);
        ctx.lineTo(7, -10);
        ctx.lineTo(12, 20);
        ctx.lineTo(0, 15);
        ctx.lineTo(-12, 20);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.1, '#c084fc');
        // Tudung & mata crimson bersinar
        ctx.beginPath();
        ctx.arc(0, -15, 8.5, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.0, '#f43f5e');
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(-4, -16, 3, 2.5);
        ctx.fillRect(2, -16, 3, 2.5);
        // Tongkat gerhana bercahaya
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(10, 14);
        ctx.lineTo(10, -14);
        ctx.stroke();
        ctx.fillStyle = cast ? '#f43f5e' : '#c084fc';
        ctx.beginPath();
        ctx.arc(10, -17, cast ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return canvas;
      });

      reg2('enemy_abyss_knight', (step) => {
        const { canvas, ctx } = this.createCanvas(46, 54, 2);
        const atk = step === 1;
        ctx.save();
        ctx.translate(23, 28);
        this.drawCelLeg(ctx, -8, 8, 5.5, 15, '#090314', '#3b0764', '#f43f5e');
        this.drawCelLeg(ctx, 2.5, 8, 5.5, 15, '#090314', '#3b0764', '#f43f5e');
        ctx.fillStyle = '#1b0933';
        ctx.beginPath();
        ctx.roundRect(-10, -10, 20, 20, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.15, '#f43f5e');
        ctx.beginPath();
        ctx.roundRect(-7, -23, 14, 13, 3);
        ctx.fill();
        this.strokeCel(ctx, 1.1, '#c084fc');
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(-4, -17, 8, 2.5);
        // Pedang kembar jurang
        ctx.save();
        ctx.translate(9, -2);
        ctx.rotate(atk ? 1.1 : -0.4);
        ctx.fillStyle = '#ec4899';
        ctx.fillRect(-2, -23, 4, 23);
        this.strokeCel(ctx, 0.9);
        ctx.restore();
        ctx.restore();
        return canvas;
      });

      reg2('boss_eclipse_guardian', (step) => {
        const { canvas, ctx } = this.createCanvas(96, 110, 2);
        const atk = step === 1;
        ctx.save();
        ctx.translate(48, 56);
        // Sayap bayangan gerhana lebar
        ctx.fillStyle = 'rgba(147, 51, 234, 0.72)';
        ctx.beginPath();
        ctx.moveTo(-14, -12);
        ctx.lineTo(-46, -34);
        ctx.lineTo(-36, 14);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(14, -12);
        ctx.lineTo(46, -34);
        ctx.lineTo(36, 14);
        ctx.closePath();
        ctx.fill();
        // Tubuh ksatria gerhana agung
        const bG = ctx.createLinearGradient(-22, -32, 22, 42);
        bG.addColorStop(0, '#3b0764');
        bG.addColorStop(1, '#090314');
        ctx.fillStyle = bG;
        ctx.beginPath();
        ctx.roundRect(-22, -24, 44, 52, 8);
        ctx.fill();
        this.strokeCel(ctx, 1.6, '#f43f5e');
        // Mahkota gerhana & inti bercahaya
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(0, -4, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(-10, -34, 20, 4);
        // Pedang besar gerhana
        ctx.save();
        ctx.translate(22, 0);
        ctx.rotate(atk ? 0.95 : -0.35);
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(-3.5, -42, 7, 46);
        this.strokeCel(ctx, 1.2);
        ctx.restore();
        ctx.restore();
        return canvas;
      });
    } else if (levelId === 4) {
      // LEVEL 4: Magma Slime, Fire Drake, Ash Reaper, Inferno Titan Boss
      reg2('enemy_magma_slime', (step) => {
        const { canvas, ctx } = this.createCanvas(40, 34, 2);
        const sq = step === 1;
        const g = ctx.createRadialGradient(17, 15, 2, 20, 20, 16);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.5, '#f97316');
        g.addColorStop(1, '#991b1b');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(20, sq ? 22 : 19, sq ? 16 : 14, sq ? 9 : 12, 0, Math.PI, 0, false);
        ctx.quadraticCurveTo(36, 30, 20, 30);
        ctx.quadraticCurveTo(4, 30, 4, sq ? 22 : 19);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.2, '#450a0a');
        this.drawAnimeEye(ctx, 12, 17, 4.2, 4.2, '#fef08a', '#ffffff');
        this.drawAnimeEye(ctx, 23, 17, 4.2, 4.2, '#fef08a', '#ffffff');
        return canvas;
      });

      reg2('enemy_fire_drake', (step) => {
        const { canvas, ctx } = this.createCanvas(52, 42, 2);
        const wingUp = step === 1 ? -14 : 6;
        ctx.save();
        ctx.translate(26, 22);
        // Sayap naga berapi
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.lineTo(-22, wingUp);
        ctx.lineTo(-10, 8);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        // Tubuh naga merah-obsidian
        const dG = ctx.createLinearGradient(-12, -8, 16, 10);
        dG.addColorStop(0, '#dc2626');
        dG.addColorStop(1, '#450a0a');
        ctx.fillStyle = dG;
        ctx.beginPath();
        ctx.ellipse(0, 2, 13, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.1);
        // Kepala naga bertanduk
        ctx.beginPath();
        ctx.moveTo(8, -6);
        ctx.lineTo(22, -2);
        ctx.lineTo(14, 6);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(14, -2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return canvas;
      });

      reg2('enemy_ash_reaper', (step) => {
        const { canvas, ctx } = this.createCanvas(46, 52, 2);
        const atk = step === 1;
        ctx.save();
        ctx.translate(23, 27);
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.roundRect(-9, -9, 18, 22, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.1, '#f97316');
        ctx.beginPath();
        ctx.arc(0, -16, 8, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.0);
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(1, -17, 4.5, 2.5);
        // Sabit bara api
        ctx.save();
        ctx.translate(9, -2);
        ctx.rotate(atk ? 1.05 : -0.35);
        ctx.fillStyle = '#78716c';
        ctx.fillRect(-1.5, -20, 3, 26);
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.quadraticCurveTo(14, -18, 10, -8);
        ctx.quadraticCurveTo(6, -14, 0, -15);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 0.9);
        ctx.restore();
        ctx.restore();
        return canvas;
      });

      const drawInfernoTitan = (step) => {
        const { canvas, ctx } = this.createCanvas(102, 112, 2);
        const slam = step === 1;
        ctx.save();
        ctx.translate(51, 58);
        const tG = ctx.createLinearGradient(-34, -44, 34, 46);
        tG.addColorStop(0, '#44403c');
        tG.addColorStop(0.5, '#1c1917');
        tG.addColorStop(1, '#7c2d12');
        ctx.fillStyle = tG;
        ctx.beginPath();
        ctx.roundRect(-30, -32, 60, 56, 10);
        ctx.fill();
        this.strokeCel(ctx, 1.7, '#f97316');
        // Tanduk gunung berapi
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.moveTo(-18, -32);
        ctx.lineTo(-32, -52);
        ctx.lineTo(-8, -32);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(18, -32);
        ctx.lineTo(32, -52);
        ctx.lineTo(8, -32);
        ctx.closePath();
        ctx.fill();
        // Lengan magma raksasa
        const ay = slam ? 14 : -6;
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.roundRect(-48, ay - 12, 20, 30, 6);
        ctx.roundRect(28, ay - 12, 20, 30, 6);
        ctx.fill();
        this.strokeCel(ctx, 1.5, '#fb923c');
        // Inti tungku lava menyala di dada
        const coreG = ctx.createRadialGradient(0, -4, 3, 0, -4, 15);
        coreG.addColorStop(0, '#ffffff');
        coreG.addColorStop(0.45, '#fde047');
        coreG.addColorStop(1, '#ea580c');
        ctx.fillStyle = coreG;
        ctx.beginPath();
        ctx.arc(0, -4, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-15, -24, 10, 4.5);
        ctx.fillRect(5, -24, 10, 4.5);
        ctx.restore();
        return canvas;
      };
      reg2('boss_inferno_titan', drawInfernoTitan);
      // Sinkronkan alias legacy boss_inferno dengan kanvas baru
      reg2('boss_inferno', drawInfernoTitan);
    } else if (levelId === 5) {
      // LEVEL 5: Star Wisp, Void Phantom, Astral Knight, Eclipse Deity Final Boss
      reg2('enemy_star_wisp', (step) => {
        const { canvas, ctx } = this.createCanvas(38, 38, 2);
        const pulse = step === 1 ? 14 : 12;
        const g = ctx.createRadialGradient(19, 19, 2, 19, 19, pulse + 4);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, '#38bdf8');
        g.addColorStop(0.75, '#818cf8');
        g.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(19, 19, pulse + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(19, 19, pulse + 2, 5, 0.35, 0, Math.PI * 2);
        ctx.stroke();
        return canvas;
      });

      reg2('enemy_void_phantom', (step) => {
        const { canvas, ctx } = this.createCanvas(44, 50, 2);
        const atk = step === 1;
        ctx.save();
        ctx.translate(22, 26);
        const pG = ctx.createLinearGradient(0, -18, 0, 22);
        pG.addColorStop(0, '#312e81');
        pG.addColorStop(0.6, '#1e1b4b');
        pG.addColorStop(1, 'rgba(0, 240, 255, 0.2)');
        ctx.fillStyle = pG;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(14, 16);
        ctx.lineTo(0, 10);
        ctx.lineTo(-14, 16);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.1, '#00f0ff');
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(-5, -10, 4, 3);
        ctx.fillRect(2, -10, 4, 3);
        if (atk) {
          this.drawHDAttackArc(ctx, 10, 0, 14, '#00f0ff', '#ffffff', 2.8);
        }
        ctx.restore();
        return canvas;
      });

      reg2('enemy_astral_knight', (step) => {
        const { canvas, ctx } = this.createCanvas(48, 56, 2);
        const atk = step === 1;
        ctx.save();
        ctx.translate(24, 29);
        this.drawCelLeg(ctx, -8, 9, 5.5, 15, '#1e1b4b', '#e0f2fe', '#facc15');
        this.drawCelLeg(ctx, 2.5, 9, 5.5, 15, '#1e1b4b', '#e0f2fe', '#facc15');
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(-10, -10, 20, 20, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.2, '#0284c7');
        ctx.beginPath();
        ctx.roundRect(-7, -23, 14, 13, 4);
        ctx.fill();
        this.strokeCel(ctx, 1.1, '#facc15');
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(-4, -17, 8, 2.8);
        ctx.save();
        ctx.translate(10, -2);
        ctx.rotate(atk ? 1.0 : -0.35);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-2.2, -24, 4.4, 24);
        this.strokeCel(ctx, 0.9);
        ctx.restore();
        ctx.restore();
        return canvas;
      });

      const drawEclipseDeity = (step) => {
        const { canvas, ctx } = this.createCanvas(110, 120, 2);
        const nova = step === 1;
        ctx.save();
        ctx.translate(55, 62);
        // Cincin galaksi suci di belakang dewa gerhana
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.75)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -6, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -6, 50, 18, nova ? 0.35 : -0.25, 0, Math.PI * 2);
        ctx.stroke();
        // 6 Sayap cahaya surgawi-kosmik
        ctx.fillStyle = 'rgba(99, 102, 241, 0.72)';
        [[-14, -18, -50, -38, -36, -4], [14, -18, 50, -38, 36, -4],
         [-14, 0, -48, 16, -28, 28], [14, 0, 48, 16, 28, 28]].forEach(([x1, y1, x2, y2, x3, y3]) => {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.closePath();
          ctx.fill();
          this.strokeCel(ctx, 1.0, '#00f0ff');
        });
        // Tubuh ilahi berjubah putih-emas-nebula
        const dG = ctx.createLinearGradient(0, -34, 0, 44);
        dG.addColorStop(0, '#f8fafc');
        dG.addColorStop(0.5, '#312e81');
        dG.addColorStop(1, '#050314');
        ctx.fillStyle = dG;
        ctx.beginPath();
        ctx.moveTo(-18, -24);
        ctx.lineTo(18, -24);
        ctx.lineTo(26, 44);
        ctx.lineTo(0, 34);
        ctx.lineTo(-26, 44);
        ctx.closePath();
        ctx.fill();
        this.strokeCel(ctx, 1.5, '#facc15');
        // Inti matahari gerhana di dada & mahkota bintang
        const coreG = ctx.createRadialGradient(0, -2, 2, 0, -2, 13);
        coreG.addColorStop(0, '#ffffff');
        coreG.addColorStop(0.4, '#00f0ff');
        coreG.addColorStop(1, '#9333ea');
        ctx.fillStyle = coreG;
        ctx.beginPath();
        ctx.arc(0, -2, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -32, 11, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCel(ctx, 1.2);
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(-6, -34, 12, 3.5);
        ctx.restore();
        return canvas;
      };
      reg2('boss_eclipse_deity', drawEclipseDeity);
      // Sinkronkan alias legacy boss_celestial dengan kanvas baru
      reg2('boss_celestial', drawEclipseDeity);
    }
  }
}
