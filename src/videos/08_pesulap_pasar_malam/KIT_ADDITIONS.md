# KIT ADDITIONS — Topi Pesulap Pasar Malam (stok #4, 9 Des 2026)

Semua tambahan mengikuti gaya kit (kecuali bila dicatat). Suara DITUNDA atas perintah L — `AUDIO = {voice: null, bed: null}`.

## 1. Prop story-local baru (di `set.tsx`, bukan kit bersama)

Dunia: `KampungWorld` (warung "PASAR MALAM", bengkel "LAPAK BUAH" bg `#2f6f73`) + prop pasar malam di atasnya. Tidak ada file kit bersama yang diubah — semua prop baru story-local supaya pasar malam tidak mencemari kit kampung/SPBU.

- **`MagicTableProp`** — meja sulap ungu `#5b3a8c` + taplak + papan "SULAP MAGEE" (teks kuning, terbaca dari kamera selatan). Solid `'magic table'` x -24.8..-23.2, y 0..0.95, z 3.2..4.0.
- **`MagicHatProp`** — topi sulap HERO: brim r 0,28 + mahkota tinggi 0,34 m + pita ungu + gesper emas, di (-24, 0.98, 3.55). Kilau = pointLight oranye + glow sprite menghadap kamera, opacity = `hatGlow` (0..1, naik 0→1 dalam 12 frame setelah kata reveal, turun setelah 40 frame). Penutup disc saat `hatClosed` (end: Magee menutup topi).
- **`CoinProp`** — koin emas (cylinder + tepi) di (-23.55, 0.99, 3.45), scale = `coinOut` (pop-in 8 frame saat kata "keluar"). Teks dunia: tidak ada (koin polos, kilau cukup).
- **`EarringProp`** — anting emas (torus + manik merah) di (-24.45, 0.99, 3.45), scale = `earringOut` (pop-in 8 frame saat kata "Keluar").
- **`WandProp`** — tongkat sulap tergeletak di meja (ujung putih).
- **`GiftSack`** — karung hadiah cokelat (ikat tali) di (-25.9, 2.4) + 2 di Z4 belakang lapak.
- **`FoodCartProp`** — gerobak sate Z2 di (-8, 4.5): atap garis merah-putih, papan "SATE AYAM 10K", tusuk sate, uap statis (3 elips putih transparan), pointLight hangat. Solid `'food cart'` x -9.0..-7.0, y 0..1.5, z 3.9..5.1.
- **`FruitCrateProp`** — peti apel (bola merah) + jeruk (bola oranye) di (-5, 4.2). Solid `'fruit crate'`.
- **`JarStallProp`** — meja + 3 toples kaca + papan "KACANG 5K" di (-1, 4.5).
- **`StringLights`** — 2 tiang di (-14, 7.5) dan (-2, 7.5) + kabel melengkung (kurva kuadrat) + 8 bohlam warna (kuning/merah/hijau/biru, pointLight hangat di 2 ujung).
- **`BackCratesProp`** — Z4: peti kayu + topi cadangan (miniatur topi sulap) + karung + tiang lampu tunggal. Solid `'crates'`, `'sacks'`.
- **`SeatCrateProp`** — peti duduk Magee di (-22.7, 2.9). TIDAK didaftarkan di solids (pola Kopi: kursi/peti tempat orang duduk tidak didaftarkan — checker mengira orang menembus kursi).
- **`RugProp`** — karpet merah di depan meja (-24, 0.02, 5.2).

## 2. Karakter — TIDAK ADA yang baru

Magee, shopper, youngwoman, youngman, oldman + figuran shopper2/nurse/preacher — semua dari bank 20 karakter + LOOKS kit. Catatan: LOOKS kit `magee` adalah fedora cokelat + setelan cokelat + kacamata + kumis (BUKAN jubah ungu + topi tinggi seperti sketsa konsep awal) — identitas pesulap dibawa prop topi/tongkat/meja, bukan kostum baru. Jangan "memperbaiki" kostum magee menjadi jubah ungu; itu menyimpang dari kit.

