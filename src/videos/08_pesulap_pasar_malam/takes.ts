// Continuous camera takes for "Topi Pesulap Pasar Malam" (9 Des 2026, rev v2, rev v9 10 Des 2026)
// REV v9.2 (11 Des 2026, teguran L — Poin 34 ruang kosong berulang):
//   - F17 EWS: fov 45 -> 40, el 32 -> 35 (diperketat, langit menyusut).
//   - F22 temu: arc 0,8 dtk -> WHIP 0,3 dtk (lead 0,2) — ayunan 16 m
//     Z2->Z1 tidak lagi menyapu lapangan kosong 7 frame sebelum cut.
//   - F25 penjelasan: az -15 el 8 -> az 55 el 12 (geometri F23 yang
//     terbukti — papan "SULAP MAGEE" tidak lagi memenuhi frame).
//   - F26 FS end: sy 0,25 -> 0,35 (grup naik, pita jalan menyusut).
//   - set.tsx: karpet ketiga z 9,8 + deret keranjang z 9/12 + bunting
//     tinggi y ~6,1-6,8 + deret belakang z -3 (isi langit + jalan).
// REV v9 (perintah L 19:53 WIB — banding vs referensi, Poin 2/5/21/22/23/24/27/28):
//   - F1 WS lewat GERBANG DEPAN (set.tsx) — framing berlapis;
//     push 1.04 -> 1.06. El F1 TETAP 12: proyeksi kamera F1 (dbg-cam.ts)
//     menaruh papan "SULAP MAGEE" di NDC y -0,09..-0,19, sedangkan pita
//     caption di NDC y -0,37..-0,44 — TIDAK overlap di v9 (jarak ~207 px).
//     Verifikasi akhir tetap di still test render.
//   - F17 EWS selidik DIRANCANG ULANG jadi EWS SPEKTAKEL pasar malam
//     (az 90 el 14 fov 22 -> az 20 el 32 fov 45, subjek paperboy+
//     mageeNight): manusia kecil, lampu + papan memenuhi frame.
//     az 35 DICOBA dan DIBATALKAN (OCCL selidik0 mageeNight 102f —
//     lihat K F17); az 20 + gerbang RENDAH yang dipakai.
//   - F24 CU bukti -> TOP-DOWN ECU (az 0 el 85, ecu: true, dolly 1,5,
//     push 1.08): topi dari atas + koin + anting di meja berpola —
//     ganti salah satu ECU hold (t_015/t_016 v8 yang nyaris identik).
//   - F26 FS end: +teacher (6 orang), push 1.02 -> 1.04, sy 0,12
//     (grup naik di frame, jalan bawah berkurang).
//   - Recast: magee->mageeNight, shopper->goldman, youngwoman->nurse,
//     oldman->grandma, youngman->paperboy (stage.ts).
//   - Hitung framing: ECU 5, CU 11, MCU 7, MS 1, FS 1, WS 2, EWS 1 = 28.
// Aturan KOREKSI tonton ulang (TONTON_ULANG.md + WORKFLOW_GABUNGAN §3.2/§3.3):
//   - 1 DUNIA (pasar malam) + 4 ZONA + 2 perubahan waktu (senja golden ->
//     kilas balik day -> malam golden). REV v2: 'workshop' dibatalkan
//     (lihat look.ts — KampungWorld mengecat langit siangnya sendiri,
//     TOD apa pun tidak menggelapkannya); beat "malam" kini 'golden'
//     (cahaya hangat + lampu pasar). REV v8: MOOD malam dinaikkan
//     (look.ts) supaya grade/lampu bergeser ke biru malam — langit tetap
//     biru (batas kit), tapi lebih gelap + lebih sedikit di frame.
//   - 1 beat = 2-4 framing; total 28 framing, rata-rata ~1,97 dtk/framing
//     (referensi: 20-39 framing, median ~3,1 dtk — gaya B rapat).
//   - Rotasi skala: 7 dari 7 ukuran dipakai (ECU, CU, MCU, MS, FS, WS, EWS).
//   - 2 framing berurutan harus beda minimal 1 dari skala/sudut/gerak;
//     boleh mirip bila subjek/detail berubah, maks. 2 berturut-turut.
//   - Kosakata move engine: 'arc' | 'pullpush' | 'pan' | 'dolly' | 'whip';
//     push-in/crane/tilt adalah PARAMETER (push, crane, el), bukan move.
//     Engine TIDAK PUNYA dissolve — jangan tulis dissolve di sini.
//   - Caption 1-2 kata (engine sudah benar); kuning BELUM ADA di engine 3D.
//   - Push-in (hold + push creep): 9/28 framing (32%). Move eksplisit:
//     arc x9, dolly x4, pullpush x2, whip x4 (F5 reveal koin + F8
//     "Cokelat." — REV v4, dolly tidak membawa kamera sedekat whip — +
//     F12 ECU anting + F13 CU youngwoman — REV v8, dolly/pullpush lambat
//     antar zona menciptakan frame kosong ~1,5 dtk, whip 0,3 dtk
//     menggantinya dengan sapuan cepat yang disengaja), crane x1 (F26 FS end).
//   - Whip dipakai EMPAT kali (F5 reveal koin, F8 "Cokelat.", F12 ECU
//     anting, F13 CU youngwoman) — pola konsep: whip saat benda keluar
//     dari topi / saat benda diperlihatkan dekat, dan saat pindah zona
//     cepat (F12/F13: Z3->Z1->Z3, 16 m). Kopi: whip "aim leads" buruk
//     bila subjek TELEPORT — di sini koin/anting TIDAK teleport (muncul
//     di atas meja, kamera yang bergerak) dan youngwoman diam di tempat,
//     jadi whip aman; gates + still membuktikan (f0278, f0370 v5).
//     F12/F13 tanpa dur eksplisit -> default whip 0,3 dtk (camera.ts):
//     F13 hanya 0,66 dtk, dur lebih panjang akan memakan seluruh hold-nya.
//   - Teleport Magee Z2->Z1 di temu TEPAT pada cut F21->F22 (kata
//     "menyiapkan", BUKAN "Lalu" — stage.ts memakai trigger yang sama).
//     F22 pakai smooth: 0 + track: 2 (pola Kopi — teleport harus di
//     dalam jendela transisi, bukan di frame hold); F21 (sumber) juga
//     smooth: 0 + track: 2 supaya smoothing anchor tidak menarik
//     kamera melintasi pasar sebelum cut.
//   - ATURAN smooth/track (ditemukan saat gates FAIL 354): camAt
//     merata-rata posisi kamera ±5 frame — di cut ke subjek JAUH
//     (anting 16 m, oldman 14 m, zona lain) kamera hasil blend
//     menunjuk ke ruang kosong dan subjek ter-CROP. Jadi SETIAP key
//     di ujung cut jauh memakai smooth: 0 (tanpa blend antar key),
//     dan key SUMBER juga track: 2 (jendela smoothing anchor ±2/30 dtk
//     supaya tidak menyeberangi cut). Berlaku untuk F11/F12, F13/F14,
//     F15/F16, F17/F18, F19/F20, F21/F22, F22/F23, F23/F24.
//   - Magee berdiri DI BALIK meja sulap (meja 0,95 m, di selatan
//     Magee): kamera dari selatan (az ~0-25, el rendah) membuat garis
//     pandang ke wajah MENEMBUS meja (OCCL, kamera y ~0,6-0,8 < atas
//     meja). Solusi: tembak dari SISI TIMUR (az 70: F4 — garis pandang
//     lewat 0,7 m di timur meja; az 55 saja TIDAK cukup karena sinar
//     ke pipi barat masih menyerempet sudut meja) atau naikkan el
//     (F25 el 8 — kamera y 1,42, garis pandang melompati meja).
//     Jangan pernah pakai az ~0-25 + el <= 5 untuk Magee di balik meja.
//     REV v2b: F23 (penjelasan) el 5 -> 12 — kamera lebih tinggi,
//     garis pandang melompati meja, meja jadi permukaan di bawah frame
//     (bukan dinding ungu seperti still f1200 v1). Percobaan "Magee
//     melangkah ke samping meja (-22.5, 3.5)" DIBATALKAN: ia mendarat
//     0,75 m dari kamera F24 CU bukti -> FGBLOCK 23 frame + CAMFACE
//     (gates FAIL 28). Magee tetap di balik meja; F24 aman (v1).
//   - Tiang listrik kit (x -20, z 12.6) TEPAT di sumbu FS end az 18:
//     still f1520 v1 dibelah tiang jadi dua dan Magee tersembunyi di
//     baliknya + papan PASAR MALAM terpotong. REV v2: F26 az -15
//     (kamera dari barat daya, di atas jalan) — tiang 33° off-axis,
//     keluar frame; garis pandang ke Magee bersih (youngwoman 2,2 m
//     di barat garis, youngman 0,82 m — keduanya tidak menutupi).
//   - ECU anting F12: az 45 menaruh brim topi (r 0,28, gelap) di
//     foreground bawah (still f0515 v1: brim blur memenuhi ~50% bawah
//     frame) dan anting terlalu kecil (rect 0,18). REV v2: az 135
//     (topi di BELAKANG anting, memberi konteks "anting keluar dari
//     topi") + rect diperketat [0,12, 0,08, 0,12] supaya anting
//     memenuhi frame.
//   - EWS selidik F17: az 30 menghadap timur (fasad + trotoar kosong),
//     peti Z4 tidak terlihat dan youngman berjalan tegak. REV v2:
//     az 90 (kamera dari timur, melihat ke barat — peti + meja +
//     lapak jadi latar) + aksi jalan 'tiredWalk' (stage.ts, postur
//     membungkuk = menyelinap).
//   - Framing yang hanya 1-2 kata TERLALU PENDEK untuk dibaca (still
//     menangkap transisi, bukan framing-nya): F18 over-shoulder hanya
//     "Magee" (0,7 dtk) — still f0860 v1 malah menangkap sapuan kamera
//     EWS->CU (WS, bukan over-shoulder). REV v2: F19 pindah ke
//     "menyentuh" (F18 = "Magee tidak pernah", ~1,5 dtk) + F18 diberi
//     track: 2 supaya smoothing anchor tidak menarik kamera melintasi
//     cut. Aturan baru: framing kunci (over-shoulder, ECU reveal)
//     minimal ~1,2 dtk; bila kata pemicunya hanya 1 kata, geser key
//     berikutnya ke kata ke-3 sesudahnya. F21 temu juga digeser
//     "mendengarkan" -> "bergumam" (F20 = "Ternyata seharian
//     mendengarkan", ~1,1 dtk, bukan flash 0,37 dtk); F2 hook digeser
//     "topi" -> "pesulap" (F1 WS = "Setiap malam, topi", ~1,1 dtk).
//   - Orang yang berdiri BESIDE kamera (di samping kamera, komponen
//     forward ~0) membuat proyeksinya "membungkus" dan checker
//     menganggapnya menutupi wajah subjek (OCCL/FGBLOCK) — meski
//     secara visual ia di luar frame. Solusi: letakkan penonton DI
//     BELAKANG kamera (dot < 0,2, checker mengabaikan) atau cukup jauh
//     DI DEPAN kamera (z >= 0,8 m di depan posisi kamera). Berlaku
//     untuk shopper di tokoh (-20.5, 5.2) dan busur end (z 4.4-4.7,
//     kamera F27/F28 di z 5.5-5.9).
//   - ECU topi F3 az 70 dan CU bukti F24 az 70: dari sudut itu Magee
//     berada di luar frame (30°/28° off-axis), jadi wajahnya tidak
//     terpotong di tepi frame (EDGE) selama ECU/CU prop. REV v8: F24
//     az 120 -> 70 + dur 3,0 -> 1,5 — ayunan az dari F23 (az 55) hanya
//     15°, bukan 65°, sehingga di tengah dolly (t_015 v7: topi terpotong
//     setengah di tepi kiri) prop tetap di tengah frame; kamera
//     menetap 1,5 dtk lebih awal dan hold CU bukti jadi ~3,9 dtk.
//     REV v9: F24 BUKAN lagi CU az 70 — jadi TOP-DOWN ECU az 0 el 85
//     (ganti ECU hold t_015/t_016). Ayunan dolly F23->F24 kini besar
//     (az 55 -> 0, el 12 -> 85); bila gates CAMFACE/CAMIN gagal di
//     tengah dolly, ganti move F24 jadi 'whip' (snap 0,3 dtk).
//   - Over-shoulder F18 (pola Kopi F9 + Keranjang EWS): subjek mageeNight,
//     pengamat paperboy ~1,8 m dari Magee (di (-25.7, 3.3), az -68 dari
//     Magee), kamera az -80 fov 30 — paperboy ~17° off-axis, sepotong
//     kepala di tepi frame. EDGE warning di sini EXPECTED (kepala di
//     tepi), seperti di Keranjang v2/Kopi — jangan "memperbaiki" sampai
//     efek over-shoulder-nya hilang. Verifikasi dengan still.
//     REV v9: paperboy berskala 0,64 (kepala ~1,15 m, lebih rendah dari
//     youngman) — kepala pengintai jatuh lebih rendah di tepi frame;
//     bila over-shoulder tidak terbaca di still, turunkan el F18 7 -> 3.
//   - Setiap key set arc: 0 (pola Keranjang v2 — ARC_DRIFT ±5° berbahaya
//     di dekat fasad warung dan meja sulap).
//
// DAFTAR FRAMING per beat (zona | skala | az/el | gerak):
//   hook       Z1+Z3     WS  grup az 20 el 12 hold LEWAT GERBANG DEPAN
//                         -> CU mageeNight az 40 el 4 arc
//                         -> ECU topi az 70 el 5 dolly
//   REV v8 (F2 az -15 -> 70 -> 80 -> CU az 40): dari selatan (az -15)
//   kamera MCU (D~1,5 m) mendarat TEPAT di selatan meja — topi 0,6 m
//   dan papan "SULAP MAGEE" 0,4 m dari kamera sehingga topi raksasa
//   menutupi setengah wajah Magee + papan memenuhi 2/3 bawah frame
//   dengan huruf blur raksasa (v7 f60 lebih parah: lengan 'present'
//   menambah palang gelap di wajah; v8 f53 masih setengah wajah
//   tertutup). az 70 adalah sudut Magee yang terbukti (F4/F4b) —
//   topi/papan jadi edge-on di luar frame. NAMUN az 70 membuat shopper
//   hook (-22,3, 5,0) jatuh 0,5 m di depan bidang samping kamera
//   sehingga proyeksinya "membungkus" Magee (FGBLOCK hook1 f58 — false
//   positive: di still f58 ia TIDAK terlihat, di belakang kamera); az
//   80 hanya menggesernya ke 0,9 m (OCCL f58, masih FAIL). Memindah
//   shopper gagal di 3 posisi (lihat stage.ts) karena ia juga
//   menghalangi ECU topi F3 + papan di F1. Solusi akhir: F2 jadi CU
//   (bukan MCU) di az 40 — kamera lebih dekat (D~1,7 m) dan lebih ke
//   selatan sehingga shopper kini 1,23 m di BELAKANG bidang samping
//   (aman); Magee tetap 3/4 frontal; progresi hook WS 20 -> CU 40 ->
//   ECU 70 tetap dinamis. F2 kini CU (bukan MCU) — total framing tetap
//   28: ECU 4, CU 12, MCU 7, MS 1, FS 1, WS 2, EWS 1 (7/7 ukuran).
//   tokoh      Z1        MS  mageeNight az 70 el 4 hold -> CU mageeNight az 70 el 4 arc (punch-in)
//                         -> ECU koin az 30 el 10 whip
//   korban1    Z1        CU  goldman az 15 el 4 hold   -> ECU koin az 30 el 10 whip
//                         -> MCU goldman az 25 el 3 pullpush
//   korban2    Z3        WS  crowd az -15 el 11 hold   -> CU nurse az 10 el 4 arc
//                         -> ECU anting az 135 el 8 whip -> CU nurse az -25 el 5 whip
//   bukti      Z1        MCU grandma az -10 el 4 hold  -> CU grandma az 20 el 3 arc
//                         -> CU bukti az 0 el 30 dolly
//   selidik    Z4+EWS    EWS SPEKTAKEL paperboy+mageeNight az 20 el 32 fov 45 hold
//                         -> MCU mageeNight az -80 el 7 fov 30 pullpush (OVER-SHOULDER)
//                         -> CU paperboy az -20 el 5 arc
//   temu       Z2->Z1    MCU mageeNight az 15 el 4 hold -> CU mageeNight az -20 el -4 arc (low angle)
//                         -> CU topi az 60 el 6 arc (kilas balik, Z1)
//   penjelasan Z1        MCU mageeNight az 55 el 12 hold -> TOP-DOWN ECU bukti az 0 el 85 dolly (dur 1,5)
//                         -> MCU mageeNight az -15 el 8 arc
//   end        Z1+Z3     FS  grup 6 org az -15 el 10 crane 1 sy 0,12 -> CU mageeNight az 0 el 3 dolly
//                         -> MCU mageeNight az 10 el 5 arc
//   REV v8 (el naik di WS/EWS/FS: F1 8->12, F10 6->11, F17 8->14,
//   F26 5->10; F18 4->7; F26 crane 2->1 + push 1,04->1,02): kurangi
//   porsi langit siang di frame lebar + jaga spanduk "PASAR MALAM"
//   tetap utuh di akhir FS end.
// Zona: Z1 lapak sulap, Z2 lorong makanan, Z3 kerumunan, Z4 belakang
// lapak. Pindah zona: Z1->Z3 (korban2), Z3->Z1 (bukti), Z1->Z4 (selidik),
// Z4->Z2 (temu), Z2->Z1 (temu, kilas balik), Z1->Z1+Z3 (end) = 6x.
// Waktu: senja (golden) -> kilas balik (day) -> malam (golden).
//
// Wajib ada (TONTON_ULANG §5): wide/establishing ✓ (WS hook/korban2,
// FS end), low angle ✓ (temu F21 el -4), high angle/crane ✓ (crane 2
// end, el 5-8 hook/selidik), over-shoulder ✓ (selidik F18 MCU fov 30),
// ECU insert prop ✓ (hook F3 ECU topi, tokoh F5 ECU koin, korban2 F12
// ECU anting, ecu: true).
//
// ECU pada prop memakai rect GROUP — framing ketat yang benar; opsi
// ecu: true membebaskan checker head-box. Rect ECU HARUS mencakup prop
// UTUH + konteks (pola Kopi: rect tepat sebesar prop membuat kamera
// terlalu dekat dan prop jadi dinding blur).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  // topi sulap di atas meja (-24, 3.55), pusat y ~1.16 (brim 0.98 +
  // mahkota 0.34). Rect mencakup topi UTUH + konteks meja (pola Kopi:
  // rect [0,30, 0,32, 0,30] memundurkan kamera ~1,5 m sehingga prop
  // terbaca, bukan dinding blur).
  topi: [[-24, 1.16, 3.55], [0.35, 0.3, 0.35]],
  // koin emas di atas meja (-23.64, 3.45), pusat y 1.0
  // REV v2: rect [0,25, 0,12, 0,25] → [0,15, 0,08, 0,15] — di v2 CU
  // koin (F8) kamera 1,5 m dari koin tapi sisi meja (1,6 m) memenuhi
  // frame dan koin hanya ~2% frame. Rect lebih rapat = kamera lebih
  // dekat, koin lebih besar. Meja tetap jadi konteks (permukaan ungu).
  // REV v9.1 (cacat 3 — koin terpotong tepi kanan F24 top-down):
  // pusat -23.55 -> -23.64 (masuk frame, 0,045 m dari tepi brim topi).
  koin: [[-23.64, 1.0, 3.45], [0.15, 0.08, 0.15]],
  // anting di atas meja (-24.36, 3.45), pusat y 1.0
  // REV v2: rect [0,18, 0,1, 0,18] membuat anting hanya ~19% lebar
  // frame di still f0515 — diperketat ke [0,12, 0,08, 0,12] supaya
  // anting memenuhi frame ECU (tetap ada konteks meja di sekeliling).
  // REV v9.1 (cacat 3/4 — anting terpotong tepi kiri F24, ECU F12
  // ~37% lebar): pusat -24.45 -> -24.36 (masuk frame, 0,025 m dari
  // tepi brim); rect [0,12, 0,08, 0,12] -> [0,10, 0,07, 0,10] supaya
  // ECU F12 >= 40% lebar frame (37% * 0,12/0,10 = ~44%).
  anting: [[-24.36, 1.0, 3.45], [0.10, 0.07, 0.10]],
  // topi + koin + anting sekaligus (bukti F16, penjelasan F24):
  // pusat (-24, 1.05, 3.5), bentang x 0.9 (koin -23.64 .. anting -24.36)
  // REV v2: rect [0,55, 0,12, 0,2] → [0,45, 0,25, 0,2] — setengah-
  // tinggi 0,12 tidak menutupi mahkota topi (0,34 m); 0,25 menutupi
  // topi utuh. Lebar diperketat supaya kamera tidak mundur 2,8 m.
  // REV v9.1: lebar x 0,45 -> 0,50 (koin + anting masuk utuh di F24);
  // hz tetap 0,2 supaya kaki/torso Magee di tepi atas F24 tidak
  // bertambah.
  bukti: [[-24, 1.05, 3.5], [0.50, 0.25, 0.2]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Z1 LAPAK SULAP + Z3 KERUMUNAN (senja, golden): WS pasar malam sebagai establishing (fasad PASAR MALAM + meja sulap + kerumunan), MCU Magee saat "topi pesulap ini", ECU topi saat "mengeluarkan"',
    keys: [
      K(R.hook, ['mageeNight', 'goldman', 'nurse'], 'WS', 20, 12, 55, {push: 1.06, arc: 0}),
      K(T('hook', 'pesulap'), 'mageeNight', 'CU', 40, 4, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.07, arc: 0, smooth: 0, track: 2}),
      K(T('hook', 'mengeluarkan'), 'prop:topi', 'ECU', 70, 5, 40, {ecu: true, move: 'dolly', lead: 0.2, dur: 0.75, push: 1.07, arc: 0}),
    ],
  },
  {
    name: 'tokoh',
    why: 'Z1 LAPAK SULAP (senja, golden): MS Magee mengangkat topi, CU Magee (punch-in, az sama 70) saat "Untuk pembeli yang pertama", ECU koin dengan WHIP saat "keluar koin emas" (reveal cepat, koin pop-in di kata yang sama, stage.ts). REV v2: F5 TERNYATA mulai di "keluar" (bukan "Untuk") dan F6 (MCU shopper, "emas.") hanya 0,7 dtk — keduanya flash. F6 DIHAPUS (reaksi shopper sudah ada di korban1 F7); F4b CU ditambah supaya F4 tidak 3,5 dtk sendirian dan F5 (ECU koin) dapat 1,44 dtk penuh.',
    keys: [
      K(R.tokoh, 'mageeNight', 'MS', 70, 4, 44, {push: 1.05, arc: 0}),
      K(T('tokoh', 'Untuk'), 'mageeNight', 'CU', 70, 4, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.07, arc: 0}),
      K(T('tokoh', 'keluar'), 'prop:koin', 'ECU', 30, 10, 40, {ecu: true, move: 'whip', lead: 0.2, dur: 0.6, push: 1.07, arc: 0}),
    ],
  },
  {
    name: 'korban1',
    why: 'Z1 LAPAK SULAP (senja, golden): CU goldman mencondongkan badan ke koin, ECU koin saat "Cokelat.", MCU goldman bingung saat "Emas kok manis?". REV v2: CU koin el 12 → 25 — di v2 kamera rendah (el 12) dan sisi meja (1,6 m) memenuhi frame, koin hanya ~2% frame; el 25 menunduk ke permukaan meja. REV v3: CU → ECU (ecu: true) — el 25 + rect rapat [0,15, 0,08, 0,15] + dolly hanya menaikkan koin ke ~8% frame (koin tetap kecil, meja dominan). REV v4: F8 disamakan dengan F5 (az 30, el 10, whip 0,6 dtk) — F5 terbukti membuat koin ~40% frame; dolly + el 25 ternyata tidak membawa kamera sedekat whip + el 10. Dua ECU koin (F5 reveal, F8 "cokelat") boleh — beda beat, beda fungsi. REV v6 (koreksi ref05/06 — wajah besar): F7 MCU → CU — reaksi kaget shopper harus mengisi 1/2 frame seperti CU referensi, bukan MS/WS jauh.',
    keys: [
      K(R.korban1, 'goldman', 'CU', 15, 4, 40, {push: 1.05, arc: 0}),
      K(T('korban1', 'Cokelat.'), 'prop:koin', 'ECU', 30, 10, 40, {ecu: true, move: 'whip', lead: 0.2, dur: 0.6, push: 1.07, arc: 0}),
      K(T('korban1', 'manis?'), 'goldman', 'MCU', 15, 3, 40, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.06, arc: 0}), // REV v9: az 25 -> 15: jalur pullpush F8->F9 menyerempet sudut tiang timur gerbang (CAMIN korban12~ f398, kamera (-21.39, 0.89, 7.06)). Di az 15 jalur di z 7 ada di x ~-21,83 (0,43 m dari tiang).
    ],
  },
  {
    name: 'korban2',
    why: 'Z3 KERUMUNAN (malam, workshop): WS kerumunan (nurse di tengah, string light), CU nurse berharap, ECU anting saat "Keluar anting kiri", CU nurse kecewa saat "anting kanan". REV v6 (koreksi ref05/06 — wajah besar): F11 MCU → CU — wajah berharap youngwoman harus besar dan ekspresinya terbaca, seperti CU referensi.',
    keys: [
      K(R.korban2, ['nurse', 'shopper2', 'mary'], 'WS', -15, 11, 50, {push: 1.04, arc: 0}),
      K(T('korban2', 'berharap'), 'nurse', 'CU', 10, 4, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.08, arc: 0, smooth: 0, track: 2}),
      K(T('korban2', 'Keluar'), 'prop:anting', 'ECU', 135, 8, 40, {ecu: true, move: 'whip', lead: 0.2, push: 1.07, arc: 0, smooth: 0, track: 2}),
      K(T('korban2', 'kanan.'), 'nurse', 'CU', -25, 5, 40, {move: 'whip', lead: 0.2, push: 1.06, arc: 0, smooth: 0, track: 2}),
    ],
  },
  {
    name: 'bukti',
    why: 'Z1 LAPAK SULAP (malam, workshop): MCU grandma di meja, CU grandma curiga saat "Selalu hampir benar", CU topi+koin+anting saat "Tidak pernah tepat". REV v2: CU bukti el 15 → 30 — di v2 kamera rendah dan meja menutupi prop (prop di atas meja terlihat dari samping, hampir edge-on, dan meja memenuhi frame); el 30 menunduk ke permukaan meja supaya topi+koin+anting terbaca. REV v6 (koreksi ref05/06 — wajah besar + lompatan skala): F14 MS → MCU — wajah curiga oldman lebih besar; MS kini tinggal F4 saja (28 framing: MS x1, sisanya CU/MCU/ECU/WS/FS/EWS).',
    keys: [
      K(R.bukti, 'grandma', 'MCU', -10, 4, 40, {push: 1.05, arc: 0, smooth: 0}),
      K(T('bukti', 'Selalu'), 'grandma', 'CU', 20, 3, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.06, arc: 0, smooth: 0, track: 2}),
      K(T('bukti', 'tepat.'), 'prop:bukti', 'CU', 0, 30, 40, {move: 'dolly', lead: 0.2, dur: 0.75, push: 1.07, arc: 0, smooth: 0}),
    ],
  },
  {
    name: 'selidik',
    why: 'Z4 BELAKANG LAPAK (malam, golden): EWS SPEKTAKEL pasar malam dari high angle (REV v9: az 20 el 32 fov 45 — manusia kecil, lampu + papan memenuhi frame) sambil paperboy merangkak dari balik peti ke posisi mengintai, MCU OVER-SHOULDER dari belakangnya ke arah meja Magee saat "Magee tidak pernah" (~1,5 dtk), CU paperboy curiga saat "menyentuh topi itu"',
    keys: [
      K(R.selidik, ['paperboy', 'mageeNight'], 'EWS', 20, 38, 40, {push: 1.04, arc: 0, smooth: 0, track: 2}), // REV v9.2b (F17 langit atas MASIH ~27% kosong di f810_v92): el 35 -> 38 — frame menunduk 3°, bunting naik ~145 px (pita langit ~20%), deret belakang z -3 lebih mengintip di atas fasad. REV v9.2 (Poin 34 — EWS langit kosong ~35% + jalan bawah kosong): fov 45 -> 40 + el 32 -> 35 — frame diperketat, pasar mengisi lebih banyak frame, pita langit menyusut. Langit diisi HighBunting (set.tsx) + deret belakang z -3; jalan bawah diisi GoodsRow z 9/12.
      K(T('selidik', 'Magee'), 'mageeNight', 'MCU', -80, 7, 30, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.06, arc: 0, smooth: 0, track: 2}),
      K(T('selidik', 'menyentuh'), 'paperboy', 'CU', -20, 5, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.07, arc: 0, smooth: 0, track: 2}),
    ],
  },
  {
    name: 'temu',
    why: 'KILAS BALIK day: MCU Magee mendengarkan di Z2 lorong makanan ("Ternyata seharian mendengarkan", ~1,1 dtk — bukan flash), CU low-angle Magee saat "bergumam di lapak-lapak", CU topi saat "menyiapkan benda itu di dalam topi" (Z1, teleport Z2->Z1 di cut, smooth: 0 + track: 2). REV v6 (koreksi ref05/06 — wajah besar): F20 MS → MCU — wajah mendengarkan Magee lebih besar; gerobak sate tetap jadi latar.',
    keys: [
      K(R.temu, 'mageeNight', 'MCU', 15, 4, 40, {push: 1.05, arc: 0, smooth: 0}),
      K(T('temu', 'bergumam'), 'mageeNight', 'CU', -20, -4, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.07, arc: 0, smooth: 0, track: 2}),
      K(T('temu', 'menyiapkan'), 'prop:topi', 'CU', 60, 6, 40, {move: 'whip', lead: 0.2, push: 1.07, arc: 0, smooth: 0, track: 2}), // REV v9.2 (Poin 34 — travelling kosong): arc 0,8 dtk (lead 0,25) dari Z2 ke Z1 16 m menyapu lapangan hijau kosong — 7 frame sebelum cut (f1076-1083) TIDAK ADA SUBJEK (frame t=36 cuma pohon). Pola F12/F13: lompat zona 16 m pakai WHIP 0,3 dtk — sapuan cepat yang disengaja, bukan hold kosong.
    ],
  },
  {
    name: 'penjelasan',
    why: 'Z1 LAPAK SULAP (malam, golden): MCU Magee menjelaskan "Topi itu bukan sihir" — el 12 (bukan 5) supaya kamera melompati meja 0,95 m: meja jadi permukaan di bawah frame, bukan dinding ungu (still f1200 v1). Percobaan "Magee melangkah ke samping meja" dibatalkan (gates: FGBLOCK 23f + CAMFACE — ia mendarat 0,75 m dari kamera F24). TOP-DOWN ECU topi+koin+anting saat "barang yang sudah disiapkan" (dolly 1,5 dtk, REV v9: ganti ECU hold t_015/t_016 v8 yang nyaris identik; bila gates gagal di tengah dolly, ganti move jadi whip), MCU Magee bangga saat "menyiapkan dari ingatan". REV v2: CU bukti el 8 → 25 (alasan sama seperti F16 — kamera rendah membuat meja menutupi prop).',
    keys: [
      K(R.penjelasan, 'mageeNight', 'MCU', 55, 12, 40, {push: 1.05, arc: 0, smooth: 0}),
      K(T('penjelasan', 'disiapkan'), 'prop:bukti', 'ECU', 0, 85, 40, {ecu: true, move: 'dolly', lead: 0.2, dur: 1.5, push: 1.08, arc: 0, smooth: 0}),
      K(T('penjelasan', 'ingatan,'), 'mageeNight', 'MCU', 55, 12, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.05, arc: 0, smooth: 0}), // REV v9.2 (t=48 — papan "SULAP MAGEE" terpotong "SU"/"MA"): az -15 el 8 menaruh kamera ~1 m di depan papan (1,35 m) menghadap muka papan — papan memenuhi 60% bawah frame. az 55 el 12 = geometri F23 yang TERBUKTI (papan jadi edge-on di balik ujung meja, garis pandang melompati meja). MCU kembali ke sudut F23 setelah ECU top-down — dapat diterima.
    ],
  },
  {
    name: 'end',
    why: 'Z1+Z3 (malam, golden): FS crane-up rombongan (Magee duduk di peti, 5 penonton berdiri — REV v9: teacher kembali) — az -15 dari barat daya supaya tiang listrik (x -20, z 12.6) keluar frame (still f1520 v1: tiang az 18 membelah frame), CU Magee saat "Magee menutup topinya", MCU Magee mendengarkan saat "duduk, dan mendengarkan". REV v6 (koreksi ref05/06 — lompatan skala berani): F27 MS → CU — lompatan FS → CU langsung (seperti ref05: ECU display → WS SPBU → CU wajah), bukan FS → MS yang tanggung. REV v8: el 5 -> 10 + crane 2 -> 1 + push 1,04 -> 1,02 — spanduk "PASAR MALAM" terpotong di akhir FS end (t_018 v7) karena crane+push mengencangkan frame; frame akhir kini lebih lebar.',
    keys: [
      K(R.end, ['mageeNight', 'goldman', 'nurse', 'grandma', 'paperboy', 'teacher'], 'FS', -15, 10, 54, {crane: 1, push: 1.04, arc: 0, sy: 0.35}), // REV v9.2b (F26 pita bawah MASIH ~50% kosong di f1530_v92 — sy 0,35 sudah maks, spanduk di tepi atas): fov 50 -> 54 (kamera ~1,7 m lebih dekat, tanah depan menyusut) + foreground z 14,5/15,5 + peti buah (set.tsx). REV v9.2: sy 0,25 -> 0,35. REV v9.1 (cacat 6 — jalan bawah FS end ~35% kosong): sy 0,12 -> 0,25, grup naik di frame dan jalan bawah berkurang. Spanduk gapura (NDC y atas ~+0,60 di v9) naik ~0,13 NDC ke ~+0,73 — masih di dalam frame.
      // REV v9.2 (Poin 34 — FS end bawah ~40% jalan gelap kosong): sy 0,25 -> 0,35 — grup naik lagi ~0,10 NDC (spanduk atas ~+0,83, masih di dalam frame), pita jalan menyusut; sisa pita diisi karpet ketiga (z 9,8) + deret keranjang z 9/12 (set.tsx).
      K(T('end', 'menutup'), 'mageeNight', 'CU', 0, 3, 40, {move: 'dolly', lead: 0.2, dur: 0.75, push: 1.07, arc: 0}),
      K(T('end', 'mendengarkan.', 2), 'mageeNight', 'MCU', 10, 5, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.06, arc: 0}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: 5.01, a: 0.012, z: 0.012}, // "Magee mengangkat topinya" (tokoh)
  {t: 31.83, a: 0.012, z: 0.012}, // "Ternyata" — kilas balik dimulai (temu)
  {t: 49.17, a: 0.01, z: 0.01}, // "Besok malam" — rombongan mendengarkan (end)
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
