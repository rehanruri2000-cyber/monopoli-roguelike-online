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


## V29 — Player Targeting & Territory Takeover
- Semua Guest menerima notifikasi visual saat Dana Umum/Kesempatan ditarik, berisi nama pemain, kartu, dan deskripsi.
- Popup pilihan wilayah/kerajaan memakai ID aksi, indeks pengendali, dan label opsi yang disinkronkan.
- Pemain yang ditunjuk dapat memilih dari perangkatnya sendiri, termasuk saat bukan giliran aktif (misalnya pemilik Kota Pemancing).
- Server memvalidasi ID aksi dan pemain pengendali sebelum menerima pilihan.
- Setelah pilihan invasi dijalankan, state kepemilikan dan saldo langsung disinkronkan ke semua pemain.


## V29 — Player Targeting & Territory Takeover
- Semua Guest menerima notifikasi visual saat Dana Umum/Kesempatan ditarik, berisi nama pemain, nama kartu, dan deskripsi.
- Popup pilihan wilayah/kerajaan memakai ID aksi, indeks pemain pengendali, dan label opsi yang disinkronkan.
- Pemain yang ditunjuk dapat memilih dari perangkatnya sendiri, termasuk saat bukan giliran aktif (misalnya pemilik Kota Pemancing).
- Server memvalidasi ID aksi dan pemain pengendali sebelum menerima pilihan.
- Invasi memvalidasi ulang pemilik dan level wilayah saat pilihan dikonfirmasi, mempertahankan level, dan membayar kompensasi kepada pemilik lama.


## V30 — Multiplayer Targeting Optimization
- Memperbaiki bug penting pada pilihan Dana Umum/Kesempatan: Host sekarang mengeksekusi pilihan Guest yang sudah divalidasi walaupun tombol di layar Host berstatus disabled karena giliran sedang dimiliki Guest.
- Validasi pilihan kartu memakai ID kartu, indeks pengambil kartu, indeks pengirim, dan giliran aktif.
- Indeks pemain pengambil kartu tetap disimpan di snapshot, tidak bergantung pada referensi objek pemain.
- Notifikasi kartu memiliki perlindungan duplikasi event.
- Aksi wilayah/kerajaan mendapat penanganan error agar popup tidak gagal diam-diam.
- Mekanik invasi dan kompensasi V29 dipertahankan.


## V31 — Stable Multiplayer Targeting & Canonical History
- Room player IDs are now included in the game-start payload and stored on each game player as `roomPlayerId`.
- Guest commands are authenticated against the stable room player ID and mapped to the matching game-player index. This prevents Guest 1/Guest 2 targeting from shifting if room membership order changes after reconnect or leave.
- Card draw state and popup commands carry the drawer's stable player ID, card ID, and game index. The Host validates the same drawer before resolving an effect.
- Server history snapshots are merged by entry ID instead of replaced by possibly stale snapshots. History events are persisted and deduplicated.
- History entry IDs now include timestamp plus monotonic sequence, reducing collisions after refresh/reconnect.
- Guest history remains deduplicated when the same entry arrives both as a live event and a state snapshot.


## V32 — Multiplayer Battle Popup Fix
- Battle Encounter now receives a unique encounter ID and broadcasts the authoritative Host state immediately when two players meet.
- Both duelists receive and render the same battle popup on their own devices; other players can see the synchronized encounter state but cannot act.
- Guest choices and dice rolls carry the encounter ID and are accepted only from one of the two participating players.
- Server validates participant identity, current encounter ID, allowed choice values, and roll stage to reject stale or unrelated commands.
- Encounter state is preserved while applying online snapshots; the UI no longer clears pendingEncounter before rendering the popup.
- Reconnect restores the active battle popup and its current choices/roll state.


## V33 — Board Card Popup Multiplayer Fix
- Dana Umum/Kesempatan popup kini memiliki event khusus `board-card-popup` yang dikirim setelah snapshot state.
- Guest membuka popup berdasarkan ID kartu yang sama, tidak hanya mengandalkan popup DOM milik Host.
- Saat popup dirender, objek pemain diikat ulang ke objek pemain kanonis dari state lokal Guest. Ini mencegah popup memakai salinan objek pemain yang terpisah dari array game.
- Perintah pilihan kartu tetap divalidasi menggunakan ID kartu, indeks pemain, dan identitas pemain.


## V34 — Exit Ongoing Game
- Added a visible "Keluar Permainan" button in the active game controls.
- Leaving is confirmed before action. The player is eliminated from the current match, loses carried GP/skills, and all owned territories return to neutral.
- If the departing player owns the current turn, the turn advances to the next living player.
- Pending card/faction/battle prompts controlled by the departing player are cleared.
- The server updates the authoritative game state and history, removes the player from the room, and broadcasts the result.
- If the Host leaves, the next connected player is promoted to Host and receives the current game snapshot.
- If one player remains, the match ends and the remaining player is declared winner.


## V35 — Landing Targeting Cleanup
- Removed the Bertarung/Damai encounter mechanic completely, including its popups, dice-roll flow, event commands, and server authorization exceptions.
- Player collisions on the same tile no longer interrupt the normal landing effect.
- Board-card popup rendering and resolution now rebind the card drawer to the canonical `players[index]` object using stable `roomPlayerId` first, then the saved game index. This prevents serialized player clones from receiving or losing card effects instead of the actual player who drew the card.
- Card choice callbacks validate the drawer index and canonical player reference before applying an effect.
- Faction prompts now retain the controller's stable player ID for more reliable ownership/target attribution.