## 3. Aksi — TIDAK ADA yang baru

- Aksi `magicReveal` TIDAK diperlukan: `present` + `eureka` sudah cukup untuk momen sulap (dipakai di tokoh F4/F5, penjelasan F24).
- Aksi "menggigit koin" TIDAK ADA di rig: korban1 diganti lean-in (`think`) + ekspresi kaget/bingung. Jangan menambah aksi gigit tanpa mengubah rig.

## 4. Pola kamera baru (hasil debug gates — BACA sebelum memakai ulang)

### 4a. Magee di balik meja: jangan tembak dari selatan rendah
Meja sulap (0,95 m) berada di SELATAN Magee. Kamera dari selatan (az ~0-25, el <= 5) berada di y ~0,6-0,8 — DI BAWAH atas meja — sehingga garis pandang ke wajah MENEMBUS meja (OCCL, awalnya 204 frame). Solusi yang terbukti:
- Tembak dari SISI TIMUR az 70 (F4): garis pandang lewat 0,7 m di timur meja. Catatan: az 55 saja TIDAK cukup — sinar ke pipi barat masih menyerempet sudut meja (28 frame tersisa).
- Atau az 55 (F23) — cukup karena jarak kamera dan sudutnya berbeda, tetapi periksa dengan gates.
- Atau naikkan el (F25 el 8 — kamera y 1,42, garis pandang melompati meja).
- Jangan pernah pakai az ~0-25 + el <= 5 untuk orang di balik meja.

### 4b. Cut ke subjek jauh: smooth 0 + track 2
`camAt` merata-rata posisi kamera ±5 frame. Di cut ke subjek JAUH (anting 16 m, oldman 14 m, zona lain), kamera hasil blend menunjuk ke ruang kosong dan subjek ter-CROP (korban21/23, bukti1). Aturan:
- Key di ujung cut jauh memakai `smooth: 0` (tanpa blend antar key).
- Key SUMBER juga memakai `track: 2` (jendela smoothing anchor ±2/30 dtk supaya tidak menyeberangi cut).
- Berlaku untuk pasangan F11/F12, F13/F14, F15/F16, F17/F18, F19/F20, F21/F22, F22/F23, F23/F24.
- Cut ke subjek DEKAT (koin 0,5 m dari Magee) tidak perlu — blend-nya tidak berbahaya.

### 4c. Teleport harus TEPAT pada cut (bukan di tengah take)
Teleport Magee Z2→Z1 di temu: trigger stage HARUS kata "menyiapkan" (= awal F22, CU topi), BUKAN "Lalu" (2 kata lebih awal, masih di tengah F21). Bila teleport terjadi di tengah take, smoothing anchor (track 10) menarik kamera melintasi pasar 66 frame (CROP temu1 x66 + OCCL + SIZE). F21 (sumber) juga diberi smooth: 0 + track: 2; F22 sudah smooth: 0 + track: 2 (pola Kopi).

### 4d. Orang di samping kamera: proyeksi "membungkus"
Orang yang berdiri BESIDE kamera (di samping kamera, komponen forward ~0, jarak ~1,5 m) membuat proyeksinya "membungkus" — checker menganggapnya menutupi wajah subjek (OCCL/FGBLOCK), meski secara visual ia di luar frame. Dua kasus di video ini:
- Shopper di tokoh (-22.3, 5.0) menutupi Magee 17 frame → dipindah ke (-20.5, 5.2), DI BELAKANG kamera F4 (dot < 0,2, checker mengabaikan).
- Youngman/shopper di end (z 5.0-5.4) menutupi Magee di 3 frame akhir F28 → busur end dirapatkan ke z 4.4-4.7 (0,8-1,1 m DI DEPAN kamera F27/F28).
- Aturan: penonton harus DI BELAKANG kamera atau >= 0,8 m DI DEPAN kamera — jangan pernah tepat di samping kamera.

