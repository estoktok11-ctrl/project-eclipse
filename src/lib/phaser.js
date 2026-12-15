/**
 * Project Eclipse - Central Phaser Loader
 * Mendukung eksekusi via Vite bundler dan browser ES6 module native.
 */
const PhaserInstance = (typeof window !== 'undefined' && window.Phaser) 
  ? window.Phaser 
  : (typeof globalThis !== 'undefined' && globalThis.Phaser ? globalThis.Phaser : null);

export default PhaserInstance;