### Target authorization note
- The Host applies a remote faction choice only after the server has authenticated the exact `controllerIndex` and `actionId`. The Host-side handler therefore does not re-check against the Host's own turn, which would incorrectly block an authorized Guest owner (for example, the owner making a Kota Pemancing choice).


## V36 — Shared Multiplayer Popups
- Portal selection is now represented as `pendingPortalAction` in the authoritative room snapshot instead of a one-time visual event.
- All connected players receive the same Portal popup from `game-state`; only the player who landed on the Portal can select a destination or stay.
- Added a server-validated `portal-choice` command bound to the pending action ID and the active player's index.
- Reconnect/refresh restoration now reconstructs an open Portal popup.
- Board-card popups now broadcast their pending state immediately after being drawn, so every player sees the same Dana Umum / Kesempatan card.
- Faction-choice popups and turn/skill notices continue to use their synchronized state/event flows.


## V37 — Cunning Action Extra Roll Fix
- `useSkill()` now broadcasts the authoritative game state immediately after resolving an active Skill.
- Cunning Action resets `rolled` to `false`; this state now reaches every Guest immediately, so the extra Roll button is enabled in multiplayer instead of remaining disabled from a stale snapshot.
- The extra roll remains restricted to movement only: `noBuyNextRoll` prevents property purchases from that roll and is cleared after the extra movement resolves.


## V38 — Cunning Action Removal & Dispel Magic Protection
- Removed Cunning Action from the Skill deck and removed its extra-roll / no-buy state and logic.
- Dispel Magic now blocks one incoming card or Skill effect that targets the protected player or any of that player's territories.
- Added protection checks to player-targeting Community/Dana Umum effects, territory destruction/transfer/swap effects, Paper's multi-player cash effect, Laf-Ori territory destruction, and Darkin Sword's target-side territory destruction.
- Added protection checks to territory-targeting Skills: Invasion, Territory Disruption (neutralize/downgrade), and Darkin Ruin.
- The ward is consumed once per blocked card/Skill effect. For a card affecting multiple players, each protected player can block that card's effect on themselves independently.
- Dispel Magic does not block voluntary self-effects chosen by the card user.


## V39 — Eternal Human Rework
- Changed Eternal Human: when its owner's cash reaches 0 GP or below, the player is rescued from bankruptcy and receives exactly 1 GP from the Bank.
- The player keeps all owned territories and their territory levels.
- Eternal Human is consumed when it activates.


## V40 — Stable Multiplayer Player Targeting
- Replaced numeric player-index dropdown values for Sabotage, Darkin Blood Hunt, Eldritch Blast, and Time Rewind with stable `roomPlayerId` keys.
- Added a single target resolver that maps the selected stable ID to the canonical player object on the authoritative Host state.
- Retained a numeric-index fallback for offline games and older state compatibility.
- This prevents a Guest's selected target from being interpreted as a different player when client-side player ordering differs from the Host.


## V41 — Higher Upgrade Costs & Dana Umum Bank Gift
- Increased territory upgrade cost scaling for all property levels:
  - Level 1 → 2: 0.8× base territory price (previously 0.5×).
  - Level 2 → 3: 1.2× (previously 0.75×).
  - Level 3 → 4: 1.8× (previously 1.1×).
  - Level 4 → 5: 2.5× (previously 1.6×).
- Added Dana Umum card **Rezeki dari Bank**: the card drawer receives GP 100 from the Bank and chooses one other living player to receive GP 200 from the Bank.
- Target selection for this new card uses stable `roomPlayerId` identifiers in online play.


## V42 — Online Active Skill Fix
- Guest skill commands now derive the submitting game index from the stable `roomPlayerId`, rather than relying only on a potentially stale cached player index.
- Host verifies the requesting `fromPlayerId` maps to the active turn player and confirms that player actually owns the requested Skill.
- Before executing a Guest skill, Host rebuilds the skill target dropdown for that selected Skill, then applies the Guest's selected target. This prevents stale Host dropdown options from silently clearing a valid Guest target.
- Host awaits the asynchronous skill execution before ending remote-command handling, so movement skills and state broadcasts complete in order.
- The same Host command handler continues to serve Host and Guest skill activation through the same `useSkill()` logic.


## V43 — Skill Territory Target Validation
- Fixed a dangerous empty-target coercion: JavaScript `Number('')` evaluates to `0`, which could make Expansion Permit claim START when a Guest's selected territory did not match the Host's option list.
- Added strict numeric parsing for territory-index Skill targets. Empty, malformed, or out-of-range targets are rejected rather than interpreted as tile 0.
- Applied strict validation to Invasion, Expansion Permit, Darkin Ruin, and Territory Disruption.
- Host now verifies that a Guest's requested target exists in the Host's freshly rebuilt target dropdown before applying the Skill. A mismatch is rejected and logged; no territory is changed.
- Expansion Permit additionally verifies that the selected tile is a valid unowned property, rail, or utility.


## V44 — Federation Kingdom Buff & Stronger Territory Tax
- Federation of the Free's Level 5 kingdom power is now **Kendali Industri**: once a player owns Federation of the Free at Level 5, Industri Federation (utility tile index 12) automatically transfers to that player.
- If another player owned Industri Federation, it is removed from that player's territory list and transferred to the Federation kingdom owner. No GP compensation is applied.
- The passive ownership rule is re-applied during refresh/state restoration, so an already completed Federation kingdom also gains Industri Federation after reconnect or reload.
- Territory Tax scaling increased from 10% to 20% for each accumulated territory upgrade level. Formula: base tax × (1 + total upgrade levels × 20%), before any kingdom tax discount.