### 4e. Over-shoulder MCU fov 30 (pola Kopi F9)
F18: subjek magee, pengamat youngman ~1,8 m dari Magee (di (-25.7, 3.3), az -68 dari Magee), kamera az -80 fov 30 → youngman ~17° off-axis, sepotong kepala di tepi frame. Titik akhir jalan merangkak youngman (-29.5, 5.2) → (-25.7, 3.3) dihitung dari geometri ini, BUKAN dari perkiraan. Verifikasi dengan still; sesuaikan ±10° bila perlu.

### 4f. ECU prop: rect mencakup prop UTUH + konteks
Rect ECU topi [0,35, 0,3, 0,35] mencakup topi utuh + konteks meja (pola Kopi — rect tepat sebesar prop membuat kamera terlalu dekat dan prop jadi dinding blur). ECU F3 az 70 dan CU bukti F24 az 120 dipilih supaya Magee berada DI LUAR frame (30°/25° off-axis) — wajahnya tidak terpotong di tepi frame (EDGE) selama ECU/CU prop.

### 4g. EWS orang berjalan (fov 22)
F17: EWS youngman merangkak, fov 22, az 30, el 8, kamera ~6 m. Pola Keranjang (EWS over-shoulder fov 22). Berfungsi juga untuk subjek BERGERAK (walkP) — kamera mengikuti tanpa smoothing berlebih (smooth: 0).

### 4h. Kilas balik dalam satu beat
Temu: TOD `workshop` (malam) → `day` (kilas balik) → `workshop` (penjelasan). TOD berubah tepat pada cut F19→F20 dan F22→F23 (pola Kopi: kilas balik = TOD beda + zona beda + staging beda di tengah beat).

## 5. Zona (identitas visual sendiri — pelajaran Keranjang v3)

| Zona | Cahaya | Warna dominan | Prop khas | Beat |
|---|---|---|---|---|
| Z1 lapak sulap | lampu gantung hangat + ungu | ungu + oranye | meja sulap, topi, tongkat, karung, papan SULAP MAGEE | hook, tokoh, korban1, bukti, penjelasan, end |
| Z2 lorong makanan | lampu gerobak kuning | kuning + cokelat | gerobak sate, peti buah, toples kacang | temu (kilas balik) |
| Z3 kerumunan | biru malam + string light warna | biru + merah | lapak-lapak, string light, kerumunan | korban2 |
| Z4 belakang lapak | gelap, 1 lampu | cokelat gelap + oranye | peti, karung, topi cadangan | selidik |

Perubahan waktu (REV v2 — TOD `workshop` diganti `golden` untuk beat malam: `LOOK_SKY.workshop = LOOK_SKY.day` dan `SKY_V5` dipakai untuk SEMUA TOD, jadi langit `workshop` tetap biru siang + cahaya dingin `#c3d6ec` — beat "malam" terbaca SIANG di still v1. `golden` adalah tampilan senja/malam terhangat engine: cahaya `#f2c6a8` + lampu pasar): golden (senja, hook–korban1) → golden (malam, korban2–selidik) → day (kilas balik, temu) → golden (malam, penjelasan–end). Pindah zona 6x.

**Batas engine (bukan kesalahan staging):** langit tetap biru terang + awan elips di SEMUA TOD (`SKY_V5` sama untuk day/golden/workshop). "Malam" hanya dibaca dari lampu (string light + lampu lapak menyala) + tone hangat golden + narasi — bukan langit gelap. WS/EWS lebar (f0415, f0800) masih menampakkan langit biru ~35–45% frame. Jangan coba "memperbaiki" dengan mengganti TOD ke `workshop` — itu justru lebih siang.

## 6. Cek 9 cacat Keranjang v2 (diterapkan sejak awal)

