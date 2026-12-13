# Welcome to 141 Monopoli — V17

## Project structure
- `server.js` — Express + Socket.IO multiplayer server and PostgreSQL persistence.
- `package.json` — Node.js dependencies (`express`, `socket.io`, `pg`).
- `public/index.html` — game client.
- `public/world-map.webp` — world map background.

## V13 changes
### Persistent multiplayer sessions
- Room, player profiles, reconnect tokens, game snapshot and game history are stored in PostgreSQL.
- Browser refresh automatically resumes the last room on the same browser using a reconnect token in local storage.
- Host and Guest can reconnect without resetting their player index.
- The Host role is retained across refresh/reconnect.
- Snapshots include player cash, position, owned territories, levels, skills, turn, dice, pending actions and history.
- Server automatically creates the `monopoli_rooms` table.

### Scroll performance
- Removed the fixed world-map background attachment, a common cause of repaint jank while scrolling.
- Disabled backdrop blur on overlays.
- Reduced heavy panel shadows and tile hover repaint effects.
- Added reduced-motion support.

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

Without `DATABASE_URL`, the server still runs, but room data is memory-only and will be lost when the server restarts.

## Enable permanent storage on Railway
1. In the same Railway project, add a **PostgreSQL** service.
2. Open the web app service → **Variables**.
3. Add `DATABASE_URL` as a reference to the PostgreSQL service's `DATABASE_URL` variable. In Railway's reference picker, select the database service and its `DATABASE_URL` variable (the expression commonly looks like `${{Postgres.DATABASE_URL}}`; use your actual service name).
4. Deploy/redeploy the web service.
5. Open `https://YOUR-APP-DOMAIN/health`. The response should include `"database":"configured"`.
6. Create a test room, refresh both Host and Guest, then verify both reconnect to the same game.

The app creates its table automatically. Keep the PostgreSQL service/volume to retain saved games.

## Deploy from GitHub
Upload all files and folders in this project to the repository connected to Railway. Do not move `index.html` or `world-map.webp` out of `public/`.

## V14 — Skill Cards
- **Eternal Human**: when GP reaches 0 or below, converts all owned spaces (properties, portals and utilities) into 25% of their purchase price and returns them to neutral.
- **Eldritch Blast**: push a selected opponent forward by one tile; the destination tile effect resolves.
- **Cunning Action**: after the normal roll, make one additional movement roll; cannot acquire a territory from that extra roll.
- **Intimidation Aura**: passive 10% purchase discount per card, stacking up to 90%.
- **Opurtunis**: move forward to the nearest Chance tile; passing START still grants salary and a random Skill card.
- **Dispel Magic**: blocks one incoming targeted Skill effect.
- **Time Rewind**: return a selected opponent to the position they occupied at the start of their most recent turn.


## V16 — Skill Library dan Buff Kerajaan Terbaru
- Added a dedicated **Library Skill** button in the Skill & Kartu Pemain panel.
- The library lists every Skill card available in the current game, not only cards in the active player's hand.
- Search by card name or description/effect.
- Filter cards by Active and Passive.
- Each entry displays the full card description and its type.


## V16 — Buff Kerajaan
- Sriwulan: Kota Pemancing; saat lawan berhenti di Sriwulan Level 5, pemilik memilih pemain yang dipancing. Pemain pilihan membayar sewa; jika pemilik dipilih, pemain awal membayar 5× sewa.
- Targon: Celestial Blessing; setiap pemilik berhenti di Targon Level 5, pengali sewanya menjadi 2×, menumpuk hingga 20×.
- Anomalus Gate: Jebakan Anomalus Realm; pemilik yang berhenti di Level 5 dapat mengirim satu pemain lain ke penjara.
- Iron Mountain: Kaya Material; pemilik yang berhenti di Level 5 menerima GP 200 dan memberikan GP 100 kepada satu pemain lain.


