# Monopoly Roguelike Online (Room Code / Guest)

## Menjalankan di komputer
1. Install Node.js 20 LTS atau lebih baru.
2. Buka terminal di folder project.
3. Jalankan `npm install`.
4. Jalankan `npm start`.
5. Buka `http://localhost:3000`.

## Deploy online
Deploy folder project ini ke layanan hosting Node.js yang mendukung WebSocket (misalnya Railway atau Render). Build command: `npm install`. Start command: `npm start`. Gunakan port dari environment `PORT`.

## Mode saat ini
- Guest tanpa akun.
- Room privat dengan kode.
- 2–10 pemain.
- Host menjadi mesin game utama (host-authoritative); klien lain menerima sinkronisasi state dan mengirim perintah giliran ke host.
- Game masih tahap prototipe multiplayer. Host browser menjadi authoritative game engine; server memeriksa room dan identitas giliran, tetapi belum memvalidasi seluruh perhitungan ekonomi secara independen. Popup kartu dengan pilihan bercabang dan beberapa interaksi dinamis perlu disinkronkan lebih lanjut sebelum dipakai publik.
- Room disimpan di memori server; jika server restart, room dan game yang berjalan hilang.


Multiplayer lobby supports guest display names and custom token colors. Players can update both before the host starts the match.