1. Frame terisi: lapak + kerumunan + prop di tiap shot; WS hook memakai grup 3 orang + string light + lapak latar.
2. Caption tidak menutupi topi/wajah/prop kunci: ECU topi/koin/anting memakai az yang menjauhkan wajah dari pita caption; staging menjaga pita 65-78% tinggi frame.
3. Wajah terlihat tiap beat: tidak ada beat penuh dari belakang (youngman merangkak hanya F17 EWS, wajahnya terlihat di F19 CU).
4. Teks dunia terbaca benar: papan "PASAR MALAM", "SULAP MAGEE", "SATE AYAM 10K", "KACANG 5K" — semua menghadap kamera selatan; tidak ada teks terbalik.
5. Prop tidak copy-paste: label papan beda-beda; bohlam string light 4 warna; peti/karung bervariasi.
6. Pose bervariasi: present/eureka/bounce/shrug/think/lookSide/point/proud/idle — tidak ada pose yang sama 3 shot berturut-turut.
7. Cahaya kontras: pointLight hangat per lapak vs biru malam (TOD workshop); MOOD dokumentasi 0,35→0,6→0,3→0,55→0,4.
8. Set terbaca sebagai pasar malam: papan PASAR MALAM + lapak + gerobak + string light + kerumunan — bukan gudang kayu.
9. Zona terasa beda: lihat tabel §5 (beda cahaya + warna + prop khas per zona).

## 7. Verifikasi (9 Des 2026)

- `npx tsc --noEmit -p src/videos/08_pesulap_pasar_malam/tsconfig.json`: BERSIH, 0 error.
- Gates: **PASS hard=0 waived=0 warnings=24** (semua warning lunak EDGE selidik: selidik0 x18 f802–836 wajah Magee terpotong tepi frame selama EWS az 90; selidik1 x6 f878–888 wajah youngman terpotong tepi selama over-shoulder — EXPECTED untuk over-shoulder, seperti Keranjang v2/Kopi).
- Riwayat gates: FAIL pertama hard=354 (OCCL meja 204 + teleport 66 + CROP blend + OCCL end 54 + CAMFACE/FGBLOCK end); FAIL kedua hard=32 (OCCL meja 28 + OCCL/FGBLOCK end 2+2); PASS ketiga hard=0 (v1); PASS hard=0 warnings=24 (v2 + v3 — warning EDGE selidik muncul setelah F17 az 30 → 90).
- Test render 30 frame + still: lihat laporan build (parent agent).

## 8. Revisi v2 + v3 (9 Des 2026, setelah Al membaca sendiri 17 still v1 + 14 still v2)

### v2 (9 perbaikan, dari still v1)
- **(A) F26 FS end az 18 → -15** — tiang listrik (x -20, z 12,6) membelah frame v1; dari barat daya tiang 33° off-axis, keluar frame. Still f1520 v2: tiang hilang, papan PASAR MALAM utuh, 5 tokoh terlihat.
- **(B) F18 over-shoulder "Magee" → "tidak"** (F18 = "Magee tidak pernah", ~1,5 dtk; v1 hanya 0,7 dtk) + F18/F17 `track: 2`. Still f0875 v2: over-shoulder benar (youngman blur di kanan, Magee tajam di tengah).
- **(C) F23 MCU penjelasan el 5 → 12** — meja tidak lagi jadi dinding ungu.
- **(D) F17 EWS selidik az 30 → 90** + aksi jalan youngman `lookSide` → `tiredWalk` (membungkuk = menyelinap) + seq kedua selidik digeser ke "menyentuh". Still f0800 v2: peti + meja + lapak jadi latar, youngman membungkuk dengan keringat.
- **(E) F12 ECU anting az 45 → 135** (topi di belakang anting) + rect anting [0,18, 0,1, 0,18] → [0,12, 0,08, 0,12]. Still f0515 v2: anting ~40% lebar frame, brim topi hilang dari foreground.
- **(F) SeatCrateProp [1,0, 0,5, 0,8] → [0,55, 0,5, 0,45]** — tinggi tetap 0,5 m agar pinggul Magee duduk pas.
- **(G) TOD beat malam `workshop` → `golden`** (lihat §5).
- **(H) GiftSack sphere r 0,32 → 0,2 m**, dipipihkan (v1: bola cokelat raksasa).
- **(I) Framing kunci min ~1,2 dtk:** F1 hook "topi" → "pesulap" (F1 WS = "Setiap malam, topi", ~1,1 dtk); F21 temu "mendengarkan" → "bergumam" (F20 = "Ternyata seharian mendengarkan", ~1,1 dtk); F24 penjelasan `dur` 0,75 → 3,0 (dolly lambat untuk hold 4,8 dtk).
- **DIBATALKAN:** "Magee melangkah ke samping meja (-22.5, 3.5)" — gates FAIL hard=28 (FGBLOCK 23f + CAMFACE, ia mendarat 0,75 m dari kamera F24). Magee tetap di balik meja (-24, 2,6).