## V45 — Skill Deck Update: Warbringer, Royal Revenue & D'Arcy
- Removed the **Auberon Warbringer** Dana Umum card.
- Removed **Time Rewind** from the Skill deck and removed its active target/activation logic.
- Added passive **Warbringer**: each copy reduces territory invasion cost by 20%, stacking to a maximum 99%.
- Added passive **Royal Revenue**: each copy increases rent received from all owned territories by 10%, stacking to a maximum +500% from this card source (up to 6× rent before other rent modifiers).
- Added passive **D'Arcy**: increases rent received by GP 200 for each Portal (rail tile) owned.
- These passive effects are applied during rent/invasion calculations and are synchronized through the player's Skill inventory in online play.


## V46 — Eldritch Blast Board Card Choice Fix
- Fixed Dana Umum / Kesempatan cards triggered when Eldritch Blast pushes a non-active player onto a card tile.
- The player who actually lands on the card tile is now authorized to choose the card, even though the original caster still owns the active turn.
- Removed the stale client-side and server-side checks that incorrectly required the card drawer to equal the active turn.
- Online validation still requires the exact pending card ID and the matching player identity, so another guest cannot select someone else's card.


## V47 — Kota Pemancing Controller & Skill Choice Reliability
- Fixed Kota Pemancing (Sriwulan): the player who actually lands on Sriwulan now controls the invitation choice. The territory owner is not incorrectly assigned as the chooser.
- Fixed online modal routing for faction/territory choices: the designated controller can submit the choice even when they are not the current turn owner (e.g. after Eldritch Blast moves them onto a special territory).
- Host now validates pending faction/card choice IDs and the requesting player's stable room identity before applying a choice.
- Skill selector refreshes its target list immediately when changing cards, clears stale target values, and target-required active Skills reject an empty target before any card is consumed.
- Applied target-required validation to Invasion, Expansion Permit, Territory Disruption, Sabotage, Darkin Blood Hunt, Darkin Ruin, and Eldritch Blast.


## V48 — D'Arcy Nerf
- Reduced D'Arcy's additional rent from GP 200 to GP 50 per Portal owned.
- Updated the Skill Library description, rent calculation, and rent history log to use GP 50 per Portal.


## V49 — D'Arcy Ownership Check & Avant Heim
- Fixed D'Arcy so the GP 50-per-Portal rent bonus applies only while the rent recipient actually owns at least one `darcy` Skill card.
- Added active Skill **Avant Heim**. The user selects one territory owned by another living player. The territory becomes neutral and its level resets.
- The former owner receives GP equal to 2× the territory's base purchase price from the Bank.
- The Skill user receives an additional 30% of that Bank compensation (30% × 2× base price).
- Avant Heim target options encode the target player's stable `roomPlayerId` plus the selected territory index; Host validates the owner and territory against its authoritative state.
- The target player's Dispel Magic can block Avant Heim before the territory is changed or compensation is paid.


## V50 — Perusahaan Air Rent Buff
- Increased Perusahaan Air's rent multiplier from GP 5 to GP 20 per territory owned by the player who lands there.
- Updated the actual rent calculation, property detail description/formula, and rent history log to consistently show GP 20.
- This change does not alter the separate Water Monopoly Skill card bonus.


## V51 — Invasion Multiplayer Target Fix
- Fixed Guest active Skill execution by validating the source player against the authoritative Host turn and Skill inventory before execution.
- Rebuilds target options on the Host for the exact requesting player and validates the selected Invasion territory against current ownership.
- If the Guest's exact selected territory is valid but absent from the Host's rebuilt dropdown, the Host adds that exact validated option instead of rejecting the Skill due to a stale/mismatched selector.
- Added the same authoritative target validation path for Expansion Permit, Darkin Ruin, Avant Heim, player-target Skills, and Neutralize to avoid stale dropdown values being mistaken for a different player/territory.
- Invalid or already-changed targets are rejected without consuming the Skill.


## V52 — Multiplayer Targeted Skill Dispatch
- Fixed Guest active Skill requests being stopped by a client-side turn-index check before reaching the Host.
- Targeted Skill commands are now sent to the Host after local ownership/hand checks; the Host/server remain authoritative for turn, player identity, card ownership, and target validity.
- Added explicit server-side validation that the acting player is alive, owns the selected Skill, and sends a string target.
- Applies to all active Skills sent through the shared `skill` command, including territory-targeting (Invasion, Expansion Permit, Territory Disruption, Darkin Ruin, Avant Heim) and player/token-targeting Skills (Sabotage, Darkin Blood Hunt, Eldritch Blast).
- Host execution continues to validate the selected target against the authoritative current game state before applying the effect; invalid targets do not consume cards.


## V53 — Targeted Skill Parser Fix
- Fixed `parseSkillSpaceTarget`: the regular expression incorrectly matched a literal backslash followed by `d`, instead of numeric territory indexes.
- Numeric territory targets such as Expansion Permit, Invasion, Darkin Ruin, Territory Disruption, and Avant Heim can now be parsed correctly.
- This parser is shared by all territory-targeting Skills, so the fix also addresses similar target failures across those cards.
- Preserved the V52 multiplayer request routing and Host-side ownership validation.


## V54 — Immediate Shared Skill Feedback
- Removed the Guest-facing “Skill dikirim ke Host, menunggu validasi...” notice.
- Guest Skill commands are sent silently; no waiting banner is displayed.
- The Host remains the authoritative executor to prevent duplicate effects and multiplayer desynchronization.
- After the Skill executes, `useSkill()` refreshes and broadcasts the updated shared game state; Skill activation visuals are broadcast to all connected players.
- This preserves synchronized ownership, GP, token movement, target effects, and Skill consumption for Host and every Guest.