## V17 — Dana Umum dan Kesempatan
### Dana Umum
- **Bertemu Aca de door**: simpan kartu; saat melewati Holy Light, dapatkan GP 500 dan kartu habis.
- **Dikawal Seox sang Ksatria Putih**: bebas sewa saat berhenti di kota lawan dan tidak dapat membeli wilayah sampai melewati START; efek berakhir saat melewati START.
- **Auberon Warbringer**: wilayah kota termurah milik pemain terkaya turun satu level; wilayah Lv.1 menjadi netral.
- **Gojek Ririsya**: teleportasi ke Afata, bebas sewa; pemilik lawan di Afata membayar GP 10 per wilayah kota yang dilewati.
- **Awas ada Paper**: ambil 5% uang tunai dari setiap pemain lain, lalu pilih satu pemain untuk menerima seluruh jumlahnya.
### Kesempatan
- **Laf-Ori Invasion**: hancurkan wilayah kota termahal pemain terkaya dan wilayah kota termurah pemain termiskin; wilayah menjadi netral.
- **Franz Kafka Katedral**: bergerak menuju Katedral dan mendapat GP 10 untuk setiap wilayah milik sendiri yang dilewati.


## V18 — Invasi Wilayah
- Saat pemain berhenti di wilayah kota (property) milik pemain lain pada Level 1–3, muncul pilihan untuk melakukan invasi atau membayar sewa seperti biasa.
- Biaya invasi: Level 1 = 2× harga dasar; Level 2 = 3×; Level 3 = 4×.
- Seluruh biaya invasi diberikan kepada pemilik lama sebagai kompensasi.
- Wilayah berpindah kepemilikan dan levelnya tetap sama. Wilayah Level 4–5, portal, dan utilitas tidak dapat diinvasi.
- Invasi tidak membutuhkan kartu Skill.


## V19 — Mekanik Perusahaan Utilitas
- **Industri Federation**: pemain selain pemilik yang berhenti di sini membayar pemilik sebesar GP 20 × jumlah seluruh wilayah yang dimiliki pemilik.
- **Perusahaan Air**: pemain selain pemilik yang berhenti di sini membayar pemilik sebesar GP 5 × jumlah seluruh wilayah yang dimiliki pemain yang berhenti.
- Perhitungan menggunakan jumlah wilayah dalam daftar kepemilikan pemain (`props`), termasuk kota, portal, dan utilitas.


## V20 — Deskripsi Utilitas
- Inspector Industri Federation menjelaskan pembayaran GP 20 × jumlah wilayah milik pemilik.
- Inspector Perusahaan Air menjelaskan pembayaran GP 5 × jumlah wilayah milik pemain yang berhenti.
- Panel menampilkan rumus sewa yang sesuai, bukan lagi rumus lemparan dadu.


## V21 — Pertemuan Pemain
- Ketika pemain berhenti pada petak yang sama dengan pemain lain, muncul popup **Bertarung atau Damai**.
- Kedua pemain harus memilih secara terpisah. Jika keduanya memilih Damai, tidak ada efek.
- Jika minimal satu pemain memilih Bertarung, keduanya melempar dua dadu; total tertinggi menang.
- Pemain yang kalah kehilangan satu kartu Skill secara acak. Jika tidak punya kartu Skill, tidak ada kartu yang hilang.
- Multiplayer: pilihan pemain lawan dapat dikirim dari perangkatnya sendiri; server mengizinkan respons encounter dari pemain yang bukan giliran aktif.


## V22 — Perbaikan tombol Akhiri Giliran
- Memperbaiki kondisi modal yang tertinggal/tersembunyi agar tidak mengunci tombol Akhiri Giliran.
- Setelah animasi pergerakan token dan efek petak selesai, status tombol Akhiri Giliran disegarkan berdasarkan status giliran terbaru.
- Fungsi Akhiri Giliran juga membersihkan state popup yang sudah tidak terlihat sebelum memproses giliran berikutnya.