### v3 (dari still v2 — 2 cacat timing + 2 cacat framing prop)
- **Tokoh di-rebalance (F4/F5/F6):** F5 (ECU koin) TERNYATA mulai di "keluar" (kata ke-9, 8,55 dtk), BUKAN "Untuk" — dan F6 (MCU shopper, "emas.") hanya 0,7 dtk. Keduanya flash. F6 DIHAPUS (reaksi shopper sudah ada di korban1 F7); F4b CU Magee (punch-in, az sama 70) ditambah di "Untuk" — F4 = 1,88 dtk, F4b = 1,66 dtk, F5 (ECU koin) = 1,44 dtk penuh (whip 0,6 dtk + hold 0,84 dtk). Jumlah framing tetap 28.
- **SeatCrateProp disembunyikan di luar beat end** (`set.tsx`: `{f >= SHOT_REAL.end && <SeatCrateProp />}`) — v2 f0200: peti 0,55 m masih ~58% lebar frame di F4/F5 karena hanya 2,09 m dari kamera (fov horizontal MS ~25,6° di 9:16). Mengecilkan saja tidak cukup; peti hanya dibutuhkan saat Magee duduk di end.
- **CU koin (F8) el 12 → 25 + rect koin [0,25, 0,12, 0,25] → [0,15, 0,08, 0,15]** — v2 f0360: kamera rendah dan sisi meja (1,6 m) memenuhi frame, koin hanya ~2% frame. el 25 menunduk ke permukaan meja.
- **CU bukti (F16) el 15 → 30, (F24) el 8 → 25 + rect bukti [0,55, 0,12, 0,2] → [0,45, 0,25, 0,2]** — v2 f0742: kamera rendah membuat meja menutupi prop (prop di atas meja terlihat dari samping, hampir edge-on); el tinggi menunduk ke permukaan meja supaya topi+koin+anting terbaca. Setengah-tinggi 0,25 menutupi mahkota topi (0,34 m).
- **Aturan baru (pelajaran v3):** CU/ECU prop DI ATAS MEJA harus memakai el TINGGI (≥25°) — kamera rendah melihat prop dari samping (edge-on) dan sisi meja mendominasi frame. Rect prop kecil (koin/anting) harus rapat; rect lebar (bukti, 0,9 m) memundurkan kamera ~2,8 m.