## V55 — Avant Heim Multiplayer Root-Cause Fix
- Root cause found: `parseSkillSpaceTarget()` was declared `async`, so it returned a Promise instead of a numeric territory index.
- Avant Heim and the Host's multiplayer target validator both used its result synchronously without `await`. The Promise was therefore treated as a territory index, causing the Host to reject the selected target or the effect to fail.
- Changed the parser to a synchronous function because it performs only local string/number validation and does not need asynchronous work.
- This also repairs the same parser call sites used by Invasion, Expansion Permit, Darkin Ruin, and Territory Disruption.
- Kept the multiplayer Host-authoritative flow; the fix does not duplicate effects or bypass turn/ownership validation.


## V56 — Passive & Kingdom Power Rework
- **Eternal Human** is now passive: whenever its holder lands on a `Kesempatan` tile, they receive GP 30 from the Bank. The card is not consumed and no longer prevents bankruptcy at 0 GP.
- **Perusahaan Air** purchase price increased from GP 150 to GP 300. Its rent formula remains unchanged.
- **Blessed Isles Kingdom (Level 5)**: when its owner lands on Blessed Isles, they move to the nearest Chance-type tile and resolve that tile's normal effect.
- **Kashuri Kingdom (Level 5)**: grants immunity to both Pajak Kota and Pajak Mewah. The immunity is active only while Kashuri remains owned at Level 5.
- The new effects are part of the shared game state and execute through the same Host-authoritative game flow in online multiplayer.


## V57 — Forest Guardian, Cathedral Wayfinder & Board Economy
- Removed Negotiator and its one-use 10% rent reduction.
- Added **Forest Guardian** (passive): landing on Afata, Petresite, or Amazon transfers GP 10 per copy from the richest other player; stacks by card copies up to GP 1,000 per landing.
- Added **Cathedral Wayfinder** (passive): when landing on Katedral, choose the nearest Dana Umum, nearest Kesempatan, or remain at Katedral. Destination tile effects resolve normally.
- Updated Katedral's inspector description and details.
- Added Chance card **Misty Step**: choose forward 2 or backward 2 spaces; destination tile effects resolve. Moving forward across START grants the usual salary and Skill.
- Renamed **Kesatria Misterius** to **Tatapan Seox**: pay GP 200 and receive 2 random Skill cards.
- Added Dana Umum card **Perjalanan ke Shurima**: receive GP 500 and move to Shurima; passing START still grants normal salary, Skill, and bonuses.
- Kashuri base purchase price GP 20 and base rent GP 1; upgrade costs decrease automatically with the lower base price.
- Shurima base purchase price GP 500 and base rent GP 75; upgrade costs increase automatically with the higher base price.


## V58 — Kingdom Bonus Preview
- Every property inspector now displays its Kingdom Skill name and description immediately, even while the property is neutral or below Level 5.
- The description clearly states that the Kingdom bonus only becomes active when the territory reaches Level 5 and remains owned by that player.


## V59 — Kingdom Power Update
- **Nashramea (Level 5):** immunity to prison effects, including the board's Go To Jail tile.
- **Federation of the Free (Level 5):** whenever its owner passes START, they choose one other player to move to Federation of the Free.
- **Noxian (Level 5):** whenever another player lands on a property owned by a different player, the visitor pays an additional 200% of that property's calculated rent to the Noxian owner. Normal rent is still paid to the property's owner.
- **Shurima (Level 5):** Shurima rent multiplier increased to 5×.
- All four powers are active only while the corresponding territory remains owned at Level 5.


## V60 — Multiplayer Skill Snapshot Race Fix
- Fixed the exact Guest-side rejection shown when using Expansion Permit: the client previously required its local replicated `players[playerIndex].skills` to contain the card before sending the command. A delayed Host snapshot could make that local copy stale even while the UI still showed the card.
- Guest now checks player identity/alive status and sends the Skill command without trusting its potentially stale local hand.
- Server still authenticates the socket-to-room-player identity, validates the actor index/turn, and checks payload shape. It no longer rejects against the persisted room snapshot's potentially stale Skill hand.
- Host remains authoritative and checks that the live actor is alive, actually owns the Skill, and the selected target is still valid before calling `useSkill()`. This applies to Expansion Permit and all targeted Skill cards.
- The Skill is not consumed and no effect is applied if Host-side validation fails.


## V61 — Eldritch Blast Forced-Landing Popup Fix
- Fixed Host-side `popup-choice` validation. It previously required the card drawer to also equal the active turn index.
- Forced movement (such as Eldritch Blast) can make a different player land on Dana Umum/Kesempatan. That player is the popup controller even though the original attacker retains the active turn.
- Host now validates the pending card ID and the drawer's authenticated player index, without incorrectly requiring the drawer to own the active turn.
- Once the displaced player's card choice is applied, the shared popup closes and the original active player can continue and end their turn.


## V62 — Kingdom and Card Update
- Pochilin Level 5: when its owner passes START, the owner and one living opponent with the fewest territories each receive GP 100.
- Holly Light Level 5: when an opponent successfully pays rent there, the owner receives GP 100 from the bank; the player with the lowest cash receives up to GP 5 from every other living player.
- All four Portal purchase prices increased from GP 200 to GP 300. Portal rent formula remains unchanged.
- Added Dana Umum card **Berkah untuk Semua**: every living player receives GP 300 from the bank.
- Added active Skill **Royal Decree**: choose one owned city property; its rent becomes 5× for the rest of the game. Multiplayer target validation is handled by the Host.


