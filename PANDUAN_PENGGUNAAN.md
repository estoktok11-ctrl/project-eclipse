# 📖 PANDUAN PENGGUNAAN DAN DOKUMENTASI TEKNIS
## PROJECT ECLIPSE — The Celestial Blade Chronicles
**Produk Akhir Uji Kompetensi Kejuruan Teknik Komputer dan Jaringan (TKJ)**

---

## 1. 🌟 Deskripsi Proyek
**PROJECT ECLIPSE** adalah game 2D Action Platformer original bergaya Anime Fantasy yang dirancang khusus untuk berjalan mulus di browser PC desktop, laptop, maupun smartphone (Android dan iOS).

Pemain mengendalikan **The Celestial Swordsman**, seorang ksatria bersenjata pedang bercahaya yang menjelajahi lima zona dunia untuk menghentikan bencana Gerhana Abadi:
1. **Level 1: Forest Ruins (4800px) — Tema Forest (Zamrud & Emas)**: Hutan purba berkabut yang dijaga kawanan serigala bayangan (*Shadow Wolves*) dengan jalur kanopi bertingkat.
2. **Level 2: Forgotten Dungeon (5200px) — Tema Dungeon (Cyan & Biru Langit)**: Labirin bawah tanah berbatu kelam dengan jebakan duri besi dan prajurit zirah kerangka (*Cursed Skeleton Guards*).
3. **Level 3: Eclipse Sanctuary (5400px) — Tema Sanctuary (Ungu Mistis & Magenta)**: Puncak kuil kosmik berlatar gerhana matahari raksasa tempat pemain berhadapan dengan penguasa bayangan (*Eclipse Arch-Wraith*).
4. **Level 4: Volcanic Abyss (5600px) — Tema Volcano (Oranye Magma & Merah Api)**: Jurang magma membara berisi danau lava mendidih yang dijaga iblis api (*Flame Imps*) dan golem batu lahar (*Magma Golems*), berpuncak pada duel melawan titan api (*Infernal Behemoth*).
5. **Level 5: Celestial Zenith (6200px) — Tema Celestial (Biru Kosmik & Emas Bintang)**: Puncak singgasana semesta bertabur rasi bintang dan jembatan kristal astral, dijaga ksatria hampa (*Astral Knights*) dan sentinel bintang (*Star Stalkers*), berhadapan dengan dewa gerhana sejati (*Primordial Eclipse Sovereign*).

---

## 2. 💻 Spesifikasi Teknologi
- **Bahasa Pemrograman**: HTML5, CSS3, JavaScript ES6 (Modular Architecture).
- **Game Engine**: Phaser 3 (Arcade Physics System).
- **Audio Engine**: Web Audio API (Synthesizer prosedural tanpa dependensi aset audio eksternal).
- **Asset Rendering**: Dynamic Canvas & SVG Procedural Generation (Bebas copyright dan 404 broken links).
- **Penyimpanan State**: LocalStorage API.
- **Build Tool**: Vite 5 & Standalone Script Bundler.
- **Deployment Platform**: Vercel (Serverless / Static Hosting).

---

## 3. 🕹️ Skema Kontrol Lengkap (Keyboard, Mouse Cursor, & Touchscreen)

### Komputer / Laptop (Keyboard & Mouse Kursor):
| Tombol / Perangkat | Aksi | Deskripsi |
| :--- | :--- | :--- |
| **A** atau **Panah Kiri** | Bergerak Kiri | Berlari ke kiri dengan kemiringan tubuh dinamis |
| **D** atau **Panah Kanan** | Bergerak Kanan | Berlari ke kanan dengan kemiringan tubuh dinamis |
| **SPASI** / **W** / **Panah Atas** | Melompat | Lompatan vertikal dengan partikel debu |
| **SPASI** (di udara) | **Double Jump** | Lompatan kedua di udara dengan gelombang energi cyan |
| **J** / **Z** / **K** | **Tebas Pedang** | Serangan pedang beruntun dengan sabit cahaya |
| **KLIK KIRI MOUSE (Di Layar)** | **Serangan Pedang Bebas** | Klik di mana saja pada layar permainan untuk menebaskan pedang seketika! |
| **KLIK KURSOR PADA TOMBOL** | **Interaksi UI & Virtual Buttons** | Seluruh tombol di layar (D-Pad, Jump, Attack, Pause, dan semua menu) dapat dipencet langsung menggunakan kursor mouse lengkap dengan animasi hover. |
| **ESC** / **P** | **Jeda (Pause)** | Membuka menu jeda permainan |
| **Angka 1 s/d 5** | **Pilih Level Instan** | Tekan angka 1-5 di menu Level Select untuk langsung melompat ke level yang diinginkan |