### v4 (bug konstanta waktu + verifikasi F16)
- **BUG: `SHOT_REAL` vs `SHOT_START`.** v3 memakai `f >= SHOT_REAL.end` untuk menyembunyikan peti — tapi `SHOT_REAL` dalam DETIK (end=49,17) sedangkan `f` dalam FRAME, sehingga `f >= 49,17` selalu benar dan peti tetap muncul di f0200 v3. Perbaiki ke `SHOT_START.end` (frame, end=1475). Verifikasi v4: peti HILANG di f0200/f0750/f1200, MUNCUL di f1640 (end). **Aturan: `f` (frame) hanya boleh dibandingkan dengan `SHOT_START` (frame); `SHOT_REAL` (detik) hanya untuk `K()`/`T()`/`clock`.**
- **F16 (CU bukti) terverifikasi di tengah hold (f750), BUKAN di f742.** f742 v3 (tepat di akhir dolly) masih menangkap transisi (meja dari samping, prop tidak terlihat); f750 v4 (tengah hold, el 30) menunjukkan topi+koin+tongkat+papan SULAP MAGEE terbaca jelas di atas meja. **Aturan: still verifikasi HARUS di tengah hold, bukan di dekat cut/te dolly** (pelajaran yang sama dari v1: f0255/f0345 menangkap transisi).
- **F8 (ECU koin) — dolly + el 25 TIDAK cukup.** v3 f0360 (ECU + dolly + el 25 + rect rapat): koin tetap ~8% frame. v4 f0360 (ECU + whip + az 30 + el 10, disamakan dengan F5): f360 masih mid-whip (koin kecil); f370 (setelah whip, tengah hold) koin ~45% frame, tajam. **Aturan: untuk ECU prop kecil, pakai `whip` (pola F5) — dolly tidak membawa kamera sedekat whip. Dan still ECU-whip HARUS diambil setelah `te` (akhir whip), bukan di tengah ayunan.**
- **F24 (CU bukti, el 25) terverifikasi (f1323 v3):** topi besar + koin + anting terbaca di atas meja. El 25 untuk CU bukti dari az 120 bekerja (berbeda dengan F16 az 0 yang butuh el 30).
- **F23 (MCU penjelasan, el 12) terverifikasi (f1200 v4):** Magee terlihat penuh di balik meja (meja jadi permukaan bawah frame, bukan dinding); peti hilang dari latar.

### Cacat v2 yang DITERIMA (bukan diperbaiki — batas engine / minor)
- Langit biru siang di WS/EWS lebar (f0415, f0800): batas `SKY_V5` (lihat §5).
- FS end (f1520): ~40% bawah masih trotoar kosong (foreground sidewalk 12 m). Rug merah memecahnya sebagian. Menerima — FS wide di engine ini selalu punya foreground datar.
- Caption menutupi kaki youngman di EWS selidik (f0800 "dari balik"): pita 70% = tinggi kaki subjek. Minor — tidak menutupi wajah/prop.
- MCU end (f1640): peti duduk masih ~35% frame bawah, tapi kini jelas sebagai kursi (Magee duduk di atasnya, pose `think`). Menerima.

### v6 (koreksi tonton ulang ref02/05/06, 9 Des 2026 — 6 poin yang membedakan referensi dengan video Al)
Parent menonton ulang sheet ref02 (guci naga emas), ref05 (SPBU), ref06 (kolam nila + timbangan) dan menemukan pola referensi yang belum ada di video Al:
1. **KEPADATAN** — tiap frame referensi PENUH (depan-tengah-belakang ada isi: pompa + display angka + motor + papan BAKSO/BENGKEL MOTOR + pohon + marka jalan). Video Al banyak area kosong (lantai, langit, dinding polos).
2. **WAJAH BESAR** — wajah referensi sering 1/3–1/2 frame (CU/MCU), ekspresi langsung terbaca. Video Al kebanyakan MS/WS sehingga wajah kecil.
3. **PROP DETAIL DAN INFORMATIF** — prop referensi punya angka/detail terbaca (display "66.200 / 6,62", nota "Rp200.000" merah besar, timbangan kg 0–15 dengan jarum, guci kepala naga emas).
4. **CAHAYA KONTRAS** — referensi punya bayangan panjang + arah cahaya jelas + kontras terang-gelap. Video Al terang merata dan datar.
5. **LOMPATAN SKALA BERANI** — referensi loncat ECU ↔ WS terus (ECU display → WS SPBU 5 motor → CU wajah → ECU jarum → ECU nota). Jangan MS terus.
6. **TEKS DUNIA BESAR DAN TERBACA** — papan "BENGKEL MOTOR", "NOTA SERVIS Rp200.000" besar dan langsung terbaca.