## V63 — Kingdom Rebalance
- **Amazon — Penguasa Rimba (Level 5):** 30% discount on territory acquisition prices. Stacks additively with Intimidation Aura, with a combined 99% cap.
- **Federation of the Free — Negara Bisnis (Level 5):** rent income from all owned territories is increased by 40%.
- **Mivaley — Pertanian yang Makmur (Level 5):** landing on owned Mivaley grants GP 1,000 from the Bank, then lets its owner choose one other living player to receive GP 100 from the owner.
- **Nashramea — Kota Scam (Level 5):** rent on owned city properties gains GP 20; each Level 5 Kingdom property gains a further GP 100.
- **Redforest — Hutan Meditasi (Level 5):** reduces rent paid to other players by 20%; combines with other rent discounts up to 90%.
- **Siere — Kota Para Petualang (Level 5):** invasion costs receive an additional 50% discount, stacking additively with Warbringer up to 99%.
- Portal purchase prices remain GP 300 each (already set in V62).
- Royal Decree (active) is retained and its description clarifies that it permanently multiplies the selected owned city property's rent by 5×.


## V64 — Pochilin Rokkar & Exact START Skill Choice
- Pochilin Level 5 Kingdom power is now **Pemanggil Kaum Rokkar**: 30% discount on upgrade costs for all owned territories.
- The discounted upgrade cost is reflected consistently in the Upgrade button, territory inspector, and actual payment.
- Passing START continues to award GP 200 and one random Skill card as before.
- If a player ends their dice movement exactly on START, they additionally receive a shared pop-up with two distinct random Skill choices and may choose one. This is in addition to the normal pass-START reward.


## V65 — Skill Collection Deduplication
- The player's Skill & Card panel now displays one tile per unique Skill card.
- Duplicate copies are represented by a single **Koleksi ×N** count, e.g. ×2 or ×3.
- All copies remain in the player's actual inventory; active skill quantity and stacking mechanics are unchanged.


## V66 — Chance: Permintaan Wilayah
- Added a new Chance card, **Permintaan Wilayah**.
- The player chooses one territory owned by a living opponent who is tied for the highest number of territories.
- The selected territory transfers to the card user with its current level preserved. The previous owner loses it.
- Dispel Magic protection on the targeted owner blocks the transfer.


## V67 — Kenakalan Wabru & Shining The Greed
- Added passive Skill **Kenakalan Wabru**. When a player's token lands on a tile occupied by another living player, each Wabru holder among the players sharing that tile takes 5% of each other player's current cash.
- Added Chance card **Pengorbanan Shining The Greed**. The player may sacrifice all owned properties, portals, and utilities; all become neutral and the player receives 2× their combined base purchase prices from the bank.
- Both effects use the existing shared game-state and board-card resolution flow for multiplayer.


## V68 — Multiplayer Skill Targeting Reliability
- Guest Skill commands are no longer rejected by the server solely because the persisted room snapshot has a stale turn index.
- The Host remains authoritative and validates the live turn, sender identity, Skill ownership, and target before applying a Skill.
- Host now returns a visible notice if a remote Skill request arrives after the turn changed or the sender no longer owns the Skill.
- This keeps target selection and actual effects tied to the requesting player's stable room identity rather than trusting a stale snapshot.


## V69 — Player Trade & Debt Recovery
- Added player-to-player offers for owned territories or Skill cards with a custom GP price.
- The target player receives a shared accept/decline popup; accepted trades transfer the asset and GP.
- Players with negative GP are not immediately eliminated while they still own territories or Skill cards.
- A player with negative GP cannot roll again until trades bring their GP back to zero or above.
- Bankruptcy occurs once a player at or below zero GP has no territories and no Skill cards remaining.


## V70 — Property-Only Rent Buffs & Multiplayer Targeting Audit
- Percentage rent modifiers (Royal Revenue, Double Rent, kingdom rent discounts, Redforest and Celestial Aegis) now apply only to ordinary city properties.
- Portal rent remains governed by the portal formula and the explicit D'Arcy portal bonus; utility rent remains governed only by its utility formula.
- Skill activation now checks that a card and required target are selected before sending a multiplayer request, avoiding silent empty-target requests.
- Player-targeting skills use stable room player IDs; the Host validates target ownership and eligibility against the authoritative live state before applying the effect.
- Invalid remote targets are synchronized back to Guests with a visible explanation.


## V71 — Skill Updates
- Removed the Dispel Magic card and its target-protection behavior.
- D'Arcy now adds GP 20 to rent per Portal owned.
- Added Imperial Tariff: owned Ashari and Kashuri rent is multiplied by 5.
- Added Arif Joybringer: when tokens meet on the same space, the players exchange a percentage of their starting cash; each copy adds 3%, capped at 300%.
- Added Finna the Dragonborn: accepting another player's offer lets the recipient choose one owned city property to upgrade by one level for free.
- Added The Void Qi Blast: turns every Portal on the board neutral.
- Renamed Forest Guardian to Elgard Sylynor.
- Multiplayer skill requests continue to be validated by the Host against the current shared game state.


## V72 — Offline Start Fix
- Entering Main Offline explicitly clears stale multiplayer room/turn state and leaves any connected room.
- The player setup form regenerates player-name inputs when Offline mode is opened.
- Game start now validates setup fields and displays a readable error instead of silently failing if initialization encounters a problem.