## V23 — Multiplayer State Recovery
- Mencegah snapshot multiplayer kosong menimpa daftar pemain yang sudah valid.
- Menyertakan status pertemuan pemain dalam snapshot, termasuk saat reconnect.
- Menambahkan tampilan aman saat data pemain belum diterima, agar UI tidak setengah ter-render.
- Game Baru membersihkan state popup/pertemuan lama.

- Server juga menolak snapshot tertunda yang mencoba mengembalikan `rolled` dari `true` menjadi `false` pada giliran yang sama.


## V24 — Duel Cinematic
- Jika minimal satu pemain memilih Bertarung, popup pertemuan pecah dengan animasi transisi dan masuk ke layar duel.
- Masing-masing pemain wajib menekan tombol **ROLL DADU** dari perangkatnya sendiri dalam multiplayer.
- Hasil setiap pemain menampilkan dua dadu dan totalnya di layar tengah; total tertinggi menang.
- Jika seri, tidak ada kartu yang hancur. Jika ada pemenang, pemain yang kalah kehilangan satu kartu Skill secara acak.
- Offline/local mode menyediakan tombol roll untuk kedua pemain.


## V25 — Sinkronisasi Animasi Host & Guest
- Host mengirim rangkaian frame animasi dadu yang sama ke Guest sebelum hasil lemparan.
- Guest memutar frame dadu yang identik, bukan hanya menampilkan hasil akhirnya.
- Animasi perpindahan token Guest mengikuti durasi setiap langkah dari Host.
- Transisi popup pecah saat duel dikirim sebagai event visual agar Host dan Guest melihat transisi yang sama.
- Guest menutup layar hasil duel ketika Host menyelesaikan encounter.

- Animasi roll duel juga memakai urutan frame yang sama dari Host untuk Guest, dimulai dari event roll yang diterima server.


## V26 — Targeting Kartu Dana Umum/Kesempatan Online
- Popup kartu interaktif hanya dapat dipilih dari perangkat pemain yang sedang mendapat kartu.
- Host menampilkan status menunggu jika kartu milik Guest; tidak ada tombol pilihan yang bisa salah diklik di Host.
- Guest membangun ulang popup dari snapshot state lengkap, termasuk opsi target pemain yang benar.
- Setiap kartu memiliki ID unik; server dan Host memvalidasi ID kartu serta giliran aktif sebelum menerima pilihan.
- State popup dibroadcast saat dibuka dan setelah kartu diselesaikan.

- Saat Guest menerima snapshot, referensi pemilik kartu dihubungkan kembali ke objek pemain pada daftar `players`, sehingga indeks pemain dan target kartu tetap akurat.


## V27 — Perbaikan Roll Dadu dan Gerakan Online
- Memperbaiki runtime error pada `rollDice`: elemen dadu `die1` dan `die2` sekarang diambil secara eksplisit dalam scope fungsi sebelum animasi dan hasil roll.
- Jika elemen dadu tidak tersedia, proses dihentikan dengan pesan yang jelas dan lock roll dilepas.
- `rollingInProgress` ikut dikirim dalam snapshot Host agar Guest menerima status roll/movement yang sama.
- Server sekarang mengizinkan event `dice-roll-start`, `encounter-roll-start`, dan `encounter-shatter` diteruskan ke Guest.
- Error dari perintah Roll jarak jauh ditangkap dan ditampilkan, tidak lagi gagal diam-diam.


## V28 — Online Roll dan Token Movement
- Memperbaiki bug utama `rollDice()` yang menggunakan `d1` dan `d2` tanpa deklarasi lokal; ini dapat menghentikan fungsi sebelum hasil dadu dan gerakan token.
- Proses roll memakai `try/catch/finally`, sehingga lock `rollingInProgress` selalu dilepas dan error ditampilkan.
- `rollingInProgress` dikirim dalam snapshot Host, diterapkan Guest, dan dipulihkan saat reconnect.
- Event animasi `dice-roll-start` diteruskan oleh server ke Guest.
