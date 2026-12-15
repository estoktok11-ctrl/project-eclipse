/**
 * PROJECT ECLIPSE - Character Shop & Selection Scene
 * Antarmuka Toko Karakter bergaya anime fantasy yang responsif untuk PC dan Android.
 * Menampilkan 4 karakter unik lengkap dengan potret, animasi langsung, statistik,
 * harga koin, status buka/terkunci, dialog konfirmasi pembelian, dan konfirmasi pemilihan.
 */
import Phaser from '../lib/phaser.js';
import { CHARACTER_CONFIG, CHARACTER_ORDER, getCharacterConfig } from '../config/characterConfig.js';
import { StorageSystem } from '../systems/StorageSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SceneManager } from '../systems/SceneManager.js';

export class ShopScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ShopScene' });
  }

  create() {
    const { width, height } = this.scale;
    this._isTransitioning = false;
    this.activeModal = null;
    this.toastTimer = null;

    // Pastikan musik menu tetap mengalun
    AudioSystem.playBgm('menu');

    // 1. Latar Belakang Kosmik Fantasi
    this.add.image(width / 2, height / 2, 'bg_sanctuary_eclipse').setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0x050817, 0.78);

    // Partikel bintang lembut
    for (let i = 0; i < 18; i++) {
      const px = Phaser.Math.Between(30, width - 30);
      const py = Phaser.Math.Between(30, height - 30);
      const dot = this.add.circle(px, py, Phaser.Math.Between(1, 3), 0x38bdf8, Phaser.Math.FloatBetween(0.2, 0.55));
      this.tweens.add({
        targets: dot,
        alpha: 0.1,
        duration: Phaser.Math.Between(1600, 3200),
        yoyo: true,
        repeat: -1
      });
    }

    // 2. Header Bar (Tombol Kembali, Judul Toko, Saldo Koin)
    this.createHeader(width);

    // 3. Container Kartu 4 Karakter
    this.cardsContainer = this.add.container(0, 0);
    this.renderCharacterCards();

    // 4. Footer Bar (Info Karakter Aktif & Tombol Mulai Petualangan)
    this.createFooter(width, height);

    // 5. Toast Notifikasi (Konfirmasi Pembelian / Pemilihan / Koin Kurang)
    this.createToastBar(width, height);

    // 6. Pintasan Keyboard ESC untuk kembali
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-ESC', () => {
        if (this.activeModal) {
          this.closePurchaseModal();
        } else {
          AudioSystem.playClick();
          SceneManager.transitionTo(this, 'MenuScene');
        }
      });
    }
  }

  createHeader(width) {
    // Tombol Kembali (Kiri Atas)
    const backBtn = this.add.container(76, 36);
    const backBg = this.add.graphics();
    backBg.fillStyle(0x1e293b, 0.92);
    backBg.fillRoundedRect(-58, -17, 116, 34, 8);
    backBg.lineStyle(1.5, 0x38bdf8, 0.85);
    backBg.strokeRoundedRect(-58, -17, 116, 34, 8);

    const backLbl = this.add.text(0, 0, '< KEMBALI', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);

    backBtn.add([backBg, backLbl]);
    backBtn.setSize(116, 34);
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerover', () => backBtn.setScale(1.06));
    backBtn.on('pointerout', () => backBtn.setScale(1.0));
    backBtn.on('pointerdown', () => {
      if (this.activeModal) return;
      AudioSystem.playClick();
      SceneManager.transitionTo(this, 'MenuScene');
    });

    // Judul Tengah
    this.add.text(width / 2, 28, 'TOKO & PILIH KARAKTER', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '24px',
      fontWeight: '900',
      fill: '#ffffff',
      stroke: '#3b0764',
      strokeThickness: 5,
      shadow: { offsetX: 0, offsetY: 2, color: '#38bdf8', blur: 12, fill: true }
    }).setOrigin(0.5);

    this.add.text(width / 2, 52, 'Kumpulkan koin dari musuh, bos, dan level untuk membuka ksatria legendaris', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fill: '#94a3b8'
    }).setOrigin(0.5);

    // Saldo Koin (Kanan Atas)
    this.coinPill = this.add.container(width - 108, 36);
    const pillBg = this.add.graphics();
    pillBg.fillStyle(0x1e1b2e, 0.95);
    pillBg.fillRoundedRect(-90, -18, 180, 36, 10);
    pillBg.lineStyle(2, 0xeab308, 0.95);
    pillBg.strokeRoundedRect(-90, -18, 180, 36, 10);

    const coinIcon = this.add.image(-68, 0, 'item_coin').setDisplaySize(20, 20);
    this.coinBalanceText = this.add.text(10, 0, `${StorageSystem.getTotalCoins()} KOIN`, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fontWeight: '900',
      fill: '#fde047'
    }).setOrigin(0.5);

    this.coinPill.add([pillBg, coinIcon, this.coinBalanceText]);
  }

  updateCoinBalanceDisplay(animate = false) {
    const balance = StorageSystem.getTotalCoins();
    if (this.coinBalanceText) {
      this.coinBalanceText.setText(`${balance} KOIN`);
    }
    if (animate && this.coinPill) {
      this.tweens.add({
        targets: this.coinPill,
        scaleX: 1.12,
        scaleY: 1.12,
        duration: 130,
        yoyo: true
      });
    }
  }

  renderCharacterCards() {
    this.cardsContainer.removeAll(true);

    const { width } = this.scale;
    const count = CHARACTER_ORDER.length;
    const cardW = 216;
    const cardH = 392;
    const gap = 14;
    const totalW = count * cardW + (count - 1) * gap;
    const startX = (width - totalW) / 2 + cardW / 2;
    const cardY = 272;

    const totalCoins = StorageSystem.getTotalCoins();
    const selectedId = StorageSystem.getSelectedCharacter();

    CHARACTER_ORDER.forEach((charId, idx) => {
      const charData = CHARACTER_CONFIG[charId];
      const isUnlocked = StorageSystem.isCharacterUnlocked(charId);
      const isSelected = selectedId === charId;
      const canAfford = totalCoins >= charData.price;

      const cx = startX + idx * (cardW + gap);
      const card = this.createCharacterCard(cx, cardY, cardW, cardH, charData, isUnlocked, isSelected, canAfford);
      this.cardsContainer.add(card);
    });

    this.updateFooterActiveLabel();
  }

  createCharacterCard(x, y, w, h, charData, isUnlocked, isSelected, canAfford) {
    const card = this.add.container(x, y);

    // Latar belakang kartu bertema karakter
    const bg = this.add.graphics();
    const borderColor = isSelected ? 0x22c55e : (isUnlocked ? charData.accentColor : 0x475569);
    const borderW = isSelected ? 3 : 2;
    bg.fillStyle(charData.cardBgColor || 0x0f172a, 0.94);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.lineStyle(borderW, borderColor, isSelected ? 1 : 0.85);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    card.add(bg);

    // Badge Status di bagian atas kartu
    const statusText = isSelected ? 'TERPILIH' : (isUnlocked ? 'TERBUKA' : 'TERKUNCI');
    const statusBgColor = isSelected ? 0x15803d : (isUnlocked ? 0x0369a1 : 0x334155);
    const statusBadge = this.add.graphics();
    statusBadge.fillStyle(statusBgColor, 0.95);
    statusBadge.fillRoundedRect(-48, -h / 2 + 10, 96, 20, 6);
    card.add(statusBadge);

    const statusLbl = this.add.text(0, -h / 2 + 20, statusText, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '10px',
      fontWeight: 'bold',
      fill: isSelected ? '#bbf7d0' : (isUnlocked ? '#bae6fd' : '#cbd5e1')
    }).setOrigin(0.5);
    card.add(statusLbl);

    // Area Potret Karakter + Preview Sprite Animasi
    const portraitY = -h / 2 + 84;
    const pFrame = this.add.graphics();
    pFrame.fillStyle(0x020617, 0.9);
    pFrame.fillRoundedRect(-44, portraitY - 44, 88, 88, 10);
    pFrame.lineStyle(2, isSelected ? 0x22c55e : charData.accentColor, isUnlocked ? 1 : 0.55);
    pFrame.strokeRoundedRect(-44, portraitY - 44, 88, 88, 10);
    card.add(pFrame);

    const portraitKey = `portrait_${charData.id}`;
    const portrait = this.add.image(0, portraitY, portraitKey)
      .setDisplaySize(82, 82)
      .setAlpha(isUnlocked ? 1 : 0.72);
    card.add(portrait);

    // Preview sprite animasi langsung di sudut kanan bawah bingkai potret
    const spriteTex = `char_${charData.id}_idle_0`;
    const previewSprite = this.add.sprite(56, portraitY + 14, spriteTex).setDisplaySize(46, 52);
    const idleAnimKey = `char-${charData.id}-idle`;
    if (this.anims && this.anims.exists(idleAnimKey)) {
      previewSprite.play(idleAnimKey);
    }
    if (!isUnlocked) {
      previewSprite.setAlpha(0.75);
    }
    card.add(previewSprite);

    // Nama Karakter & Senjata
    const nameY = -h / 2 + 144;
    const nameTxt = this.add.text(0, nameY, charData.name.toUpperCase(), {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '14px',
      fontWeight: '900',
      fill: '#ffffff'
    }).setOrigin(0.5);
    card.add(nameTxt);

    const weaponTxt = this.add.text(0, nameY + 18, charData.weapon, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '10px',
      fontWeight: 'bold',
      fill: charData.accentHex
    }).setOrigin(0.5);
    card.add(weaponTxt);

    // Deskripsi Singkat Karakter
    const descTxt = this.add.text(0, nameY + 46, charData.description, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '10px',
      fill: '#cbd5e1',
      align: 'center',
      wordWrap: { width: w - 22 }
    }).setOrigin(0.5);
    card.add(descTxt);

    // Panel Statistik Karakter (4 Bar Statistik)
    const statsStartY = nameY + 80;
    const statRows = [
      { label: 'SERANG', val: charData.displayStats.attack, num: `${charData.stats.attackDamage}`, color: 0xf97316 },
      { label: 'DARAH', val: charData.displayStats.defense, num: `${charData.stats.maxHp}`, color: 0x22c55e },
      { label: 'CEPAT', val: charData.displayStats.speed, num: `${charData.stats.moveSpeed}`, color: 0x38bdf8 },
      { label: 'SIHIR', val: charData.displayStats.magic, num: `-${Math.round((1 - charData.stats.skillCooldownMultiplier) * 100)}% CD`, color: 0xc084fc }
    ];

    statRows.forEach((row, rIdx) => {
      const ry = statsStartY + rIdx * 20;
      const lbl = this.add.text(-w / 2 + 14, ry, row.label, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '9px',
        fontWeight: 'bold',
        fill: '#94a3b8'
      }).setOrigin(0, 0.5);

      const barX = -w / 2 + 64;
      const barW = 92;
      const barH = 7;
      const barG = this.add.graphics();
      barG.fillStyle(0x1e293b, 1);
      barG.fillRoundedRect(barX, ry - barH / 2, barW, barH, 3);
      barG.fillStyle(row.color, 1);
      barG.fillRoundedRect(barX, ry - barH / 2, Math.max(6, barW * (row.val / 100)), barH, 3);

      const valTxt = this.add.text(w / 2 - 12, ry, row.num, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '9px',
        fontWeight: 'bold',
        fill: '#e2e8f0'
      }).setOrigin(1, 0.5);

      card.add([lbl, barG, valTxt]);
    });

    // Label Harga / Kepemilikan
    const priceY = h / 2 - 64;
    if (isUnlocked) {
      const ownedTxt = this.add.text(0, priceY, charData.defaultUnlocked ? 'KARAKTER BAWAAN' : 'SUDAH DIBELI', {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '11px',
        fontWeight: 'bold',
        fill: '#4ade80'
      }).setOrigin(0.5);
      card.add(ownedTxt);
    } else {
      const pCoin = this.add.image(-42, priceY, 'item_coin').setDisplaySize(16, 16);
      const pTxt = this.add.text(8, priceY, `${charData.price} KOIN`, {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '13px',
        fontWeight: '900',
        fill: canAfford ? '#fde047' : '#f87171'
      }).setOrigin(0.5);
      card.add([pCoin, pTxt]);
    }

    // Tombol Aksi (BELI / PILIH / TERPILIH)
    const btnY = h / 2 - 28;
    const btnW = w - 28;
    const btnH = 34;

    let btnLabel = 'BELI';
    let btnFill = canAfford ? 0xd97706 : 0x475569;
    let btnBorder = canAfford ? 0xfde047 : 0x64748b;

    if (isSelected) {
      btnLabel = 'TERPILIH';
      btnFill = 0x15803d;
      btnBorder = 0x4ade80;
    } else if (isUnlocked) {
      btnLabel = 'PILIH';
      btnFill = 0x0284c7;
      btnBorder = 0x38bdf8;
    }

    const actionBtn = this.add.container(0, btnY);
    const btnBg = this.add.graphics();
    btnBg.fillStyle(btnFill, 1);
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);
    btnBg.lineStyle(1.8, btnBorder, 1);
    btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 8);

    const btnTxt = this.add.text(0, 0, btnLabel, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: '900',
      fill: '#ffffff'
    }).setOrigin(0.5);

    actionBtn.add([btnBg, btnTxt]);
    actionBtn.setSize(btnW, btnH);
    actionBtn.setInteractive({ useHandCursor: true });

    actionBtn.on('pointerover', () => {
      if (this.activeModal) return;
      actionBtn.setScale(1.04);
      const atkKey = `char-${charData.id}-attack`;
      if (this.anims && this.anims.exists(atkKey)) {
        previewSprite.play(atkKey, true);
        previewSprite.once('animationcomplete', () => {
          if (previewSprite.active && this.anims.exists(idleAnimKey)) {
            previewSprite.play(idleAnimKey, true);
          }
        });
      }
    });

    actionBtn.on('pointerout', () => {
      actionBtn.setScale(1.0);
    });

    actionBtn.on('pointerdown', () => {
      if (this.activeModal) return;
      this.handleCardAction(charData);
    });

    card.add(actionBtn);
    return card;
  }

  handleCardAction(charData) {
    const isUnlocked = StorageSystem.isCharacterUnlocked(charData.id);
    const isSelected = StorageSystem.getSelectedCharacter() === charData.id;

    // 1. Jika karakter sedang dipilih
    if (isSelected) {
      AudioSystem.playClick();
      this.showToast(`${charData.name} sedang aktif digunakan!`, '#4ade80');
      return;
    }

    // 2. Jika karakter sudah terbuka -> Pilih karakter
    if (isUnlocked) {
      const res = StorageSystem.selectCharacter(charData.id);
      if (res.success) {
        AudioSystem.playCoin();
        this.renderCharacterCards();
        this.showToast(`Karakter ${charData.name} berhasil dipilih!`, '#38bdf8');
      }
      return;
    }

    // 3. Jika karakter terkunci -> Cek kecukupan koin
    const balance = StorageSystem.getTotalCoins();
    if (balance < charData.price) {
      AudioSystem.playHitPlayer();
      const needed = charData.price - balance;
      this.showToast(`Koin tidak cukup! Butuh ${needed} koin lagi untuk ${charData.name}.`, '#f87171');
      return;
    }

    // 4. Koin cukup -> Tampilkan Dialog Konfirmasi Pembelian
    AudioSystem.playClick();
    this.openPurchaseModal(charData);
  }

  openPurchaseModal(charData) {
    if (this.activeModal) {
      this.closePurchaseModal();
    }

    const { width, height } = this.scale;
    const balance = StorageSystem.getTotalCoins();
    const remaining = balance - charData.price;

    const modal = this.add.container(0, 0).setDepth(300);

    // Latar belakang gelap (menangkap klik agar tidak tembus ke kartu belakang)
    const dim = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.78).setInteractive();

    // Kotak Dialog Konfirmasi
    const boxW = 430;
    const boxH = 290;
    const box = this.add.graphics();
    box.fillStyle(0x0f172a, 0.98);
    box.fillRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);
    box.lineStyle(2.5, charData.accentColor, 1);
    box.strokeRoundedRect((width - boxW) / 2, (height - boxH) / 2, boxW, boxH, 16);

    const topY = (height - boxH) / 2;

    const title = this.add.text(width / 2, topY + 30, 'KONFIRMASI PEMBELIAN', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '18px',
      fontWeight: '900',
      fill: '#fde047'
    }).setOrigin(0.5);

    const portrait = this.add.image(width / 2 - 110, topY + 115, `portrait_${charData.id}`).setDisplaySize(84, 84);
    const pBorder = this.add.graphics();
    pBorder.lineStyle(2, charData.accentColor, 1);
    pBorder.strokeRoundedRect(width / 2 - 152, topY + 73, 84, 84, 8);

    const infoText = this.add.text(width / 2 - 52, topY + 115,
      `${charData.name}\n` +
      `Senjata: ${charData.weapon}\n` +
      `Harga: ${charData.price} Koin\n` +
      `Sisa Saldo: ${remaining} Koin`,
      {
        fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
        fontSize: '12px',
        fontWeight: 'bold',
        lineSpacing: 6,
        fill: '#e2e8f0'
      }
    ).setOrigin(0, 0.5);

    const promptTxt = this.add.text(width / 2, topY + 186, 'Buka karakter ini secara permanen?', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fill: '#cbd5e1'
    }).setOrigin(0.5);

    // Tombol Konfirmasi Beli
    const confirmBtn = this.createModalBtn(width / 2 - 86, topY + 236, 152, 38, 'BELI SEKARANG', 0x15803d, 0x4ade80, () => {
      const result = StorageSystem.purchaseCharacter(charData.id);
      this.closePurchaseModal();

      if (result.success) {
        AudioSystem.playVictory();
        this.updateCoinBalanceDisplay(true);
        this.renderCharacterCards();
        this.showToast(`Berhasil membeli ${charData.name}! Tekan PILIH untuk menggunakannya.`, '#4ade80');
      } else {
        AudioSystem.playHitPlayer();
        this.showToast(result.message || 'Pembelian gagal.', '#f87171');
      }
    });

    // Tombol Batal
    const cancelBtn = this.createModalBtn(width / 2 + 86, topY + 236, 152, 38, 'BATAL', 0x334155, 0x94a3b8, () => {
      AudioSystem.playClick();
      this.closePurchaseModal();
    });

    modal.add([dim, box, title, portrait, pBorder, infoText, promptTxt, confirmBtn, cancelBtn]);
    this.activeModal = modal;
  }

  closePurchaseModal() {
    if (this.activeModal) {
      this.activeModal.destroy();
      this.activeModal = null;
    }
  }

  createModalBtn(x, y, w, h, text, fillColor, strokeColor, callback) {
    const btn = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(fillColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    bg.lineStyle(2, strokeColor, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);

    const lbl = this.add.text(0, 0, text, {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);

    btn.add([bg, lbl]);
    btn.setSize(w, h);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => btn.setScale(1.05));
    btn.on('pointerout', () => btn.setScale(1.0));
    btn.on('pointerdown', callback);
    return btn;
  }

  createFooter(width, height) {
    const footerY = height - 30;

    this.activeCharLabel = this.add.text(28, footerY, '', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '13px',
      fontWeight: 'bold',
      fill: '#38bdf8'
    }).setOrigin(0, 0.5);

    // Tombol langsung main dengan karakter terpilih
    const playBtn = this.add.container(width - 115, footerY);
    const pBg = this.add.graphics();
    pBg.fillStyle(0x0284c7, 1);
    pBg.fillRoundedRect(-96, -16, 192, 32, 8);
    pBg.lineStyle(1.5, 0x38bdf8, 1);
    pBg.strokeRoundedRect(-96, -16, 192, 32, 8);

    const pLbl = this.add.text(0, 0, 'MULAI PETUALANGAN >', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '11px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);

    playBtn.add([pBg, pLbl]);
    playBtn.setSize(192, 32);
    playBtn.setInteractive({ useHandCursor: true });
    playBtn.on('pointerover', () => playBtn.setScale(1.05));
    playBtn.on('pointerout', () => playBtn.setScale(1.0));
    playBtn.on('pointerdown', () => {
      if (this.activeModal) return;
      AudioSystem.playClick();
      const unlocked = StorageSystem.getUnlockedLevel();
      SceneManager.transitionTo(this, 'GameScene', { levelId: unlocked });
    });

    this.updateFooterActiveLabel();
  }

  updateFooterActiveLabel() {
    if (!this.activeCharLabel) return;
    const selectedCfg = getCharacterConfig(StorageSystem.getSelectedCharacter());
    const unlockedCount = StorageSystem.getUnlockedCharacters().length;
    this.activeCharLabel.setText(
      `KARAKTER AKTIF: ${selectedCfg.name.toUpperCase()} (${unlockedCount}/${CHARACTER_ORDER.length} TERBUKA)`
    );
  }

  createToastBar(width, height) {
    this.toastContainer = this.add.container(width / 2, height - 30).setDepth(350).setVisible(false);
    this.toastBg = this.add.graphics();
    this.toastText = this.add.text(0, 0, '', {
      fontFamily: "'Poppins', 'Roboto', Arial, sans-serif",
      fontSize: '12px',
      fontWeight: 'bold',
      fill: '#ffffff'
    }).setOrigin(0.5);
    this.toastContainer.add([this.toastBg, this.toastText]);
  }

  showToast(message, colorHex = '#38bdf8') {
    if (!this.toastContainer) return;

    this.toastText.setText(message);
    this.toastText.setFill(colorHex);

    const padX = 24;
    const w = Math.max(260, Math.min(540, this.toastText.width + padX * 2));
    const h = 32;
    this.toastBg.clear();
    this.toastBg.fillStyle(0x020617, 0.96);
    this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.toastBg.lineStyle(1.8, Phaser.Display.Color.HexStringToColor(colorHex).color, 1);
    this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);

    this.toastContainer.setVisible(true);
    this.toastContainer.setAlpha(1);

    if (this.toastTimer) {
      this.toastTimer.remove();
    }
    this.toastTimer = this.time.delayedCall(2600, () => {
      if (this.toastContainer && this.toastContainer.active) {
        this.tweens.add({
          targets: this.toastContainer,
          alpha: 0,
          duration: 300,
          onComplete: () => {
            if (this.toastContainer) this.toastContainer.setVisible(false);
          }
        });
      }
    });
  }
}