## V73 — Offline Mode Independent of Server
- Main Offline is now routed through a standalone guarded handler, so it remains available while Socket.IO is connecting or unavailable.
- Selecting Offline disconnects the pending multiplayer socket, clears stale room/resume state, and opens local player setup immediately.
- Multiplayer connection attempts have a bounded timeout and show a clear status; they no longer make Offline mode wait for the server.
- The offline transition has a fallback UI path if the primary handler encounters a runtime error.


## V74 — Fix onlineRoom Initialization
- Moved multiplayer state declarations to the beginning of the application script, before game setup functions and any possible startup callbacks can reference them.
- This resolves the Temporal Dead Zone error: `Cannot access 'onlineRoom' before initialization`.
- Offline game start explicitly resets multiplayer state when local mode is selected.


## V75 — Pending Interaction State Initialization
- Fixed the second Temporal Dead Zone startup error involving `pendingBoardCard`.
- Moved `pendingBoardCard`, `pendingPortalMove`, `pendingPortalAction`, and `pendingFactionAction` declarations to the top of the main application script.
- Removed their later duplicate declarations so setup and rendering callbacks can safely access these variables.
- Frontend and server syntax checks pass.


## V76 — Full Pending-State Initialization Repair
- Audited the actual V75 archive and found the previous fix had not moved the declarations in the packaged `public/index.html`; `pendingBoardCard` and `pendingFactionAction` were still declared after startup/render functions.
- Moved all four pending interaction state variables to the beginning of the main game script: `pendingBoardCard`, `pendingPortalMove`, `pendingPortalAction`, and `pendingFactionAction`.
- Removed the late duplicate declaration of `pendingFactionAction`.
- Re-ran JavaScript syntax checks for the full frontend script and server; both pass.


## V77 — Trade Offer UI Entry Point
- Added the missing visible “Tawarkan ke Player” button to the in-game action panel.
- The button opens the existing trade modal for offering an owned territory or Skill card at a custom GP price.
- The recipient can accept or reject the offer using the existing response flow.
- The button is disabled before a game starts and enabled for the active live game.
- Frontend and server syntax checks pass.


## V78 — Trade Modal Input Contrast
- Changed text in the trade-offer modal's player, asset type, asset, and GP price fields to dark near-black.
- Set a warm light input background, dark dropdown option text, and visible placeholder text for readability.


## V79 — Board Card Popup and Tile Inspector Fix
- Removed refresh-time cleanup that discarded pending Dana Umum/Kesempatan cards whenever the popup had not yet painted. Pending interactions now clear only through explicit resolve/close handlers.
- Made the drawn-card popup explicitly visible and interactive when shown, and explicitly hidden when closed.
- Hardened board-tile click handling so clicking a tile reliably opens its information inspector.
- Preserved the full card decks and existing card effects.
- Frontend and server JavaScript syntax checks pass.


## V80 — Skill Archive, Teleport, and Trade Popup Fix
- Rebuilt the Skill Library renderer using DOM elements and textContent so the full card list is rendered safely and does not depend on HTML-string escaping.
- Added a visible empty-state message if card data is unavailable or search has no matches.
- Scroll of Teleportation now validates the owned destination, moves the card-drawing player, resolves the destination tile without opening a conflicting portal picker, and refreshes the board immediately.
- Incoming trade offers now open after a multiplayer state update reaches the recipient.
- Trade recipient detection accepts either the stable player ID or the player's current online index, avoiding missed prompts when ID mappings differ.
- Frontend and server JavaScript syntax checks pass.


## V81 — Portal Multiplayer Destination Fix
- Fixed a stale-snapshot race in the Socket.IO server: Portal destination clicks are no longer rejected because `room.state.pendingPortalAction` or `room.state.turn` has not caught up with the live Host state.
- The server now validates the Portal command's basic payload and relays it to the Host.
- The Host remains authoritative and validates the live pending action ID, player index/current turn, and destination index before moving the token.
- This keeps destination ownership and turn validation on the authoritative game state while avoiding premature rejection of Guest clicks.
- Server and frontend JavaScript syntax checks pass.

- Portal travel now commits and broadcasts the token's destination immediately before playing the portal animation, rather than waiting for the animation to finish.


## V82 — Card Deck and Skill Rendering Fix
- Removed the refresh-time cleanup that could erase pending Dana Umum/Kesempatan card choices before their popup was rendered, especially during multiplayer state hydration.
- Multiplayer state hydration now renders the pending board-card popup before refreshing the rest of the interface.
- Rebuilt Library Skill rendering with DOM APIs and explicit empty/error states.
- Hardened random Skill draws so player skill inventories are initialized safely and an empty Skill deck is reported rather than silently failing.
- Hardened the player Skill hand against missing skill arrays in incoming state.
- Board tile clicks now explicitly open the tile inspector; Dana Umum and Kesempatan inspectors show deck size and list all card names.
- Verified deck data: 32 Skill cards, 19 Dana Umum cards, and 17 Kesempatan cards.
- Frontend and server JavaScript syntax checks pass.