Perubahan v6 (semua di `set.tsx` / `stage.ts` / `takes.ts` / `solids.ts` / `look.ts`):
- **Wajah besar + lompatan skala (takes.ts):** F7 MCU → CU shopper (reaksi kaget), F11 MCU → CU youngwoman (wajah berharap), F14 MS → MCU oldman (wajah curiga), F20 MS → MCU Magee (mendengarkan), F27 MS → CU Magee (menutup topi — lompatan FS → CU langsung). MS kini tinggal F4 saja (28 framing: MS x1, sisanya CU/MCU/ECU/WS/FS/EWS). 7/7 ukuran tetap.
- **Kepadatan (set.tsx + stage.ts):** MarketArch (gapura "PASAR MALAM" 8 m — lihat bawah), DrinkStallProp (lapak "ES TEH 5K" di x -12, mengisi celah gerobak sate ↔ string light), GoodsRow (4 keranjang buah + karung di trotoar z 6,5 — mengisi lantai kosong WS/FS), FlagPoles (3 tiang bendera y 3,2 m di z 7,5 — memecah langit kosong), +5 figuran latar (hook: teacher -12/8,5 + rancher -6/9,0; korban2: teacher -13,5/8,0 + rancher -3/8,5; temu: nurse -6,5/4,8 di tepi gerobak sate).
- **Teks dunia besar (set.tsx):** MarketArch — 2 tiang kayu (x -29/-19, z 8, tinggi 4,5 m) + spanduk merah "PASAR MALAM" 8 x 1,1 m di y 3,6..4,7 menghadap selatan (pola ref05 "BENGKEL MOTOR" merah selebar frame); papan SULAP MAGEE diperbesar 1,1 x 0,42 m → 1,35 x 0,5 m; +2 lampu hangat di bawah spanduk.
- **Prop detail (set.tsx):** permata emas (octahedron) di depan mahkota topi + di tengah koin; kait anting (busur torus emas) di atas cincin anting.
- **Cahaya kontras (set.tsx + look.ts):** DarkCanopy — bidang gelap 5 x 6 m di y 3,2 atas Z4 (castShadow, menghalangi matahari → Z4 teduh); BackdropFence — pagar kayu gelap 2,5 m di x -32, z 0..10 (latar barat EWS jadi dinding kayu gelap, bukan lapangan hijau terang); lampu Z4 diperkuat 5 → 8, jarak 6 → 5 m (kolam cahaya hangat di zona gelap); LAMPS + lapak minuman + 2 lampu gapura.
- **Solids baru:** 'arch pole' x2, 'drink stall', 'fence'. Kanopi (y 3,2, di atas garis pandang), GoodsRow (rendah 0,35 m), FlagPoles (tipis 0,05 m) TIDAK didaftarkan (bukan penghalang garis pandang).
- **Perbaikan gates (stage.ts):** F27 CU membuat kamera (z ~4,1) masuk ke dalam busur end (z 4,4–4,7) → FGBLOCK 25f + OCCL 7f di gates v6 pertama. Busur digeser z 5,3–5,6 (1,2–1,5 m di depan kamera CU tapi 43–47° off-axis → di luar fov CU). Lalu FGBLOCK end2 2f (f1656–1658, akhir video): youngman 0,8 m DI BELAKANG kamera MCU F28, proyeksinya "membungkus" saat push-in paling dekat → youngman (-24,0, 5,6) → (-24,8, 6,2), oldman (-21,2, 5,6) → (-20,5, 6,2). **Aturan baru: orang yang berdiri DI BELAKANG kamera (bahkan 0,8 m) bisa "membungkus" dan menutupi subjek di frame akhir push-in — jaga jarak ≥2 m dari kamera, atau geser jauh off-axis.** Teacher korban2 (-14, 8,0) → (-13,5, 8,0) menghilangkan EDGE 1f.
- **Verifikasi v6:** tsc bersih; gates PASS hard=0 waived=0 warnings=24 (kembali ke baseline v5 — semua EDGE selidik expected). Still v6 (7 frame, `out/stills-pesulap-v6/`): f0025 WS hook, f0120 ECU topi, f0325 CU shopper, f0748 CU bukti, f0800 EWS selidik (Z4 gelap), f0880 over-shoulder, f1530 FS end.

