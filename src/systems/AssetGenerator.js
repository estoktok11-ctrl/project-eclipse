/**
 * PROJECT ECLIPSE - Procedural Anime Asset Generator
 * Menghasilkan tekstur grafis anime 2D orisinal secara runtime menggunakan HTML5 Canvas.
 * Menghilangkan dependensi aset eksternal dan risiko broken images / 404.
 */

import { HDAssetUpgrader } from './HDAssetUpgrader.js';

export class AssetGenerator {
  static generateAll(scene) {
    if (scene.textures.exists('player_idle_0')) {
      return; // Sudah dibuat sebelumnya
    }

    this.generatePlayer(scene);
    this.generateCharacterPortraits(scene);
    this.generateEnemies(scene);
    this.generateTilesAndHazards(scene);
    this.generateCollectibles(scene);
    this.generateParticles(scene);
    this.generateParallaxBackgrounds(scene);
    this.generateUIIcons(scene);
    this.generateMagicSkills(scene);

    // Upgrade non-destruktif ke grafis HD 2D Anime Fantasy (2x supersampled)
    if (typeof HDAssetUpgrader !== 'undefined' && HDAssetUpgrader.upgradeAll) {
      HDAssetUpgrader.upgradeAll(scene);
    }
  }

  /* ================= PLAYER ANIME GRAPHICS ================= */
  static generatePlayer(scene) {
    const W = 48;
    const H = 54;

    const drawAnimeCharacter = (frameType, frameIndex = 0) => {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      ctx.save();
      ctx.translate(W / 2, H / 2);

      let bobY = 0;
      let legOffset = 0;
      let swordAngle = 0;
      let swordSlash = false;
      let isHurt = frameType === 'hurt';
      let isDead = frameType === 'death';

      if (frameType === 'idle') {
        bobY = Math.sin(frameIndex * Math.PI / 2) * 1.5;
      } else if (frameType === 'run') {
        bobY = Math.abs(Math.sin(frameIndex * Math.PI / 2)) * -3;
        legOffset = Math.sin(frameIndex * Math.PI / 2) * 8;
        swordAngle = Math.sin(frameIndex * Math.PI / 2) * 15;
      } else if (frameType === 'jump') {
        bobY = -4;
        legOffset = -4;
      } else if (frameType === 'fall') {
        bobY = 2;
        legOffset = 4;
      } else if (frameType === 'attack') {
        swordSlash = true;
        swordAngle = frameIndex === 0 ? -45 : (frameIndex === 1 ? 40 : 80);
      }

      // Hurt or Death Effect
      if (isHurt) {
        ctx.filter = 'drop-shadow(0 0 6px #ff3344) brightness(1.4)';
      }
      if (isDead) {
        ctx.rotate(Math.PI / 2.5);
        ctx.translate(6, 12);
        ctx.globalAlpha = 0.6;
      }

      // --- 1. Cape / Cloak (Anime fluttering dark-indigo cloak) ---
      ctx.fillStyle = '#1b1b3a';
      ctx.beginPath();
      ctx.moveTo(-7, -4 + bobY);
      ctx.lineTo(-18 - Math.sin(frameIndex) * 3, 16 + bobY);
      ctx.lineTo(-4, 18 + bobY);
      ctx.lineTo(2, 6 + bobY);
      ctx.closePath();
      ctx.fill();

      // Cape lining (cyan rune trim)
      ctx.strokeStyle = '#00d2ff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-18 - Math.sin(frameIndex) * 3, 16 + bobY);
      ctx.lineTo(-4, 18 + bobY);
      ctx.stroke();

      // --- 2. Legs & Boots ---
      ctx.fillStyle = '#22263d'; // Dark pants
      // Back leg
      ctx.fillRect(-8 - (legOffset * 0.7), 8 + bobY, 5, 14);
      // Front leg
      ctx.fillRect(3 + legOffset, 8 + bobY, 5, 14);

      // Gold/Silver Greaves
      ctx.fillStyle = '#7a889b';
      ctx.fillRect(-8 - (legOffset * 0.7), 16 + bobY, 6, 6);
      ctx.fillRect(3 + legOffset, 16 + bobY, 6, 6);

      // --- 3. Torso & Tunic ---
      ctx.fillStyle = '#2a2f4d'; // Navy blue adventurer tunic
      ctx.beginPath();
      ctx.roundRect(-8, -8 + bobY, 16, 17, 3);
      ctx.fill();

      // Chestplate armor plate
      ctx.fillStyle = '#4c5c7d';
      ctx.beginPath();
      ctx.roundRect(-6, -7 + bobY, 12, 10, 2);
      ctx.fill();

      // Golden brooch / emblem
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(0, -3 + bobY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // --- 4. Anime Head & Face ---
      // Neck
      ctx.fillStyle = '#fce4cf';
      ctx.fillRect(-3, -11 + bobY, 6, 4);

      // Face
      ctx.fillStyle = '#fde8d7';
      ctx.beginPath();
      ctx.moveTo(-7, -19 + bobY);
      ctx.lineTo(7, -19 + bobY);
      ctx.lineTo(6, -11 + bobY);
      ctx.lineTo(0, -7 + bobY); // pointed anime chin
      ctx.lineTo(-6, -11 + bobY);
      ctx.closePath();
      ctx.fill();

      // Anime Eye (Right/facing right)
      ctx.fillStyle = '#00f0ff'; // Vibrant cyan anime eyes
      ctx.fillRect(1, -14 + bobY, 3, 4);
      ctx.fillStyle = '#ffffff'; // eye gleam
      ctx.fillRect(2, -15 + bobY, 1.5, 1.5);

      // Blush / anime accent
      ctx.fillStyle = 'rgba(255, 120, 140, 0.4)';
      ctx.fillRect(0, -10 + bobY, 3, 1.5);

      // --- 5. Anime Spiky Silver Hair ---
      ctx.fillStyle = '#e2e8f0'; // Silver hair base
      ctx.beginPath();
      ctx.moveTo(-9, -17 + bobY);
      ctx.lineTo(-12, -22 + bobY);
      ctx.lineTo(-5, -25 + bobY);
      ctx.lineTo(2, -26 + bobY);
      ctx.lineTo(9, -23 + bobY);
      ctx.lineTo(12, -18 + bobY);
      ctx.lineTo(8, -13 + bobY);
      ctx.lineTo(5, -16 + bobY); // front bangs
      ctx.lineTo(1, -12 + bobY);
      ctx.lineTo(-3, -17 + bobY);
      ctx.lineTo(-7, -14 + bobY);
      ctx.closePath();
      ctx.fill();

      // Hair highlights
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-5, -24 + bobY);
      ctx.lineTo(2, -25 + bobY);
      ctx.stroke();

      // --- 6. Sword & Slash Effect ---
      ctx.save();
      ctx.translate(6, bobY);
      ctx.rotate((swordAngle * Math.PI) / 180);

      // Sword hilt
      ctx.fillStyle = '#b8860b';
      ctx.fillRect(-1, -2, 3, 6);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(-4, -3, 9, 2); // crossguard

      // Sword blade (Radiant Celestial Steel)
      const bladeGrad = ctx.createLinearGradient(0, -4, 0, -26);
      bladeGrad.addColorStop(0, '#e0f7fa');
      bladeGrad.addColorStop(1, '#00e5ff');
      ctx.fillStyle = bladeGrad;
      ctx.beginPath();
      ctx.moveTo(-2, -4);
      ctx.lineTo(2, -4);
      ctx.lineTo(1, -24);
      ctx.lineTo(0, -27); // sharp tip
      ctx.lineTo(-1, -24);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Attack Slash Arc Overlay
      if (swordSlash) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(8, 0 + bobY, 26, -0.6 * Math.PI, 0.4 * Math.PI, false);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.85)';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(8, 0 + bobY, 24, -0.5 * Math.PI, 0.3 * Math.PI, false);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      return canvas;
    };

    // Helper untuk mendaftarkan seluruh frame animasi karakter berdasarkan prefix
    const registerCharFrames = (prefix, drawerFn) => {
      for (let i = 0; i < 4; i++) {
        scene.textures.addCanvas(`${prefix}_idle_${i}`, drawerFn('idle', i));
        scene.textures.addCanvas(`${prefix}_run_${i}`, drawerFn('run', i));
      }
      scene.textures.addCanvas(`${prefix}_jump`, drawerFn('jump', 0));
      scene.textures.addCanvas(`${prefix}_fall`, drawerFn('fall', 0));
      for (let i = 0; i < 3; i++) {
        scene.textures.addCanvas(`${prefix}_attack_${i}`, drawerFn('attack', i));
      }
      scene.textures.addCanvas(`${prefix}_hurt`, drawerFn('hurt', 0));
      scene.textures.addCanvas(`${prefix}_death`, drawerFn('death', 0));
    };

    // 1. SHADOW KNIGHT (Default + alias legacy player_*)
    registerCharFrames('player', drawAnimeCharacter);
    registerCharFrames('char_shadow_knight', drawAnimeCharacter);

    // 2. ARCANE MAGE (Topi Penyihir Melengkung, Jubah Panjang, Tongkat Kristal Arkana)
    const drawArcaneMage = (frameType, frameIndex = 0) => {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      ctx.save();
      ctx.translate(W / 2, H / 2);

      let bobY = 0;
      let robeSway = 0;
      let staffAngle = 0;
      let isCasting = false;
      const isHurt = frameType === 'hurt';
      const isDead = frameType === 'death';

      if (frameType === 'idle') {
        bobY = Math.sin(frameIndex * Math.PI / 2) * 1.6;
        robeSway = Math.sin(frameIndex * Math.PI / 2) * 1.5;
      } else if (frameType === 'run') {
        bobY = Math.abs(Math.sin(frameIndex * Math.PI / 2)) * -2.5;
        robeSway = Math.sin(frameIndex * Math.PI / 2) * 6;
        staffAngle = Math.sin(frameIndex * Math.PI / 2) * 10;
      } else if (frameType === 'jump') {
        bobY = -5;
        robeSway = -4;
      } else if (frameType === 'fall') {
        bobY = 2;
        robeSway = 5;
      } else if (frameType === 'attack') {
        isCasting = true;
        staffAngle = frameIndex === 0 ? -25 : (frameIndex === 1 ? 28 : 48);
      }

      if (isHurt) {
        ctx.filter = 'drop-shadow(0 0 6px #ff3344) brightness(1.4)';
      }
      if (isDead) {
        ctx.rotate(Math.PI / 2.5);
        ctx.translate(6, 12);
        ctx.globalAlpha = 0.6;
      }

      // Aura cincin sihir tipis di belakang punggung
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-2, -2 + bobY, 15, 0, Math.PI * 2);
      ctx.stroke();

      // Jubah Panjang Penyihir (Siluet melebar ke bawah, berbeda dari ksatria)
      const robeGrad = ctx.createLinearGradient(0, -8 + bobY, 0, 22 + bobY);
      robeGrad.addColorStop(0, '#4c1d95');
      robeGrad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = robeGrad;
      ctx.beginPath();
      ctx.moveTo(-7, -6 + bobY);
      ctx.lineTo(7, -6 + bobY);
      ctx.lineTo(11 + robeSway * 0.4, 21 + bobY);
      ctx.lineTo(-12 - robeSway * 0.6, 21 + bobY);
      ctx.closePath();
      ctx.fill();

      // Panel tengah jubah & hiasan pita emas
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.moveTo(-3, -4 + bobY);
      ctx.lineTo(3, -4 + bobY);
      ctx.lineTo(5 + robeSway * 0.2, 20 + bobY);
      ctx.lineTo(-5 - robeSway * 0.2, 20 + bobY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-11 - robeSway * 0.5, 19 + bobY);
      ctx.lineTo(10 + robeSway * 0.4, 19 + bobY);
      ctx.stroke();

      // Mantel bahu & sabuk emas
      ctx.fillStyle = '#5b21b6';
      ctx.beginPath();
      ctx.roundRect(-10, -8 + bobY, 20, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-7, 2 + bobY, 14, 2.5);
      ctx.beginPath();
      ctx.arc(0, -4 + bobY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Sepatu bot penyihir mengintip di bawah jubah
      ctx.fillStyle = '#312e81';
      ctx.fillRect(-7 - robeSway * 0.3, 19 + bobY, 5, 4);
      ctx.fillRect(3 + robeSway * 0.4, 19 + bobY, 5, 4);

      // Rambut pirang bergelombang panjang di belakang leher
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-8, -16 + bobY);
      ctx.lineTo(-12 - robeSway * 0.2, -3 + bobY);
      ctx.lineTo(-6, -1 + bobY);
      ctx.lineTo(-5, -12 + bobY);
      ctx.closePath();
      ctx.fill();

      // Kepala & Wajah Anime
      ctx.fillStyle = '#fde8d7';
      ctx.beginPath();
      ctx.moveTo(-6, -17 + bobY);
      ctx.lineTo(6, -17 + bobY);
      ctx.lineTo(5, -10 + bobY);
      ctx.lineTo(0, -6 + bobY);
      ctx.lineTo(-5, -10 + bobY);
      ctx.closePath();
      ctx.fill();

      // Mata violet bersinar
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(1, -13 + bobY, 3, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, -14 + bobY, 1.4, 1.4);

