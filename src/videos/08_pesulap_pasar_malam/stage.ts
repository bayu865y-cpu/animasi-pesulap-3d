// stage.ts — Topi Pesulap Pasar Malam (9 Des 2026, rev v9 10 Des 2026)
// REV v9 (perintah L 19:53 WIB — banding vs referensi + kostum berubah):
//   recast total: magee -> mageeNight (rig baru, ungu+emas), shopper ->
//   goldman, youngwoman -> nurse, oldman -> grandma, youngman -> paperboy;
//   teacher KEMBALI di FS end; koin tetap di meja sejak korban1 (reprise
//   Poin 21); goldman hook TETAP (-22.3, 5.0) — posisi v8 yang aman
//   untuk ECU topi F3 (geser ke -23,0 memicu FGBLOCK hook2); garis
//   pandang F1 ke kepalanya tetap bersih 0,64 m dari tiang gerbang.
//   goldman end (-20.5 -> -21.5, OCCL end0: tiang timur); mary korban2
//   (-5,0 -> -3,5, FGBLOCK korban21: samping kamera F11).
//   Naskah 1 kata: "kakek" -> "nenek" (script.txt + timeline.ts WORDS).
//   Figuran nurse di hook/korban2 diganti shopper/mary supaya tidak ada
//   2 nurse dalam satu shot. paperboy berskala 0,64 (rig anak) —
//   "pemuda" pengintai kini bertubuh kecil; dicatat sebagai risiko v9.
// 3D Engine v1 · 1 DUNIA (pasar malam, KampungWorld, papan "PASAR MALAM")
// + 4 ZONA + perubahan waktu (senja golden -> malam golden -> kilas
// balik day -> malam golden). Zona: Z1 lapak sulap (meja Magee di
// depan fasad warung, x -24), Z2 lorong makanan (gerobak sate x -8 +
// peti buah x -5), Z3 kerumunan (trotoar/jalan x -14..2, z 8..12,
// string light), Z4 belakang lapak (peti + karung x -31,5, 1 lampu).
//
// Peta dunia (KampungWorld): fasad warung x -29..-19 (z 1,2..1,7, papan
// di z 1,73), trotoar z 0..12, jalan z 12..21,2, bengkel x 15..29
// (latar jauh, dinamai "LAPAK BUAH"). Magee berdiri DI BELAKANG meja
// sulap di z 2,6 (celah 0,6 m ke meja z 3,2; checker PS butuh >=0,16 m).
// Penonton berdiri di selatan meja (z 5..6,5). Karakter engine selalu
// menghadap kamera (billboard) — arah hadap diatur lewat gaze.
//
// Aksi: 'present'/'eureka' sudah ada di rig (tidak perlu magicReveal
// baru — konsep §3 poin 9: cek dulu present/eureka; cukup). Aksi
// "menggigit koin" TIDAK ada di rig — korban1 diganti lean-in +
// ekspresi kaget/bingung (dicatat di KIT_ADDITIONS.md).
//
// Topi: kilau (hatGlow 0..1) menyala saat benda keluar; koin/anting
// muncul di atas meja mengikuti narasi (coinOut/earringOut, pop 8
// frame); topi ditutup di end (hatClosed, penutup muncul).
import {TOTAL, shotAt, W, cl, sm01} from '../../engine/core/clock';
import {autoGaze, type Key} from '../../engine/core/staging';
import {seq, type PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};
export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
  /** kilau topi 0..1 (menyala saat benda keluar) */
  hatGlow: number;
  /** koin emas di atas meja 0..1 (pop-in) */
  coinOut: number;
  /** anting di atas meja 0..1 (pop-in) */
  earringOut: number;
  /** topi ditutup (end) */
  hatClosed: boolean;
  /** topi terangkat 0..1 (tokoh: "mengangkat topinya tinggi-tinggi"; 1 = +0,5 m) */
  hatLift: number;
};

type V3 = [number, number, number];