### v7 (perbaikan dari still v6 — 2 cacat di WS/FS, 9 Des 2026)
Al membaca sendiri 7 still v6 (f0025, f0120, f0325, f0748, f0800, f0880, f1530) dan membandingkannya dengan sheet ref05/ref06. Yang SUDAH BAGUS di v6: ECU topi f0120 (topi besar + pita ungu + gesper emas + permata emas terlihat, tongkat di bawah), CU shopper f0325 (wajah mengisi 1/2 frame, ekspresi terbaca, kostum cloche merah + dress biru bintik — seperti CU ref05), EWS selidik f0800 (Z4 GELAP: pagar kayu gelap + 1 lampu hangat + peti + topi cadangan + youngman membungkuk berkeringat — kontras tercapai), over-shoulder f0880 (Magee tajam di tengah, youngman blur di kanan — textbook). Yang CACAT (2, keduanya di WS/FS):
- **Spanduk gapura TERPOTONG** (f0025: "ASAR MALAM", f1530: "SAR MALAM") — gapura v6 di z 8 (pintu masuk) dengan spanduk 8 m, tapi kamera WS/FS di z ~10-11 (hanya 3 m dari gapura). **Aturan baru: spanduk lebar butuh kamera jauh** — fov horizontal 9:16 ~32°, spanduk 8 m butuh jarak ~14 m, sedangkan kamera WS hanya ~6,5 m dari subjek. Gapura dipindah ke z 2,0 (tepat di depan fasad, di belakang meja sulap, membingkai Magee + meja dari belakang) dengan spanduk 5 m (x -26,5..-21,5): jarak ke kamera WS/FS ~8,5-9,5 m, frame selebar ~5-5,5 m di sana, sehingga "PASAR MALAM" muat utuh. Tiang ikut pindah (solids 'arch pole' + LAMPS gapura ke z 1,6).
- **Foreground WS/FS tetap kosong ~40%** (trotoar pink) — deret barang v6 (x -18..-4, z 6,5) berada di TIMUR sumbu pandang kamera WS (az 20) / FS (az -15) sehingga TIDAK MASUK frame. **Aturan baru: barang foreground harus diletakkan di sumbu pandang kamera (bukan di sampingnya).** Deret Z1 ditambah: 3 keranjang + karung di x -27..-21, z 7,5 (tepat di depan kamera WS/FS, 2,6-3,5 m, di tengah-bawah frame). Deret Z3 dipertahankan sebagai latar WS kerumunan F10.
- **Verifikasi v7:** tsc bersih; gates PASS hard=0 waived=0 warnings=24 (baseline). Still v7 (`out/stills-pesulap-v7/`): f0025 WS — spanduk "PASAR MALAM" UTUH + 2 keranjang + karung di foreground (sisa kosong: ~25% trotoar bawah + ~20% langit, dalam batas wide); f1530 FS — spanduk utuh (huruf "P" di tepi kiri frame, terbaca) + 2 keranjang + karung di foreground; papan "SULAP MAGEE" di FS masih "ULAP MAGEE" (huruf "S" tertutup kepala youngman di (-24,8, 6,2) — minor, papan utuh di WS/MS/CU).
- **Cacat yang DITERIMA (v7, minor):** anting tersembunyi di balik brim topi di F16 (f0748) — tetap terlihat di F12 ECU + F24 CU; caption menutupi kaki youngman di EWS selidik (f0800) — tidak menutupi wajah; langit biru siang di WS/FS (batas SKY_V5); FS end ~25% bawah trotoar kosong (foreground wide — referensi WS SPBU juga punya jalan + langit).
