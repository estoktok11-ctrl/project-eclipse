/**
 * PROJECT ECLIPSE - Universal Cross-Platform Game Bundler
 * Menggabungkan seluruh source code src/ menjadi standalone bundle.js
 * yang kompatibel dengan browser lokal (double-click file://), server dev, dan cloud Vercel.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const order = [
  'constants.js',
  'enemyConfig.js',
  'characterConfig.js',
  'StorageSystem.js',
  'AudioSystem.js',
  'HDAssetUpgrader.js',
  'AssetGenerator.js',
  'SceneManager.js',
  'EnvironmentFX.js',
  'Objects.js',
  'Enemy.js',
  'SkillSystem.js',
  'CharacterAbilitySystem.js',
  'Player.js',
  'HUD.js',
  'TouchControls.js',
  'InputManager.js',
  'LevelBuilder.js',
  'BootScene.js',
  'PreloadScene.js',
  'MenuScene.js',
  'ShopScene.js',
  'LevelSelectScene.js',
  'SettingsScene.js',
  'PauseScene.js',
  'GameOverScene.js',
  'VictoryScene.js',
  'GameScene.js'
];

function getAllFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, fileList);
    } else if (file.endsWith('.js')) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

const srcDir = path.join(__dirname, 'src');
const allSrcFiles = getAllFiles(srcDir);
const found = {};
for (const f of allSrcFiles) {
  found[path.basename(f)] = f;
}

const bundleContent = [];
bundleContent.push('/**');
bundleContent.push(' * PROJECT ECLIPSE - Standalone All-In-One Game Engine Bundle');
bundleContent.push(' * Dirancang agar bisa dibuka langsung via double-click file:// (tanpa error CORS)');
bundleContent.push(' * maupun melalui server lokal http:// dan hosting cloud (Vercel).');
bundleContent.push(' */');
bundleContent.push('(function(window, document) {');
bundleContent.push("  'use strict';");

for (const name of order) {
  if (!found[name]) {
    console.error(`Error: File ${name} tidak ditemukan di folder src!`);
    process.exit(1);
  }

  const content = fs.readFileSync(found[name], 'utf-8');
  const lines = content.split(/\r?\n/);
  bundleContent.push(`\n  /* ================= FILE: ${name} ================= */`);

  let inImport = false;
  for (const line of lines) {
    if (/^\s*import\s+/.test(line)) {
      if (!/;\s*$/.test(line)) {
        inImport = true;
      }
      continue;
    }
    if (inImport) {
      if (/;\s*$/.test(line)) {
        inImport = false;
      }
      continue;
    }

    let cleanLine = line
      .replace(/^\s*export\s+default\s+/, '')
      .replace(/^\s*export\s+(const|class|function|let|var)\s+/, '$1 ')
      .replace(/^\s*export\s+\{[^\}]+\};?/, '');

    bundleContent.push('  ' + cleanLine);
  }
}

// Tambahkan main.js
if (found['main.js']) {
  const mainContent = fs.readFileSync(found['main.js'], 'utf-8');
  const mainLines = mainContent.split(/\r?\n/);
  bundleContent.push('\n  /* ================= GAME CONFIG & INITIALIZATION ================= */');
  for (const line of mainLines) {
    if (/^\s*import\s+/.test(line)) continue;
    let cleanLine = line
      .replace(/^\s*export\s+default\s+/, '')
      .replace(/^\s*export\s+(const|class|function|let|var)\s+/, '$1 ');
    bundleContent.push('  ' + cleanLine);
  }
}

bundleContent.push("\n})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);");

const finalOutput = bundleContent.join('\n');
const outputPath = path.join(__dirname, 'bundle.js');
fs.writeFileSync(outputPath, finalOutput, 'utf-8');

// Sync ke dist/
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}
fs.writeFileSync(path.join(distDir, 'bundle.js'), finalOutput, 'utf-8');

// Copy index.html, style.css, manifest.json, sw.js, lib/, dan icons/ ke dist
for (const fname of ['index.html', 'style.css', 'manifest.json', 'sw.js']) {
  const srcPath = path.join(__dirname, fname);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(distDir, fname));
  }
}

for (const folder of ['lib', 'icons']) {
  const srcFolder = path.join(__dirname, folder);
  if (fs.existsSync(srcFolder)) {
    const destFolder = path.join(distDir, folder);
    fs.mkdirSync(destFolder, { recursive: true });
    for (const file of fs.readdirSync(srcFolder)) {
      const s = path.join(srcFolder, file);
      if (fs.statSync(s).isFile()) {
        fs.copyFileSync(s, path.join(destFolder, file));
      }
    }
  }
}

console.log('==========================================');
console.log(' Bundle Berhasil Dibuat dengan Node.js!');
console.log(` Ukuran: ${fs.statSync(outputPath).size} bytes`);
console.log(' Output tersinkronisasi ke bundle.js dan dist/');
console.log('==========================================');