      // Poni rambut pirang
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-7, -17 + bobY);
      ctx.lineTo(7, -17 + bobY);
      ctx.lineTo(5, -13 + bobY);
      ctx.lineTo(1, -15 + bobY);
      ctx.lineTo(-3, -12 + bobY);
      ctx.lineTo(-6, -15 + bobY);
      ctx.closePath();
      ctx.fill();

      // Topi Penyihir Runcing Melengkung (Pointed Wizard Hat)
      ctx.fillStyle = '#3b0764';
      // Pinggiran topi lebar
      ctx.beginPath();
      ctx.ellipse(0, -17 + bobY, 13, 3.5, -0.08, 0, Math.PI * 2);
      ctx.fill();
      // Kerucut topi melengkung ke belakang
      ctx.beginPath();
      ctx.moveTo(-9, -17 + bobY);
      ctx.lineTo(8, -17 + bobY);
      ctx.lineTo(2, -26 + bobY);
      ctx.lineTo(-10, -25 + bobY);
      ctx.lineTo(-6, -21 + bobY);
      ctx.closePath();
      ctx.fill();
      // Pita emas topi + bintang arkana
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7, -18 + bobY);
      ctx.lineTo(7, -18 + bobY);
      ctx.stroke();

      // Tongkat Kristal Arkana
      ctx.save();
      ctx.translate(8, 2 + bobY);
      ctx.rotate((staffAngle * Math.PI) / 180);

      // Batang tongkat kayu mistis emas
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-1.5, -18, 3, 28);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-2.5, -18, 5, 3);

      // Kristal Arkana melayang di puncak tongkat
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(4, -21);
      ctx.lineTo(0, -16);
      ctx.lineTo(-4, -21);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -21, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Efek Serangan Lingkaran Sihir & Ledakan Arkana
      if (isCasting) {
        ctx.save();
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.9)';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(13, -4 + bobY, 10 + frameIndex * 4, -0.8 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();

        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.beginPath();
        ctx.arc(15 + frameIndex * 2, -4 + bobY, 6 + frameIndex * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      return canvas;
    };
    registerCharFrames('char_arcane_mage', drawArcaneMage);

    // 3. INFERNO BLADE (Zirah Naga Api Bertanduk, Syal Bara, Pedang Besar Api Bergerigi)
    const drawInfernoBlade = (frameType, frameIndex = 0) => {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      ctx.save();
      ctx.translate(W / 2, H / 2);

      let bobY = 0;
      let legOffset = 0;
      let swordAngle = 0;
      let swordSlash = false;
      const isHurt = frameType === 'hurt';
      const isDead = frameType === 'death';

      if (frameType === 'idle') {
        bobY = Math.sin(frameIndex * Math.PI / 2) * 1.4;
      } else if (frameType === 'run') {
        bobY = Math.abs(Math.sin(frameIndex * Math.PI / 2)) * -3;
        legOffset = Math.sin(frameIndex * Math.PI / 2) * 8;
        swordAngle = Math.sin(frameIndex * Math.PI / 2) * 14;
      } else if (frameType === 'jump') {
        bobY = -4;
        legOffset = -4;
      } else if (frameType === 'fall') {
        bobY = 2;
        legOffset = 4;
      } else if (frameType === 'attack') {
        swordSlash = true;
        swordAngle = frameIndex === 0 ? -55 : (frameIndex === 1 ? 45 : 90);
      }

      if (isHurt) {
        ctx.filter = 'drop-shadow(0 0 6px #ff3344) brightness(1.4)';
      }
      if (isDead) {
        ctx.rotate(Math.PI / 2.5);
        ctx.translate(6, 12);
        ctx.globalAlpha = 0.6;
      }

      // Syal Api Berkibar di Belakang Leher
      const scarfGrad = ctx.createLinearGradient(-4, -8 + bobY, -21, 10 + bobY);
      scarfGrad.addColorStop(0, '#dc2626');
      scarfGrad.addColorStop(0.6, '#f97316');
      scarfGrad.addColorStop(1, '#fde047');
      ctx.fillStyle = scarfGrad;
      ctx.beginPath();
      ctx.moveTo(-4, -8 + bobY);
      ctx.lineTo(-20 - Math.sin(frameIndex) * 3, -2 + bobY);
      ctx.lineTo(-15, 5 + bobY);
      ctx.lineTo(-21, 10 + bobY);
      ctx.lineTo(-6, 4 + bobY);
      ctx.closePath();
      ctx.fill();

      // Kaki & Pelindung Kaki Obsidian-Merah
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-9 - (legOffset * 0.7), 8 + bobY, 6, 14);
      ctx.fillRect(3 + legOffset, 8 + bobY, 6, 14);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(-9 - (legOffset * 0.7), 15 + bobY, 7, 7);
      ctx.fillRect(3 + legOffset, 15 + bobY, 7, 7);

      // Tubuh Zirah Naga Obsidian Kokoh (Lebih kekar)
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.roundRect(-10, -9 + bobY, 20, 18, 3);
      ctx.fill();

      // Retakan inti magma menyala di dada
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(0, -6 + bobY);
      ctx.lineTo(4, -1 + bobY);
      ctx.lineTo(0, 4 + bobY);
      ctx.lineTo(-4, -1 + bobY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -1 + bobY, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Pelindung Bahu Berduri Naga (Spiked Dragon Pauldrons)
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(-12, -4 + bobY);
      ctx.lineTo(-15, -13 + bobY);
      ctx.lineTo(-6, -9 + bobY);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(11, -4 + bobY);
      ctx.lineTo(14, -13 + bobY);
      ctx.lineTo(6, -9 + bobY);
      ctx.closePath();
      ctx.fill();

      // Wajah Tegas & Syal Leher
      ctx.fillStyle = '#fde8d7';
      ctx.beginPath();
      ctx.moveTo(-6, -19 + bobY);
      ctx.lineTo(6, -19 + bobY);
      ctx.lineTo(5, -10 + bobY);
      ctx.lineTo(0, -7 + bobY);
      ctx.lineTo(-5, -10 + bobY);
      ctx.closePath();
      ctx.fill();

      // Mata Kuning Emas Menyala
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(1, -14 + bobY, 3.2, 3.5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(2, -14.5 + bobY, 1.3, 1.3);

      // Rambut Merah Menyala Liar (Flaming Spiky Mane)
      const hairGrad = ctx.createLinearGradient(0, -26 + bobY, 0, -12 + bobY);
      hairGrad.addColorStop(0, '#facc15');
      hairGrad.addColorStop(0.4, '#f97316');
      hairGrad.addColorStop(1, '#b91c1c');
      ctx.fillStyle = hairGrad;
      ctx.beginPath();
      ctx.moveTo(-9, -17 + bobY);
      ctx.lineTo(-14, -24 + bobY);
      ctx.lineTo(-6, -24 + bobY);
      ctx.lineTo(-3, -27 + bobY);
      ctx.lineTo(3, -26 + bobY);
      ctx.lineTo(10, -24 + bobY);
      ctx.lineTo(12, -18 + bobY);
      ctx.lineTo(7, -14 + bobY);
      ctx.lineTo(3, -17 + bobY);
      ctx.lineTo(0, -13 + bobY);
      ctx.lineTo(-4, -17 + bobY);
      ctx.closePath();
      ctx.fill();

      // Pedang Besar Api Bergerigi (Inferno Fire Greatsword)
      ctx.save();
      ctx.translate(7, bobY);
      ctx.rotate((swordAngle * Math.PI) / 180);

      // Gagang obsidian & pelindung tangan bertanduk
      ctx.fillStyle = '#44403c';
      ctx.fillRect(-1.5, -2, 3, 7);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-6, -5);
      ctx.lineTo(6, -5);
      ctx.lineTo(4, -2);
      ctx.lineTo(-4, -2);
      ctx.closePath();
      ctx.fill();

      // Bilah Pedang Besar Lebar Bergerigi Menyala
      const fireBlade = ctx.createLinearGradient(0, -4, 0, -27);
      fireBlade.addColorStop(0, '#991b1b');
      fireBlade.addColorStop(0.5, '#f97316');
      fireBlade.addColorStop(1, '#fef08a');
      ctx.fillStyle = fireBlade;
      ctx.beginPath();
      ctx.moveTo(-3.5, -5);
      ctx.lineTo(3.5, -5);
      ctx.lineTo(4.5, -13);
      ctx.lineTo(2.5, -16);
      ctx.lineTo(4, -22);
      ctx.lineTo(0, -27);
      ctx.lineTo(-3.5, -22);
      ctx.lineTo(-2.5, -14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Efek Tebasan Api Membara
      if (swordSlash) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(8, bobY, 27, -0.65 * Math.PI, 0.45 * Math.PI, false);
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.9)';
        ctx.lineWidth = 6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(8, bobY, 25, -0.55 * Math.PI, 0.35 * Math.PI, false);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
      return canvas;
    };
    registerCharFrames('char_inferno_blade', drawInfernoBlade);

    // 4. CELESTIAL REAPER (Sayap Energi Kosmik, Tudung Astral, Halo Bintang, Sabit-Pedang Kosmik)
    const drawCelestialReaper = (frameType, frameIndex = 0) => {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      ctx.save();
      ctx.translate(W / 2, H / 2);

      let bobY = 0;
      let legOffset = 0;
      let wingBeat = 0;
      let bladeAngle = 0;
      let bladeSlash = false;
      const isHurt = frameType === 'hurt';
      const isDead = frameType === 'death';

      if (frameType === 'idle') {
        bobY = Math.sin(frameIndex * Math.PI / 2) * 2.2 - 1;
        wingBeat = Math.sin(frameIndex * Math.PI / 2) * 3;
      } else if (frameType === 'run') {
        bobY = Math.abs(Math.sin(frameIndex * Math.PI / 2)) * -3.5 - 1;
        legOffset = Math.sin(frameIndex * Math.PI / 2) * 7;
        wingBeat = Math.sin(frameIndex * Math.PI / 2) * 5;
        bladeAngle = Math.sin(frameIndex * Math.PI / 2) * 16;
      } else if (frameType === 'jump') {
        bobY = -5;
        wingBeat = -5;
      } else if (frameType === 'fall') {
        bobY = 1;
        wingBeat = 5;
      } else if (frameType === 'attack') {
        bladeSlash = true;
        bladeAngle = frameIndex === 0 ? -50 : (frameIndex === 1 ? 50 : 95);
      }

      if (isHurt) {
        ctx.filter = 'drop-shadow(0 0 6px #ff3344) brightness(1.4)';
      }
      if (isDead) {
        ctx.rotate(Math.PI / 2.5);
        ctx.translate(6, 12);
        ctx.globalAlpha = 0.6;
      }

      // Sayap Energi Kosmik Bercahaya (Twin Starlight Energy Wings)
      const wingGrad = ctx.createLinearGradient(-4, -8 + bobY, -22, 6 + bobY);
      wingGrad.addColorStop(0, 'rgba(0, 240, 255, 0.9)');
      wingGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.75)');
      wingGrad.addColorStop(1, 'rgba(168, 85, 247, 0.25)');
      ctx.fillStyle = wingGrad;
      // Sayap Atas
      ctx.beginPath();
      ctx.moveTo(-4, -6 + bobY);
      ctx.lineTo(-22, -16 + bobY + wingBeat);
      ctx.lineTo(-18, -4 + bobY + wingBeat * 0.5);
      ctx.lineTo(-6, -1 + bobY);
      ctx.closePath();
      ctx.fill();
      // Sayap Bawah
      ctx.beginPath();
      ctx.moveTo(-4, -1 + bobY);
      ctx.lineTo(-20, 4 + bobY - wingBeat * 0.6);
      ctx.lineTo(-14, 11 + bobY);
      ctx.lineTo(-5, 4 + bobY);
      ctx.closePath();
      ctx.fill();

      // Halo Bintang Emas Melayang di Atas Kepala
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -24 + bobY, 8, 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Kaki & Sepatu Astral Putih-Emas
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-7 - (legOffset * 0.6), 9 + bobY, 4.5, 13);
      ctx.fillRect(3 + legOffset, 9 + bobY, 4.5, 13);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-7 - (legOffset * 0.6), 16 + bobY, 5.5, 6);
      ctx.fillRect(3 + legOffset, 16 + bobY, 5.5, 6);

      // Jubah Astral Putih-Biru Malam Berkilau
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(-8, -8 + bobY);
      ctx.lineTo(8, -8 + bobY);
      ctx.lineTo(10, 14 + bobY);
      ctx.lineTo(-10, 14 + bobY);
      ctx.closePath();
      ctx.fill();

      // Pelindung Dada Putih Kosmik & Garis Emas
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-7, -8 + bobY, 14, 12, 3);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -7 + bobY);
      ctx.lineTo(0, 4 + bobY);
      ctx.stroke();
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.arc(0, -2 + bobY, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Tudung Kosmik & Wajah Bercahaya
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, -14 + bobY, 9, Math.PI * 0.75, Math.PI * 2.25);
      ctx.lineTo(8, -8 + bobY);
      ctx.lineTo(-8, -8 + bobY);
      ctx.closePath();
      ctx.fill();

      // Garis tepi emas tudung
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, -14 + bobY, 8.5, Math.PI * 0.9, Math.PI * 2.1);
      ctx.stroke();

      // Wajah dari dalam tudung + Mata Emas Astral Bersinar
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(-4, -17 + bobY);
      ctx.lineTo(5, -17 + bobY);
      ctx.lineTo(4, -10 + bobY);
      ctx.lineTo(0, -8 + bobY);
      ctx.lineTo(-4, -10 + bobY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#facc15';
      ctx.fillRect(1, -14 + bobY, 3.2, 3.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, -14.5 + bobY, 1.3, 1.3);

      // Pedang Energi Kosmik Melengkung (Cosmic Crescent Scythe-Blade)
      ctx.save();
      ctx.translate(7, 1 + bobY);
      ctx.rotate((bladeAngle * Math.PI) / 180);

      // Gagang perak-emas panjang
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-1, -10, 2.4, 18);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, -9, 3, 0, Math.PI * 2);
      ctx.fill();

      // Bilah Energi Bulan Sabit Kosmik
      const cosmicGrad = ctx.createLinearGradient(0, -10, 10, -26);
      cosmicGrad.addColorStop(0, '#ffffff');
      cosmicGrad.addColorStop(0.4, '#00f0ff');
      cosmicGrad.addColorStop(1, '#818cf8');
      ctx.fillStyle = cosmicGrad;
      ctx.beginPath();
      ctx.moveTo(-1, -10);
      ctx.quadraticCurveTo(10, -16, 4, -27);
      ctx.quadraticCurveTo(3, -18, -3, -12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Efek Tebasan Bulan Sabit Kosmik Ganda
      if (bladeSlash) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(9, bobY, 27, -0.7 * Math.PI, 0.5 * Math.PI, false);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.92)';
        ctx.lineWidth = 4.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(9, bobY, 22, -0.6 * Math.PI, 0.4 * Math.PI, false);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
      return canvas;
    };
    registerCharFrames('char_celestial_reaper', drawCelestialReaper);
  }

  /* ================= CHARACTER SHOP PORTRAITS (104x104) ================= */
  static generateCharacterPortraits(scene) {
    const drawPortrait = (charId) => {
      const S = 104;
      const canvas = document.createElement('canvas');
      canvas.width = S;
      canvas.height = S;
      const ctx = canvas.getContext('2d');

      // Latar belakang gradien unik tiap karakter
      const bgGrad = ctx.createRadialGradient(S / 2, S / 2, 8, S / 2, S / 2, 62);
      if (charId === 'shadow_knight') {
        bgGrad.addColorStop(0, '#1e3a8a');
        bgGrad.addColorStop(1, '#060c1f');
      } else if (charId === 'arcane_mage') {
        bgGrad.addColorStop(0, '#6b21a8');
        bgGrad.addColorStop(1, '#120724');
      } else if (charId === 'inferno_blade') {
        bgGrad.addColorStop(0, '#c2410c');
        bgGrad.addColorStop(1, '#1c0705');
      } else {
        bgGrad.addColorStop(0, '#0e7490');
        bgGrad.addColorStop(0.5, '#312e81');
        bgGrad.addColorStop(1, '#040617');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, S, S);

      // Partikel/bintang latar belakang
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      const dots = [[14, 18], [88, 22], [20, 82], [84, 78], [52, 12], [92, 52]];
      dots.forEach(([dx, dy], idx) => {
        ctx.beginPath();
        ctx.arc(dx, dy, idx % 2 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.save();
      ctx.translate(S / 2, S / 2 + 8);

      if (charId === 'shadow_knight') {
        // Pedang surgawi di belakang bahu
        ctx.save();
        ctx.rotate(0.45);
        ctx.fillStyle = '#00e5ff';
        ctx.fillRect(-3, -52, 6, 48);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-8, -6, 16, 4);
        ctx.restore();

        // Jubah & Zirah Bahu
        ctx.fillStyle = '#1b1b3a';
        ctx.beginPath();
        ctx.moveTo(-36, 44);
        ctx.lineTo(-24, 12);
        ctx.lineTo(24, 12);
        ctx.lineTo(36, 44);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#4c5c7d';
        ctx.beginPath();
        ctx.roundRect(-22, 14, 44, 30, 8);
        ctx.fill();
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(0, 22, 5, 0, Math.PI * 2);
        ctx.fill();

        // Leher & Wajah Anime
        ctx.fillStyle = '#fce4cf';
        ctx.fillRect(-6, 4, 12, 12);
        ctx.fillStyle = '#fde8d7';
        ctx.beginPath();
        ctx.moveTo(-16, -18);
        ctx.lineTo(16, -18);
        ctx.lineTo(14, 2);
        ctx.lineTo(0, 12);
        ctx.lineTo(-14, 2);
        ctx.closePath();
        ctx.fill();

        // Mata Cyan Anime
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-10, -8, 6, 7);
        ctx.fillRect(4, -8, 6, 7);
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(-9, -6, 4.5, 5);
        ctx.fillRect(5, -6, 4.5, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-8, -7, 2, 2);
        ctx.fillRect(6, -7, 2, 2);

        // Rambut Perak Runcing
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(-22, -10);
        ctx.lineTo(-26, -24);
        ctx.lineTo(-12, -32);
        ctx.lineTo(0, -38);
        ctx.lineTo(14, -32);
        ctx.lineTo(25, -22);
        ctx.lineTo(21, -8);
        ctx.lineTo(13, -15);
        ctx.lineTo(4, -8);
        ctx.lineTo(-2, -17);
        ctx.lineTo(-10, -9);
        ctx.lineTo(-16, -16);
        ctx.closePath();
        ctx.fill();
      } else if (charId === 'arcane_mage') {
        // Lingkaran sihir di belakang
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -6, 36, 0, Math.PI * 2);
        ctx.stroke();

        // Tongkat kristal di sisi kanan
        ctx.fillStyle = '#78350f';
        ctx.fillRect(24, -18, 5, 62);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(26.5, -34);
        ctx.lineTo(35, -22);
        ctx.lineTo(26.5, -10);
        ctx.lineTo(18, -22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(26.5, -22, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Jubah Penyihir
        ctx.fillStyle = '#4c1d95';
        ctx.beginPath();
        ctx.moveTo(-34, 44);
        ctx.lineTo(-20, 12);
        ctx.lineTo(20, 12);
        ctx.lineTo(34, 44);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(0, 20, 5, 0, Math.PI * 2);
        ctx.fill();

        // Rambut Pirang Panjang
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.roundRect(-21, -14, 42, 34, 10);
        ctx.fill();

        // Wajah
        ctx.fillStyle = '#fde8d7';
        ctx.beginPath();
        ctx.moveTo(-14, -14);
        ctx.lineTo(14, -14);
        ctx.lineTo(12, 4);
        ctx.lineTo(0, 12);
        ctx.lineTo(-12, 4);
        ctx.closePath();
        ctx.fill();

        // Mata Violet Bersinar
        ctx.fillStyle = '#581c87';
        ctx.fillRect(-9, -6, 5.5, 6.5);
        ctx.fillRect(3.5, -6, 5.5, 6.5);
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(-8, -4.5, 4, 4.5);
        ctx.fillRect(4.5, -4.5, 4, 4.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-7.5, -5.5, 1.8, 1.8);
        ctx.fillRect(5, -5.5, 1.8, 1.8);

        // Topi Penyihir Lebar & Runcing
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.ellipse(0, -16, 32, 8, -0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-18, -17);
        ctx.lineTo(18, -17);
        ctx.lineTo(4, -44);
        ctx.lineTo(-16, -38);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-16, -18);
        ctx.lineTo(16, -18);
        ctx.stroke();
      } else if (charId === 'inferno_blade') {
        // Bilah pedang api di belakang
        ctx.save();
        ctx.rotate(-0.4);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-6, -54, 12, 54);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-2, -52, 4, 48);
        ctx.restore();

        // Pelindung Bahu Berduri Naga & Zirah Obsidian
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.moveTo(-36, 30);
        ctx.lineTo(-42, 4);
        ctx.lineTo(-18, 14);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(36, 30);
        ctx.lineTo(42, 4);
        ctx.lineTo(18, 14);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.roundRect(-24, 14, 48, 32, 6);
        ctx.fill();

        // Syal Bara Api di Leher
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.roundRect(-18, 8, 36, 12, 5);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-10, 22, 20, 6);

        // Wajah Tegas
        ctx.fillStyle = '#fde8d7';
        ctx.beginPath();
        ctx.moveTo(-15, -18);
        ctx.lineTo(15, -18);
        ctx.lineTo(13, 3);
        ctx.lineTo(0, 12);
        ctx.lineTo(-13, 3);
        ctx.closePath();
        ctx.fill();

        // Mata Emas Membara
        ctx.fillStyle = '#450a0a';
        ctx.fillRect(-10, -8, 6.5, 5.5);
        ctx.fillRect(3.5, -8, 6.5, 5.5);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-9, -6.5, 4.5, 3.8);
        ctx.fillRect(4.5, -6.5, 4.5, 3.8);

        // Rambut Api Liar
        const fHair = ctx.createLinearGradient(0, -42, 0, -10);
        fHair.addColorStop(0, '#fef08a');
        fHair.addColorStop(0.45, '#f97316');
        fHair.addColorStop(1, '#b91c1c');
        ctx.fillStyle = fHair;
        ctx.beginPath();
        ctx.moveTo(-22, -8);
        ctx.lineTo(-30, -28);
        ctx.lineTo(-14, -26);
        ctx.lineTo(-6, -42);
        ctx.lineTo(4, -32);
        ctx.lineTo(16, -38);
        ctx.lineTo(28, -22);
        ctx.lineTo(20, -8);
        ctx.lineTo(12, -16);
        ctx.lineTo(0, -8);
        ctx.lineTo(-10, -16);
        ctx.closePath();
        ctx.fill();
      } else {
        // CELESTIAL REAPER
        // Sayap Energi Kosmik Ganda
        ctx.fillStyle = 'rgba(0, 240, 255, 0.45)';
        ctx.beginPath();
        ctx.moveTo(-10, 10);
        ctx.lineTo(-46, -24);
        ctx.lineTo(-36, 14);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(10, 10);
        ctx.lineTo(46, -24);
        ctx.lineTo(36, 14);
        ctx.closePath();
        ctx.fill();

        // Halo Bintang Emas
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -36, 22, 6, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Jubah Putih-Biru Astral
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(-34, 44);
        ctx.lineTo(-20, 12);
        ctx.lineTo(20, 12);
        ctx.lineTo(34, 44);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(-16, 14, 32, 30, 6);
        ctx.fill();
        ctx.fillStyle = '#00f0ff';
        ctx.beginPath();
        ctx.arc(0, 24, 5, 0, Math.PI * 2);
        ctx.fill();

        // Tudung Astral Gelap Bertepi Cyan
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, -8, 22, Math.PI * 0.85, Math.PI * 2.15);
        ctx.lineTo(20, 14);
        ctx.lineTo(-20, 14);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, -8, 21, Math.PI * 0.9, Math.PI * 2.1);
        ctx.stroke();

        // Wajah & Mata Emas Bersinar
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(-12, -16);
        ctx.lineTo(12, -16);
        ctx.lineTo(10, 3);
        ctx.lineTo(0, 11);
        ctx.lineTo(-10, 3);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-8, -6, 5, 5);
        ctx.fillRect(3, -6, 5, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-7, -5.5, 2, 2);
        ctx.fillRect(4, -5.5, 2, 2);
      }

      ctx.restore();

      // Bingkai Vignette Halus
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, S - 3, S - 3);

      return canvas;
    };

    ['shadow_knight', 'arcane_mage', 'inferno_blade', 'celestial_reaper'].forEach((id) => {
      scene.textures.addCanvas(`portrait_${id}`, drawPortrait(id));
    });
  }

  /* ================= ENEMIES ================= */
  static generateEnemies(scene) {
    // =========================================================================
    // LEVEL 1: FOREST RUINS ENEMIES & BOSS
    // =========================================================================

    // 1. Forest Slime: Jumping Melee (38x32)
    const drawSlime = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 38;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');

      const isSquash = step === 1;
      const cx = 19;
      const cy = isSquash ? 21 : 18;
      const rx = isSquash ? 18 : 15;
      const ry = isSquash ? 9 : 12;

      // Soft Green Glow
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 18);
      glow.addColorStop(0, 'rgba(134, 239, 172, 0.45)');
      glow.addColorStop(1, 'rgba(22, 163, 74, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 38, 32);

      // Gelatinous Slime Body
      const bodyGrad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
      bodyGrad.addColorStop(0, '#86efac'); // Light green highlight
      bodyGrad.addColorStop(0.4, '#22c55e'); // Vibrant forest green
      bodyGrad.addColorStop(1, '#15803d'); // Dark green base
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Slime Outline
      ctx.strokeStyle = '#166534';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner Core Nucleus
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx, cy + (isSquash ? 1 : 0), 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Cute Big Anime Eyes
      const eyeY = cy - (isSquash ? 1 : 2);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx - 5, eyeY, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + 5, eyeY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // White Specular Eye Highlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 5.8, eyeY - 0.8, 1, 0, Math.PI * 2);
      ctx.arc(cx + 4.2, eyeY - 0.8, 1, 0, Math.PI * 2);
      ctx.fill();

      return canvas;
    };
    scene.textures.addCanvas('enemy_slime_0', drawSlime(0));
    scene.textures.addCanvas('enemy_slime_1', drawSlime(1));

    // 2. Goblin Archer: Ranged Projectile (36x44)
    const drawGoblin = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 36;
      canvas.height = 44;
      const ctx = canvas.getContext('2d');

      const isAiming = step === 1;

      // Dark Leather Cloak & Hood
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(18, 10);
      ctx.lineTo(28, 38);
      ctx.lineTo(8, 38);
      ctx.closePath();
      ctx.fill();

      // Goblin Head & Hood
      ctx.fillStyle = '#16a34a'; // Green goblin skin
      ctx.beginPath();
      ctx.arc(18, 16, 7, 0, Math.PI * 2);
      ctx.fill();

      // Pointy Goblin Ears
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(12, 16);
      ctx.lineTo(4, 13);
      ctx.lineTo(12, 19);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(24, 16);
      ctx.lineTo(32, 13);
      ctx.lineTo(24, 19);
      ctx.closePath();
      ctx.fill();

      // Hood Drape
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.arc(18, 14, 8, Math.PI, 0, false);
      ctx.lineTo(26, 20);
      ctx.lineTo(10, 20);
      ctx.closePath();
      ctx.fill();

      // Glowing Cunning Yellow Eyes
      ctx.fillStyle = '#fde047';
      ctx.fillRect(14, 15, 2.5, 2);
      ctx.fillRect(20, 15, 2.5, 2);

      // Recurve Wooden Bow
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (isAiming) {
        ctx.arc(28, 22, 14, -Math.PI * 0.35, Math.PI * 0.35);
      } else {
        ctx.arc(26, 24, 12, -Math.PI * 0.3, Math.PI * 0.3);
      }
      ctx.stroke();

      // Bowstring
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (isAiming) {
        ctx.moveTo(35, 11);
        ctx.lineTo(18, 22); // Pulled back to cheek
        ctx.lineTo(35, 33);
      } else {
        ctx.moveTo(32, 14);
        ctx.lineTo(32, 34);
      }
      ctx.stroke();

      // Legs
      ctx.fillStyle = '#451a03';
      ctx.fillRect(12, 38, 4, 6);
      ctx.fillRect(20, 38, 4, 6);

      return canvas;
    };
    scene.textures.addCanvas('enemy_goblin_0', drawGoblin(0));
    scene.textures.addCanvas('enemy_goblin_1', drawGoblin(1));

    // 3. Shadow Wolf: Fast Melee (48x36)
    const drawWolf = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 36;
      const ctx = canvas.getContext('2d');

      const legKick = Math.sin(step * Math.PI) * 4;

      // Body (Shadow dark purple/slate)
      ctx.fillStyle = '#1c152b';
      ctx.beginPath();
      ctx.ellipse(24, 18, 15, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fur tufts / shadow spikes
      ctx.fillStyle = '#2f2347';
      ctx.beginPath();
      ctx.moveTo(14, 11);
      ctx.lineTo(10, 5);
      ctx.lineTo(19, 10);
      ctx.lineTo(22, 4);
      ctx.lineTo(26, 11);
      ctx.fill();

      // Head
      ctx.fillStyle = '#221935';
      ctx.beginPath();
      ctx.moveTo(30, 16);
      ctx.lineTo(44, 18);
      ctx.lineTo(38, 9);
      ctx.lineTo(29, 10);
      ctx.closePath();
      ctx.fill();

      // Glowing Red Menacing Eye
      ctx.fillStyle = '#ff2244';
      ctx.beginPath();
      ctx.arc(36, 13, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(36.5, 12.5, 1, 1);

      // Legs
      ctx.strokeStyle = '#1c152b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(32, 23);
      ctx.lineTo(34 + legKick, 33);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(15, 23);
      ctx.lineTo(13 - legKick, 33);
      ctx.stroke();

      // Shadow tail
      ctx.strokeStyle = '#3d2e5c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(10, 17);
      ctx.quadraticCurveTo(2, 12, 4, 7);
      ctx.stroke();

      return canvas;
    };
    scene.textures.addCanvas('enemy_wolf_0', drawWolf(0));
    scene.textures.addCanvas('enemy_wolf_1', drawWolf(1));

    // 4. Ancient Treant Boss: Multi-Pattern Nature Colossus (90x100)
    const drawTreant = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 90;
      canvas.height = 100;
      const ctx = canvas.getContext('2d');

      const isStomp = step === 1;

      // Earth & Wood Aura
      const aura = ctx.createRadialGradient(45, 50, 15, 45, 50, 44);
      aura.addColorStop(0, 'rgba(34, 197, 94, 0.35)');
      aura.addColorStop(1, 'rgba(5, 46, 22, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 90, 100);

      // Massive Ancient Trunk Body
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.moveTo(25, 95);
      ctx.lineTo(28, 35);
      ctx.lineTo(62, 35);
      ctx.lineTo(65, 95);
      ctx.closePath();
      ctx.fill();

      // Bark Ridges & Ancient Grain Texture
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      for (let x = 34; x <= 56; x += 8) {
        ctx.beginPath();
        ctx.moveTo(x, 40);
        ctx.quadraticCurveTo(x + (step === 0 ? 3 : -3), 65, x, 92);
        ctx.stroke();
      }

      // Root Footings
      ctx.fillStyle = '#291003';
      ctx.beginPath();
      ctx.moveTo(20, 96);
      ctx.lineTo(30, 85);
      ctx.lineTo(40, 96);
      ctx.lineTo(50, 85);
      ctx.lineTo(60, 96);
      ctx.lineTo(72, 96);
      ctx.lineTo(65, 88);
      ctx.lineTo(25, 88);
      ctx.closePath();
      ctx.fill();

      // Lush Leafy Foliage Crown (Head & Shoulders)
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(45, 24, 18, 0, Math.PI * 2);
      ctx.arc(30, 28, 14, 0, Math.PI * 2);
      ctx.arc(60, 28, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(45, 20, 13, 0, Math.PI * 2);
      ctx.arc(33, 24, 10, 0, Math.PI * 2);
      ctx.arc(57, 24, 10, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Emerald Eyes & Ancient Core Hollow
      ctx.fillStyle = '#052e16';
      ctx.beginPath();
      ctx.ellipse(45, 48, 10, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Runes inside chest hollow
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(45, 48, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#10b981';
      ctx.fillRect(38, 34, 4, 3);
      ctx.fillRect(48, 34, 4, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(39.5, 34.5, 1.5, 1.5);
      ctx.fillRect(49.5, 34.5, 1.5, 1.5);

      // Heavy Branch Arms
      ctx.strokeStyle = '#542308';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (isStomp) {
        // Raised arms preparing ground slam
        ctx.moveTo(28, 42);
        ctx.lineTo(12, 25);
        ctx.lineTo(8, 48);
        ctx.moveTo(62, 42);
        ctx.lineTo(78, 25);
        ctx.lineTo(82, 48);
      } else {
        // Guarding low branches
        ctx.moveTo(28, 45);
        ctx.lineTo(14, 60);
        ctx.lineTo(8, 72);
        ctx.moveTo(62, 45);
        ctx.lineTo(76, 60);
        ctx.lineTo(82, 72);
      }
      ctx.stroke();

      // Leaf Tufts on Branch Elbows
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(isStomp ? 12 : 14, isStomp ? 25 : 60, 6, 0, Math.PI * 2);
      ctx.arc(isStomp ? 78 : 76, isStomp ? 25 : 60, 6, 0, Math.PI * 2);
      ctx.fill();

      return canvas;
    };
    scene.textures.addCanvas('boss_treant_0', drawTreant(0));
    scene.textures.addCanvas('boss_treant_1', drawTreant(1));

    // Level 1 Projectile: Leaf Arrow (Goblin) (24x8)
    const arrowCanvas = document.createElement('canvas');
    arrowCanvas.width = 24;
    arrowCanvas.height = 8;
    const actx = arrowCanvas.getContext('2d');
    actx.fillStyle = '#b45309';
    actx.fillRect(4, 3, 16, 2);
    // Leaf Fletching
    actx.fillStyle = '#22c55e';
    actx.beginPath();
    actx.ellipse(3, 4, 3, 3, 0, 0, Math.PI * 2);
    actx.fill();
    // Flint Arrowhead
    actx.fillStyle = '#94a3b8';
    actx.beginPath();
    actx.moveTo(20, 1);
    actx.lineTo(24, 4);
    actx.lineTo(20, 7);
    actx.closePath();
    actx.fill();
    scene.textures.addCanvas('projectile_leaf_arrow', arrowCanvas);

    // Level 1 Projectile: Spore Bomb (Treant) (24x24)
    const sporeCanvas = document.createElement('canvas');
    sporeCanvas.width = 24;
    sporeCanvas.height = 24;
    const spctx = sporeCanvas.getContext('2d');
    const spGrad = spctx.createRadialGradient(12, 12, 2, 12, 12, 11);
    spGrad.addColorStop(0, '#fef08a');
    spGrad.addColorStop(0.5, '#22c55e');
    spGrad.addColorStop(1, '#052e16');
    spctx.fillStyle = spGrad;
    spctx.beginPath();
    spctx.arc(12, 12, 10, 0, Math.PI * 2);
    spctx.fill();
    spctx.strokeStyle = '#86efac';
    spctx.lineWidth = 1.5;
    spctx.stroke();
    scene.textures.addCanvas('projectile_spore_bomb', sporeCanvas);

    // Level 1 Hazard / Boss Skill: Root Spike (32x48)
    const spikeCanvas = document.createElement('canvas');
    spikeCanvas.width = 32;
    spikeCanvas.height = 48;
    const rctx = spikeCanvas.getContext('2d');
    rctx.fillStyle = '#451a03';
    rctx.beginPath();
    rctx.moveTo(4, 48);
    rctx.lineTo(16, 4);
    rctx.lineTo(28, 48);
    rctx.closePath();
    rctx.fill();
    // Thorns
    rctx.fillStyle = '#15803d';
    rctx.beginPath();
    rctx.moveTo(16, 12);
    rctx.lineTo(8, 18);
    rctx.lineTo(16, 22);
    rctx.moveTo(16, 26);
    rctx.lineTo(24, 32);
    rctx.lineTo(16, 36);
    rctx.fill();
    scene.textures.addCanvas('hazard_root_spike', spikeCanvas);

    // =========================================================================
    // LEVEL 2: FORGOTTEN DUNGEON ENEMIES & BOSS
    // =========================================================================

    // 5. Skeleton Warrior: Sword Melee (42x50)
    const drawSkeletonWarrior = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 42;
      canvas.height = 50;
      const ctx = canvas.getContext('2d');

      const isSlash = step === 1;
      const bob = Math.sin(step * Math.PI) * 2;

      // Rusty Iron Sword
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (isSlash) {
        ctx.moveTo(22, 22);
        ctx.lineTo(38, 12); // Slashing forward
      } else {
        ctx.moveTo(30, 36);
        ctx.lineTo(34, 14); // Ready vertical
      }
      ctx.stroke();

      // Sword Crossguard
      ctx.fillStyle = '#475569';
      ctx.fillRect(isSlash ? 23 : 30, isSlash ? 20 : 28, 6, 3);

      // Skull
      ctx.fillStyle = '#e4e4e7';
      ctx.beginPath();
      ctx.arc(20, 14 + bob, 7, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Cyan Eye Sockets
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(21, 13 + bob, 2.5, 2.5);

      // Ribcage & Iron Breastplate
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(14, 21 + bob, 12, 14, 2);
      ctx.fill();

      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 1.5;
      for (let y = 23; y <= 31; y += 4) {
        ctx.beginPath();
        ctx.moveTo(15, y + bob);
        ctx.lineTo(25, y + bob);
        ctx.stroke();
      }

      // Wooden Round Shield (Left Arm)
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(10, 27 + bob, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Legs
      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(17, 35 + bob);
      ctx.lineTo(15 - bob, 48);
      ctx.moveTo(23, 35 + bob);
      ctx.lineTo(25 + bob, 48);
      ctx.stroke();

      return canvas;
    };
    scene.textures.addCanvas('enemy_skeleton_0', drawSkeletonWarrior(0));
    scene.textures.addCanvas('enemy_skeleton_1', drawSkeletonWarrior(1));

    // 6. Phantom Wraith: Flying Aerial (44x50)
    const drawPhantomWraith = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 44;
      canvas.height = 50;
      const ctx = canvas.getContext('2d');

      const floatY = Math.sin(step * Math.PI) * 3;

      // Ethereal Frost / Void Aura
      const aura = ctx.createRadialGradient(22, 24 + floatY, 6, 22, 24 + floatY, 20);
      aura.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      aura.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 44, 50);

      // Ghostly Tattered Shroud
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(22, 10 + floatY);
      ctx.lineTo(36, 42 + floatY);
      ctx.lineTo(28, 38 + floatY);
      ctx.lineTo(22, 45 + floatY);
      ctx.lineTo(16, 38 + floatY);
      ctx.lineTo(8, 42 + floatY);
      ctx.closePath();
      ctx.fill();

      // Spectral Veil
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(22, 16 + floatY, 8, Math.PI, 0, false);
      ctx.lineTo(28, 26 + floatY);
      ctx.lineTo(16, 26 + floatY);
      ctx.closePath();
      ctx.fill();

      // Glowing Spectral Cyan Eyes
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(19, 17 + floatY, 2, 0, Math.PI * 2);
      ctx.arc(25, 17 + floatY, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(19, 16.5 + floatY, 1, 1);
      ctx.fillRect(25, 16.5 + floatY, 1, 1);

      // Ghostly Reach Claws
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 25 + floatY);
      ctx.lineTo(6, 30 + floatY);
      ctx.moveTo(30, 25 + floatY);
      ctx.lineTo(38, 30 + floatY);
      ctx.stroke();

      return canvas;
    };
    scene.textures.addCanvas('enemy_wraith_fly_0', drawPhantomWraith(0));
    scene.textures.addCanvas('enemy_wraith_fly_1', drawPhantomWraith(1));

    // 7. Cursed Knight: Defensive Tank (46x54)
    const drawCursedKnight = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 46;
      canvas.height = 54;
      const ctx = canvas.getContext('2d');

      const isBlock = step === 0;

      // Heavy Dark Steel Armor
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(14, 16, 20, 24, 3);
      ctx.fill();

      // Full Greathelm
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(16, 6, 16, 14, 3);
      ctx.fill();

      // Glowing Crimson Visor Slit
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(18, 12, 12, 2.5);

      // Massive Tower Shield (Left Side)
      ctx.fillStyle = isBlock ? '#dc2626' : '#991b1b';
      ctx.beginPath();
      ctx.roundRect(isBlock ? 24 : 26, 12, 16, 34, 4);
      ctx.fill();

      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2;
      ctx.strokeRect(isBlock ? 25 : 27, 13, 14, 32);

      // Shield Boss / Rune
      ctx.fillStyle = '#fee2e2';
      ctx.beginPath();
      ctx.arc(isBlock ? 32 : 34, 28, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Heavy Battle Axe (Right Hand)
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(8, 38);
      ctx.lineTo(8, 10);
      ctx.stroke();

      // Axe Blade
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(8, 12);
      ctx.quadraticCurveTo(0, 18, 8, 24);
      ctx.closePath();
      ctx.fill();

      // Armored Greaves / Legs
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(16, 40, 6, 13);
      ctx.fillRect(26, 40, 6, 13);

      return canvas;
    };
    scene.textures.addCanvas('enemy_cursed_knight_0', drawCursedKnight(0));
    scene.textures.addCanvas('enemy_cursed_knight_1', drawCursedKnight(1));

    // 8. Cursed Golem Boss: Area Attack Stone Titan (92x100)
    const drawCursedGolem = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 92;
      canvas.height = 100;
      const ctx = canvas.getContext('2d');

      const isSmash = step === 1;

      // Dark Runic Purple Aura
      const aura = ctx.createRadialGradient(46, 50, 15, 46, 50, 44);
      aura.addColorStop(0, 'rgba(168, 85, 247, 0.4)');
      aura.addColorStop(1, 'rgba(30, 27, 75, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 92, 100);

      // Monolithic Stone Body (Dungeon Granite)
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(24, 28, 44, 46, 6);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Stone Head Block
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(32, 12, 28, 20, 4);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Glowing Runic Crimson / Purple Eyes
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(38, 18, 5, 4);
      ctx.fillRect(49, 18, 5, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(39.5, 19, 2, 2);
      ctx.fillRect(50.5, 19, 2, 2);

      // Runic Fissures on Chest
      ctx.strokeStyle = '#d946ef';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(46, 32);
      ctx.lineTo(46, 56);
      ctx.moveTo(36, 42);
      ctx.lineTo(56, 42);
      ctx.stroke();

      // Colossal Boulder Arms & Fists
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      if (isSmash) {
        // Arms Raised Up for Massive Ground Slam
        ctx.beginPath();
        ctx.roundRect(8, 8, 18, 36, 6);
        ctx.roundRect(66, 8, 18, 36, 6);
        ctx.fill();
        ctx.stroke();
      } else {
        // Heavy Stone Fists Rested Low
        ctx.beginPath();
        ctx.roundRect(6, 44, 18, 38, 6);
        ctx.roundRect(68, 44, 18, 38, 6);
        ctx.fill();
        ctx.stroke();
      }

      // Stone Pillar Legs
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(28, 74, 14, 24);
      ctx.fillRect(50, 74, 14, 24);

      return canvas;
    };
    scene.textures.addCanvas('boss_golem_0', drawCursedGolem(0));
    scene.textures.addCanvas('boss_golem_1', drawCursedGolem(1));

    // Level 2 Projectile: Seismic Shockwave (Golem) (32x24)
    const waveCanvas = document.createElement('canvas');
    waveCanvas.width = 32;
    waveCanvas.height = 24;
    const wctx = waveCanvas.getContext('2d');
    wctx.fillStyle = '#c084fc';
    wctx.beginPath();
    wctx.moveTo(0, 24);
    wctx.lineTo(16, 2);
    wctx.lineTo(32, 24);
    wctx.closePath();
    wctx.fill();
    wctx.strokeStyle = '#f43f5e';
    wctx.lineWidth = 2;
    wctx.stroke();
    scene.textures.addCanvas('projectile_shockwave', waveCanvas);

    // Level 2 Projectile: Falling Dungeon Debris (Golem) (28x28)
    const rockCanvas = document.createElement('canvas');
    rockCanvas.width = 28;
    rockCanvas.height = 28;
    const roctx = rockCanvas.getContext('2d');
    roctx.fillStyle = '#475569';
    roctx.beginPath();
    roctx.moveTo(14, 2);
    roctx.lineTo(26, 10);
    roctx.lineTo(22, 24);
    roctx.lineTo(6, 26);
    roctx.lineTo(2, 12);
    roctx.closePath();
    roctx.fill();
    roctx.strokeStyle = '#1e293b';
    roctx.lineWidth = 2;
    roctx.stroke();
    scene.textures.addCanvas('projectile_rock_debris', rockCanvas);

    // =========================================================================
    // LEVEL 3: ECLIPSE SANCTUARY ENEMIES & FINAL BOSS
    // =========================================================================

    // 9. Void Stalker: Fast Assassin (42x48)
    const drawVoidStalker = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 42;
      canvas.height = 48;
      const ctx = canvas.getContext('2d');

      const isStrike = step === 1;

      // Dark Void Shadow Shroud
      ctx.fillStyle = '#180828';
      ctx.beginPath();
      ctx.moveTo(21, 6);
      ctx.lineTo(36, 40);
      ctx.lineTo(6, 40);
      ctx.closePath();
      ctx.fill();

      // Assassin Mask
      ctx.fillStyle = '#3b0764';
      ctx.beginPath();
      ctx.arc(21, 14, 7, 0, Math.PI * 2);
      ctx.fill();

      // Slit Void Eyes
      ctx.fillStyle = '#d946ef';
      ctx.fillRect(17, 13, 3, 2);
      ctx.fillRect(23, 13, 3, 2);

      // Dual Glowing Neon Violet Daggers
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (isStrike) {
        // Cross Slash Forward
        ctx.moveTo(8, 20);
        ctx.lineTo(34, 32);
        ctx.moveTo(34, 20);
        ctx.lineTo(8, 32);
      } else {
        // Reverse Grip Stance
        ctx.moveTo(10, 18);
        ctx.lineTo(6, 34);
        ctx.moveTo(32, 18);
        ctx.lineTo(36, 34);
      }
      ctx.stroke();

      // Agile Legs
      ctx.fillStyle = '#0f051d';
      ctx.fillRect(14, 38, 4, 9);
      ctx.fillRect(24, 38, 4, 9);

      return canvas;
    };
    scene.textures.addCanvas('enemy_void_stalker_0', drawVoidStalker(0));
    scene.textures.addCanvas('enemy_void_stalker_1', drawVoidStalker(1));

    // 10. Eclipse Mage: Ranged Magic (40x50)
    const drawEclipseMage = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 40;
      canvas.height = 50;
      const ctx = canvas.getContext('2d');

      const floatY = Math.sin(step * Math.PI) * 2.5;

      // Starry Dark Robes
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(20, 10 + floatY);
      ctx.lineTo(34, 46 + floatY);
      ctx.lineTo(6, 46 + floatY);
      ctx.closePath();
      ctx.fill();

      // Arcane Cowl
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.arc(20, 14 + floatY, 8, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Lunar Mask
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(17, 14 + floatY, 6, 2);

      // Celestial Staff with Golden Crescent Moon
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(32, 4 + floatY);
      ctx.lineTo(32, 44 + floatY);
      ctx.stroke();

      // Crescent Moon Head
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(32, 8 + floatY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(30, 8 + floatY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Floating Arcane Orb
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(32, 8 + floatY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      return canvas;
    };
    scene.textures.addCanvas('enemy_eclipse_mage_0', drawEclipseMage(0));
    scene.textures.addCanvas('enemy_eclipse_mage_1', drawEclipseMage(1));

    // 11. Abyss Knight: Elite Melee (46x54)
    const drawAbyssKnight = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 46;
      canvas.height = 54;
      const ctx = canvas.getContext('2d');

      const isDualStrike = step === 1;

      // Obsidian Plate Armor with Cyan Trims
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.roundRect(14, 16, 18, 24, 3);
      ctx.fill();
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Visor
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.roundRect(16, 6, 14, 14, 3);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(18, 12, 10, 2);

      // Twin Void Katanas
      // Right Blade (Cyan)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (isDualStrike) {
        ctx.moveTo(18, 24);
        ctx.lineTo(4, 12);
      } else {
        ctx.moveTo(14, 32);
        ctx.lineTo(4, 16);
      }
      ctx.stroke();

      // Left Blade (Violet)
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (isDualStrike) {
        ctx.moveTo(28, 24);
        ctx.lineTo(42, 12);
      } else {
        ctx.moveTo(32, 32);
        ctx.lineTo(42, 16);
      }
      ctx.stroke();

      // Armored Boots
      ctx.fillStyle = '#18181b';
      ctx.fillRect(15, 40, 5, 13);
      ctx.fillRect(26, 40, 5, 13);

      return canvas;
    };
    scene.textures.addCanvas('enemy_abyss_knight_0', drawAbyssKnight(0));
    scene.textures.addCanvas('enemy_abyss_knight_1', drawAbyssKnight(1));

    // 12. Eclipse Guardian: Final Boss of Sanctuary (96x110)
    const drawEclipseGuardian = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 96;
      canvas.height = 110;
      const ctx = canvas.getContext('2d');

      const isSlash = step === 1;

      // Grand Cosmic Eclipse Aura
      const aura = ctx.createRadialGradient(48, 55, 16, 48, 55, 46);
      aura.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
      aura.addColorStop(0.6, 'rgba(56, 189, 248, 0.2)');
      aura.addColorStop(1, 'rgba(7, 5, 41, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 96, 110);

      // Radiant Celestial Wings
      const wingGrad = ctx.createLinearGradient(10, 10, 86, 60);
      wingGrad.addColorStop(0, '#c084fc');
      wingGrad.addColorStop(1, '#38bdf8');
      ctx.fillStyle = wingGrad;

      // Left Wing
      ctx.beginPath();
      ctx.moveTo(40, 45);
      ctx.lineTo(8, isSlash ? 22 : 12);
      ctx.lineTo(16, isSlash ? 48 : 38);
      ctx.lineTo(38, 60);
      ctx.closePath();
      ctx.fill();

      // Right Wing
      ctx.beginPath();
      ctx.moveTo(56, 45);
      ctx.lineTo(88, isSlash ? 22 : 12);
      ctx.lineTo(80, isSlash ? 48 : 38);
      ctx.lineTo(58, 60);
      ctx.closePath();
      ctx.fill();

      // Majestic Body Armor (Void Gold)
      ctx.fillStyle = '#1e0c38';
      ctx.beginPath();
      ctx.roundRect(36, 32, 24, 38, 4);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crown of Eclipse
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(48, 16, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f051d';
      ctx.beginPath();
      ctx.arc(48, 16, 6, 0, Math.PI * 2);
      ctx.fill();

      // Guardian Head
      ctx.fillStyle = '#0f051d';
      ctx.beginPath();
      ctx.arc(48, 24, 8, 0, Math.PI * 2);
      ctx.fill();

      // Twin Starlight Eyes
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(44, 23, 3, 2);
      ctx.fillRect(49, 23, 3, 2);

      // Colossal Eclipse Greatsword
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (isSlash) {
        ctx.moveTo(52, 45);
        ctx.lineTo(86, 85); // Swept down in heavy cleave
      } else {
        ctx.moveTo(52, 50);
        ctx.lineTo(76, 14); // Raised high ready to strike
      }
      ctx.stroke();

      // Floating Robe Tails
      ctx.fillStyle = '#3b0764';
      ctx.beginPath();
      ctx.moveTo(38, 70);
      ctx.lineTo(44, 98);
      ctx.lineTo(48, 72);
      ctx.lineTo(52, 98);
      ctx.lineTo(58, 70);
      ctx.closePath();
      ctx.fill();

      return canvas;
    };
    scene.textures.addCanvas('boss_eclipse_guardian_0', drawEclipseGuardian(0));
    scene.textures.addCanvas('boss_eclipse_guardian_1', drawEclipseGuardian(1));

    // Level 3 Projectile: Eclipse Arcane Orb (Mage) (26x26)
    const orbCanvas = document.createElement('canvas');
    orbCanvas.width = 26;
    orbCanvas.height = 26;
    const octx = orbCanvas.getContext('2d');
    const oGrad = octx.createRadialGradient(13, 13, 2, 13, 13, 12);
    oGrad.addColorStop(0, '#ffffff');
    oGrad.addColorStop(0.4, '#c084fc');
    oGrad.addColorStop(0.8, '#581c87');
    oGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
    octx.fillStyle = oGrad;
    octx.beginPath();
    octx.arc(13, 13, 12, 0, Math.PI * 2);
    octx.fill();
    scene.textures.addCanvas('projectile_eclipse_orb', orbCanvas);

    // Level 3 Projectile: Void Barrage Comet (Guardian) (24x24)
    const barrCanvas = document.createElement('canvas');
    barrCanvas.width = 24;
    barrCanvas.height = 24;
    const bctx = barrCanvas.getContext('2d');
    const bGrad = bctx.createRadialGradient(12, 12, 2, 12, 12, 11);
    bGrad.addColorStop(0, '#ffffff');
    bGrad.addColorStop(0.5, '#38bdf8');
    bGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
    bctx.fillStyle = bGrad;
    bctx.beginPath();
    bctx.arc(12, 12, 11, 0, Math.PI * 2);
    bctx.fill();
    scene.textures.addCanvas('projectile_void_barrage', barrCanvas);

    // Legacy Void Star (Kompatibilitas)
    const projCanvas = document.createElement('canvas');
    projCanvas.width = 24;
    projCanvas.height = 24;
    const pctx = projCanvas.getContext('2d');
    const pGrad = pctx.createRadialGradient(12, 12, 2, 12, 12, 11);
    pGrad.addColorStop(0, '#ffffff');
    pGrad.addColorStop(0.4, '#c084fc');
    pGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
    pctx.fillStyle = pGrad;
    pctx.beginPath();
    pctx.arc(12, 12, 11, 0, Math.PI * 2);
    pctx.fill();
    scene.textures.addCanvas('projectile_void', projCanvas);

    // =========================================================================
    // LEVEL 4: VOLCANIC ENEMIES & BOSS (VOLCANIC ABYSS)
    // =========================================================================

    // 1. Magma Slime: Jumping Melee (40x34) - Leaves Lava Puddle
    const drawMagmaSlime = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 40;
      canvas.height = 34;
      const ctx = canvas.getContext('2d');

      const isSquash = step === 1;
      const cx = 20;
      const cy = isSquash ? 22 : 19;
      const rx = isSquash ? 19 : 16;
      const ry = isSquash ? 10 : 13;

      // Fiery Heat Aura
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 20);
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
      glow.addColorStop(0.5, 'rgba(239, 68, 68, 0.3)');
      glow.addColorStop(1, 'rgba(153, 27, 27, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 40, 34);

      // Molten Slime Body
      const bodyGrad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
      bodyGrad.addColorStop(0, '#fde047'); // Yellow molten top
      bodyGrad.addColorStop(0.35, '#f97316'); // Orange magma
      bodyGrad.addColorStop(0.8, '#dc2626'); // Crimson base
      bodyGrad.addColorStop(1, '#7f1d1d'); // Dark cooling crust
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Obsidian Crust Rim
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Molten Lava Bubbles on surface
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx - 7, cy - 4, 3, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy - 3, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Amber Eyes
      const eyeY = cy + (isSquash ? 1 : 0);
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.arc(cx - 6, eyeY, 3, 0, Math.PI * 2);
      ctx.arc(cx + 6, eyeY, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 7, eyeY - 1, 2, 2);
      ctx.fillRect(cx + 5, eyeY - 1, 2, 2);

      return canvas;
    };
    scene.textures.addCanvas('enemy_magma_slime_0', drawMagmaSlime(0));
    scene.textures.addCanvas('enemy_magma_slime_1', drawMagmaSlime(1));

    // 2. Fire Drake: Flying Enemy (46x42) - Shoots Fire Projectiles
    const drawFireDrake = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 46;
      canvas.height = 42;
      const ctx = canvas.getContext('2d');
      const flap = Math.sin(step * Math.PI) * 7;

      // Fiery Dragon Wings
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      // Left Wing
      ctx.moveTo(23, 20);
      ctx.lineTo(4, 8 - flap);
      ctx.lineTo(8, 22 - flap);
      ctx.lineTo(19, 24);
      // Right Wing
      ctx.moveTo(23, 20);
      ctx.lineTo(42, 8 - flap);
      ctx.lineTo(38, 22 - flap);
      ctx.lineTo(27, 24);
      ctx.fill();

      // Wing Membrane Trim (Orange Flame)
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Scaled Drake Body
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.ellipse(23, 22, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Horned Drake Head
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(23, 6);
      ctx.lineTo(17, 16);
      ctx.lineTo(29, 16);
      ctx.closePath();
      ctx.fill();

      // Horns
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, 12);
      ctx.lineTo(12, 4);
      ctx.moveTo(28, 12);
      ctx.lineTo(34, 4);
      ctx.stroke();

      // Glowing Yellow Dragon Eyes
      ctx.fillStyle = '#fde047';
      ctx.fillRect(19, 13, 2.5, 2);
      ctx.fillRect(25, 13, 2.5, 2);

      // Tail with Flame Tip
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(23, 34);
      ctx.quadraticCurveTo(14, 38, 12, 35);
      ctx.stroke();

      // Flame Poff
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(11, 35, 3.5, 0, Math.PI * 2);
      ctx.fill();

      return canvas;
    };
    scene.textures.addCanvas('enemy_fire_drake_0', drawFireDrake(0));
    scene.textures.addCanvas('enemy_fire_drake_1', drawFireDrake(1));

    // 3. Ash Reaper: Fast Melee Scythe Enemy (44x52)
    const drawAshReaper = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 44;
      canvas.height = 52;
      const ctx = canvas.getContext('2d');
      const isSlash = step === 1;

      // Dark Ash Cloak & Cowl
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.moveTo(22, 8);
      ctx.lineTo(36, 46);
      ctx.lineTo(8, 46);
      ctx.closePath();
      ctx.fill();

      // Tattered Ash Cloth Bottom
      ctx.fillStyle = '#292524';
      ctx.fillRect(10, 44, 24, 6);

      // Cowl / Hood
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.arc(22, 14, 9, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Fiery Red Eyes inside Dark Hood
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(18, 14, 3, 2);
      ctx.fillRect(24, 14, 3, 2);

      // Colossal Volcanic Scythe
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (isSlash) {
        ctx.moveTo(26, 26);
        ctx.lineTo(6, 44);
      } else {
        ctx.moveTo(28, 4);
        ctx.lineTo(34, 46);
      }
      ctx.stroke();

      // Scythe Curved Blade (Crimson Magma Steel)
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      if (isSlash) {
        ctx.moveTo(6, 44);
        ctx.quadraticCurveTo(18, 50, 24, 40);
        ctx.lineTo(6, 44);
      } else {
        ctx.moveTo(28, 4);
        ctx.quadraticCurveTo(42, -2, 40, 16);
        ctx.quadraticCurveTo(34, 8, 28, 8);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      return canvas;
    };
    scene.textures.addCanvas('enemy_ash_reaper_0', drawAshReaper(0));
    scene.textures.addCanvas('enemy_ash_reaper_1', drawAshReaper(1));

    // 4. Boss Level 4: Inferno Titan (100x110)
    const drawInfernoTitan = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 100;
      canvas.height = 110;
      const ctx = canvas.getContext('2d');
      const isSlam = step === 1;

      // Colossal Volcanic Core Aura
      const aura = ctx.createRadialGradient(50, 55, 15, 50, 55, 48);
      aura.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
      aura.addColorStop(0.5, 'rgba(234, 88, 12, 0.3)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 100, 110);

      // Massive Obsidian Shoulders & Torso
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.roundRect(20, 28, 60, 54, 8);
      ctx.fill();

      // Molten Lava Fissures across Torso
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(28, 40);
      ctx.lineTo(50, 56);
      ctx.lineTo(72, 42);
      ctx.moveTo(50, 56);
      ctx.lineTo(50, 78);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Heart Core of Magma
      const coreGrad = ctx.createRadialGradient(50, 56, 2, 50, 56, 14);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.4, '#fde047');
      coreGrad.addColorStop(0.8, '#dc2626');
      coreGrad.addColorStop(1, '#450a0a');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(50, 56, 12, 0, Math.PI * 2);
      ctx.fill();

      // Horned Titan Head
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.roundRect(36, 12, 28, 20, 4);
      ctx.fill();

      // Fiery Crown Horns
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(34, 16);
      ctx.lineTo(22, 2);
      ctx.lineTo(38, 12);
      ctx.moveTo(66, 16);
      ctx.lineTo(78, 2);
      ctx.lineTo(62, 12);
      ctx.fill();

      // Glowing Eyes & Mouth
      ctx.fillStyle = '#fde047';
      ctx.fillRect(41, 18, 5, 3);
      ctx.fillRect(54, 18, 5, 3);
      ctx.fillRect(44, 26, 12, 2);

      // Giant Basalt Fists
      ctx.fillStyle = '#292524';
      if (isSlam) {
        // Both fists smashed into ground
        ctx.beginPath();
        ctx.arc(18, 88, 15, 0, Math.PI * 2);
        ctx.arc(82, 88, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        // Raised high
        ctx.beginPath();
        ctx.arc(14, 52, 14, 0, Math.PI * 2);
        ctx.arc(86, 52, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Massive Legs
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(28, 80, 16, 26);
      ctx.fillRect(56, 80, 16, 26);

      return canvas;
    };
    scene.textures.addCanvas('boss_inferno_titan_0', drawInfernoTitan(0));
    scene.textures.addCanvas('boss_inferno_titan_1', drawInfernoTitan(1));

    // Aliases kompatibilitas Level 4
    scene.textures.addCanvas('enemy_fire_imp_0', drawFireDrake(0));
    scene.textures.addCanvas('enemy_fire_imp_1', drawFireDrake(1));
    scene.textures.addCanvas('enemy_magma_golem_0', drawMagmaSlime(0));
    scene.textures.addCanvas('enemy_magma_golem_1', drawMagmaSlime(1));
    scene.textures.addCanvas('boss_inferno_0', drawInfernoTitan(0));
    scene.textures.addCanvas('boss_inferno_1', drawInfernoTitan(1));

    // Level 4 Hazards: Lava Puddle, Fire Wave, Falling Rock, Lava Geyser
    // 1. Lava Puddle (28x12)
    const lpCanvas = document.createElement('canvas');
    lpCanvas.width = 28;
    lpCanvas.height = 12;
    const lpCtx = lpCanvas.getContext('2d');
    const lpGrad = lpCtx.createRadialGradient(14, 6, 2, 14, 6, 13);
    lpGrad.addColorStop(0, '#fef08a');
    lpGrad.addColorStop(0.4, '#f97316');
    lpGrad.addColorStop(0.9, '#b91c1c');
    lpGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
    lpCtx.fillStyle = lpGrad;
    lpCtx.beginPath();
    lpCtx.ellipse(14, 6, 13, 5, 0, 0, Math.PI * 2);
    lpCtx.fill();
    scene.textures.addCanvas('hazard_lava_puddle', lpCanvas);

    // 2. Fire Wave (36x24)
    const fwCanvas = document.createElement('canvas');
    fwCanvas.width = 36;
    fwCanvas.height = 24;
    const fwCtx = fwCanvas.getContext('2d');
    const fwGrad = fwCtx.createLinearGradient(0, 24, 0, 0);
    fwGrad.addColorStop(0, '#ef4444');
    fwGrad.addColorStop(0.5, '#f97316');
    fwGrad.addColorStop(1, '#fde047');
    fwCtx.fillStyle = fwGrad;
    fwCtx.beginPath();
    fwCtx.moveTo(0, 24);
    fwCtx.quadraticCurveTo(10, 2, 18, 0);
    fwCtx.quadraticCurveTo(26, 2, 36, 24);
    fwCtx.closePath();
    fwCtx.fill();
    scene.textures.addCanvas('projectile_fire_wave', fwCanvas);

    // 3. Falling Volcanic Rock (28x28)
    const frCanvas = document.createElement('canvas');
    frCanvas.width = 28;
    frCanvas.height = 28;
    const frCtx = frCanvas.getContext('2d');
    frCtx.fillStyle = '#292524';
    frCtx.beginPath();
    frCtx.moveTo(14, 2);
    frCtx.lineTo(26, 10);
    frCtx.lineTo(22, 24);
    frCtx.lineTo(6, 22);
    frCtx.lineTo(2, 10);
    frCtx.closePath();
    frCtx.fill();
    frCtx.strokeStyle = '#f97316';
    frCtx.lineWidth = 2;
    frCtx.stroke();
    scene.textures.addCanvas('hazard_falling_rock', frCanvas);

    // 4. Fire Breath Projectile (Fire Drake) (26x26)
    const fbCanvas = document.createElement('canvas');
    fbCanvas.width = 26;
    fbCanvas.height = 26;
    const fbCtx = fbCanvas.getContext('2d');
    const fbGrad = fbCtx.createRadialGradient(13, 13, 2, 13, 13, 12);
    fbGrad.addColorStop(0, '#ffffff');
    fbGrad.addColorStop(0.35, '#fde047');
    fbGrad.addColorStop(0.7, '#ea580c');
    fbGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
    fbCtx.fillStyle = fbGrad;
    fbCtx.beginPath();
    fbCtx.arc(13, 13, 12, 0, Math.PI * 2);
    fbCtx.fill();
    scene.textures.addCanvas('projectile_fire_breath', fbCanvas);
    scene.textures.addCanvas('projectile_fireball', fbCanvas);

    // =========================================================================
    // LEVEL 5: CELESTIAL ENEMIES & FINAL BOSS (CELESTIAL SUMMIT)
    // =========================================================================

    // 5. Star Wisp: Floating Ranged Enemy (40x40) - Shoots Energy Projectiles
    const drawStarWisp = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 40;
      canvas.height = 40;
      const ctx = canvas.getContext('2d');
      const rot = step * Math.PI;

      // Radiant Cosmic Halo
      const aura = ctx.createRadialGradient(20, 20, 3, 20, 20, 18);
      aura.addColorStop(0, '#ffffff');
      aura.addColorStop(0.35, '#38bdf8');
      aura.addColorStop(0.7, '#818cf8');
      aura.addColorStop(1, 'rgba(129, 140, 248, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(20, 20, 18, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Star Core
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(20, 20, 6, 0, Math.PI * 2);
      ctx.fill();

      // 4 Orbiting Starlight Crystals
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 4; i++) {
        const ang = rot + (i * Math.PI / 2);
        const ox = 20 + Math.cos(ang) * 13;
        const oy = 20 + Math.sin(ang) * 13;
        ctx.fillRect(ox - 2, oy - 2, 4, 4);
      }

      return canvas;
    };
    scene.textures.addCanvas('enemy_star_wisp_0', drawStarWisp(0));
    scene.textures.addCanvas('enemy_star_wisp_1', drawStarWisp(1));

    // 6. Void Phantom: Teleporting Surprise Assassin (42x50)
    const drawVoidPhantom = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 42;
      canvas.height = 50;
      const ctx = canvas.getContext('2d');
      const isStrike = step === 1;

      // Ethereal Ghostly Void Body
      const vGrad = ctx.createLinearGradient(0, 0, 0, 50);
      vGrad.addColorStop(0, 'rgba(168, 85, 247, 0.9)');
      vGrad.addColorStop(0.6, 'rgba(79, 70, 229, 0.7)');
      vGrad.addColorStop(1, 'rgba(15, 23, 42, 0.15)');
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.moveTo(21, 6);
      ctx.lineTo(34, 42);
      ctx.lineTo(26, 38);
      ctx.lineTo(21, 46);
      ctx.lineTo(16, 38);
      ctx.lineTo(8, 42);
      ctx.closePath();
      ctx.fill();

      // Phantom Mask / Head
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(21, 14, 7, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Cyan Visor Eyes
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(17, 13, 8, 2);

      // Void Energy Daggers
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (isStrike) {
        // Cross Strike
        ctx.moveTo(8, 22);
        ctx.lineTo(34, 34);
        ctx.moveTo(34, 22);
        ctx.lineTo(8, 34);
      } else {
        // Ready Stance
        ctx.moveTo(10, 20);
        ctx.lineTo(6, 36);
        ctx.moveTo(32, 20);
        ctx.lineTo(36, 36);
      }
      ctx.stroke();

      return canvas;
    };
    scene.textures.addCanvas('enemy_void_phantom_0', drawVoidPhantom(0));
    scene.textures.addCanvas('enemy_void_phantom_1', drawVoidPhantom(1));

    // 7. Astral Knight: Strong Defensive Melee (48x56)
    const drawAstralKnight = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 56;
      const ctx = canvas.getContext('2d');
      const isSwing = step === 1;

      // Heavy Celestial Plate Armor
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(14, 16, 20, 24, 4);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Cosmic Starlight Cape
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(14, 18);
      ctx.lineTo(4, 46);
      ctx.lineTo(18, 42);
      ctx.closePath();
      ctx.fill();

      // Celestial Helm & Cyan Visor
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(24, 11, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(20, 10, 8, 2.5);

      // Large Astral Broadsword
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      if (isSwing) {
        ctx.moveTo(26, 26);
        ctx.lineTo(46, 48);
      } else {
        ctx.moveTo(34, 4);
        ctx.lineTo(34, 44);
      }
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      if (isSwing) {
        ctx.fillRect(32, 32, 3, 14);
      } else {
        ctx.fillRect(33, 8, 2, 26);
      }

      // Greaves
      ctx.fillStyle = '#334155';
      ctx.fillRect(16, 40, 6, 14);
      ctx.fillRect(26, 40, 6, 14);

      return canvas;
    };
    scene.textures.addCanvas('enemy_astral_knight_0', drawAstralKnight(0));
    scene.textures.addCanvas('enemy_astral_knight_1', drawAstralKnight(1));

    // 8. FINAL BOSS: Eclipse Deity (105x120)
    const drawEclipseDeity = (step) => {
      const canvas = document.createElement('canvas');
      canvas.width = 105;
      canvas.height = 120;
      const ctx = canvas.getContext('2d');
      const wingSine = Math.sin(step * Math.PI) * 6;

      // Divine Cosmic Eclipse Halo
      const halo = ctx.createRadialGradient(52, 50, 16, 52, 50, 48);
      halo.addColorStop(0, 'rgba(254, 240, 138, 0.5)');
      halo.addColorStop(0.4, 'rgba(56, 189, 248, 0.4)');
      halo.addColorStop(0.8, 'rgba(168, 85, 247, 0.3)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(52, 50, 48, 0, Math.PI * 2);
      ctx.fill();

      // 6 Celestial Astral Wings
      ctx.fillStyle = 'rgba(56, 189, 248, 0.8)';
      // Upper Left & Right Wings
      ctx.beginPath();
      ctx.moveTo(52, 40);
      ctx.lineTo(8, 14 - wingSine);
      ctx.lineTo(24, 44);
      ctx.moveTo(52, 40);
      ctx.lineTo(96, 14 - wingSine);
      ctx.lineTo(80, 44);
      ctx.fill();

      // Middle Wings (Violet)
      ctx.fillStyle = 'rgba(192, 132, 252, 0.75)';
      ctx.beginPath();
      ctx.moveTo(52, 52);
      ctx.lineTo(6, 50 + wingSine);
      ctx.lineTo(24, 64);
      ctx.moveTo(52, 52);
      ctx.lineTo(98, 50 + wingSine);
      ctx.lineTo(80, 64);
      ctx.fill();

      // Lower Wings (Gold)
      ctx.fillStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.beginPath();
      ctx.moveTo(52, 62);
      ctx.lineTo(16, 88 - wingSine);
      ctx.lineTo(34, 76);
      ctx.moveTo(52, 62);
      ctx.lineTo(88, 88 - wingSine);
      ctx.lineTo(70, 76);
      ctx.fill();

      // Deity Celestial Armor & Robes
      ctx.fillStyle = '#0a092b';
      ctx.beginPath();
      ctx.roundRect(40, 36, 25, 48, 6);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Crown of Supreme Cosmos
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(42, 24);
      ctx.lineTo(46, 8);
      ctx.lineTo(52, 18);
      ctx.lineTo(58, 8);
      ctx.lineTo(62, 24);
      ctx.closePath();
      ctx.fill();

      // Head & Cosmic Eye
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(52, 28, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(48, 27, 8, 3);
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(50, 27, 4, 3);

      // Dual Supreme Astral Greatswords
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(34, 38);
      ctx.lineTo(16, 94);
      ctx.moveTo(70, 38);
      ctx.lineTo(88, 94);
      ctx.stroke();

      return canvas;
    };
    scene.textures.addCanvas('boss_eclipse_deity_0', drawEclipseDeity(0));
    scene.textures.addCanvas('boss_eclipse_deity_1', drawEclipseDeity(1));

    // Aliases kompatibilitas Level 5
    scene.textures.addCanvas('enemy_star_stalker_0', drawStarWisp(0));
    scene.textures.addCanvas('enemy_star_stalker_1', drawStarWisp(1));
    scene.textures.addCanvas('boss_celestial_0', drawEclipseDeity(0));
    scene.textures.addCanvas('boss_celestial_1', drawEclipseDeity(1));

    // Level 5 Projectiles & Hazards
    // 1. Star Bolt (Star Wisp) (24x24)
    const sbCanvas = document.createElement('canvas');
    sbCanvas.width = 24;
    sbCanvas.height = 24;
    const sbCtx = sbCanvas.getContext('2d');
    const sbGrad = sbCtx.createRadialGradient(12, 12, 2, 12, 12, 11);
    sbGrad.addColorStop(0, '#ffffff');
    sbGrad.addColorStop(0.4, '#38bdf8');
    sbGrad.addColorStop(0.8, '#818cf8');
    sbGrad.addColorStop(1, 'rgba(129, 140, 248, 0)');
    sbCtx.fillStyle = sbGrad;
    sbCtx.beginPath();
    sbCtx.arc(12, 12, 11, 0, Math.PI * 2);
    sbCtx.fill();
    scene.textures.addCanvas('projectile_star_bolt', sbCanvas);

    // 2. Cosmic Meteor (32x32)
    const metCanvas = document.createElement('canvas');
    metCanvas.width = 32;
    metCanvas.height = 32;
    const metCtx = metCanvas.getContext('2d');
    metCtx.fillStyle = '#0f172a';
    metCtx.beginPath();
    metCtx.arc(16, 16, 11, 0, Math.PI * 2);
    metCtx.fill();
    const metGrad = metCtx.createRadialGradient(16, 16, 4, 16, 16, 15);
    metGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    metGrad.addColorStop(0.4, 'rgba(56, 189, 248, 0.8)');
    metGrad.addColorStop(0.8, 'rgba(192, 132, 252, 0.5)');
    metGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    metCtx.fillStyle = metGrad;
    metCtx.beginPath();
    metCtx.arc(16, 16, 15, 0, Math.PI * 2);
    metCtx.fill();
    scene.textures.addCanvas('hazard_cosmic_meteor', metCanvas);
    scene.textures.addCanvas('projectile_meteor', metCanvas);

    // 3. Astral Blade Projectile (Astral Knight & Eclipse Deity) (36x24)
    const abCanvas = document.createElement('canvas');
    abCanvas.width = 36;
    abCanvas.height = 24;
    const abCtx = abCanvas.getContext('2d');
    const abGrad = abCtx.createLinearGradient(0, 0, 36, 24);
    abGrad.addColorStop(0, '#ffffff');
    abGrad.addColorStop(0.3, '#38bdf8');
    abGrad.addColorStop(0.7, '#c084fc');
    abGrad.addColorStop(1, '#a855f7');
    abCtx.fillStyle = abGrad;
    abCtx.beginPath();
    abCtx.moveTo(34, 12);
    abCtx.quadraticCurveTo(18, 0, 2, 4);
    abCtx.quadraticCurveTo(14, 12, 2, 20);
    abCtx.quadraticCurveTo(18, 24, 34, 12);
    abCtx.closePath();
    abCtx.fill();
    // Glowing Core Center
    abCtx.fillStyle = '#ffffff';
    abCtx.beginPath();
    abCtx.arc(18, 12, 3, 0, Math.PI * 2);
    abCtx.fill();
    scene.textures.addCanvas('projectile_astral_blade', abCanvas);

    // 4. Celestial Nova Projectile (Eclipse Deity Nova Burst) (48x48)
    const novaCanvas = document.createElement('canvas');
    novaCanvas.width = 48;
    novaCanvas.height = 48;
    const novaCtx = novaCanvas.getContext('2d');
    const nGrad = novaCtx.createRadialGradient(24, 24, 4, 24, 24, 23);
    nGrad.addColorStop(0, '#ffffff');
    nGrad.addColorStop(0.35, '#38bdf8');
    nGrad.addColorStop(0.7, '#a855f7');
    nGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    novaCtx.fillStyle = nGrad;
    novaCtx.beginPath();
    novaCtx.arc(24, 24, 23, 0, Math.PI * 2);
    novaCtx.fill();
    // Star Ray Sparkles
    novaCtx.strokeStyle = '#ffffff';
    novaCtx.lineWidth = 2;
    novaCtx.beginPath();
    novaCtx.moveTo(24, 2); novaCtx.lineTo(24, 46);
    novaCtx.moveTo(2, 24); novaCtx.lineTo(46, 24);
    novaCtx.moveTo(8, 8); novaCtx.lineTo(40, 40);
    novaCtx.moveTo(40, 8); novaCtx.lineTo(8, 40);
    novaCtx.stroke();
    scene.textures.addCanvas('projectile_celestial_nova', novaCanvas);
  }

  /* ================= TILES & HAZARDS ================= */
  static generateTilesAndHazards(scene) {
    // 1. Forest Ground Tile (32x32)
    const fCanvas = document.createElement('canvas');
    fCanvas.width = 32;
    fCanvas.height = 32;
    const fctx = fCanvas.getContext('2d');
    fctx.fillStyle = '#2b3a32';
    fctx.fillRect(0, 0, 32, 32);
    // Moss & Stone pattern
    fctx.fillStyle = '#1c2822';
    fctx.fillRect(2, 6, 12, 10);
    fctx.fillRect(16, 12, 14, 16);
    // Vibrant Green Grass fringe top
    fctx.fillStyle = '#34d399';
    fctx.fillRect(0, 0, 32, 4);
    fctx.fillStyle = '#10b981';
    for (let x = 0; x < 32; x += 4) {
      fctx.fillRect(x, 4, 3, 3);
    }
    scene.textures.addCanvas('tile_forest_ground', fCanvas);

    // Forest Platform (96x24)
    const fpCanvas = document.createElement('canvas');
    fpCanvas.width = 96;
    fpCanvas.height = 24;
    const fpctx = fpCanvas.getContext('2d');
    fpctx.fillStyle = '#2d3748';
    fpctx.beginPath();
    fpctx.roundRect(0, 0, 96, 24, 4);
    fpctx.fill();
    // Grass top
    fpctx.fillStyle = '#10b981';
    fpctx.fillRect(0, 0, 96, 4);
    // Ancient stone rune markings
    fpctx.strokeStyle = '#48bb78';
    fpctx.lineWidth = 1.5;
    fpctx.strokeRect(8, 8, 24, 8);
    fpctx.strokeRect(40, 8, 16, 8);
    fpctx.strokeRect(64, 8, 24, 8);
    scene.textures.addCanvas('tile_forest_platform', fpCanvas);

    // 2. Dungeon Ground Tile (32x32)
    const dCanvas = document.createElement('canvas');
    dCanvas.width = 32;
    dCanvas.height = 32;
    const dctx = dCanvas.getContext('2d');
    dctx.fillStyle = '#262626';
    dctx.fillRect(0, 0, 32, 32);
    dctx.strokeStyle = '#404040';
    dctx.lineWidth = 1.5;
    dctx.strokeRect(1, 1, 30, 30);
    // Iron studs
    dctx.fillStyle = '#737373';
    dctx.fillRect(4, 4, 3, 3);
    dctx.fillRect(25, 4, 3, 3);
    dctx.fillRect(4, 25, 3, 3);
    dctx.fillRect(25, 25, 3, 3);
    scene.textures.addCanvas('tile_dungeon_ground', dCanvas);

    // Dungeon Platform (96x24)
    const dpCanvas = document.createElement('canvas');
    dpCanvas.width = 96;
    dpCanvas.height = 24;
    const dpctx = dpCanvas.getContext('2d');
    dpctx.fillStyle = '#1e1e24';
    dpctx.beginPath();
    dpctx.roundRect(0, 0, 96, 24, 4);
    dpctx.fill();
    dpctx.strokeStyle = '#52525b';
    dpctx.lineWidth = 2;
    dpctx.strokeRect(2, 2, 92, 20);
    // Chains / bolts
    dpctx.fillStyle = '#a1a1aa';
    for (let x = 12; x < 90; x += 18) {
      dpctx.fillRect(x, 10, 4, 4);
    }
    scene.textures.addCanvas('tile_dungeon_platform', dpCanvas);

    // 3. Sanctuary Ground Tile (32x32)
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 32;
    sCanvas.height = 32;
    const sctx = sCanvas.getContext('2d');
    sctx.fillStyle = '#170b28';
    sctx.fillRect(0, 0, 32, 32);
    // Glowing violet rune
    sctx.strokeStyle = '#a855f7';
    sctx.lineWidth = 1.8;
    sctx.beginPath();
    sctx.moveTo(8, 8);
    sctx.lineTo(24, 8);
    sctx.lineTo(16, 24);
    sctx.closePath();
    sctx.stroke();
    // Glowing border top
    sctx.fillStyle = '#c084fc';
    sctx.fillRect(0, 0, 32, 3);
    scene.textures.addCanvas('tile_sanctuary_ground', sCanvas);

    // Sanctuary Platform (96x24)
    const spCanvas = document.createElement('canvas');
    spCanvas.width = 96;
    spCanvas.height = 24;
    const spctx = spCanvas.getContext('2d');
    spctx.fillStyle = '#200b3b';
    spctx.beginPath();
    spctx.roundRect(0, 0, 96, 24, 5);
    spctx.fill();
    spctx.strokeStyle = '#9333ea';
    spctx.lineWidth = 2;
    spctx.stroke();
    // Inner crystal sheen
    spctx.fillStyle = '#c084fc';
    spctx.fillRect(8, 2, 80, 2);
    scene.textures.addCanvas('tile_sanctuary_platform', spCanvas);

    // 4. Hazard Spikes (32x24)
    const spikeCanvas = document.createElement('canvas');
    spikeCanvas.width = 32;
    spikeCanvas.height = 24;
    const spkCtx = spikeCanvas.getContext('2d');
    spkCtx.fillStyle = '#94a3b8';
    for (let x = 0; x < 32; x += 8) {
      spkCtx.beginPath();
      spkCtx.moveTo(x, 24);
      spkCtx.lineTo(x + 4, 2);
      spkCtx.lineTo(x + 8, 24);
      spkCtx.closePath();
      spkCtx.fill();
    }
    // Blood / poison tip
    spkCtx.fillStyle = '#ef4444';
    for (let x = 0; x < 32; x += 8) {
      spkCtx.beginPath();
      spkCtx.moveTo(x + 2, 10);
      spkCtx.lineTo(x + 4, 2);
      spkCtx.lineTo(x + 6, 10);
      spkCtx.closePath();
      spkCtx.fill();
    }
    scene.textures.addCanvas('hazard_spikes', spikeCanvas);

    // 4b. Level 3 Animated Purple Magic Fire (3 Frames HD 64x56 -> tampil 32x28)
    for (let f = 0; f < 3; f++) {
      const pfCanvas = document.createElement('canvas');
      pfCanvas.width = 64;
      pfCanvas.height = 56;
      const pfCtx = pfCanvas.getContext('2d');
      const sway = f === 0 ? -4 : (f === 1 ? 4 : 0);
      const lift = f === 1 ? -4 : (f === 2 ? -2 : 0);

      // Dasar bara ungu menyala
      const baseG = pfCtx.createRadialGradient(32, 50, 4, 32, 48, 30);
      baseG.addColorStop(0, 'rgba(232, 121, 249, 0.95)');
      baseG.addColorStop(0.55, 'rgba(147, 51, 234, 0.78)');
      baseG.addColorStop(1, 'rgba(88, 28, 135, 0)');
      pfCtx.fillStyle = baseG;
      pfCtx.fillRect(0, 26, 64, 30);

      // 3 Lidah Api Sihir Ungu Luar (beranimasi hidup)
      const tongues = [
        { cx: 14, h: 32 + (f === 0 ? 5 : 0), w: 12 },
        { cx: 32, h: 44 + (f === 1 ? 6 : 2), w: 16 },
        { cx: 50, h: 34 + (f === 2 ? 5 : 0), w: 12 }
      ];
      tongues.forEach((tg, idx) => {
        const localSway = sway * (idx === 1 ? 1.15 : -0.8);
        const fg = pfCtx.createLinearGradient(tg.cx, 56 - tg.h + lift, tg.cx, 56);
        fg.addColorStop(0, '#f0abfc');
        fg.addColorStop(0.45, '#a855f7');
        fg.addColorStop(1, '#4c1d95');
        pfCtx.fillStyle = fg;
        pfCtx.beginPath();
        pfCtx.moveTo(tg.cx - tg.w, 56);
        pfCtx.quadraticCurveTo(tg.cx - tg.w * 0.7, 56 - tg.h * 0.55, tg.cx + localSway, 56 - tg.h + lift);
        pfCtx.quadraticCurveTo(tg.cx + tg.w * 0.7, 56 - tg.h * 0.55, tg.cx + tg.w, 56);
        pfCtx.closePath();
        pfCtx.fill();

        // Inti putih-violet berpendar di dalam lidah api
        pfCtx.fillStyle = '#fae8ff';
        pfCtx.beginPath();
        pfCtx.moveTo(tg.cx - tg.w * 0.42, 56);
        pfCtx.quadraticCurveTo(tg.cx, 56 - tg.h * 0.55, tg.cx + localSway * 0.5, 56 - tg.h * 0.62 + lift);
        pfCtx.quadraticCurveTo(tg.cx + tg.w * 0.42, 56 - tg.h * 0.3, tg.cx + tg.w * 0.42, 56);
        pfCtx.closePath();
        pfCtx.fill();
      });

      // Percikan sihir ungu melayang di atas lidah api
      pfCtx.fillStyle = '#e879f9';
      pfCtx.beginPath();
      pfCtx.arc(18 + sway, 14 + f * 2, 2.2, 0, Math.PI * 2);
      pfCtx.arc(46 - sway, 10 + (2 - f) * 2, 2.0, 0, Math.PI * 2);
      pfCtx.fill();

      scene.textures.addCanvas(`hazard_purple_fire_${f}`, pfCanvas);
    }

    // ================= LEVEL 4: VOLCANO TILES & HAZARDS =================
    // 5. Volcano Ground Tile (32x32)
    const vgCanvas = document.createElement('canvas');
    vgCanvas.width = 32;
    vgCanvas.height = 32;
    const vgCtx = vgCanvas.getContext('2d');
    vgCtx.fillStyle = '#1c1917';
    vgCtx.fillRect(0, 0, 32, 32);
    // Molten Lava Fissure Lines
    vgCtx.strokeStyle = '#ea580c';
    vgCtx.lineWidth = 2;
    vgCtx.beginPath();
    vgCtx.moveTo(4, 32);
    vgCtx.lineTo(12, 18);
    vgCtx.lineTo(24, 24);
    vgCtx.lineTo(28, 4);
    vgCtx.stroke();
    vgCtx.strokeStyle = '#fde047';
    vgCtx.lineWidth = 1;
    vgCtx.stroke();
    // Glowing hot rim top
    vgCtx.fillStyle = '#f97316';
    vgCtx.fillRect(0, 0, 32, 4);
    for (let x = 0; x < 32; x += 6) {
      vgCtx.fillStyle = '#fde047';
      vgCtx.fillRect(x + 1, 3, 3, 2);
    }
    scene.textures.addCanvas('tile_volcano_ground', vgCanvas);

    // 6. Volcano Platform (96x24)
    const vpCanvas = document.createElement('canvas');
    vpCanvas.width = 96;
    vpCanvas.height = 24;
    const vpCtx = vpCanvas.getContext('2d');
    vpCtx.fillStyle = '#292524';
    vpCtx.beginPath();
    vpCtx.roundRect(0, 0, 96, 24, 4);
    vpCtx.fill();
    vpCtx.strokeStyle = '#78350f';
    vpCtx.lineWidth = 2;
    vpCtx.stroke();
    // Molten glowing top line
    vpCtx.fillStyle = '#ea580c';
    vpCtx.fillRect(0, 0, 96, 4);
    vpCtx.fillStyle = '#fde047';
    vpCtx.fillRect(12, 1, 72, 2);
    // Lava drip marks
    vpCtx.fillStyle = '#f97316';
    vpCtx.fillRect(20, 20, 4, 3);
    vpCtx.fillRect(60, 20, 4, 3);
    scene.textures.addCanvas('tile_volcano_platform', vpCanvas);

    // 7. Hazard Lava Pool (32x24)
    const lavaCanvas = document.createElement('canvas');
    lavaCanvas.width = 32;
    lavaCanvas.height = 24;
    const lCtx = lavaCanvas.getContext('2d');
    const lGrad = lCtx.createLinearGradient(0, 0, 0, 24);
    lGrad.addColorStop(0, '#fde047');
    lGrad.addColorStop(0.3, '#f97316');
    lGrad.addColorStop(1, '#991b1b');
    lCtx.fillStyle = lGrad;
    lCtx.fillRect(0, 0, 32, 24);
    // Molten bubbles
    lCtx.fillStyle = '#fef08a';
    lCtx.beginPath();
    lCtx.arc(8, 6, 4, 0, Math.PI * 2);
    lCtx.arc(22, 10, 3.5, 0, Math.PI * 2);
    lCtx.fill();
    scene.textures.addCanvas('hazard_lava', lavaCanvas);

    // ================= LEVEL 5: CELESTIAL TILES & HAZARDS =================
    // 8. Celestial Ground Tile (32x32)
    const cgCanvas = document.createElement('canvas');
    cgCanvas.width = 32;
    cgCanvas.height = 32;
    const cgCtx = cgCanvas.getContext('2d');
    cgCtx.fillStyle = '#090d23';
    cgCtx.fillRect(0, 0, 32, 32);
    // Starlight Crystal Inlays
    cgCtx.fillStyle = '#1e293b';
    cgCtx.fillRect(2, 6, 28, 22);
    // Celestial Rune Star
    cgCtx.strokeStyle = '#38bdf8';
    cgCtx.lineWidth = 1.5;
    cgCtx.beginPath();
    cgCtx.moveTo(16, 8);
    cgCtx.lineTo(24, 24);
    cgCtx.lineTo(8, 14);
    cgCtx.lineTo(24, 14);
    cgCtx.lineTo(8, 24);
    cgCtx.closePath();
    cgCtx.stroke();
    // Radiant Golden Top Edge
    cgCtx.fillStyle = '#facc15';
    cgCtx.fillRect(0, 0, 32, 3);
    scene.textures.addCanvas('tile_celestial_ground', cgCanvas);

    // 9. Celestial Platform (96x24) - Solid Astral Navy
    const cpCanvas = document.createElement('canvas');
    cpCanvas.width = 96;
    cpCanvas.height = 24;
    const cpCtx = cpCanvas.getContext('2d');
    cpCtx.fillStyle = '#0f172a';
    cpCtx.beginPath();
    cpCtx.roundRect(0, 0, 96, 24, 5);
    cpCtx.fill();
    cpCtx.strokeStyle = '#00f0ff';
    cpCtx.lineWidth = 2;
    cpCtx.stroke();
    // Shimmering starlight core
    const cpGrad = cpCtx.createLinearGradient(0, 0, 96, 0);
    cpGrad.addColorStop(0, '#38bdf8');
    cpGrad.addColorStop(0.5, '#c084fc');
    cpGrad.addColorStop(1, '#38bdf8');
    cpCtx.fillStyle = cpGrad;
    cpCtx.fillRect(6, 2, 84, 2);
    scene.textures.addCanvas('tile_celestial_platform', cpCanvas);

    // 10. Hazard Void Crystals (32x24)
    const vcCanvas = document.createElement('canvas');
    vcCanvas.width = 32;
    vcCanvas.height = 24;
    const vcCtx = vcCanvas.getContext('2d');
    vcCtx.fillStyle = '#a855f7';
    for (let x = 0; x < 32; x += 8) {
      vcCtx.beginPath();
      vcCtx.moveTo(x + 1, 24);
      vcCtx.lineTo(x + 4, 3);
      vcCtx.lineTo(x + 7, 24);
      vcCtx.closePath();
      vcCtx.fill();
    }
    // Crystal glow tips
    vcCtx.fillStyle = '#00f0ff';
    for (let x = 0; x < 32; x += 8) {
      vcCtx.fillRect(x + 3, 2, 2, 4);
    }
    scene.textures.addCanvas('hazard_void_crystals', vcCanvas);

    // 11. Volcano Moving Platform (96x24)
    const vmpCanvas = document.createElement('canvas');
    vmpCanvas.width = 96;
    vmpCanvas.height = 24;
    const vmpCtx = vmpCanvas.getContext('2d');
    vmpCtx.fillStyle = '#1c1917';
    vmpCtx.beginPath();
    vmpCtx.roundRect(0, 0, 96, 24, 4);
    vmpCtx.fill();
    vmpCtx.strokeStyle = '#f97316';
    vmpCtx.lineWidth = 2;
    vmpCtx.stroke();
    // Glowing Molten Core Strip
    vmpCtx.fillStyle = '#fde047';
    vmpCtx.fillRect(10, 4, 76, 3);
    // Mechanical gear wheels
    vmpCtx.fillStyle = '#78350f';
    vmpCtx.beginPath();
    vmpCtx.arc(16, 16, 5, 0, Math.PI * 2);
    vmpCtx.arc(80, 16, 5, 0, Math.PI * 2);
    vmpCtx.fill();
    scene.textures.addCanvas('tile_volcano_moving_plat', vmpCanvas);

    // 12. Erupting Lava Geyser Hazard (32x56)
    const geyserCanvas = document.createElement('canvas');
    geyserCanvas.width = 32;
    geyserCanvas.height = 56;
    const gCtx = geyserCanvas.getContext('2d');
    const gGrad = gCtx.createLinearGradient(0, 56, 0, 0);
    gGrad.addColorStop(0, '#7f1d1d');
    gGrad.addColorStop(0.3, '#ea580c');
    gGrad.addColorStop(0.7, '#f97316');
    gGrad.addColorStop(1, '#fef08a');
    gCtx.fillStyle = gGrad;
    gCtx.beginPath();
    gCtx.moveTo(4, 56);
    gCtx.lineTo(10, 6);
    gCtx.lineTo(16, 0);
    gCtx.lineTo(22, 6);
    gCtx.lineTo(28, 56);
    gCtx.closePath();
    gCtx.fill();
    scene.textures.addCanvas('hazard_lava_geyser', geyserCanvas);

    // 13. Celestial Disappearing Platform (96x24) - Solid Cosmic Indigo
    const cdpCanvas = document.createElement('canvas');
    cdpCanvas.width = 96;
    cdpCanvas.height = 24;
    const cdpCtx = cdpCanvas.getContext('2d');
    cdpCtx.fillStyle = '#1e1b4b';
    cdpCtx.beginPath();
    cdpCtx.roundRect(0, 0, 96, 24, 5);
    cdpCtx.fill();
    cdpCtx.strokeStyle = '#facc15';
    cdpCtx.lineWidth = 1.8;
    cdpCtx.stroke();
    // Shimmering Star Pulse
    cdpCtx.fillStyle = '#38bdf8';
    cdpCtx.fillRect(12, 3, 72, 2);
    scene.textures.addCanvas('tile_celestial_disappear', cdpCanvas);
  }

  /* ================= COLLECTIBLES & OBJECTIVES ================= */
  static generateCollectibles(scene) {
    // 1. Gold Coin (24x24)
    const coinCanvas = document.createElement('canvas');
    coinCanvas.width = 24;
    coinCanvas.height = 24;
    const cctx = coinCanvas.getContext('2d');
    // Outer gold ring
    cctx.fillStyle = '#eab308';
    cctx.beginPath();
    cctx.arc(12, 12, 10, 0, Math.PI * 2);
    cctx.fill();
    // Inner gold shine
    cctx.fillStyle = '#fef08a';
    cctx.beginPath();
    cctx.arc(12, 12, 7.5, 0, Math.PI * 2);
    cctx.fill();
    // Star emblem (geometri 5 sudut murni)
    cctx.fillStyle = '#ca8a04';
    cctx.beginPath();
    const spikes = 5, outerR = 4.5, innerR = 2.2, cx = 12, cy = 12;
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    cctx.moveTo(cx, cy - outerR);
    for (let s = 0; s < spikes; s++) {
      cctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      cctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    cctx.closePath();
    cctx.fill();
    scene.textures.addCanvas('item_coin', coinCanvas);

    // 2. Health Potion Flask (24x28)
    const potCanvas = document.createElement('canvas');
    potCanvas.width = 24;
    potCanvas.height = 28;
    const potCtx = potCanvas.getContext('2d');

    // Bottle Neck & Golden Stopper
    potCtx.fillStyle = '#f59e0b'; // Gold stopper
    potCtx.beginPath();
    potCtx.roundRect(8, 2, 8, 4, 2);
    potCtx.fill();

    // Glass Neck
    potCtx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    potCtx.fillRect(9, 6, 6, 4);

    // Crystal Flask Body (Potion vial shape)
    potCtx.fillStyle = '#ef4444'; // Radiant ruby health elixir
    potCtx.beginPath();
    potCtx.moveTo(9, 10);
    potCtx.lineTo(3, 19);
    potCtx.quadraticCurveTo(3, 26, 12, 26);
    potCtx.quadraticCurveTo(21, 26, 21, 19);
    potCtx.lineTo(15, 10);
    potCtx.closePath();
    potCtx.fill();

    // Flask Glass Rim
    potCtx.strokeStyle = '#fecaca';
    potCtx.lineWidth = 1.2;
    potCtx.stroke();

    // White Healing Plus (+) Symbol
    potCtx.fillStyle = '#ffffff';
    potCtx.font = "bold 11px 'Poppins', 'Roboto', Arial, sans-serif";
    potCtx.textAlign = 'center';
    potCtx.textBaseline = 'middle';
    potCtx.fillText('+', 12, 19);

    // Glass shine highlight
    potCtx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    potCtx.beginPath();
    potCtx.ellipse(8, 16, 2, 4, Math.PI / 6, 0, Math.PI * 2);
    potCtx.fill();

    scene.textures.addCanvas('item_potion', potCanvas);

    // 3. Checkpoint Monument (36x60) - Inactive and Active
    const drawCheckpoint = (active) => {
      const canvas = document.createElement('canvas');
      canvas.width = 36;
      canvas.height = 60;
      const ctx = canvas.getContext('2d');

      // Stone Pedestal
      ctx.fillStyle = '#334155';
      ctx.fillRect(4, 46, 28, 14);
      ctx.fillStyle = '#475569';
      ctx.fillRect(8, 38, 20, 8);

      // Obelisk Shaft
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(11, 38);
      ctx.lineTo(13, 16);
      ctx.lineTo(23, 16);
      ctx.lineTo(25, 38);
      ctx.closePath();
      ctx.fill();

      // Floating Crystal
      const crystalColor = active ? '#38bdf8' : '#64748b';
      ctx.fillStyle = crystalColor;
      ctx.beginPath();
      ctx.moveTo(18, 2);
      ctx.lineTo(24, 10);
      ctx.lineTo(18, 18);
      ctx.lineTo(12, 10);
      ctx.closePath();
      ctx.fill();

      if (active) {
        // Glowing aura & light beam
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(18, 10, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      return canvas;
    };
    scene.textures.addCanvas('checkpoint_off', drawCheckpoint(false));
    scene.textures.addCanvas('checkpoint_on', drawCheckpoint(true));

    // 4. Goal Portal / Level Exit Gateway (56x76)
    const portalCanvas = document.createElement('canvas');
    portalCanvas.width = 56;
    portalCanvas.height = 76;
    const gctx = portalCanvas.getContext('2d');

    // Ancient Torii / Archway Pillars
    gctx.fillStyle = '#1e1b4b';
    gctx.fillRect(4, 16, 10, 60);
    gctx.fillRect(42, 16, 10, 60);
    // Archway Top Beam
    gctx.fillStyle = '#312e81';
    gctx.fillRect(0, 8, 56, 10);
    gctx.fillStyle = '#4338ca';
    gctx.fillRect(4, 2, 48, 6);

    // Swirling Cosmic Vortex Inside Arch
    const pGrad = gctx.createRadialGradient(28, 44, 4, 28, 44, 22);
    pGrad.addColorStop(0, '#ffffff');
    pGrad.addColorStop(0.3, '#38bdf8');
    pGrad.addColorStop(0.7, '#818cf8');
    pGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    gctx.fillStyle = pGrad;
    gctx.beginPath();
    gctx.ellipse(28, 44, 18, 28, 0, 0, Math.PI * 2);
    gctx.fill();

    scene.textures.addCanvas('goal_portal', portalCanvas);
  }

  /* ================= PARTICLES ================= */
  static generateParticles(scene) {
    // 1. Sparkle
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 16;
    sCanvas.height = 16;
    const sctx = sCanvas.getContext('2d');
    sctx.fillStyle = '#fef08a';
    sctx.beginPath();
    sctx.arc(8, 8, 4, 0, Math.PI * 2);
    sctx.fill();
    scene.textures.addCanvas('particle_spark', sCanvas);

    // 2. Dust / Smoke Puff
    const dCanvas = document.createElement('canvas');
    dCanvas.width = 16;
    dCanvas.height = 16;
    const dctx = dCanvas.getContext('2d');
    dctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    dctx.beginPath();
    dctx.arc(8, 8, 6, 0, Math.PI * 2);
    dctx.fill();
    scene.textures.addCanvas('particle_smoke', dCanvas);

    // 3. Void Ember
    const vCanvas = document.createElement('canvas');
    vCanvas.width = 16;
    vCanvas.height = 16;
    const vctx = vCanvas.getContext('2d');
    vctx.fillStyle = '#c084fc';
    vctx.beginPath();
    vctx.arc(8, 8, 5, 0, Math.PI * 2);
    vctx.fill();
    scene.textures.addCanvas('particle_void', vCanvas);
  }

  /* ================= PARALLAX BACKGROUNDS ================= */
  static generateParallaxBackgrounds(scene) {
    const W = 960;
    const H = 540;

    // --- Forest Theme ---
    // 1. Forest Sky & Stars
    const fSky = document.createElement('canvas');
    fSky.width = W;
    fSky.height = H;
    const fSkyCtx = fSky.getContext('2d');
    const fGrad = fSkyCtx.createLinearGradient(0, 0, 0, H);
    fGrad.addColorStop(0, '#06131a');
    fGrad.addColorStop(0.5, '#0a2228');
    fGrad.addColorStop(1, '#133e38');
    fSkyCtx.fillStyle = fGrad;
    fSkyCtx.fillRect(0, 0, W, H);
    // Celestial Moon
    fSkyCtx.fillStyle = '#d1fae5';
    fSkyCtx.beginPath();
    fSkyCtx.arc(760, 110, 42, 0, Math.PI * 2);
    fSkyCtx.fill();
    // Moon Glow
    fSkyCtx.fillStyle = 'rgba(209, 250, 229, 0.15)';
    fSkyCtx.beginPath();
    fSkyCtx.arc(760, 110, 80, 0, Math.PI * 2);
    fSkyCtx.fill();
    scene.textures.addCanvas('bg_forest_sky', fSky);

    // 2. Forest Distant Mountains
    const fMtn = document.createElement('canvas');
    fMtn.width = W;
    fMtn.height = H;
    const fMtnCtx = fMtn.getContext('2d');
    fMtnCtx.fillStyle = '#0f2c2b';
    fMtnCtx.beginPath();
    fMtnCtx.moveTo(0, H);
    fMtnCtx.lineTo(0, 280);
    fMtnCtx.lineTo(200, 180);
    fMtnCtx.lineTo(380, 310);
    fMtnCtx.lineTo(580, 190);
    fMtnCtx.lineTo(760, 290);
    fMtnCtx.lineTo(960, 200);
    fMtnCtx.lineTo(960, H);
    fMtnCtx.closePath();
    fMtnCtx.fill();
    scene.textures.addCanvas('bg_forest_mountains', fMtn);

    // 3. Forest Silhouette Trees
    const fTree = document.createElement('canvas');
    fTree.width = W;
    fTree.height = H;
    const fTreeCtx = fTree.getContext('2d');
    fTreeCtx.fillStyle = '#091c1b';
    for (let x = 20; x < W; x += 90) {
      const th = 160 + (x % 50);
      fTreeCtx.fillRect(x + 12, H - th, 14, th);
      fTreeCtx.beginPath();
      fTreeCtx.arc(x + 19, H - th + 10, 40, 0, Math.PI * 2);
      fTreeCtx.fill();
    }
    scene.textures.addCanvas('bg_forest_trees', fTree);

    // --- Dungeon Theme ---
    const dSky = document.createElement('canvas');
    dSky.width = W;
    dSky.height = H;
    const dSkyCtx = dSky.getContext('2d');
    const dGrad = dSkyCtx.createLinearGradient(0, 0, 0, H);
    dGrad.addColorStop(0, '#0a0a0f');
    dGrad.addColorStop(1, '#1a1423');
    dSkyCtx.fillStyle = dGrad;
    dSkyCtx.fillRect(0, 0, W, H);
    scene.textures.addCanvas('bg_dungeon_back', dSky);

    const dPillars = document.createElement('canvas');
    dPillars.width = W;
    dPillars.height = H;
    const dPCtx = dPillars.getContext('2d');
    dPCtx.fillStyle = '#14121d';
    for (let x = 60; x < W; x += 180) {
      dPCtx.fillRect(x, 0, 42, H);
      // Wall Torch Glow
      const tGrad = dPCtx.createRadialGradient(x + 21, 220, 2, x + 21, 220, 40);
      tGrad.addColorStop(0, '#f97316');
      tGrad.addColorStop(0.4, '#ea580c');
      tGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
      dPCtx.fillStyle = tGrad;
      dPCtx.beginPath();
      dPCtx.arc(x + 21, 220, 40, 0, Math.PI * 2);
      dPCtx.fill();
    }
    scene.textures.addCanvas('bg_dungeon_pillars', dPillars);

    // --- Sanctuary Theme ---
    const sSky = document.createElement('canvas');
    sSky.width = W;
    sSky.height = H;
    const sSkyCtx = sSky.getContext('2d');
    const sGrad = sSkyCtx.createLinearGradient(0, 0, 0, H);
    sGrad.addColorStop(0, '#090314');
    sGrad.addColorStop(0.5, '#1e0836');
    sGrad.addColorStop(1, '#3b0764');
    sSkyCtx.fillStyle = sGrad;
    sSkyCtx.fillRect(0, 0, W, H);

    // Giant Eclipsed Blood Moon with Solar Flare Halo
    const moonGrad = sSkyCtx.createRadialGradient(480, 140, 40, 480, 140, 120);
    moonGrad.addColorStop(0, '#0f051d');
    moonGrad.addColorStop(0.65, '#581c87');
    moonGrad.addColorStop(0.85, '#ec4899');
    moonGrad.addColorStop(1, 'rgba(236, 72, 153, 0)');
    sSkyCtx.fillStyle = moonGrad;
    sSkyCtx.beginPath();
    sSkyCtx.arc(480, 140, 120, 0, Math.PI * 2);
    sSkyCtx.fill();

    // Dark Moon Body
    sSkyCtx.fillStyle = '#0a0214';
    sSkyCtx.beginPath();
    sSkyCtx.arc(480, 140, 52, 0, Math.PI * 2);
    sSkyCtx.fill();

    // Solar ring rim
    sSkyCtx.strokeStyle = '#f43f5e';
    sSkyCtx.lineWidth = 3;
    sSkyCtx.beginPath();
    sSkyCtx.arc(480, 140, 53, 0, Math.PI * 2);
    sSkyCtx.stroke();

    scene.textures.addCanvas('bg_sanctuary_eclipse', sSky);

    // Floating Cosmic Shattered Islands
    const sIslands = document.createElement('canvas');
    sIslands.width = W;
    sIslands.height = H;
    const sICtx = sIslands.getContext('2d');
    sICtx.fillStyle = '#1c0933';
    [
      { x: 100, y: 320, w: 180, h: 40 },
      { x: 380, y: 260, w: 220, h: 50 },
      { x: 720, y: 340, w: 200, h: 45 }
    ].forEach(isl => {
      sICtx.beginPath();
      sICtx.ellipse(isl.x + isl.w / 2, isl.y, isl.w / 2, isl.h / 2, 0, 0, Math.PI * 2);
      sICtx.fill();
    });
    scene.textures.addCanvas('bg_sanctuary_islands', sIslands);

    // --- Volcano Theme (Level 4) ---
    // 1. Volcanic Cavern Sky & Lava Glow
    const vSky = document.createElement('canvas');
    vSky.width = W;
    vSky.height = H;
    const vSkyCtx = vSky.getContext('2d');
    const vGrad = vSkyCtx.createLinearGradient(0, 0, 0, H);
    vGrad.addColorStop(0, '#100303');
    vGrad.addColorStop(0.4, '#240808');
    vGrad.addColorStop(0.8, '#4a0e0e');
    vGrad.addColorStop(1, '#781515');
    vSkyCtx.fillStyle = vGrad;
    vSkyCtx.fillRect(0, 0, W, H);
    // Molten Lava Glow at bottom
    const vLavaGlow = vSkyCtx.createLinearGradient(0, H - 120, 0, H);
    vLavaGlow.addColorStop(0, 'rgba(234, 88, 12, 0)');
    vLavaGlow.addColorStop(1, 'rgba(249, 115, 22, 0.45)');
    vSkyCtx.fillStyle = vLavaGlow;
    vSkyCtx.fillRect(0, H - 120, W, 120);
    // Distant Volcanic Smoke
    vSkyCtx.fillStyle = 'rgba(40, 10, 10, 0.6)';
    for (let x = 80; x < W; x += 180) {
      vSkyCtx.beginPath();
      vSkyCtx.arc(x, 140, 60, 0, Math.PI * 2);
      vSkyCtx.fill();
    }
    scene.textures.addCanvas('bg_volcano_cavern', vSky);

    // 2. Obsidian Peaks & Magma Falls
    const vPeaks = document.createElement('canvas');
    vPeaks.width = W;
    vPeaks.height = H;
    const vPCtx = vPeaks.getContext('2d');
    vPCtx.fillStyle = '#1c0707';
    vPCtx.beginPath();
    vPCtx.moveTo(0, H);
    vPCtx.lineTo(0, 320);
    vPCtx.lineTo(160, 190);
    vPCtx.lineTo(320, 310);
    vPCtx.lineTo(500, 170);
    vPCtx.lineTo(680, 280);
    vPCtx.lineTo(840, 190);
    vPCtx.lineTo(960, 300);
    vPCtx.lineTo(960, H);
    vPCtx.closePath();
    vPCtx.fill();
    // Glowing Magma Falls on Peaks
    vPCtx.strokeStyle = '#f97316';
    vPCtx.lineWidth = 3;
    [160, 500, 840].forEach(px => {
      vPCtx.beginPath();
      vPCtx.moveTo(px, 190);
      vPCtx.lineTo(px + 4, H);
      vPCtx.stroke();
    });
    scene.textures.addCanvas('bg_volcano_peaks', vPeaks);

    // --- Celestial Theme (Level 5) ---
    // 1. Cosmic Deep Nebula & Twinkling Stars
    const cSky = document.createElement('canvas');
    cSky.width = W;
    cSky.height = H;
    const cSkyCtx = cSky.getContext('2d');
    const cGrad = cSkyCtx.createLinearGradient(0, 0, 0, H);
    cGrad.addColorStop(0, '#030014');
    cGrad.addColorStop(0.5, '#070529');
    cGrad.addColorStop(1, '#0e0b42');
    cSkyCtx.fillStyle = cGrad;
    cSkyCtx.fillRect(0, 0, W, H);

    // Cosmic Swirling Nebula
    const neb1 = cSkyCtx.createRadialGradient(280, 160, 20, 280, 160, 220);
    neb1.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    neb1.addColorStop(0.6, 'rgba(129, 140, 248, 0.15)');
    neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    cSkyCtx.fillStyle = neb1;
    cSkyCtx.fillRect(0, 0, W, H);

    const neb2 = cSkyCtx.createRadialGradient(720, 220, 30, 720, 220, 240);
    neb2.addColorStop(0, 'rgba(192, 132, 252, 0.25)');
    neb2.addColorStop(0.7, 'rgba(99, 102, 241, 0.12)');
    neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    cSkyCtx.fillStyle = neb2;
    cSkyCtx.fillRect(0, 0, W, H);

    // Twinkling Star Clusters
    for (let i = 0; i < 90; i++) {
      const sx = (i * 97) % W;
      const sy = (i * 61) % (H - 80);
      const rad = (i % 3 === 0) ? 2 : 1;
      cSkyCtx.fillStyle = (i % 2 === 0) ? '#ffffff' : '#38bdf8';
      cSkyCtx.beginPath();
      cSkyCtx.arc(sx, sy, rad, 0, Math.PI * 2);
      cSkyCtx.fill();
    }
    scene.textures.addCanvas('bg_celestial_nebula', cSky);

    // 2. Floating Astral Pillars & Golden Constellation Arches
    const cTemple = document.createElement('canvas');
    cTemple.width = W;
    cTemple.height = H;
    const cTCtx = cTemple.getContext('2d');
    cTCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    for (let x = 90; x < W; x += 220) {
      cTCtx.fillRect(x, 80, 28, H - 80);
      // Golden Capital
      cTCtx.fillStyle = '#facc15';
      cTCtx.fillRect(x - 6, 74, 40, 8);
      cTCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      // Starlight Rune Beam
      cTCtx.strokeStyle = '#38bdf8';
      cTCtx.lineWidth = 1.5;
      cTCtx.beginPath();
      cTCtx.moveTo(x + 14, 82);
      cTCtx.lineTo(x + 14, H);
      cTCtx.stroke();
    }
    scene.textures.addCanvas('bg_celestial_temple', cTemple);
  }

  /* ================= UI ICONS ================= */
  static generateUIIcons(scene) {
    // 1. Touch D-Pad Left (60x60)
    const lCanvas = document.createElement('canvas');
    lCanvas.width = 60;
    lCanvas.height = 60;
    const lctx = lCanvas.getContext('2d');
    lctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    lctx.strokeStyle = '#38bdf8';
    lctx.lineWidth = 3;
    lctx.beginPath();
    lctx.arc(30, 30, 26, 0, Math.PI * 2);
    lctx.fill();
    lctx.stroke();
    // Arrow
    lctx.fillStyle = '#ffffff';
    lctx.beginPath();
    lctx.moveTo(22, 30);
    lctx.lineTo(36, 20);
    lctx.lineTo(36, 40);
    lctx.closePath();
    lctx.fill();
    scene.textures.addCanvas('ui_touch_left', lCanvas);

    // 2. Touch D-Pad Right (60x60)
    const rCanvas = document.createElement('canvas');
    rCanvas.width = 60;
    rCanvas.height = 60;
    const rctx = rCanvas.getContext('2d');
    rctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    rctx.strokeStyle = '#38bdf8';
    rctx.lineWidth = 3;
    rctx.beginPath();
    rctx.arc(30, 30, 26, 0, Math.PI * 2);
    rctx.fill();
    rctx.stroke();
    rctx.fillStyle = '#ffffff';
    rctx.beginPath();
    rctx.moveTo(38, 30);
    rctx.lineTo(24, 20);
    rctx.lineTo(24, 40);
    rctx.closePath();
    rctx.fill();
    scene.textures.addCanvas('ui_touch_right', rCanvas);

    // 3. Touch Jump Button (64x64)
    const jCanvas = document.createElement('canvas');
    jCanvas.width = 64;
    jCanvas.height = 64;
    const jctx = jCanvas.getContext('2d');
    jctx.fillStyle = 'rgba(14, 165, 233, 0.55)';
    jctx.strokeStyle = '#0284c7';
    jctx.lineWidth = 3;
    jctx.beginPath();
    jctx.arc(32, 32, 28, 0, Math.PI * 2);
    jctx.fill();
    jctx.stroke();
    // Jump Up Arrow & Text
    jctx.fillStyle = '#ffffff';
    jctx.font = "bold 13px 'Poppins', 'Roboto', Arial, sans-serif";
    jctx.textAlign = 'center';
    jctx.textBaseline = 'middle';
    jctx.fillText('LOMPAT', 32, 32);
    scene.textures.addCanvas('ui_touch_jump', jCanvas);

    // 4. Touch Attack Button (64x64)
    const aCanvas = document.createElement('canvas');
    aCanvas.width = 64;
    aCanvas.height = 64;
    const actx = aCanvas.getContext('2d');
    actx.fillStyle = 'rgba(239, 68, 68, 0.55)';
    actx.strokeStyle = '#b91c1c';
    actx.lineWidth = 3;
    actx.beginPath();
    actx.arc(32, 32, 28, 0, Math.PI * 2);
    actx.fill();
    actx.stroke();
    actx.fillStyle = '#ffffff';
    actx.font = "bold 13px 'Poppins', 'Roboto', Arial, sans-serif";
    actx.textAlign = 'center';
    actx.textBaseline = 'middle';
    actx.fillText('SERANG', 32, 32);
    scene.textures.addCanvas('ui_touch_attack', aCanvas);

    // 5. Pause Button (44x44)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 44;
    pCanvas.height = 44;
    const pctx = pCanvas.getContext('2d');
    pctx.fillStyle = 'rgba(30, 41, 59, 0.75)';
    pctx.strokeStyle = '#64748b';
    pctx.lineWidth = 2;
    pctx.beginPath();
    pctx.roundRect(2, 2, 40, 40, 8);
    pctx.fill();
    pctx.stroke();
    // Two bars ||
    pctx.fillStyle = '#f8fafc';
    pctx.fillRect(15, 12, 4, 20);
    pctx.fillRect(25, 12, 4, 20);
    scene.textures.addCanvas('ui_btn_pause', pCanvas);

    // 6. Heart Icon (24x24) - Ikon Nyawa HUD Prosedural
    const hCanvas = document.createElement('canvas');
    hCanvas.width = 24;
    hCanvas.height = 24;
    const hctx = hCanvas.getContext('2d');
    hctx.fillStyle = '#ef4444';
    hctx.beginPath();
    hctx.moveTo(12, 7);
    hctx.bezierCurveTo(12, 4, 9, 2, 6, 2);
    hctx.bezierCurveTo(2, 2, 2, 7.5, 2, 7.5);
    hctx.bezierCurveTo(2, 13, 7, 17.5, 12, 21);
    hctx.bezierCurveTo(17, 17.5, 22, 13, 22, 7.5);
    hctx.bezierCurveTo(22, 7.5, 22, 2, 18, 2);
    hctx.bezierCurveTo(15, 2, 12, 4, 12, 7);
    hctx.closePath();
    hctx.fill();
    // Kilau cahaya specular
    hctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    hctx.beginPath();
    hctx.arc(6.5, 6, 2.2, 0, Math.PI * 2);
    hctx.fill();
    scene.textures.addCanvas('ui_icon_heart', hCanvas);

    // 7. Golden Star Icon (Filled) (32x32)
    const starFilledCanvas = document.createElement('canvas');
    starFilledCanvas.width = 32;
    starFilledCanvas.height = 32;
    const sfctx = starFilledCanvas.getContext('2d');
    sfctx.fillStyle = '#fbbf24';
    sfctx.strokeStyle = '#f59e0b';
    sfctx.lineWidth = 1.5;
    sfctx.beginPath();
    const stSpikes = 5, stOutR = 12, stInR = 5.5, stCx = 16, stCy = 16;
    let stRot = (Math.PI / 2) * 3;
    const stStep = Math.PI / stSpikes;
    sfctx.moveTo(stCx, stCy - stOutR);
    for (let s = 0; s < stSpikes; s++) {
      sfctx.lineTo(stCx + Math.cos(stRot) * stOutR, stCy + Math.sin(stRot) * stOutR);
      stRot += stStep;
      sfctx.lineTo(stCx + Math.cos(stRot) * stInR, stCy + Math.sin(stRot) * stInR);
      stRot += stStep;
    }
    sfctx.closePath();
    sfctx.fill();
    sfctx.stroke();
    scene.textures.addCanvas('ui_star_filled', starFilledCanvas);

    // 8. Dark Star Icon (Empty) (32x32)
    const starEmptyCanvas = document.createElement('canvas');
    starEmptyCanvas.width = 32;
    starEmptyCanvas.height = 32;
    const sectx = starEmptyCanvas.getContext('2d');
    sectx.fillStyle = '#334155';
    sectx.strokeStyle = '#475569';
    sectx.lineWidth = 1.5;
    sectx.beginPath();
    let seRot = (Math.PI / 2) * 3;
    sectx.moveTo(stCx, stCy - stOutR);
    for (let s = 0; s < stSpikes; s++) {
      sectx.lineTo(stCx + Math.cos(seRot) * stOutR, stCy + Math.sin(seRot) * stOutR);
      seRot += stStep;
      sectx.lineTo(stCx + Math.cos(seRot) * stInR, stCy + Math.sin(seRot) * stInR);
      seRot += stStep;
    }
    sectx.closePath();
    sectx.fill();
    sectx.stroke();
    scene.textures.addCanvas('ui_star_empty', starEmptyCanvas);
  }

  /* ================= MAGIC SKILLS ICONS & PROJECTILES ================= */
  static generateMagicSkills(scene) {
    // 1. Skill Icon: Fireball (54x54) [Q]
    const fbCanvas = document.createElement('canvas');
    fbCanvas.width = 54;
    fbCanvas.height = 54;
    const fbCtx = fbCanvas.getContext('2d');
    // Shield Background
    fbCtx.fillStyle = '#1c0707';
    fbCtx.strokeStyle = '#ea580c';
    fbCtx.lineWidth = 2.5;
    fbCtx.beginPath();
    fbCtx.arc(27, 27, 24, 0, Math.PI * 2);
    fbCtx.fill();
    fbCtx.stroke();
    // Inner Flame
    const fbGrad = fbCtx.createRadialGradient(27, 26, 3, 27, 26, 17);
    fbGrad.addColorStop(0, '#ffffff');
    fbGrad.addColorStop(0.3, '#fde047');
    fbGrad.addColorStop(0.65, '#f97316');
    fbGrad.addColorStop(1, '#dc2626');
    fbCtx.fillStyle = fbGrad;
    fbCtx.beginPath();
    fbCtx.moveTo(27, 10);
    fbCtx.quadraticCurveTo(37, 22, 34, 34);
    fbCtx.quadraticCurveTo(27, 42, 20, 34);
    fbCtx.quadraticCurveTo(17, 22, 27, 10);
    fbCtx.closePath();
    fbCtx.fill();
    // Flame Sparks
    fbCtx.fillStyle = '#ffffff';
    fbCtx.fillRect(26, 22, 3, 3);
    // Hotkey Badge
    fbCtx.fillStyle = '#fde047';
    fbCtx.font = "bold 10px 'Poppins', 'Roboto', Arial, sans-serif";
    fbCtx.textAlign = 'center';
    fbCtx.fillText('Q', 27, 49);
    scene.textures.addCanvas('ui_skill_fireball', fbCanvas);

    // 2. Skill Icon: Ice Spear (54x54) [E]
    const isCanvas = document.createElement('canvas');
    isCanvas.width = 54;
    isCanvas.height = 54;
    const isCtx = isCanvas.getContext('2d');
    // Shield Background
    isCtx.fillStyle = '#031726';
    isCtx.strokeStyle = '#00f0ff';
    isCtx.lineWidth = 2.5;
    isCtx.beginPath();
    isCtx.arc(27, 27, 24, 0, Math.PI * 2);
    isCtx.fill();
    isCtx.stroke();
    // Crystalline Spear Diamond
    const isGrad = isCtx.createLinearGradient(14, 12, 40, 38);
    isGrad.addColorStop(0, '#ffffff');
    isGrad.addColorStop(0.4, '#38bdf8');
    isGrad.addColorStop(1, '#0284c7');
    isCtx.fillStyle = isGrad;
    isCtx.beginPath();
    isCtx.moveTo(38, 12);
    isCtx.lineTo(41, 16);
    isCtx.lineTo(19, 38);
    isCtx.lineTo(13, 39);
    isCtx.lineTo(14, 33);
    isCtx.closePath();
    isCtx.fill();
    // Ice Facet Highlights
    isCtx.strokeStyle = '#e0f2fe';
    isCtx.lineWidth = 1.5;
    isCtx.beginPath();
    isCtx.moveTo(38, 12);
    isCtx.lineTo(16, 36);
    isCtx.stroke();
    // Hotkey Badge
    isCtx.fillStyle = '#38bdf8';
    isCtx.font = "bold 10px 'Poppins', 'Roboto', Arial, sans-serif";
    isCtx.textAlign = 'center';
    isCtx.fillText('E', 27, 49);
    scene.textures.addCanvas('ui_skill_ice_spear', isCanvas);

    // 3. Skill Icon: Thunder Strike (54x54) [R]
    const tsCanvas = document.createElement('canvas');
    tsCanvas.width = 54;
    tsCanvas.height = 54;
    const tsCtx = tsCanvas.getContext('2d');
    // Shield Background
    tsCtx.fillStyle = '#181203';
    tsCtx.strokeStyle = '#facc15';
    tsCtx.lineWidth = 2.5;
    tsCtx.beginPath();
    tsCtx.arc(27, 27, 24, 0, Math.PI * 2);
    tsCtx.fill();
    tsCtx.stroke();
    // Lightning Bolt
    const tsGrad = tsCtx.createLinearGradient(27, 10, 27, 38);
    tsGrad.addColorStop(0, '#ffffff');
    tsGrad.addColorStop(0.5, '#fde047');
    tsGrad.addColorStop(1, '#eab308');
    tsCtx.fillStyle = tsGrad;
    tsCtx.beginPath();
    tsCtx.moveTo(29, 10);
    tsCtx.lineTo(19, 25);
    tsCtx.lineTo(26, 25);
    tsCtx.lineTo(22, 38);
    tsCtx.lineTo(35, 22);
    tsCtx.lineTo(28, 22);
    tsCtx.closePath();
    tsCtx.fill();
    // Electric Core
    tsCtx.strokeStyle = '#ffffff';
    tsCtx.lineWidth = 1;
    tsCtx.stroke();
    // Hotkey Badge
    tsCtx.fillStyle = '#fde047';
    tsCtx.font = "bold 10px 'Poppins', 'Roboto', Arial, sans-serif";
    tsCtx.textAlign = 'center';
    tsCtx.fillText('R', 27, 49);
    scene.textures.addCanvas('ui_skill_thunder', tsCanvas);

    // 4. Skill Icon: Eclipse Burst (54x54) [F]
    const ebCanvas = document.createElement('canvas');
    ebCanvas.width = 54;
    ebCanvas.height = 54;
    const ebCtx = ebCanvas.getContext('2d');
    // Shield Background
    ebCtx.fillStyle = '#08031a';
    ebCtx.strokeStyle = '#c084fc';
    ebCtx.lineWidth = 2.5;
    ebCtx.beginPath();
    ebCtx.arc(27, 27, 24, 0, Math.PI * 2);
    ebCtx.fill();
    ebCtx.stroke();
    // Outer Corona Ring
    const ebRingGrad = ebCtx.createRadialGradient(27, 25, 6, 27, 25, 16);
    ebRingGrad.addColorStop(0, '#ffffff');
    ebRingGrad.addColorStop(0.4, '#c084fc');
    ebRingGrad.addColorStop(0.8, '#6366f1');
    ebRingGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
    ebCtx.fillStyle = ebRingGrad;
    ebCtx.beginPath();
    ebCtx.arc(27, 25, 16, 0, Math.PI * 2);
    ebCtx.fill();
    // Dark Eclipse Core
    ebCtx.fillStyle = '#05020f';
    ebCtx.beginPath();
    ebCtx.arc(27, 25, 7, 0, Math.PI * 2);
    ebCtx.fill();
    // Hotkey Badge
    ebCtx.fillStyle = '#e879f9';
    ebCtx.font = "bold 10px 'Poppins', 'Roboto', Arial, sans-serif";
    ebCtx.textAlign = 'center';
    ebCtx.fillText('F', 27, 49);
    scene.textures.addCanvas('ui_skill_eclipse', ebCanvas);

    // 5. Projectile: Player Fireball (34x22)
    const pfbCanvas = document.createElement('canvas');
    pfbCanvas.width = 34;
    pfbCanvas.height = 22;
    const pfbCtx = pfbCanvas.getContext('2d');
    const pfbGrad = pfbCtx.createLinearGradient(34, 11, 0, 11);
    pfbGrad.addColorStop(0, '#ffffff');
    pfbGrad.addColorStop(0.2, '#fde047');
    pfbGrad.addColorStop(0.6, '#f97316');
    pfbGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    pfbCtx.fillStyle = pfbGrad;
    pfbCtx.beginPath();
    pfbCtx.moveTo(34, 11);
    pfbCtx.quadraticCurveTo(24, 2, 4, 0);
    pfbCtx.quadraticCurveTo(12, 11, 0, 11);
    pfbCtx.quadraticCurveTo(12, 11, 4, 22);
    pfbCtx.quadraticCurveTo(24, 20, 34, 11);
    pfbCtx.closePath();
    pfbCtx.fill();
    // Inner Hot Core
    pfbCtx.fillStyle = '#ffffff';
    pfbCtx.beginPath();
    pfbCtx.arc(26, 11, 4, 0, Math.PI * 2);
    pfbCtx.fill();
    scene.textures.addCanvas('projectile_player_fireball', pfbCanvas);

    // 6. Projectile: Player Ice Spear (38x16)
    const pisCanvas = document.createElement('canvas');
    pisCanvas.width = 38;
    pisCanvas.height = 16;
    const pisCtx = pisCanvas.getContext('2d');
    const pisGrad = pisCtx.createLinearGradient(38, 8, 0, 8);
    pisGrad.addColorStop(0, '#ffffff');
    pisGrad.addColorStop(0.3, '#38bdf8');
    pisGrad.addColorStop(0.7, '#0284c7');
    pisGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
    pisCtx.fillStyle = pisGrad;
    pisCtx.beginPath();
    pisCtx.moveTo(38, 8);
    pisCtx.lineTo(24, 2);
    pisCtx.lineTo(0, 7);
    pisCtx.lineTo(0, 9);
    pisCtx.lineTo(24, 14);
    pisCtx.closePath();
    pisCtx.fill();
    // Ice Facet Shine
    pisCtx.strokeStyle = '#ffffff';
    pisCtx.lineWidth = 1;
    pisCtx.beginPath();
    pisCtx.moveTo(38, 8);
    pisCtx.lineTo(8, 8);
    pisCtx.stroke();
    scene.textures.addCanvas('projectile_player_ice_spear', pisCanvas);

    // 7. Visual Effect: Thunder Bolt (44x280)
    const tbCanvas = document.createElement('canvas');
    tbCanvas.width = 44;
    tbCanvas.height = 280;
    const tbCtx = tbCanvas.getContext('2d');
    // Outer Electrical Aura
    tbCtx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    tbCtx.lineWidth = 14;
    tbCtx.beginPath();
    tbCtx.moveTo(22, 0);
    tbCtx.lineTo(14, 70);
    tbCtx.lineTo(30, 140);
    tbCtx.lineTo(16, 210);
    tbCtx.lineTo(24, 280);
    tbCtx.stroke();
    // Main Yellow Bolt
    tbCtx.strokeStyle = '#facc15';
    tbCtx.lineWidth = 6;
    tbCtx.beginPath();
    tbCtx.moveTo(22, 0);
    tbCtx.lineTo(14, 70);
    tbCtx.lineTo(30, 140);
    tbCtx.lineTo(16, 210);
    tbCtx.lineTo(24, 280);
    tbCtx.stroke();
    // White Hot Filament
    tbCtx.strokeStyle = '#ffffff';
    tbCtx.lineWidth = 2.5;
    tbCtx.beginPath();
    tbCtx.moveTo(22, 0);
    tbCtx.lineTo(14, 70);
    tbCtx.lineTo(30, 140);
    tbCtx.lineTo(16, 210);
    tbCtx.lineTo(24, 280);
    tbCtx.stroke();
    scene.textures.addCanvas('effect_lightning_bolt', tbCanvas);

    // 8. Visual Effect: Eclipse Burst (128x128)
    const ebFxCanvas = document.createElement('canvas');
    ebFxCanvas.width = 128;
    ebFxCanvas.height = 128;
    const ebFxCtx = ebFxCanvas.getContext('2d');
    // Cosmic Shockwave Ring
    const ringGrad = ebFxCtx.createRadialGradient(64, 64, 20, 64, 64, 60);
    ringGrad.addColorStop(0, '#ffffff');
    ringGrad.addColorStop(0.35, '#c084fc');
    ringGrad.addColorStop(0.7, '#6366f1');
    ringGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ebFxCtx.fillStyle = ringGrad;
    ebFxCtx.beginPath();
    ebFxCtx.arc(64, 64, 60, 0, Math.PI * 2);
    ebFxCtx.fill();
    // Dark Void Core
    ebFxCtx.fillStyle = '#05020f';
    ebFxCtx.beginPath();
    ebFxCtx.arc(64, 64, 24, 0, Math.PI * 2);
    ebFxCtx.fill();
    // Glowing Void Rim
    ebFxCtx.strokeStyle = '#fde047';
    ebFxCtx.lineWidth = 2;
    ebFxCtx.stroke();
    scene.textures.addCanvas('effect_eclipse_burst', ebFxCanvas);

    // 9. Projectile: Arcane Mage Basic Ranged Bolt (32x18)
    const pabCanvas = document.createElement('canvas');
    pabCanvas.width = 32;
    pabCanvas.height = 18;
    const pabCtx = pabCanvas.getContext('2d');
    const pabGrad = pabCtx.createLinearGradient(32, 9, 0, 9);
    pabGrad.addColorStop(0, '#ffffff');
    pabGrad.addColorStop(0.25, '#38bdf8');
    pabGrad.addColorStop(0.6, '#a855f7');
    pabGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    pabCtx.fillStyle = pabGrad;
    pabCtx.beginPath();
    pabCtx.moveTo(31, 9);
    pabCtx.quadraticCurveTo(22, 1, 2, 4);
    pabCtx.quadraticCurveTo(10, 9, 2, 14);
    pabCtx.quadraticCurveTo(22, 17, 31, 9);
    pabCtx.closePath();
    pabCtx.fill();
    // Inti kristal arkana berkilau di depan
    pabCtx.fillStyle = '#ffffff';
    pabCtx.beginPath();
    pabCtx.arc(24, 9, 3.8, 0, Math.PI * 2);
    pabCtx.fill();
    pabCtx.strokeStyle = '#e879f9';
    pabCtx.lineWidth = 1.4;
    pabCtx.beginPath();
    pabCtx.arc(24, 9, 5.5, 0, Math.PI * 2);
    pabCtx.stroke();
    scene.textures.addCanvas('projectile_arcane_bolt', pabCanvas);

    // 10. Unique Character Ability Icons (72x72 HD Vector Emblems)
    const makeAbilityIcon = (key, bgTop, bgBot, borderHex, drawEmblem) => {
      const c = document.createElement('canvas');
      c.width = 72;
      c.height = 72;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 72);
      g.addColorStop(0, bgTop);
      g.addColorStop(1, bgBot);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(36, 36, 33, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 3;
      ctx.stroke();
      drawEmblem(ctx);
      scene.textures.addCanvas(key, c);
    };

    // 10a. Shadow Knight - Shadow Protection (Perisai Bayangan)
    makeAbilityIcon('ui_ability_shadow_protection', '#0c4a6e', '#090d24', '#38bdf8', (ctx) => {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(36, 13);
      ctx.lineTo(54, 21);
      ctx.lineTo(51, 41);
      ctx.quadraticCurveTo(46, 54, 36, 59);
      ctx.quadraticCurveTo(26, 54, 21, 41);
      ctx.lineTo(18, 21);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = '#0c1b2e';
      ctx.beginPath();
      ctx.arc(36, 35, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.arc(39, 34, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // 10b. Arcane Mage - Arcane Overload (Luapan Arkana)
    makeAbilityIcon('ui_ability_arcane_overload', '#4c1d95', '#13072e', '#c084fc', (ctx) => {
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 22 : 9;
        const x = 36 + Math.cos(ang) * r;
        const y = 36 + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(36, 36, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // 10c. Inferno Blade - Inferno Rage (Amarah Inferno)
    makeAbilityIcon('ui_ability_inferno_rage', '#9a3412', '#2a0905', '#fb923c', (ctx) => {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(36, 12);
      ctx.quadraticCurveTo(54, 26, 48, 46);
      ctx.quadraticCurveTo(44, 56, 36, 59);
      ctx.quadraticCurveTo(28, 56, 24, 46);
      ctx.quadraticCurveTo(18, 26, 36, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(36, 22);
      ctx.quadraticCurveTo(45, 34, 41, 47);
      ctx.quadraticCurveTo(36, 54, 31, 47);
      ctx.quadraticCurveTo(27, 34, 36, 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(36, 17);
      ctx.lineTo(36, 55);
      ctx.stroke();
    });

    // 10d. Celestial Reaper - Void Acceleration (Akselerasi Hampa)
    makeAbilityIcon('ui_ability_void_acceleration', '#083344', '#05081f', '#22d3ee', (ctx) => {
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      [-8, 2, 12].forEach((offset, idx) => {
        ctx.strokeStyle = idx === 2 ? '#fde047' : '#00f0ff';
        ctx.beginPath();
        ctx.moveTo(22 + offset, 21);
        ctx.lineTo(36 + offset, 36);
        ctx.lineTo(22 + offset, 51);
        ctx.stroke();
      });
    });
  }
}