### Smartphone (HP Layar Sentuh):
- **D-Pad Kiri & Kanan**: Pojok kiri bawah layar dengan hit-area yang diperluas untuk kenyamanan jempol.
- **Tombol [JUMP]**: Pojok kanan bawah untuk lompatan dan double jump.
- **Tombol [ATTACK]**: Bersebelahan dengan tombol Jump untuk kombo serang dan lompat bersamaan.
- **Tombol [⏸]**: Pojok kanan atas untuk jeda permainan.
- **Auto Orientation**: Otomatis mendeteksi orientasi layar ponsel; menganjurkan rotasi ke mode **Landscape**.

---

## 4. 🎨 Sistem Tema UI Dinamis Berdasarkan Map Level
Seluruh antarmuka HUD (Health Bar, Penghitung Koin, Skor, Judul Level, Tombol Pause, Boss Health Bar), Virtual Buttons, serta dialog modal (Pause, Game Over, Victory) secara otomatis menyesuaikan palet warna sesuai level yang dimainkan:
- **Level 1 (Forest Ruins)**: Bingkai hijau zamrud `#10b981`, aksen emas `#fbbf24`, background zamrud gelap `#064e3b`.
- **Level 2 (Forgotten Dungeon)**: Bingkai cyan `#06b6d4`, aksen biru langit `#38bdf8`, background cyan gelap `#164e63`.
- **Level 3 (Eclipse Sanctuary)**: Bingkai ungu mistis `#a855f7`, aksen magenta `#c084fc`, background ungu gelap `#581c87`.
- **Level 4 (Volcanic Abyss)**: Bingkai oranye lava `#f97316`, aksen merah membara `#ef4444`, background magma gelap `#7c2d12`.
- **Level 5 (Celestial Zenith)**: Bingkai biru kosmik `#3b82f6`, aksen emas starlight `#fde047`, background biru bintang `#1e3a8a`.

---

## 5. 🚀 Cara Menjalankan Game

### Opsi 1: Klik Ganda index.html (Tanpa Server / Offline)
Game telah dibundel secara mandiri di file `index.html` dan `bundle.js`. Anda dapat mengklik ganda file `index.html` langsung dari File Explorer Windows (komputer hanya butuh koneksi internet sesaat untuk memuat library Phaser 3 CDN pada pemuatan pertama).

### Opsi 2: Launcher 1-Klik di Windows
1. Buka folder `c:\Users\RIZKY PRATAMA\OneDrive\Desktop\project-eclipse`
2. Klik ganda file **`start-dev-server.bat`**.
3. Browser akan otomatis terbuka di `http://localhost:3000/`.

### Opsi 3: Pengujian di Smartphone (Wi-Fi Lokal)
1. Hubungkan ponsel dan komputer ke Wi-Fi yang sama.
2. Jalankan `start-dev-server.bat` di komputer.
3. Buka browser ponsel dan akses URL LAN yang tercantum di terminal (misal: `http://192.168.1.10:3000/`).

---

## 6. ⚔️ Panduan Menghadapi Boss & Mekanika Serang Balik
Setiap Boss dirancang dengan mekanika anime battle yang seimbang:
1. **Level 3: Eclipse Arch-Wraith**:
   - Boss melayang turun dan mendekati pemain hingga jarak melee.
   - Mengeluarkan proyektil ungu bertingkat dengan aura peringatan.
   - Setelah menukik atau menyelesaikan serangan, Boss memasuki fase **`⚡ SERANG SEKARANG! ⚡`** (lemas di tanah selama 2,5 detik). Selama fase ini kontak fisik pemain aman dan serangan pedang Anda menghasilkan **Critical Damage +50%**.
2. **Level 4: Infernal Behemoth**:
   - Menghantam tanah memicu gelombang magma (*Magma Surge*) dan menjatuhkan bola meteor berapi (*Meteor Strike*).
   - Memasuki fase **`💨 OVERHEAT! SERANG SEKARANG! 💨`** selama 2,5 detik untuk diserang balik secara agresif.
3. **Level 5: Primordial Eclipse Sovereign**:
   - Mengeluarkan 4 bilah pedang astral (*Quad Blade Rays*) dan ledakan bintang kosmik (*Cosmic Nova*).
   - Membuka fase **`✨ INTI KOSMIK TERBUKA! SERANG! ✨`** selama 2,6 detik yang menjadi kesempatan terbaik ksatria untuk menghabisi penguasa semesta.