// jalan merangkak paperboy di selidik: (-29.5, 5.2) -> (-25.7, 3.55)
// (merangkak selama F17 EWS, selesai tepat sebelum cut F18 over-shoulder.
// REV v9.1: titik akhir 3,3 -> 3,55 — kepala paperboy keluar penuh dari
// frame hold F18 (dbg-f18.ts: cheekL NDC 0,78-0,81 = satu-satunya titik
// di dalam frame, EDGE x6); F18 jadi MCU samping Magee yang bersih.)
function walkP(x0: number, z0: number, x1: number, z1: number, a: number, b: number, lf: number): V3 {
  const u = cl((lf - a) / (b - a), 0, 1);
  return [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u];
}

// kilau: naik 0->1 dalam 12 frame setelah kata w, turun setelah 40 frame
function glowAt(lf: number, w: number): number {
  if (lf < w) return 0;
  if (lf < w + 40) return sm01(cl((lf - w) / 12, 0, 1));
  return 1 - sm01(cl((lf - w - 40) / 12, 0, 1));
}

export function stage(f: number): Stage {
  const s = shotAt(f);
  const shot = s.name;
  const lf = s.lf;
  const P: PersonP[] = [];
  const K: CarP[] = [];
  const Mt: MeterP[] = [];
  let clock = 18;
  let hatGlow = 0;
  let coinOut = 0;
  let earringOut = 0;
  let hatClosed = false;
  let hatLift = 0;

  if (shot === 'hook') {
    // Z1 LAPAK SULAP + Z3 KERUMUNAN (senja, golden): Magee di balik meja,
    // goldman + nurse menonton, 3 figuran kerumunan di latar (z 9,5-10,5)
    // — grup WS membentang x -25,8..-10 sehingga kamera WS mundur cukup
    // jauh untuk establishing (pola Kopi F1: WS butuh grup, bukan 1 orang).
    clock = 18;
    hatGlow = glowAt(lf, W('hook', 'mengeluarkan'));
    P.push(
      {
        who: 'mageeNight',
        p: [-24, 0, 2.6],
        ...seq(lf, [
          [0, 'present', 'happy'],
          [W('hook', 'pesulap'), 'proud', 'happy'],
          [W('hook', 'mengeluarkan'), 'eureka', 'proud'],
        ]),
        gaze: 'cam',
      },
      {
        // REV v8: posisi v7 DIPERTAHANKAN (-22.3, 5.0). Tiga percobaan
        // pindah shopper semuanya gagal di tempat lain: (-20.5, 5.5)
        // membelah spanduk oleh tiang listrik di F1; (-23.5, 5.0)
        // mempersempit WS + menutupi papan SULAP MAGEE di F1;
        // REV v9: goldman hook TETAP di (-22.3, 5.0) — posisi v8 shopper
        // yang AMAN untuk ECU topi F3. (Geser ke -23,0 memicu FGBLOCK
        // hook2 f82-124; garis pandang F1 ke kepalanya tetap bersih
        // 0,64 m dari tiang timur gerbang — dihitung dbg-cam.ts.)
        who: 'goldman',
        p: [-22.3, 0, 5.0],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-24, 1.0, 2.6],
      },
      {
        who: 'nurse',
        p: [-25.8, 0, 5.3],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-24, 1.0, 2.6],
      },
      {
        who: 'shopper2',
        p: [-14, 0, 9.5],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-24, 1.0, 2.6],
      },
      {
        who: 'shopper',
        p: [-10, 0, 10.5],
        ...seq(lf, [[0, 'idle', 'neutral']]),
        gaze: [-24, 1.0, 2.6],
      },
      {
        // Posisi v7 DIPERTAHANKAN (-17, 10.0). Percobaan (-20.5, 10.0)
        // hanya diperlukan saat shopper hook digeser ke timur; shopper
        // kini kembali ke posisi v7, jadi preacher kembali ke v7.
        who: 'preacher',
        p: [-17, 0, 10.0],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-24, 1.0, 2.6],
      },
      {
        // REV v6 (koreksi ref05/06 — kepadatan): 2 figuran lagi di depan
        // lapak minuman/keranjang (z 8,5-9,0) — WS hook harus padat
        // (kerumunan di depan lapak, seperti SPBU ref05: 5 motor +
        // petugas + papan), bukan 3 orang di trotoar kosong. Hanya
        // muncul di F1 WS (kamera MCU/ECU F2/F3 di z ~5-6, figuran ini
        // di belakang kamera).
        who: 'teacher',
        p: [-12, 0, 8.5],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-24, 1.0, 2.6],
      },
      {
        who: 'rancher',
        p: [-6, 0, 9.0],
        ...seq(lf, [[0, 'idle', 'neutral']]),
        gaze: [-24, 1.0, 2.6],
      },
    );
  } else if (shot === 'tokoh') {
    // Z1 LAPAK SULAP (senja, golden): Magee mengangkat topi, koin emas
    // keluar untuk goldman. Koin muncul (pop) saat kata "keluar".
    clock = 18;
    coinOut = lf < W('tokoh', 'keluar') ? 0 : sm01(cl((lf - W('tokoh', 'keluar')) / 8, 0, 1));
    hatGlow = glowAt(lf, W('tokoh', 'keluar'));
    // REV v9.3 (aksi — "Magee mengangkat topinya tinggi-tinggi"): topi
    // TERANGKAT 0,5 m saat "mengangkat", tahan sampai "tinggi-tinggi.",
    // turun kembali sebelum "keluar" (koin muncul dari topi yang sudah
    // di meja). Tangan Magee MEMBENTANG ('present', bukan 'eureka' —
    // lengan-ke-atas 'eureka'/'cheer' TIDAK TERLIHAT saat sudah settle
    // (k=1): lengan lurus ke atas tersembunyi di balik kepala/topi;
    // 'present' (lengan membentang 60°) TERBUKTI terlihat di still).
    // Topi yang naik diberi KILAU (hatGlow mengikuti hatLift) supaya
    // posisinya terbaca — topi hitam di latar gelap tanpa kilau tidak
    // terlihat di F4 MS.
    if (lf < W('tokoh', 'mengangkat')) hatLift = 0;
    else if (lf < W('tokoh', 'topinya')) hatLift = sm01(cl((lf - W('tokoh', 'mengangkat')) / 12, 0, 1));
    else if (lf < W('tokoh', 'Untuk')) hatLift = 1;
    else if (lf < W('tokoh', 'keluar')) hatLift = 1 - sm01(cl((lf - W('tokoh', 'Untuk')) / 24, 0, 1));
    else hatLift = 0;
    hatGlow = Math.max(hatGlow, hatLift * 0.85);
    P.push(
      {
        who: 'mageeNight',
        p: [-24, 0, 2.6],
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('tokoh', 'mengangkat'), 'present', 'happy'],
          [W('tokoh', 'Untuk'), 'proud', 'happy'],
          [W('tokoh', 'keluar'), 'eureka', 'proud'],
        ]),
        gaze: 'cam',
      },
      {
        // shopper di (-20.5, 5.2): DI BELAKANG kamera F4 (MS magee az 70)
        // — posisi lama (-22.3, 5.0) berada 1,5 m di samping kamera dan
        // proyeksinya "membungkus" hingga menutupi wajah Magee (OCCL).
        who: 'goldman',
        p: [-20.5, 0, 5.2],
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('tokoh', 'emas.'), 'bounce', 'surprised'],
        ]),
        gaze: [-24, 1.0, 2.6],
      },
    );
  } else if (shot === 'korban1') {
    // Z1 LAPAK SULAP (senja, golden): goldman menggigit koin — cokelat.
    // REV v9.3 (aksi — "Pembeli itu menggigit koinnya"): goldman berdiri
    // DI SISI MEJA (-22.9, 4.1, sudah dekat koin sejak awal beat) dan
    // MENUNDUK ('tired': kepala tertunduk, badan condong, lengan di sisi
    // badan — aman di CU) saat "menggigit", lalu tersentak tegak kaget
    // saat "Cokelat.". Padanan "gigit" karena rig tidak punya
    // tangan-ke-mulut; koin tetap di meja (dia yang menunduk ke koin).
    // Posisi STATIS sepanjang beat: percobaan jalan mendekat (0,9 m
    // dalam 14 frame) GAGAL gates — kamera CU (±0,2 dtk smoothing)
    // tidak bisa mengikuti, pipi keluar frame (CROP korban10 f324-338).
    clock = 18;
    coinOut = 1;
    P.push({
      who: 'goldman',
      p: [-22.9, 0, 4.1],
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [W('korban1', 'menggigit'), 'tired', 'neutral'],
        [W('korban1', 'Cokelat.'), 'idle', 'surprised'],
        [W('korban1', 'manis?'), 'idle', 'confused'],
      ]),
      gaze: [-24, 1.0, 3.6],
    });
  } else if (shot === 'korban2') {
    // Z3 KERUMUNAN (malam, golden): nurse berharap di tengah
    // kerumunan; anting keluar dari topi (Z1) saat kata "Keluar" — cut
    // ECU ke meja. Anting tetap di meja sampai akhir beat.
    // REV v8 (Poin 33): 'think'/'shrug' -> 'idle' di CU F11/F13
    // (lengan X di t_005 v7); ekspresi dipertahankan.
    clock = 19;
    // REV v9 (Poin 21, reprise): koin TETAP di meja dari korban1 —
    // v8 coinOut default 0 di beat ini sehingga koin menghilang antar
    // beat. Meja kini berakumulasi: topi+tongkat (hook) -> +koin
    // (korban1) -> +anting (korban2) -> topi ditutup (end).
    coinOut = 1;
    earringOut = lf < W('korban2', 'Keluar') ? 0 : sm01(cl((lf - W('korban2', 'Keluar')) / 8, 0, 1));
    hatGlow = glowAt(lf, W('korban2', 'Keluar'));
    P.push(
      {
        // REV v9.3 (aksi — "Seorang gadis berharap..."): nurse MEMBENTANG
        // lengan ('present') saat "gadis" — terlihat di F10 WS (siluet
        // melebar); 'cheer' (lengan ke atas) TIDAK TERLIHAT di WS saat
        // settle (k=1, lengan tersembunyi di balik kepala). Di F11 CU
        // 'proud' + senyum berharap (dada membusung, kepala sedikit
        // terangkat, tangan di pinggang — postur menanti yang TERLIHAT);
        // 'lookSide' TIDAK menghasilkan menoleh di CU ini karena gaze ke
        // topi searah kamera (kepala tetap menghadap lensa), dan 'idle' +
        // gaze-naik TIDAK menghasilkan menengadah (rig tidak punya pitch
        // kepala ke atas).
        // Kecewa di F13: 'slump' (kepala tertunduk, bahu turun — lengan
        // di sisi badan, aman di CU) + tatapan ke bawah. 'slump' HARUS di
        // "kanan." (F13 CU, lf 177), BUKAN "padahal" (lf 127 masih F12
        // ECU anting — nurse di luar frame, slump terbuang).
        who: 'nurse',
        p: [-8, 0, 9.0],
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('korban2', 'gadis'), 'present', 'happy'],
          [W('korban2', 'berharap'), 'proud', 'happy'],
          [W('korban2', 'Keluar'), 'idle', 'surprised'],
          [W('korban2', 'kanan.'), 'slump', 'confused'],
        ]),
        gaze: lf < W('korban2', 'kanan.') ? [-20, 2.0, 4.0] : [-8, 0.6, 9.5],
      },
      {
        who: 'shopper2',
        p: [-11.5, 0, 9.8],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-8, 1.0, 9.0],
      },
      {
        who: 'mary',
        p: [-3.5, 0, 10.0],
        ...seq(lf, [[0, 'idle', 'neutral']]),
        gaze: [-8, 1.0, 9.0],
      },
      {
        who: 'preacher',
        p: [-12.5, 0, 7.5],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-8, 1.0, 9.0],
      },
      {
        // REV v6 (koreksi ref05/06 — kepadatan): 2 figuran lagi — WS
        // kerumunan (F10) harus padat seperti WS SPBU ref05 (bukan
        // 4 orang di lapangan kosong). Di F11 CU youngwoman, keduanya
        // ~45° off-axis (di luar fov CU) sehingga tidak masuk frame.
        // REV v8: teacher (-13.5, 8.0) -> (-5.5, 8.0) — dari kamera CU
        // F13 (az -25, barat youngwoman) ia 84° off-axis, tepat di
        // bidang samping kamera, sehingga proyeksinya "membungkus" dan
        // menutupi subjek (FGBLOCK korban23 f588-594 — baru terlihat
        // setelah F13 jadi whip 0,3 dtk: kamera tiba di hold lebih awal;
        // pullpush 0,8 dtk v7 menutupi cacat ini karena kamera masih
        // dalam perjalanan). Di (-5.5, 8.0) ia 23-28° off-axis dari
        // kamera F13 (di luar fov CU) dan 46° dari kamera F11 — aman
        // di keduanya, tetap figuran kerumunan di F10.
        who: 'teacher',
        p: [-5.5, 0, 8.0],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-8, 1.0, 9.0],
      },
      {
        who: 'rancher',
        p: [-3, 0, 8.5],
        ...seq(lf, [[0, 'idle', 'neutral']]),
        gaze: [-8, 1.0, 9.0],
      },
    );
  } else if (shot === 'bukti') {
    // Z1 LAPAK SULAP (malam, golden): grandma memeriksa koin + anting
    // di atas meja; Magee menonton dari balik meja.
    // REV v8 (Poin 33): 'think'/'point'/'shrug' -> 'idle'/'lookSide'/
    // 'idle' di MCU/CU F14/F15 (lengan X + tunjuk di t_008 v7).
    clock = 19;
    coinOut = 1;
    earringOut = 1;
    P.push(
      {
        // REV v9.3 (aksi — "Seorang nenek memeriksa semua benda itu"):
        // nenek berdiri DI SISI MEJA (-22.6, 4.2, sudah dekat benda sejak
        // awal beat) dan MENUNDUK ('tired': kepala tertunduk, badan
        // condong) saat "memeriksa", lalu menoleh curiga ('lookSide')
        // saat "Selalu". 'tired' aman di MCU/CU (lengan di sisi badan);
        // padanan "membungkuk memeriksa". Posisi STATIS: jalan mendekat
        // saat beat berjalan GAGAL gates (kamera MCU tidak mengikuti,
        // pipi keluar frame — CROP bukti0 f628).
        who: 'grandma',
        p: [-22.6, 0, 4.2],
        ...seq(lf, [
          [0, 'idle', 'suspicious'],
          [W('bukti', 'memeriksa'), 'tired', 'suspicious'],
          [W('bukti', 'Selalu'), 'lookSide', 'suspicious'],
          [W('bukti', 'Tidak'), 'idle', 'confused'],
        ]),
        gaze: [-24, 1.0, 3.6],
      },
      {
        who: 'mageeNight',
        p: [-24, 0, 2.6],
        ...seq(lf, [[0, 'idle', 'neutral']]),
        gaze: [-21.8, 1.0, 5.2],
      },
    );
  } else if (shot === 'selidik') {
    // Z4 BELAKANG LAPAK (malam, golden): paperboy merangkak dari balik
    // peti (-29.5, 5.2) ke posisi mengintai (-25.7, 3.55) selama F17 EWS;
    // F18 over-shoulder dari belakangnya ke arah meja Magee.
    // REV v2 (still 9 Des 2026): aksi jalan 'lookSide' (berdiri tegak,
    // menoleh) diganti 'tiredWalk' (membungkuk, langkah pelan) — di
    // still f0800 youngman terbaca berjalan biasa di trotoar kosong,
    // bukan menyelinap. 'tiredWalk' adalah postur membungkuk terdekat
    // yang dimiliki rig untuk "merangkak/mengintai".
    clock = 19;
    // REV v9.1 (cacat 5 — gates EDGE x6 f878-888 selidik1): ujung jalan
    // digeser +0,25 m ke selatan (3,3 -> 3,55) supaya kepala paperboy
    // keluar penuh dari frame hold F18 (dbg-f18.ts: cheekL NDC 0,78-0,81
    // = satu-satunya titik di dalam frame). Harga: F18 kehilangan
    // foreground over-shoulder, jadi MCU samping Magee yang bersih —
    // itu harga demi warnings=0 (nol waive).
    const p = walkP(-29.5, 5.2, -25.7, 3.55, 0, W('selidik', 'Magee'), lf);
    P.push(
      {
        who: 'paperboy',
        p,
        ...seq(lf, [
          [0, 'tiredWalk', 'suspicious'],
          // REV v9.3 (aksi — "mengintai"): di F19 CU ia MENGINTIP —
          // kepala menoleh ke arah Magee ('lookSide') + mata TERBUKA
          // lebar ('worried', waspada); 'determined' (mata dot) dan
          // 'suspicious' (mata lid/garis) membuat matanya tampak
          // TERPEJAM sehingga tidak terbaca mengintip.
          [W('selidik', 'menyentuh'), 'lookSide', 'worried'],
        ]),
        gaze: [-24, 1.1, 3.6],
      },
      {
        who: 'mageeNight',
        p: [-24, 0, 2.6],
        // REV v8 (Poin 33): 'present' -> 'idle' di F18 over-shoulder
        // (lengan terentang di MCU, t_011 v7).
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: 'cam',
      },
    );
  } else if (shot === 'temu') {
    // KILAS BALIK day: F20-F21 Magee mendengarkan di Z2 lorong makanan
    // (gerobak sate), F22 Magee menyiapkan koin di dalam topi (Z1).
    // Teleport Z2->Z1 terjadi TEPAT pada cut F21->F22 (kata "menyiapkan"):
    // bila teleport terjadi di tengah F21, smoothing anchor (track 10)
    // menarik kamera melintasi pasar dan OCCL menembus meja — jangan
    // pindahkan trigger ini ke kata sebelum "menyiapkan".
    clock = 12;
    if (lf < W('temu', 'menyiapkan')) {
      // REV v8: Magee (-8, 5.5) -> (-8.8, 5.5) — menjauh 0,8 m dari
      // gerobak sate supaya papan "SATE AYAM 10K" tidak tepat di belakang
      // kepalanya di F20/F21 (t_012 v7); jarak ke nurse (-6.5, 4.8)
      // jadi ~2,4 m, aman.
      // REV v9.3 (aksi — "Magee mendengarkan orang bergumam"): Magee
      // MELANGKAH pelan ke arah lapak (0,5 m ke timur, 30 frame) +
      // MENOLEH ('lookSide') saat "mendengarkan"; nurse di lapak sebelah
      // BERGUMAM (talk: true — viseme mulut bergerak, pose tetap 'idle'
      // supaya lengan aman di MCU). Tatapan Magee ke arah si penggumam,
      // bukan ke gerobak. Langkah HANYA ke timur (z tetap 5,5): langkah
      // ke utara masuk ke gerobak sate (footprint z 3,9..5,1 — LOGIC
      // temu f1000-1082 "PS in food cart"). Langkah pelan: kamera MCU
      // (±0,2 dtk smoothing) tidak bisa mengikuti langkah cepat.
      const step = cl((lf - W('temu', 'mendengarkan')) / 30, 0, 1);
      P.push({
        who: 'mageeNight',
        p: [-8.8 + 0.5 * step, 0, 5.5],
        ...seq(lf, [
          [0, 'idle', 'neutral'],
          [W('temu', 'mendengarkan'), 'lookSide', 'surprised'],
        ]),
        gaze: [-6.5, 1.2, 4.8],
      });
      // REV v6 (koreksi ref05/06 — kepadatan): 1 figuran di tepi
      // gerobak sate (-6.5, 4.8) — latar F20 MCU / F21 CU tidak boleh
      // hanya gerobak + langit; ada orang di lapak sebelah. ~25°
      // off-axis dari kamera MCU (di tepi frame), tidak menutupi Magee.
      P.push({
        who: 'nurse',
        p: [-6.5, 0, 4.8],
        talk: true,
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-8, 1.0, 4.5],
      });
    } else {
      coinOut = lf < W('temu', 'menyiapkan') ? 0 : sm01(cl((lf - W('temu', 'menyiapkan')) / 8, 0, 1));
      P.push({
        who: 'mageeNight',
        p: [-24, 0, 2.6],
        ...seq(lf, [[W('temu', 'Lalu'), 'present', 'happy']]),
        gaze: 'cam',
      });
    }
  } else if (shot === 'penjelasan') {
    // Z1 LAPAK SULAP (malam, golden): Magee menjelaskan — topi bukan
    // sihir; koin + anting tergeletak di samping topi sebagai bukti.
    // REV v2b (gates 9 Des 2026): percobaan "Magee melangkah ke samping
    // meja (-22.5, 3.5)" DIBATALKAN — ia mendarat 0,75 m dari kamera
    // F24 CU bukti (az 120), sehingga FGBLOCK 23 frame (Magee menutupi
    // 100% frame) + CAMFACE saat kamera F23->F24 dan F24->F25 melintas
    // 0,38-0,49 m dari kepalanya. Magee TETAP di balik meja (-24, 2.6)
    // seperti v1 (F24 aman: ia 25° off-axis, 2 m dari kamera). Cacat
    // visual F23 (meja memenuhi setengah frame) diperbaiki dari sisi
    // KAMERA: F23 el 5 -> 12 (takes.ts) — kamera lebih tinggi, garis
    // pandang melompati meja, meja jadi permukaan di bawah frame, bukan
    // dinding ungu.
    clock = 19;
    coinOut = 1;
    earringOut = 1;
    hatGlow = lf < W('penjelasan', 'disiapkan') ? 0 : sm01(cl((lf - W('penjelasan', 'disiapkan')) / 12, 0, 1)) * 0.5;
    P.push({
      who: 'mageeNight',
      p: [-24, 0, 2.6],
      talk: true,
      // REV v8 (Poin 33): pose 'talk' -> 'idle' di MCU F23/F25 (lengan
      // rusak di CU/MCU); talk: true (viseme mulut) tetap dipertahankan.
      // REV v9.3 (aksi — "Topi itu bukan sihir"): Magee MENEGAKKAN
      // badan ('proud', tangan di pinggang) sambil menjelaskan saat
      // "bukan". 'eureka' lama di "disiapkan" TIDAK PERNAH terlihat
      // (F24 adalah ECU top-down prop) — dihapus. Isi topi ditunjukkan
      // ECU F24 (kamera + prop), bukan tangan.
      ...seq(lf, [
        [0, 'idle', 'neutral'],
        [W('penjelasan', 'bukan'), 'proud', 'proud'],
      ]),
      gaze: 'cam',
    });
  } else if (shot === 'end') {
    // Z1+Z3 (malam, golden): "besok malam" — Magee DUDUK di peti
    // (-22.7, 2.9, hip 0,5 m, peti TIDAK didaftarkan di solids — pola
    // Kopi), topi DITUTUP di atas meja, 5 penonton berdiri mendengarkan
    // (REV v9: teacher kembali — 6 orang di FS end).
    clock = 19;
    coinOut = 1;
    earringOut = 1;
    hatClosed = lf >= W('end', 'menutup');
    P.push(
      {
        who: 'mageeNight',
        p: [-22.7, 0, 2.9],
        sit: true,
        // REV v9.3 (aksi — "duduk, dan mendengarkan"): Magee SUDAH duduk
        // (sit: true, terlihat di F26 FS); ia MENOLEH mendengarkan
        // ('lookSide') sejak "mendengarkan." pertama ("yang mau
        // mendengarkan" — ia mendengar harapan itu) sampai akhir.
        // Topi ditutup oleh st.hatClosed (prop), bukan tangan — rig
        // tidak punya gerakan menutup; dicatat jujur di PENILAIAN-v9.3.
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [W('end', 'mendengarkan.'), 'lookSide', 'neutral'],
        ]),
        gaze: 'cam',
      },
      {
        // REV v6 (F27 MS -> CU): busur digeser z 4.4-4.7 -> 5.3-5.6.
        // Kamera CU F27 (az 0, D ~1,2 m) berada di z ~4,1 — busur lama
        // (z 4,4-4,7) berada 0,3-0,6 m DI DEPAN kamera dan 1,3-1,5 m
        // di sampingnya, sehingga proyeksi youngman/oldman "membungkus"
        // dan menutupi 100% frame (FGBLOCK 25 frame + OCCL 7 frame di
        // gates v6 pertama). Busur baru (z 5,3-5,6) berada 1,2-1,5 m di
        // depan kamera CU tapi 43-47° off-axis — DI LUAR fov sempit CU
        // (fov 40, setengah-sudut horizontal ~12°) sehingga tidak masuk
        // frame. Di F26 FS (kamera z ~11) busur tetap jadi bagian grup.
        // Di F28 MCU (kamera z ~4,9) keempatnya 0,4-0,7 m di depan
        // kamera tapi 50°+ off-axis — juga di luar frame.
        // REV v9: goldman end (-20.5 -> -21.5): garis pandang F26 ke
        // kepalanya memotong z 7 di x -21,30 — tepat di tiang timur
        // gerbang (OCCL end0 98f). Di -21,5 garis pandang memotong z 7
        // di -22,20 (0,86 m dari tiang).
        who: 'goldman',
        p: [-21.5, 0, 5.3],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-22.7, 1.0, 2.9],
      },
      {
        who: 'nurse',
        p: [-25.3, 0, 5.3],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-22.7, 1.0, 2.9],
      },
      {
        who: 'grandma',
        p: [-20.5, 0, 6.2],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-22.7, 1.0, 2.9],
      },
      {
        // REV v6b: youngman (-24.0, 5.6) -> (-24.8, 6.2) — FGBLOCK
        // end2 2 frame (f1656-1658, akhir video): ia 0,8 m DI BELAKANG
        // kamera MCU F28 (z 4,79 di akhir push-in) dan 1,6 m di samping,
        // sehingga proyeksinya "membungkus" dan menutupi subjek saat
        // kamera paling dekat. Digeser 1 m lebih jauh (jarak 1,83 ->
        // 2,82 m) supaya proyeksi terbungkusnya keluar frame. Oldman
        // ikut digeser (-21.2, 5.6) -> (-20.5, 6.2) dengan alasan sama.
        // REV v8: (-24.8, 6.2) -> (-27.5, 7.5) — di FS end (t_017/t_018
        // v7) ia berdiri tepat di depan papan "SULAP MAGEE" (papan
        // x -24,675..-23,325) sehingga papan terbaca "ULAP MAGEE".
        // Di (-27.5, 7.5) ia 2,8 m di barat papan — jauh di luar
        // proyeksi papan dari kamera FS end. PERHATIAN: (-27.5, 6.2)
        // GAGAL gates (FGBLOCK end2 f1656-1658) — dari kamera MCU F28
        // ia tepat di bidang samping kamera (95° off-axis, forward
        // ~0) sehingga proyeksinya "membungkus" frame; di z 7,5 ia
        // 108° off-axis (jelas di belakang kamera) sehingga aman.
        // Youngwoman (-25.3, 5.3) tidak menghalangi papan, dibiarkan.
        who: 'paperboy',
        p: [-27.5, 0, 7.5],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-22.7, 1.0, 2.9],
      },
      {
        // REV v9 (Poin 27): teacher KEMBALI di FS end — v8 ia hilang
        // (5 dari 6 orang). Posisi (-23, 6.8): DI BELAKANG kamera CU F27
        // (z ~4,1) dan MCU F28 (z ~4,9) sehingga aman dari FGBLOCK,
        // tapi di depan kamera FS F26 (z ~11) sehingga masuk grup end.
        who: 'teacher',
        p: [-23, 0, 6.8],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-22.7, 1.0, 2.9],
      },
    );
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: K,
    meters: Mt,
    things: {},
    clock,
    nStoryCars: K.length,
    hatGlow,
    coinOut,
    earringOut,
    hatClosed,
    hatLift,
  };
}
