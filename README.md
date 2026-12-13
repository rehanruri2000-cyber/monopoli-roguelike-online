# Welcome to 141 Monopoli

## Struktur project
- `server.js` — server multiplayer dan Room Code.
- `package.json` — konfigurasi Node.js dan dependencies.
- `public/index.html` — seluruh tampilan dan game client.
- `public/world-map.webp` — background peta dunia.

## Menjalankan di komputer
1. Install Node.js 20 LTS atau lebih baru.
2. Buka terminal di folder project ini.
3. Jalankan `npm install`.
4. Jalankan `npm start`.
5. Buka `http://localhost:3000`.

## Deploy ke Railway
Hubungkan repository GitHub yang berisi empat file/folder project ini. Railway menjalankan perintah `npm start` dan menggunakan folder `public` sebagai web root.

Jangan memindahkan `index.html` keluar dari `public`, karena server menyajikan konten dari folder tersebut.