## V83 — Critical JavaScript Runtime + Card System Repair
- Root cause found in the main browser script: a stray standalone `async` token immediately before `function openTradeOffer()` executed as an expression and threw `ReferenceError: async is not defined`.
- That runtime exception stopped the remainder of the main script from executing. As a result, the `SKILLS`, `COMMUNITY_CARDS`, and `CHANCE_CARDS` data declarations were never initialized; the Skill Library stayed empty and card landing/draw logic could not work.
- Removed the stray token and verified the complete page initializes without browser runtime errors.
- Hardened Skill Library rendering and Skill inventory handling.
- Removed refresh-time cleanup that could discard a pending card/faction/portal choice before its popup was painted.
- Improved Dana Umum and Kesempatan tile descriptions to show deck size and explain automatic card draw on landing.
- Verified in a headless Chromium browser: 32 Skill cards render; passive filter works; Dana Umum and Kesempatan each open the correct popup; passing START grants one Skill; a simple Dana Umum card resolves; a random-Skill Kesempatan card adds a Skill.
- JavaScript syntax checks pass for every script block and server.js.


## V84 — Trade State Initialization Fix
- Fixed the startup error `pendingTradeOffer is not defined`.
- Added the missing global `pendingTradeOffer` state declaration alongside the other pending interaction states.
- Explicitly resets any stale trade offer when a new game starts.
- The trade offer state remains included in Host state broadcasts and Guest state restoration.
- Verified game startup and the trade offer/response flow in a headless browser.

- Also hardened trade recipient resolution: offline games now display the incoming offer, and empty player IDs no longer incorrectly resolve to the first player. Trade transfer falls back to the correct player indices when stable online IDs are absent.


## V85 — Multiplayer Trade Recipient Popup
- Root cause: the Host broadcast `pendingTradeOffer` in shared game state, but the Guest's `game-state` handler refreshed the board without calling `showTradeIncoming()`. Therefore the target Guest never saw the accept/reject modal.
- Guest now checks the synchronized pending offer after each Host state update and opens the incoming offer modal only when the stable target player ID (or fallback player index) matches the local Guest.
- Reconnect/restore flow also reopens a pending offer for its intended recipient.
- Added validation for malformed player/price state before accepting an offer.
- Offer acceptance still transfers the territory/Skill and GP through the Host-authoritative trade response flow.

- Incoming offer buttons are explicitly labeled **Setujui** and **Tolak**.


## V86 — Debt, Asset Offers, and Bankruptcy Rules
- A player whose GP reaches zero or below is not immediately eliminated while they still own territories or Skill cards.
- Their cash balance remains zero/negative; dice rolling is locked until their GP becomes positive.
- The Trade button remains available during their turn so they can offer owned territories or Skill cards to another player for a custom GP price.
- On acceptance, the buyer pays the agreed price and the seller receives it. The seller may make further offers if still in debt.
- If the seller remains at zero/negative GP after selling their final territory and Skill card, they are declared bankrupt and eliminated.
- Unpaid rent is deducted into a negative balance before the debt handler runs. Other existing cost effects retain their own deductions.
- Tribute transfers no longer accidentally charge a player who already has negative GP.

- The intended recipient's trade response is authorized as a modal action even when it is not their turn, so Guest 1 can accept/reject a Host offer immediately.


## V87 — Trade Asset Targeting Fix
- Trade offers now include the canonical territory name as well as the UI index.
- The Host resolves the territory by its canonical name and verifies that the offering player owns that exact territory before creating the offer.
- Acceptance resolves and validates the same canonical territory again before transferring it. It no longer relies on a potentially stale client-side index or falls back to a different player's array index when stable room IDs are present.
- Offer IDs are unique per offer to prevent accidental response collisions.


## V88 — Shining The Greed Refund Update
- Pengorbanan Shining The Greed now destroys all owned properties, portals/rail tiles, and utilities.
- The bank refund is 2× the sum of each asset's base purchase price plus the standard cumulative upgrade costs for its current level.
- The card preview displays the refund calculation before the player confirms.
- All surrendered assets become neutral and their upgrade levels are cleared.
- Note: the game does not retain historical per-tile upgrade payment records, so upgrade refunds are calculated from the current level using the standard upgrade-cost schedule; past discounts are not reconstructed.


## V89 — Kingdom & Card Update
- Shurima Level 5 kingdom power multiplies rent on all owned ordinary property tiles by 5×; portals and utilities are excluded.
- Tavern Party now charges GP 200 as compensation for damage to property and destruction of Tavern Guild.
- Penjaga Dunia Anomalus now charges the opponent with the most owned territories GP 100 per territory when its color-set power triggers.
- Added Chance cards: Oath of Sacrifice, Jalan Menuju Shushina City Council, and Pertukaran Kehancuran.
- Added passive Iron Mountain Dividend: gain GP 30 each time you stop at Iron Mountain.
- Bardic Inspiration (formerly Bonus Lintasan) grants GP 10 per card when passing START, stacking to GP 100.
- Celestial Blessing grants GP 100 when stopping exactly on START, then asks the owner to reset one owned property to Level 1.
- Sabotage is renamed Hold Person.
- Aca de door now grants GP 100 when passing Holy Light.
- Awas ada Paper now takes 10% of each opponent's cash.


## V90 — World Event System

- Event dunia dipilih secara acak saat permainan dimulai.
- Event berganti setiap 3 giliran pemain yang selesai; event yang sama tidak akan muncul dua kali berturut-turut.
- **Era Golden Age:** sewa wilayah biasa naik 40% dan biaya menguasai wilayah turun 20%.
- **Era Krisis Ekonomi:** melewati START hanya memberi GP 1 tanpa Skill Card; biaya menguasai wilayah menjadi 2× harga normal.
- **Era Kemajuan Sihir:** melewati Shushina Council memberi 1 Skill Card; sewa Shushina menjadi 10× dan biaya upgrade Shushina mendapat diskon 90%.
- **Musim Pertanian:** berhenti di Shushina Council, Mivaley, atau Blessed Isles memberi GP 100.
- Event aktif dan penghitung pergantian ikut tersimpan dalam snapshot multiplayer agar Host dan Guest melihat aturan yang sama.

Catatan: pemeriksaan yang dilakukan mencakup validasi sintaks JavaScript frontend dan server, bukan pengujian integrasi multiplayer penuh di browser.


## V92 – World Event Tile Details
- Tile inspector now displays the active World Event and its effect on the selected tile.
- Territory inspector shows event-adjusted purchase price, current rent, and next upgrade cost.
- Rent preview applies active event multipliers even before a property is owned.
- Shushina Council shows the 10× rent and 90% upgrade discount during Era Kemajuan Sihir.


## V93 – Skill & Territory Modifier Inspector
- Territory details list active owner Skill cards and Kingdom powers that modify rent or upgrade costs.
- Current player's rent-payment discounts and Noxian surcharge are explained when relevant.
- Purchase discounts from Intimidation Aura, Amazon, and Persuasion Critical are shown for unowned property.
- Rent preview now includes Royal Revenue, Double Rent, D'Arcy, and owner Kingdom modifiers, in addition to World Events.


## V94 – World Event Rotation & Announcement
- World Events now rotate every 5 completed player turns.
- A prominent centered announcement popup appears when the active event changes, with event name, description, and acknowledgement button.
- The initial random event is also announced at game start.
- The countdown on the board reflects the 5-turn rotation interval.


## V95 – Guest Request Offer
- Added a Guest-only “Minta Penawaran” button beside “Tawarkan ke Player”.
- Guest can request a Host-owned territory or Skill card and specify a GP price.
- Host receives a request modal and can approve or decline.
- Approval creates a normal trade offer from Host to Guest; Guest must still accept or reject it.
- Request state is synchronized through the Host-authoritative multiplayer snapshot and player-command flow.


## V96 – Trade Offer Popup Fix
- Trade offer recipient matching now checks both stable room player ID and player index, preventing missed popups when a replicated player ID is temporarily unavailable.
- Guest clients reopen the incoming trade offer modal after applying the Host state snapshot.
- Pending offers are kept visible across state refreshes and restored sessions.


## V97 – Additional World Events
- Added Era Peperangan, Era Pemancingan, Era Pembangunan, Era Panen Padi, Era Kiamat Shubnigurath, Era Anomalus, and Era Kekeringan.
- Integrated their effects into invasion pricing/rewards, Chance draws, rent, upgrade costs, START passage, and landing resolution.


## V98 — Additional Skill Cards
- **Action Dash (Aktif):** sebelum roll, jaminan hasil dadu total 12 pada lemparan berikutnya.
- **Ultimatum Denator (Aktif):** bayar GP 50 untuk menghancurkan 2 kartu Skill acak milik pemain pilihan (target harus memiliki minimal 2 kartu).
- **Glyph of Warding (Aktif):** tandai wilayah tempat token berdiri; pemain lain yang berhenti di sana kehilangan 30% uang tunainya kepada pemasang Glyph. Glyph hilang setelah terpicu. Penanda `Glyph by <nama>` tampil di petak dan detail wilayah.
- **Religion Together (Aktif):** semua pemain berjalan menuju Katedral. Bonus START dan bonus melewati Shushina Council tetap dihitung selama perjalanan.
- Sinkronisasi Host/Guest mencakup status Glyph of Warding.


## V100 — Minta Penawaran untuk Semua Player
- Tombol **Minta Penawaran** kini tampil untuk Host dan seluruh Guest di room online.
- Peminta dapat memilih pemain tujuan, lalu memilih wilayah atau kartu Skill yang dimiliki pemain tersebut.
- Permintaan ditampilkan kepada pemilik aset, siapa pun perannya (Host maupun Guest).
- Pemilik aset dapat menyetujui atau menolak. Jika disetujui, peminta menerima penawaran transaksi resmi untuk diterima atau ditolak.
- Host tetap menjadi pihak yang memvalidasi dan menjalankan perubahan state multiplayer.


## V101 — Trade Portal/Utilities, Chance Card & Skill
- Perbaikan transaksi wilayah: Portal (rail), Perusahaan Air, dan Industri Federation (utility) kini dapat ditawarkan dan dipindahkan melalui penawaran biasa, selain wilayah kota.
- Kartu Kesempatan **Jalan Menuju Shushina City Council** dihapus dan diganti **Jalan ke Kerajaan Terdekat**.
- Kartu baru bergerak ke Kerajaan (Level 5) terdekat milik pemain. Jika belum memiliki Kerajaan, pemain bergerak ke Katedral.
- Perjalanan menggunakan pergerakan standar sehingga bonus START dan bonus lintasan lainnya tetap diproses saat melewati START.
- Skill Aktif baru **Permen dan Cambuk**: hancurkan satu wilayah kota milik sendiri, lalu jadikan satu wilayah kota milik sendiri yang lain sebagai Kerajaan (Level 5).


## V102 — AFK Auto Turn
- Jika pemain tidak melakukan input selama 60 detik pada gilirannya, dadu akan dilempar otomatis.
- Jika berhenti di Dana Umum atau Kesempatan, sistem memilih salah satu opsi kartu secara acak. Jika tidak ada opsi aktif, kartu ditutup otomatis.
- Setelah efek kartu dan animasi pergerakan selesai, giliran otomatis diakhiri.
- Pemain AFK tidak membeli aset baru secara otomatis.
- Pada multiplayer, otomatisasi hanya berjalan di perangkat pemain yang sedang mendapat giliran; Host tidak mengambil alih giliran Guest.
