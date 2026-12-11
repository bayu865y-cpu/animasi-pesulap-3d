// Set & hero props for "Topi Pesulap Pasar Malam" (9 Des 2026)
// 1 dunia: pasar malam (KampungWorld, papan "PASAR MALAM" di fasad
// warung + bengkel dinamai "LAPAK BUAH" sebagai latar jauh).
// NEW props (story-local, bergaya kit — primitif + warna datar):
//   MagicTableProp — meja sulap ungu di depan fasad (-24, 3.6) + papan
//                     "SULAP MAGEE" di muka meja (teks dunia).
//   MagicHatProp   — topi sulap hitam (brim + mahkota tinggi + pita
//                     ungu + gesper emas) di atas meja; kilau (pointLight
//                     + glow sprite, dari st.hatGlow) saat benda keluar;
//                     penutup muncul saat st.hatClosed (end).
//   CoinProp       — koin emas di atas meja (pop-in, st.coinOut).
//   EarringProp    — anting emas + manik merah di atas meja (pop-in,
//                     st.earringOut).
//   WandProp       — tongkat sulap tergeletak di atas meja.
//   GiftSackProp   — karung hadiah di samping meja + di Z4.
//   FoodCartProp   — gerobak sate (Z2) + papan "SATE AYAM 10K" + tusuk
//                     sate + uap (bola putih transparan, statis — engine
//                     tidak punya partikel/asap).
//   FruitCrateProp — peti apel + jeruk (Z2).
//   JarStallProp   — meja kecil + 3 toples + papan "KACANG 5K" (Z2/Z3).
//   StringLights   — 2 tiang + kabel melengkung + 8 bohlam warna (Z3).
//   BackCratesProp — peti + karung + topi cadangan + tiang lampu (Z4).
//   SeatCrateProp  — peti duduk Magee di end (-22.7, 2.9).
//   REV v6 (koreksi ref05/06): MarketArch (gapura "PASAR MALAM" 8 m),
//   DrinkStallProp (lapak "ES TEH 5K"), GoodsRow (keranjang di trotoar),
//   FlagPoles (3 tiang bendera, memecah langit), DarkCanopy (kanopi
//   gelap Z4, kontras), BackdropFence (pagar kayu gelap barat).
//   REV v8 (10 Des 2026, Poin 35/36): tekstur kanvas karpet + taplak,
//   alas gelap Z4 (DarkGroundZ4), papan sate diperkecil + digeser,
//   +2 keranjang GoodsRow.
//   Detail prop: permata emas di topi + koin, kait anting, papan SULAP
//   MAGEE diperbesar 1,1 -> 1,35 m.
// Reused: <KampungWorld>, kit <Warung> pointLight hangat.
// Zona: Z1 lapak sulap, Z2 lorong makanan, Z3 kerumunan, Z4 belakang lapak.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {KampungWorld} from '../../engine/kits/spbu/spbu';
import type {Stage} from './stage';
import {SHOT_START} from './timeline';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => null;

type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// ---- canvas sign (pola kit: teks dicat ke canvas -> CanvasTexture) ----
const signCache = new Map<string, THREE.Texture>();
const signTex = (text: string, bg = '#241726', fg = '#ffe24a', w = 512, h = 256) => {
  const k = [text, bg, fg].join('|');
  if (!signCache.has(k)) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d')!;
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = text.split('\n');
    let fs = 92;
    g.font = `900 ${fs}px "Archivo Black", Impact, sans-serif`;
    while (Math.max(...L.map((s) => g.measureText(s).width)) > w * 0.86 && fs > 20) { fs -= 4; g.font = `900 ${fs}px "Archivo Black", Impact, sans-serif`; }
    L.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (L.length - 1) / 2) * fs * 1.15));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    signCache.set(k, t);
  }
  return signCache.get(k)!;
};

// ---- glow sprite radial (kilau topi) ----
const glowCache = new Map<string, THREE.Texture>();
const glowTex = () => {
  if (!glowCache.has('g')) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,220,140,1)');
    r.addColorStop(0.4, 'rgba(255,190,90,0.55)');
    r.addColorStop(1, 'rgba(255,180,80,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    glowCache.set('g', t);
  }
  return glowCache.get('g')!;
};

// ---- tekstur berpola (REV v8, Poin 35 — permukaan datar satu warna)
// ---- Pola digambar di canvas -> CanvasTexture (pola kit: signTex).
// ---- Ukuran canvas DISESUAIKAN dengan aspek permukaan supaya belah
// ---- ketupat tetap persegi di dunia (karpet 3,2x2,2 m -> 512x352,
// ---- taplak 1,65x0,55 m -> 512x171, alas Z4 8,5x7 m -> 512x424).
const texCache = new Map<string, THREE.Texture>();
const patternTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  if (!texCache.has(key)) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    texCache.set(key, t);
  }
  return texCache.get(key)!;
};
// kisi belah ketupat dua nada (garis diagonal bersilangan)
const diamondLattice = (g: CanvasRenderingContext2D, w: number, h: number, step: number, colA: string, colB: string) => {
  g.lineWidth = 5; g.strokeStyle = colA;
  for (let x = -h; x < w + h; x += step) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke();
    g.beginPath(); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke();
  }
  g.lineWidth = 2; g.strokeStyle = colB;
  for (let x = -h + step / 2; x < w + h; x += step) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke();
    g.beginPath(); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke();
  }
};
// karpet merah: dasar merah + kisi + border emas ganda (pola karpet Lilin)
const rugTex = () => patternTex('rug-v8', 512, 352, (g) => {
  g.fillStyle = '#7a2a2a'; g.fillRect(0, 0, 512, 352);
  diamondLattice(g, 512, 352, 64, '#93403a', '#5f1f1f');
  g.strokeStyle = '#d9a04a'; g.lineWidth = 10; g.strokeRect(14, 14, 484, 324);
  g.lineWidth = 4; g.strokeRect(34, 34, 444, 284);
});
// taplak ungu: dasar ungu + kisi emas-ungu + band bawah gelap
const clothTex = () => patternTex('cloth-v8', 512, 171, (g) => {
  g.fillStyle = '#6b3fa0'; g.fillRect(0, 0, 512, 171);
  diamondLattice(g, 512, 171, 48, '#7d4fb5', '#4a2a6a');
  g.fillStyle = '#4a2a6a'; g.fillRect(0, 138, 512, 33);
  g.strokeStyle = '#d9a04a'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, 138); g.lineTo(512, 138); g.stroke();
});
// alas gelap Z4: aspal gelap + grid lempeng + bintik (deterministik)
const rnd01 = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const darkGroundTex = () => patternTex('z4ground-v8', 512, 424, (g) => {
  g.fillStyle = '#1e2433'; g.fillRect(0, 0, 512, 424);
  g.strokeStyle = '#2e3a55'; g.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 424); g.stroke(); }
  for (let y = 0; y <= 424; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = i % 2 ? '#2a3247' : '#161c2b';
    g.fillRect(rnd01(i) * 512, rnd01(i + 1000) * 424, 3, 3);
  }
});

// ---- REV v9 (10 Des 2026, Poin 6/10/25 — malam yang benar-benar malam):
// ---- Backdrop malam: 4 bidang besar biru gelap (navy) + titik lampu
// ---- hangat, mengelilingi pasar (utara/timur/barat/selatan) supaya
// ---- langit biru siang kit (KampungWorld mengecat langitnya sendiri)
// ---- tidak terlihat di shot lebar. Bidang TIDAK didaftarkan di solids
// ---- (seperti DarkCanopy) — jauh di belakang subjek. Tekstur kanvas:
// ---- gradien navy + titik lampu hangat + bintang (deterministik).
// ---- Backdrop DISEMBUNYIKAN selama beat temu (kilas balik SIANG,
// ---- f 955..1161): langit siang flashback harus tetap siang.
const nightSkyTex = () => patternTex('night-sky-v9', 1024, 512, (g) => {
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#060a1e');
  grad.addColorStop(0.55, '#0d1533');
  grad.addColorStop(1, '#141d42');
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
  // bintang kecil di separuh atas
  for (let i = 0; i < 60; i++) {
    g.fillStyle = rnd01(i + 5000) > 0.5 ? '#e8ecff' : '#c8d2ff';
    const s = 1 + rnd01(i + 6000) * 1.6;
    g.fillRect(rnd01(i) * 1024, rnd01(i + 100) * 240, s, s);
  }
  // titik lampu hangat (jendela jauh) di separuh bawah
  const warm = ['#ffb36a', '#ffd97a', '#ff9a5a', '#ffe9b0'];
  for (let i = 0; i < 90; i++) {
    g.fillStyle = warm[i % 4];
    g.globalAlpha = 0.55 + rnd01(i + 200) * 0.45;
    const s = 2 + rnd01(i + 300) * 3.5;
    g.fillRect(rnd01(i + 400) * 1024, 240 + rnd01(i + 500) * 260, s, s);
  }
  g.globalAlpha = 1;
});
const NightBackdrop: React.FC = () => {
  const tex = nightSkyTex();
  const mat = <meshBasicMaterial map={tex} />;
  return (
    <group name="backdrop_malam_0800">
      {/* utara (belakang fasad) */}
      <mesh position={[-7.5, 7, -8]}>{<planeGeometry args={[75, 14]} />}{mat}</mesh>
      {/* timur */}
      <mesh position={[35, 7, 10]} rotation={[0, -Math.PI / 2, 0]}>{<planeGeometry args={[40, 14]} />}{mat}</mesh>
      {/* barat */}
      <mesh position={[-40, 7, 10]} rotation={[0, Math.PI / 2, 0]}>{<planeGeometry args={[40, 14]} />}{mat}</mesh>
      {/* selatan (untuk shot yang menghadap selatan, mis. ECU anting az 135) */}
      <mesh position={[-5, 7, 30]} rotation={[0, Math.PI, 0]}>{<planeGeometry args={[80, 14]} />}{mat}</mesh>
    </group>
  );
};

// ---- REV v9.1 (10 Des 2026, cacat 1 — VEGETASI HIJAU SIANG DI MALAM
// ---- HARI, cacat terbesar): kit KampungWorld mengecat rumput hijau
// ---- terang (#6fae4a, 400x400 m) + 6 pohon berdaun hijau terang di
// ---- BAWAH pasar, padahal backdrop malam navy + bintang. Di F17 EWS
// ---- lapangan hijau terang memenuhi sepertiga tengah frame; di F1/F26
// ---- pohon hijau bulat menonjol di atas gapura. Perbaikan DI LEVEL
// ---- STORY (kit bersama TIDAK disentuh — video lain tidak kena):
// ---- (a) NightGround: bidang aspal gelap (tekstur alas Z4 yang sama,
// ---- di-tile) di y 0,012 — di ATAS rumput kit (y -0,03), trotoar
// ---- (0,005) dan jalan (0,006), di BAWAH alas Z4 (0,015) dan karpet
// ---- (0,02). Mencakup x -60..35, z -20..30 (seluruh area pasar +
// ---- lapangan depan EWS + jalan selatan + rumput selatan jalan).
// ---- Tambalan selatan di y 0,008 supaya marka jalan putih (y 0,012,
// ---- z 16,6) tetap terlihat di F1/F26. TIDAK didaftarkan di solids
// ---- (permukaan tanah, bukan objek). (b) NightTrees: penutup kanopi gelap (#0d1533 = navy
// ---- backdrop) meniru 3 bola kanopi tiap pohon kit (skala 1,1x) di 6
// ---- posisi pohon kit — dari jauh pohon terbaca gelap, bukan hijau
// ---- siang; batang cokelat dibiarkan. Keduanya DISEMBUNYIKAN selama
// ---- kilas balik SIANG (f 955..1161, kondisi sama seperti
// ---- NightBackdrop) supaya lapangan siang flashback tetap siang.
// ---- MOOD tidak diubah: menaikkan MOOD menggelapkan seluruh scene
// ---- termasuk subjek.
const nightGroundTex = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (!t) {
      t = darkGroundTex().clone();
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(12, 4);
      t.needsUpdate = true;
    }
    return t;
  };
})();
const nightGroundSouthTex = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (!t) {
      t = darkGroundTex().clone();
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(12, 2);
      t.needsUpdate = true;
    }
    return t;
  };
})();
const NightGround: React.FC = () => (
  <group name="tanah_malam_0800">
    {/* bidang utama: x -60..35, z -20..12 (pasar + lapangan depan).
        REV v9.1b: diperluas dari 65x24 (x -45..20, z -12..12) — di
        still v9.1 strip hijau masih mengintip di horizon F12 (rumput
        barat-daya, melewati tepi barat x -45) dan F18 (rumput timur,
        melewati tepi timur x 20). */}
    <mesh position={[-12.5, 0.012, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[95, 32]} />
      <meshStandardMaterial map={nightGroundTex()} roughness={0.95} />
    </mesh>
    {/* tambalan selatan: x -60..35, z 12..30 — menutupi jalan kit
        (abu-abu ungu terang, ~40% frame bawah di F26) + rumput di
        selatan jalan dengan aspal gelap bergrid. y 0,008: DI BAWAH
        marka jalan putih (y 0,012, z 16,6) supaya marka tetap
        terlihat, DI ATAS jalan kit (y 0,006). Curb (z 11,9..12,2,
        y 0..0,12) menembus sambungan z 12 sehingga step 4 mm di
        sambungan tidak terlihat. */}
    <mesh position={[-12.5, 0.008, 21]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[95, 18]} />
      <meshStandardMaterial map={nightGroundSouthTex()} roughness={0.95} />
    </mesh>
  </group>
);
const NIGHT_TREES: [number, number, number][] = [
  [-9, -1.5, 1.1], [11, -2, 1.3], [-16, -2.5, 1.2],
  [31, -1.5, 1.2], [-31, -2, 1.1], [14, -1, 1.0],
];
const NightTrees: React.FC = () => (
  <group name="pohon_malam_0800">
    {NIGHT_TREES.map(([x, z, s], i) => (
      <group key={i} position={[x, 0, z]} scale={[s, s, s]}>
        <mesh position={[0, 2.5, 0]} scale={[1.1, 0.99, 1.1]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#0d1533" roughness={1} />
        </mesh>
        <mesh position={[0.45, 2.1, 0.2]} scale={[0.77, 0.66, 0.77]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#0d1533" roughness={1} />
        </mesh>
        <mesh position={[-0.4, 2.2, -0.1]} scale={[0.77, 0.72, 0.77]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#0d1533" roughness={1} />
        </mesh>
      </group>
    ))}
  </group>
);

// ---- REV v9: lampu gantung di atas lapak + gerbang (motif malam, kembali
// ---- di >=5 shot — Poin 20). Dua untai bohlam hangat: satu melintasi
// ---- gapura (z 2,15, di depan spanduk), satu di atas meja sulap.
// ---- Bohlam meshBasicMaterial (menyala sendiri, tidak kena MOOD).
const StallLights: React.FC = () => {
  const archPts: [number, number, number][] = [[-26.5, 4.25, 2.15], [-24, 3.95, 2.15], [-21.5, 4.25, 2.15]];
  const archCurve = new THREE.CatmullRomCurve3(archPts.map((p) => new THREE.Vector3(...p)));
  const archWire = new THREE.TubeGeometry(archCurve, 12, 0.012, 6, false);
  const tablePts: [number, number, number][] = [[-27.5, 3.1, 4.4], [-24, 2.8, 4.4], [-20.5, 3.1, 4.4]];
  const tableCurve = new THREE.CatmullRomCurve3(tablePts.map((p) => new THREE.Vector3(...p)));
  const tableWire = new THREE.TubeGeometry(tableCurve, 12, 0.012, 6, false);
  const cols = ['#ffd97a', '#ffb36a', '#ffe9b0'];
  return (
    <group name="lampu_lapak_0800">
      <mesh geometry={archWire} material={new THREE.MeshStandardMaterial({color: '#1b1c24', roughness: 0.7})} />
      <mesh geometry={tableWire} material={new THREE.MeshStandardMaterial({color: '#1b1c24', roughness: 0.7})} />
      {Array.from({length: 6}, (_, i) => {
        const q = archCurve.getPoint(0.08 + (i / 5) * 0.84);
        return (
          <mesh key={'a' + i} position={[q.x, q.y - 0.09, q.z]}>
            <sphereGeometry args={[0.055, 10, 8]} />
            <meshBasicMaterial color={cols[i % 3]} />
          </mesh>
        );
      })}
      {Array.from({length: 6}, (_, i) => {
        const q = tableCurve.getPoint(0.08 + (i / 5) * 0.84);
        return (
          <mesh key={'t' + i} position={[q.x, q.y - 0.09, q.z]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshBasicMaterial color={cols[(i + 1) % 3]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- REV v9 (Poin 28): papan bukti "BARANG DARI TOPI" — papan besar di
// ---- samping lapak (timur gapura, menempel fasad), terisi bertahap:
// ---- judul selalu ada; baris 1 muncul beat korban1, baris 2 beat
// ---- korban2, stempel "HAMPIR BENAR" beat bukti. Tiap baris bidangnya
// ---- sendiri (signTex per baris) supaya munculnya independen.
// ---- Posisi (-20.6, z 1,82), lebar 1,3 m: dihitung dari proyeksi kamera
// ---- (dbg-cam.ts) — di F14 MCU bukti papan masuk frame ~penuh dan
// ---- terbaca (~560 px); di F26 FS end tampil utuh di tepi kanan.
// ---- Papan lama (1,9 m di -20,2) hanya terlihat ~40% di F14.
// ---- Tidak menutupi papan warung "PASAR MALAM" (x -25,6..-22,4).
// ---- Didaftarkan di solids.ts ('evidence board').
const EvidenceBoard: React.FC<{f: number}> = ({f}) => {
  const row1 = f >= SHOT_START.korban1;
  const row2 = f >= SHOT_START.korban2;
  const stamp = f >= SHOT_START.bukti;
  return (
    <group name="papan_bukti_0800">
      {/* papan kayu belakang */}
      <mesh position={[-20.6, 1.35, 1.78]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 1.6, 0.06]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
      </mesh>
      {/* judul */}
      <mesh position={[-20.6, 1.85, 1.83]}>
        <planeGeometry args={[1.15, 0.34]} />
        <meshBasicMaterial map={signTex('BARANG DARI TOPI', '#241726', '#ffe24a', 1024, 256)} />
      </mesh>
      {/* baris 1: koin */}
      {row1 && (
        <mesh position={[-20.6, 1.5, 1.83]}>
          <planeGeometry args={[1.15, 0.22]} />
          <meshBasicMaterial map={signTex('koin emas → cokelat', '#2a1a2e', '#ffd97a', 1024, 192)} />
        </mesh>
      )}
      {/* baris 2: anting */}
      {row2 && (
        <mesh position={[-20.6, 1.22, 1.83]}>
          <planeGeometry args={[1.15, 0.22]} />
          <meshBasicMaterial map={signTex('anting kanan → kiri', '#2a1a2e', '#ffd97a', 1024, 192)} />
        </mesh>
      )}
      {/* stempel */}
      {stamp && (
        <mesh position={[-20.6, 0.88, 1.84]} rotation={[0, 0, -0.05]}>
          <planeGeometry args={[0.9, 0.22]} />
          <meshBasicMaterial map={signTex('HAMPIR BENAR', '#f4ead6', '#c8372a', 1024, 256)} />
        </mesh>
      )}
    </group>
  );
};

// ---- REV v9 (Poin 22): gerbang depan "PASAR MALAM" — framing berlapis
// ---- untuk F1 WS (dan F26 FS end). Posisi DIHITUNG dari kamera F1
// ---- sebenarnya (dbg-cam.ts): kamera F1 di (-20.7, 4.0, 15.2), sumbu
// ---- memotong z 7 di x -23,64, setengah-lebar frame di sana 2,6 m
// ---- (menyempit ke 2,36 m selama push). Tiang di x -25,94/-21,34
// ---- (±2,3 m dari sumbu) tetap terlihat sepanjang hold, bergeser ke
// ---- tepi frame; garis pandang ke kepala mageeNight/goldman/nurse
// ---- bersih 1,0-1,5 m dari tiang. Gerbang selalu dirender (bukan
// ---- cuma hook) supaya konsisten dengan solids + membingkai FS end juga.
// ----
// ---- TINGGI GERBANG 2,75 m (BUKAN 5,3 m) — keputusan dari hitung
// ---- garis pandang (dbg-gate.ts): garis wajah F1 memotong z 7 di
// ---- y 1,59-2,19, sedangkan garis wajah EWS F17 memotong z 7 di
// ---- y 2,38-4,77. Tiang 5,3 m menabrak garis EWS ke mageeNight
// ---- (OCCL selidik0 102f di az 35) dan sapuan paperboy (8f di az 20);
// ---- spanduk harus di ATAS garis F1 (y > 2,19) dan tiang di BAWAH
// ---- garis EWS paperboy saat menyapu tiang barat (y ~3,08) —
// ---- tiang 2,75 m memenuhi keduanya (F1 lolos 0,16 m, EWS lolos
// ---- 0,33 m). REV v9.1: spanduk gerbang DIHAPUS (cacat 2 —
// ---- menumpuk dengan papan warung di F26); tiang tetap 2,75 m.
// ---- Didaftarkan di solids.ts ('gate post' saja).
const FrontGate: React.FC = () => (
  <group name="gerbang_depan_0800">
    {[[-25.94], [-21.34]].map(([x], i) => (
      <mesh key={i} position={[x, 1.375, 7.0]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 2.75, 8]} />
        <meshStandardMaterial color="#5f3f24" roughness={0.7} />
      </mesh>
    ))}
    {/* REV v9.1 (cacat 2): spanduk gerbang DIHAPUS — menumpuk dengan
        papan warung di F26 (yang tengah setengah tertutup). Tersisa 2
        spanduk "PASAR MALAM" (gapura + warung), keduanya utuh.
        Solid 'gate beam' ikut dihapus dari solids.ts. */}
    {/* lampu kecil di gerbang — tetap, menerangi tiang */}
    <pointLight position={[-25.2, 2.3, 7.0]} intensity={3} distance={6} decay={1.6} color="#ffb36a" />
    <pointLight position={[-22.1, 2.3, 7.0]} intensity={3} distance={6} decay={1.6} color="#ffb36a" />
  </group>
);

// ---- meja sulap ungu + papan "SULAP MAGEE" ----
// Footprint x -24.8..-23.2, z 3.2..4.0, tinggi 0.95 (lihat solids.ts).
const MagicTableProp: React.FC = () => (
  <group name="meja_sulap_0800">
    {/* kaki */}
    {[[-24.6, 3.35], [-23.4, 3.35], [-24.6, 3.85], [-23.4, 3.85]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.45, z]} castShadow>
        <boxGeometry args={[0.08, 0.9, 0.08]} />
        <meshStandardMaterial color="#4a2a6a" roughness={0.7} />
      </mesh>
    ))}
    {/* taplak ungu menggantung — REV v8 (Poin 35): tekstur kanvas
        (kisi emas + band bawah gelap), bukan ungu datar. Papan
        "SULAP MAGEE" menutupi tengah muka meja; pola tampil di
        sisi/tepi + muka samping (terlihat dari F4/F4b az 70). */}
    <mesh position={[-24, 0.68, 3.6]} castShadow receiveShadow>
      <boxGeometry args={[1.65, 0.55, 0.85]} />
      <meshStandardMaterial map={clothTex()} roughness={0.8} />
    </mesh>
    {/* papan atas — REV v9 (Poin 24/35): permukaan atas meja kini
        berpola (clothTex, kisi emas) bukan ungu datar — penting untuk
        top-down ECU F24 yang memotret meja dari atas. */}
    <mesh position={[-24, 0.95, 3.6]} castShadow receiveShadow>
      <boxGeometry args={[1.6, 0.06, 0.8]} />
      <meshStandardMaterial map={clothTex()} roughness={0.6} />
    </mesh>
    {/* papan nama di muka meja, menghadap penonton (+z).
        REV v6 (koreksi ref05/06 — teks dunia besar): 1,1 x 0,42 m →
        1,35 x 0,5 m — papan lapak harus sebesar papan referensi
        ("BENGKEL MOTOR", "NOTA SERVIS Rp200.000"), bukan kecil di latar. */}
    <mesh position={[-24, 0.68, 4.04]}>
      <planeGeometry args={[1.35, 0.5]} />
      <meshBasicMaterial map={signTex('SULAP\nMAGEE', '#2a1040', '#ffd23c', 512, 256)} />
    </mesh>
  </group>
);

// ---- topi sulap di atas meja ----
// Pusat (-24, 0.98, 3.55): brim r 0.28 + mahkota r 0.17/0.19 tinggi 0.34
// + pita ungu + gesper emas. Kilau = pointLight hangat + glow sprite
// menghadap kamera (ry dari posisi kamera), opacity = hatGlow.
// Penutup (disc) muncul saat hatClosed (end: Magee menutup topi).
// REV v9.3 (aksi — "mengangkat topinya tinggi-tinggi"): lift 0..1
// menaikkan seluruh topi 0,5 m ke udara (tangan Magee ikut naik
// 'eureka' di saat yang sama); turun kembali sebelum "keluar".
// REV v9.3b: topi juga bergeser 0,5 m ke UTARA (z 3,55 -> 3,05, ke arah
// Magee) saat terangkat — di F4 MS topi di atas meja (z 3,55) berada
// 0,95 m di selatan Magee = DI LUAR frame kiri; tanpa geseran, topi +
// kilau tidak terlihat sama sekali. Dengan geseran, topi melayang di
// celah meja-Magee, di dalam frame, berlatar tirai oranye.
const MagicHatProp: React.FC<{glow: number; closed: boolean; lift: number; cam: THREE.Vector3}> = ({glow, closed, lift, cam}) => {
  const ry = Math.atan2(cam.x - -24, cam.z - 3.55);
  return (
    <group position={[-24, 0.98 + lift * 0.5, 3.55 - lift * 0.5]} name="topi_sulap_0800">
      {/* brim */}
      <mesh position={[0, 0.01, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.02, 24]} />
        <meshStandardMaterial color="#1b1c24" roughness={0.5} />
      </mesh>
      {/* mahkota */}
      <mesh position={[0, 0.19, 0]} castShadow>
        <cylinderGeometry args={[0.165, 0.185, 0.34, 24]} />
        <meshStandardMaterial color="#1b1c24" roughness={0.5} />
      </mesh>
      {/* pita ungu */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.07, 24]} />
        <meshStandardMaterial color="#6b3fa0" roughness={0.6} />
      </mesh>
      {/* gesper emas di depan (menghadap penonton) */}
      <mesh position={[0, 0.06, 0.19]}>
        <boxGeometry args={[0.06, 0.05, 0.015]} />
        <meshStandardMaterial color="#f4bc2a" roughness={0.3} metalness={0.5} />
      </mesh>
      {/* REV v6 (koreksi ref05/06 — prop detail): permata emas di depan
          mahkota (octahedron, menangkap cahaya) — topi sulap harus punya
          detail terbaca seperti guci naga emas ref02, bukan bentuk polos. */}
      <mesh position={[0, 0.24, 0.17]}>
        <octahedronGeometry args={[0.035, 0]} />
        <meshStandardMaterial color="#ffd23c" roughness={0.2} metalness={0.7} />
      </mesh>
      {/* REV v9.1c (cacat F24 — interior topi masih cokelat terang):
          penutup dalam gelap di atas mahkota. Puncak mahkota (tutup
          silinder #1b1c24) dibakar lampu kilau jadi cakram cokelat di
          top-down ECU; cakram #0a0a10 ini membuat interior topi gelap
          seperti topi asli. r 0,16 (di dalam tepi mahkota 0,165),
          y 0,37 — 5 mm di atas tutup mahkota, tanpa bidang koplanar
          (tidak z-fight). Dari sudut rendah (F3, el 5) nyaris tidak
          terlihat. Saat topi ditutup (end) tersembunyi di bawah
          penutup ungu (r 0,17). */}
      <mesh position={[0, 0.37, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.01, 24]} />
        <meshStandardMaterial color="#0a0a10" roughness={1} />
      </mesh>
      {/* penutup saat topi ditutup (end) */}
      {closed && (
        <mesh position={[0, 0.37, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.17, 0.02, 24]} />
          <meshStandardMaterial color="#2a1040" roughness={0.6} />
        </mesh>
      )}
      {/* kilau: lampu + sprite (hanya saat glow > 0).
          REV v9.1 (cacat F24): lampu lama di y 0,5 — hanya 0,14 m di
          atas mahkota — membakar puncak mahkota jadi krem menyala di
          top-down ECU. Lampu naik ke y 1,0 + intensitas 9 -> 4.
          REV v9.1b: masih krem kecokelatan di still f1320 — lampu
          naik lagi ke y 1,5 + intensitas 4 -> 2,5 (penerangan di
          mahkota turun ~4x). Kilau di shot rendah tetap dari sprite
          (tidak berubah).
          Sprite disembunyikan bila kamera hampir tepat di atas topi
          (elevasi > 60°): dari atas, bidang vertikal sprite hanya
          terbaca sebagai garis terang melintasi topi. */}
      {glow > 0.01 && (
        <>
          <pointLight position={[0, 1.5, 0]} intensity={glow * 2.5} distance={5} decay={1.6} color="#ffd97a" />
          {Math.atan2(cam.y - 1.16, Math.hypot(cam.x - -24, cam.z - 3.55)) < Math.PI / 3 && (
            <mesh position={[0, 0.25, 0]} rotation={[0, ry, 0]}>
              <planeGeometry args={[1.1, 1.1]} />
              <meshBasicMaterial map={glowTex()} transparent opacity={glow * 0.75} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
          )}
        </>
      )}
    </group>
  );
};

// ---- koin emas di atas meja (pop-in) ----
const CoinProp: React.FC<{k: number}> = ({k}) => {
  if (k < 0.01) return null;
  return (
    <group position={[-23.64, 0.99, 3.45]} scale={k} name="koin_emas_0800">
      <mesh position={[0, 0.008, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.016, 20]} />
        <meshStandardMaterial color="#f4bc2a" roughness={0.3} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.017, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.004, 20]} />
        <meshStandardMaterial color="#ffe9a0" roughness={0.25} metalness={0.5} />
      </mesh>
      {/* REV v6 (koreksi ref05/06 — prop detail): permata kecil di tengah
          koin (octahedron emas) — di ECU koin harus terbaca detailnya,
          seperti display angka "66.200" ref05, bukan cakram polos. */}
      <mesh position={[0, 0.022, 0]}>
        <octahedronGeometry args={[0.014, 0]} />
        <meshStandardMaterial color="#ffd23c" roughness={0.2} metalness={0.7} />
      </mesh>
    </group>
  );
};

// ---- anting emas + manik merah di atas meja (pop-in) ----
const EarringProp: React.FC<{k: number}> = ({k}) => {
  if (k < 0.01) return null;
  return (
    <group position={[-24.36, 0.99, 3.45]} scale={k} rotation={[0, 0.5, 0]} name="anting_0800">
      {/* lingkaran emas tergeletak miring */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2 + 0.35, 0, 0]} castShadow>
        <torusGeometry args={[0.035, 0.008, 8, 20]} />
        <meshStandardMaterial color="#f4bc2a" roughness={0.3} metalness={0.5} />
      </mesh>
      {/* manik merah */}
      <mesh position={[0, 0.014, 0.03]}>
        <sphereGeometry args={[0.013, 10, 8]} />
        <meshStandardMaterial color="#c8372a" roughness={0.3} />
      </mesh>
      {/* REV v6 (koreksi ref05/06 — prop detail): kait anting (busur torus
          emas di atas cincin) — anting harus terbaca sebagai anting
          (cincin + kait + manik), bukan sekadar cincin polos. */}
      <mesh position={[0, 0.035, -0.01]} rotation={[0, 0, 0.6]}>
        <torusGeometry args={[0.016, 0.004, 6, 12, 4.2]} />
        <meshStandardMaterial color="#f4bc2a" roughness={0.3} metalness={0.5} />
      </mesh>
    </group>
  );
};

// ---- tongkat sulap tergeletak di atas meja ----
const WandProp: React.FC = () => (
  <group position={[-24, 0.99, 3.9]} rotation={[0, 0.35, 0]} name="tongkat_0800">
    <mesh position={[0, 0.012, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.012, 0.012, 0.7, 8]} />
      <meshStandardMaterial color="#1b1c24" roughness={0.5} />
    </mesh>
    <mesh position={[0.36, 0.012, 0]}>
      <sphereGeometry args={[0.02, 10, 8]} />
      <meshStandardMaterial color="#f4f1e2" roughness={0.3} />
    </mesh>
  </group>
);

// ---- karung hadiah ----
const GiftSack: React.FC<{p: [number, number, number]; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s} name="karung_hadiah_0800">
    {/* REV v2 (still 9 Des 2026): bola r 0,32 m (diameter 0,64 m) terbaca
        sebagai BALON cokelat raksasa di f0860 (sebesar torso youngman).
        Karung hadiah diperkecil ke r 0,2 m (diameter 0,4 m) dan
        dipipihkan (scale y 0,75) supaya terbaca karung, bukan bola. */}
    <mesh position={[0, 0.13, 0]} castShadow>
      <sphereGeometry args={[0.2, 12, 10]} />
      <meshStandardMaterial color="#8a5a32" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.13, 0]} scale={[1, 0.75, 1]}>
      <sphereGeometry args={[0.2, 12, 10]} />
      <meshStandardMaterial color="#8a5a32" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.03, 0.08, 0.08, 10]} />
      <meshStandardMaterial color="#5f3f24" roughness={0.8} />
    </mesh>
  </group>
);

// ---- gerobak sate (Z2 lorong makanan) ----
// Footprint x -9.0..-7.0, z 3.9..5.1, tinggi 1.5 (lihat solids.ts).
const FoodCartProp: React.FC = () => (
  <group name="gerobak_sate_0800">
    {/* roda */}
    {[[-8.95, 4.15], [-8.95, 4.85]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.22, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.06, 16]} />
        <meshStandardMaterial color="#26222a" roughness={0.7} />
      </mesh>
    ))}
    {/* badan */}
    <mesh position={[-8, 0.75, 4.5]} castShadow receiveShadow>
      <boxGeometry args={[1.8, 0.7, 0.9]} />
      <meshStandardMaterial color="#7a3b22" roughness={0.7} />
    </mesh>
    <mesh position={[-8, 1.12, 4.5]} castShadow>
      <boxGeometry args={[1.9, 0.05, 1.0]} />
      <meshStandardMaterial color="#a9713f" roughness={0.6} />
    </mesh>
    {/* panggangan + tusuk sate */}
    <mesh position={[-8.3, 1.16, 4.5]} castShadow>
      <boxGeometry args={[0.7, 0.05, 0.5]} />
      <meshStandardMaterial color="#26222a" roughness={0.6} />
    </mesh>
    {[-0.25, -0.08, 0.09, 0.26].map((dx, i) => (
      <mesh key={i} position={[-8.3 + dx, 1.2, 4.5]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
        <meshStandardMaterial color={i % 2 === 0 ? '#c98f3e' : '#8a5a32'} roughness={0.6} />
      </mesh>
    ))}
    {/* uap (bola putih transparan, statis — engine tidak punya partikel) */}
    {[[0, 1.45, 0], [0.12, 1.62, 0.05], [-0.1, 1.78, -0.04]].map(([dx, y, dz], i) => (
      <mesh key={i} position={[-8.3 + dx, y, 4.5 + dz]}>
        <sphereGeometry args={[0.09 + i * 0.02, 10, 8]} />
        <meshBasicMaterial color="#f4f1e2" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    ))}
    {/* tiang + atap garis merah-putih */}
    {[[-8.85, 3.95], [-7.15, 3.95], [-8.85, 5.05], [-7.15, 5.05]].map(([x, z], i) => (
      <mesh key={i} position={[x, 1.5, z]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.8, 8]} />
        <meshStandardMaterial color="#5f3f24" roughness={0.7} />
      </mesh>
    ))}
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[-8.65 + i * 0.45, 1.92, 4.5]} castShadow>
        <boxGeometry args={[0.45, 0.04, 1.2]} />
        <meshStandardMaterial color={i % 2 === 0 ? '#c8372a' : '#f4f1e2'} roughness={0.7} />
      </mesh>
    ))}
    {/* papan menu di muka gerobak — REV v8: 1,2x0,5 m di (-8, 0.72)
        -> 0,8x0,35 m di (-7.5, 0.72). Papan lama masuk frame F20/F21
        (x -9,37..-8,14 di bidang papan) tepat di belakang kepala Magee
        sehingga terbaca "ATE... 1" (t_012 v7); papan baru (x -7,9..-7,1)
        + Magee digeser ke (-8.8, 5.5) menaruh papan di luar frame. */}
    <mesh position={[-7.5, 0.72, 4.97]}>
      <planeGeometry args={[0.8, 0.35]} />
      <meshBasicMaterial map={signTex('SATE AYAM\n10K', '#3a2418', '#ffe9b0', 512, 256)} />
    </mesh>
    {/* lampu hangat gerobak */}
    <pointLight position={[-8, 2.0, 4.5]} intensity={5} distance={7} decay={1.6} color="#ffb36a" />
  </group>
);

// ---- peti buah (Z2) ----
const FruitCrateProp: React.FC = () => (
  <group position={[-5, 0, 4.2]} name="peti_buah_0800">
    <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.2, 0.5, 0.8]} />
      <meshStandardMaterial color="#8a5a32" roughness={0.7} />
    </mesh>
    {/* apel merah + jeruk */}
    {[[-0.35, 0.55, -0.15], [-0.1, 0.55, 0.15], [0.15, 0.55, -0.1], [0.4, 0.55, 0.12], [-0.22, 0.68, 0.05], [0.28, 0.68, -0.18]].map(([x, y, z], i) => (
      <mesh key={i} position={[x, y, z]} castShadow>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial color={i % 2 === 0 ? '#c8372a' : '#e8662a'} roughness={0.5} />
      </mesh>
    ))}
  </group>
);

// ---- meja kecil + 3 toples + papan "KACANG 5K" (Z2/Z3) ----
const JarStallProp: React.FC = () => (
  <group position={[-1, 0, 4.5]} name="lapak_kacang_0800">
    <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.2, 0.06, 0.7]} />
      <meshStandardMaterial color="#a9713f" roughness={0.7} />
    </mesh>
    {[[-0.4, 0], [0, 0.05], [0.4, -0.05]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.2, z]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.36, 10]} />
        <meshStandardMaterial color="#5f3f24" roughness={0.6} />
      </mesh>
    ))}
    {[-0.4, 0, 0.4].map((x, i) => (
      <mesh key={'j' + i} position={[x, 0.62, i === 1 ? 0.05 : i === 2 ? -0.05 : 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.22, 14]} />
        <meshStandardMaterial color={['#c98f3e', '#8a5a32', '#d9a04a'][i]} roughness={0.4} />
      </mesh>
    ))}
    <mesh position={[0, 0.62, 0.37]}>
      <planeGeometry args={[0.9, 0.4]} />
      <meshBasicMaterial map={signTex('KACANG\n5K', '#2a5f9a', '#ffe9b0', 512, 256)} />
    </mesh>
  </group>
);

// ---- string light (Z3 kerumunan): 2 tiang + kabel + 8 bohlam warna ----
const StringLights: React.FC = () => {
  const pts: [number, number, number][] = [[-14, 2.6, 7.5], [-11, 2.2, 7.5], [-8, 2.15, 7.5], [-5, 2.2, 7.5], [-2, 2.6, 7.5]];
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const wire = new THREE.TubeGeometry(curve, 20, 0.012, 6, false);
  const cols = ['#ff5a3c', '#ffd23c', '#4ade80', '#5aa8ff'];
  return (
    <group name="string_light_0800">
      {[[-14, 7.5], [-2, 7.5]].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.3, z]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 2.6, 8]} />
          <meshStandardMaterial color="#5f3f24" roughness={0.7} />
        </mesh>
      ))}
      <mesh geometry={wire} material={new THREE.MeshStandardMaterial({color: '#1b1c24', roughness: 0.7})} />
      {Array.from({length: 8}, (_, i) => {
        const q = curve.getPoint(0.08 + (i / 7) * 0.84);
        return (
          <mesh key={i} position={[q.x, q.y - 0.09, q.z]}>
            <sphereGeometry args={[0.055, 10, 8]} />
            <meshBasicMaterial color={cols[i % 4]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- peti + karung + topi cadangan + tiang lampu (Z4 belakang lapak) ----
const BackCratesProp: React.FC = () => (
  <group name="belakang_lapak_0800">
    {/* peti bawah + peti atas */}
    <mesh position={[-31.5, 0.45, 5.5]} castShadow receiveShadow>
      <boxGeometry args={[0.9, 0.9, 0.9]} />
      <meshStandardMaterial color="#8a5a32" roughness={0.8} />
    </mesh>
    <mesh position={[-31.5, 1.25, 5.5]} castShadow>
      <boxGeometry args={[0.7, 0.7, 0.7]} />
      <meshStandardMaterial color="#a9713f" roughness={0.8} />
    </mesh>
    {/* topi cadangan di atas peti */}
    <group position={[-31.5, 1.6, 5.5]}>
      <mesh position={[0, 0.01, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.02, 20]} />
        <meshStandardMaterial color="#1b1c24" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.3, 20]} />
        <meshStandardMaterial color="#1b1c24" roughness={0.5} />
      </mesh>
    </group>
    {/* karung */}
    <GiftSack p={[-30.5, 0, 7.0]} s={0.9} />
    <GiftSack p={[-31.8, 0, 7.2]} s={0.75} />
    {/* tiang lampu tunggal */}
    <mesh position={[-31.5, 1.1, 4.2]} castShadow>
      <cylinderGeometry args={[0.04, 0.05, 2.2, 8]} />
      <meshStandardMaterial color="#26222a" roughness={0.7} />
    </mesh>
    <mesh position={[-31.5, 2.22, 4.2]}>
      <sphereGeometry args={[0.09, 10, 8]} />
      <meshBasicMaterial color="#ffd97a" />
    </mesh>
    {/* REV v6: lampu Z4 diperkuat 5 -> 8, jarak 6 -> 5 m — satu-satunya
        sumber hangat di bawah kanopi gelap (DarkCanopy), jadi kolam
        cahaya di zona gelap, bukan terang merata. */}
    <pointLight position={[-31.5, 2.1, 4.2]} intensity={8} distance={5} decay={1.6} color="#ffb36a" />
  </group>
);

// ---- peti duduk Magee (end) ----
const SeatCrateProp: React.FC = () => (
  <group position={[-22.7, 0, 2.9]} name="peti_duduk_0800">
    {/* REV v2 (still 9 Des 2026): 1,0 x 0,5 x 0,8 m TERLALU BESAR —
        di f1640 (MCU end) peti memenuhi ~45% bawah frame seperti peti
        mati; di f0200 (MS tokoh) peti jadi kotak cokelat besar di
        foreground. Bangku kecil 0,55 x 0,5 x 0,45 m; tinggi tetap 0,5 m
        agar pinggul Magee duduk (hip 0,5 m di stage.ts end) tetap pas. */}
    <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.55, 0.5, 0.45]} />
      <meshStandardMaterial color="#7a6a4a" roughness={0.8} />
    </mesh>
  </group>
);

// ---- karpet merah di depan meja sulap (mengisi lantai bawah di WS) ----
// REV v8 (Poin 35): tekstur kanvas (kisi + border emas), bukan merah datar.
// REV v9.1 (cacat 6 — jalan bawah WS/FS ~35% kosong): karpet KEDUA di
// selatan karpet pertama (z 7,4, pola sama — bukan satu bidang besar
// supaya tekstur tidak meregang), menutupi trotoar pink di tengah-bawah
// frame F1/F26 dengan pola, bukan bidang kosong.
const RugProp: React.FC = () => (
  <group name="karpet_merah_0800">
    <mesh position={[-24, 0.02, 5.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[3.2, 2.2]} />
      <meshStandardMaterial map={rugTex()} roughness={0.9} />
    </mesh>
    <mesh position={[-24, 0.02, 7.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[3.2, 2.2]} />
      <meshStandardMaterial map={rugTex()} roughness={0.9} />
    </mesh>
    {/* REV v9.2 (Poin 34 — pita jalan bawah F1/F26 kosong): karpet KETIGA
        (runner 2,0x1,5 m) di selatan karpet kedua (z 9,8) — memanjangkan
        karpet merah ke arah kamera sehingga pita bawah frame lebar
        terisi pola, bukan aspal kosong. Sempit (2,0 m) supaya dari FS
        tidak selebar frame. */}
    <mesh position={[-24, 0.02, 9.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[2.0, 1.5]} />
      <meshStandardMaterial map={rugTex()} roughness={0.9} />
    </mesh>
    {/* REV v9.2e2 (F26: keranjang bawah raksasa MASIH ADA di f1530_v92e
        — diagnosis v9.2d SALAH: raksasa itu BUKAN z 21 x -24 (di
        belakang kamera, tidak terlihat) melainkan z 19 x -27,5.
        Bukti ukur (dbg-f26.ts, camAt f1530): kamera F26 di
        (-27,91, 1,1, 20,4) — z 19 x -27,5 proyeksinya NDC (0,07, -0,65)
        = px (577, 1586), tepat di tengah keranjang raksasa; z 21 x -24
        NDC x 23,94 = jauh di luar frame. Pelajaran: JANGAN menebak
        keranjang mana dari komentar putaran lalu — ukur lewat proyeksi
        kamera (dbg-f26.ts). Perbaikan: x -27,5 DIHAPUS dari deret z 19.
        Karpet keempat v9.2e (z 20,5, x -24) juga TIDAK terlihat (di
        bidang kamera) — dipindah ke z 18,0, sumbu x -27: menutupi
        pita bawah y ~1150-1870 dengan pola, tanpa objek raksasa. */}
    <mesh position={[-27, 0.02, 18.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[3.2, 2.2]} />
      <meshStandardMaterial map={rugTex()} roughness={0.9} />
    </mesh>
  </group>
);

// ---- REV v6 (koreksi ref05/06, 9 Des 2026): kepadatan + teks besar +
// ---- cahaya kontras. Pola referensi: tiap frame PENUH (depan-tengah-
// ---- belakang ada isi), papan sebesar "BENGKEL MOTOR", bayangan +
// ---- area gelap di zona belakang. Prop-prop di bawah story-local.

// Gapura "PASAR MALAM" (papan BESAR, pola ref05 "BENGKEL MOTOR" merah
// selebar frame): 2 tiang kayu + spanduk 5 x 1,1 m di y 3,6..4,7
// menghadap selatan (+z, ke arah kamera WS/FS). Spanduk di atas garis
// pandang ke orang (y <= 1,7) sehingga tidak menutupi subjek.
// REV v7 (still v6 f0025/f1530): v6 meletakkan gapura di z 8 (pintu
// masuk pasar) dengan spanduk 8 m — TAPI kamera WS/FS berada di
// z ~10-11, jadi gapura hanya 3 m dari kamera dan spanduk 8 m terpotong
// ("ASAR MALAM" / "SAR MALAM"). Aturan: spanduk lebar butuh kamera
// jauh — fov horizontal 9:16 ~32°, jadi spanduk 8 m butuh jarak ~14 m,
// sedangkan kamera WS hanya ~6,5 m dari subjek. Gapura dipindah ke
// z 2,0 (tepat di depan fasad, di belakang meja sulap, membingkai
// Magee + meja dari belakang) dengan spanduk 5 m (x -26,5..-21,5):
// jarak ke kamera WS/FS ~8,5-9,5 m, frame selebar ~5-5,5 m di sana,
// sehingga "PASAR MALAM" muat utuh. Tiang di x -26,5/-21,5 (2,5 m
// off-axis dari Magee) — di luar fov sempit MCU/CU. Verifikasi gates
// (solids: 'arch pole').
const MarketArch: React.FC = () => (
  <group name="gapura_pasar_malam_0800">
    {[[-26.5, 2.0], [-21.5, 2.0]].map(([x, z], i) => (
      <mesh key={i} position={[x, 2.25, z]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 4.5, 8]} />
        <meshStandardMaterial color="#5f3f24" roughness={0.7} />
      </mesh>
    ))}
    {/* spanduk merah, teks kuning besar */}
    <mesh position={[-24, 4.15, 2.0]}>
      <planeGeometry args={[5, 1.1]} />
      <meshBasicMaterial map={signTex('PASAR MALAM', '#a01818', '#ffe24a', 1024, 160)} />
    </mesh>
    {/* lampu kecil di bawah spanduk (2 titik hangat) */}
    <pointLight position={[-26, 3.4, 1.6]} intensity={3} distance={6} decay={1.6} color="#ffb36a" />
    <pointLight position={[-22, 3.4, 1.6]} intensity={3} distance={6} decay={1.6} color="#ffb36a" />
  </group>
);

// ---- lapak minuman (Z2/Z3, mengisi celah antara gerobak sate x -8 dan
// ---- tiang string light x -14): meja + 3 botol warna + 2 gelas + papan
// ---- "ES TEH 5K". Footprint x -12,6..-11,4, z 4,1..4,9, tinggi 1,0
// ---- (lihat solids.ts: 'drink stall').
const DrinkStallProp: React.FC = () => (
  <group position={[-12, 0, 4.5]} name="lapak_minuman_0800">
    <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.2, 0.9, 0.8]} />
      <meshStandardMaterial color="#2f6f73" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.92, 0]} castShadow>
      <boxGeometry args={[1.3, 0.05, 0.9]} />
      <meshStandardMaterial color="#a9713f" roughness={0.6} />
    </mesh>
    {/* botol warna */}
    {[[-0.35, '#c8372a'], [0, '#e8662a'], [0.35, '#4ade80']].map(([x, c], i) => (
      <mesh key={i} position={[x as number, 1.1, -0.1]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.3, 10]} />
        <meshStandardMaterial color={c as string} roughness={0.4} />
      </mesh>
    ))}
    {/* gelas */}
    {[[-0.15, 0.2], [0.2, 0.25]].map(([x, z], i) => (
      <mesh key={i} position={[x, 1.0, z]}>
        <cylinderGeometry args={[0.05, 0.04, 0.12, 10]} />
        <meshStandardMaterial color="#f4f1e2" roughness={0.3} transparent opacity={0.85} />
      </mesh>
    ))}
    {/* papan di muka lapak */}
    <mesh position={[0, 0.45, 0.42]}>
      <planeGeometry args={[0.9, 0.4]} />
      <meshBasicMaterial map={signTex('ES TEH\n5K', '#1a5f3a', '#ffe9b0', 512, 256)} />
    </mesh>
    <pointLight position={[-12, 1.6, 4.5]} intensity={4} distance={6} decay={1.6} color="#ffb36a" />
  </group>
);

// ---- deret barang di depan lapak (mengisi trotoar kosong di WS/FS):
// ---- keranjang buah + karung. Rendah (0,35 m), dekoratif, tidak
// ---- didaftarkan di solids (bukan penghalang garis pandang).
// ---- REV v7 (still v6 f0025/f1530): deret v6 (x -18..-4, z 6,5) berada
// ---- di TIMUR sumbu pandang kamera WS (az 20) / FS (az -15) sehingga
// ---- TIDAK MASUK frame — foreground WS/FS (z 7-10, x -26..-22) tetap
// ---- trotoar kosong ~40%. Deret Z1 ditambah: 3 keranjang + karung di
// ---- x -27..-21, z 7,5 — tepat di depan kamera WS/FS (2,6-3,5 m),
// ---- di tengah-bawah frame, mengisi lantai kosong. Deret Z3 (x -18..-4,
// ---- z 6,5) dipertahankan sebagai latar WS kerumunan F10.
const GoodsRow: React.FC = () => (
  <group name="deret_barang_0800">
    {/* REV v8: +2 keranjang di celah lantai kosong (-19.5, 7.2) antara
        deret Z1 dan Z3, dan (-9.2, 6.8) antara keranjang Z3 — lantai
        bawah WS/FS tidak lagi lapang di titik itu. */}
    {[[-18, 6.5, '#c8372a'], [-14.5, 6.5, '#e8662a'], [-11, 6.5, '#c8372a'], [-7.5, 6.5, '#e8662a'], [-19.5, 7.2, '#e8662a'], [-9.2, 6.8, '#c8372a']].map(([x, z, c], i) => (
      <group key={i} position={[x as number, 0, z as number]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    <GiftSack p={[-4, 0, 6.5]} s={0.9} />
    {/* deret Z1 (foreground WS/FS): 3 keranjang + karung */}
    {[[-27, '#e8662a'], [-25, '#c8372a'], [-23, '#e8662a']].map(([x, c], i) => (
      <group key={'z1-' + i} position={[x as number, 0, 7.5]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    <GiftSack p={[-21, 0, 7.5]} s={0.9} />
    {/* REV v9.1 (cacat 6 — jalan bawah WS/FS ~35% kosong): deret kedua
        di tepi selatan trotoar (z 10,0, x -27..-21) — 5,2 m di depan
        kamera F1, ~8 m di depan kamera F26; mengisi pita trotoar pink
        di sepertiga bawah frame dengan keranjang, bukan bidang kosong.
        Rendah (0,35 m), dekoratif, tidak didaftarkan di solids. */}
    {[[-27, '#e8662a'], [-25, '#c8372a'], [-23, '#e8662a'], [-21, '#c8372a']].map(([x, c], i) => (
      <group key={'z1b-' + i} position={[x as number, 0, 10.0]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    {/* REV v9.2 (Poin 34 — pita bawah F1/F26 + bawah EWS F17 kosong):
        deret KETIGA di z 9,0 (tepat di selatan karpet, x -29..-16) dan
        deret KEEMPAT di z 12,0 (x -30..-18) + 2 karung — foreground
        shot lebar kini berlapis keranjang di 4 kedalaman (z 7,5 / 9 /
        10 / 12), bukan satu baris lalu aspal kosong. Rendah (0,35 m),
        dekoratif, tidak didaftarkan di solids. */}
    {[[-29, '#c8372a'], [-26, '#e8662a'], [-22, '#c8372a'], [-19, '#e8662a'], [-16, '#c8372a']].map(([x, c], i) => (
      <group key={'z1c-' + i} position={[x as number, 0, 9.0]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    {/* REV v9.2b (F26 pita bawah MASIH ~50% kosong di f1530_v92):
        deret z 12,0 ternyata TIDAK TERLIHAT — kamera FS di z ~17-20,
        tepi bawah frame = tanah z ~13, jadi deret z 12 jatuh DI BAWAH
        tepi bawah frame (dan di belakang kamera F1 z 15,2). Pindah ke
        z 14,5 — tepat di tanah yang mengisi pita bawah FS (z 13-17) —
        + deret z 15,5 + peti buah di (-28, 14,5) sebagai foreground
        besar di bawah frame. Di F1 (kamera z 15,2) deret z 14,5 hanya
        0,7 m di depan kamera dan >2,7 m di samping sumbu — di luar
        frame; deret z 15,5 di belakang kamera F1; di EWS (kamera z ~10)
        keduanya di belakang kamera — hanya F26 yang melihatnya. */}
    {[[-30, '#e8662a'], [-27, '#c8372a'], [-24, '#e8662a'], [-21, '#c8372a'], [-18, '#e8662a']].map(([x, c], i) => (
      <group key={'z1d-' + i} position={[x as number, 0, 14.5]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    {[[-28, '#c8372a'], [-25, '#e8662a'], [-22, '#c8372a'], [-19, '#e8662a']].map(([x, c], i) => (
      <group key={'z1e-' + i} position={[x as number, 0, 15.5]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    {/* peti buah foreground di (-28, 14,5) — 0,9 m, di sumbu pandang
        F26 (kamera x ~-27,4) tapi 7,3 m di samping sumbu F1 — aman. */}
    <group position={[-28, 0, 14.5]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshStandardMaterial color="#8a5a32" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
        <meshStandardMaterial color="#a9713f" roughness={0.8} />
      </mesh>
      {[[0, 1.22, 0], [0.12, 1.2, 0.08], [-0.1, 1.21, -0.06]].map(([dx, y, dz], j) => (
        <mesh key={j} position={[dx, y, dz]} castShadow>
          <sphereGeometry args={[0.08, 10, 8]} />
          <meshStandardMaterial color="#e8662a" roughness={0.5} />
        </mesh>
      ))}
    </group>
    <GiftSack p={[-31, 0, 14.7]} s={0.9} />
    <GiftSack p={[-17, 0, 14.7]} s={0.9} />
    {/* REV v9.2c (F26 pita bawah MASIH ~48% kosong di f1530_v92b):
        deret z 14,5/15,5 ternyata mendarat di pita TENGAH (y ~850-950),
        bukan pita bawah — kamera FS jauh (z ~24-30, diukur dari jarak
        antar tiang gerbang di frame: ~370 px = ~11° untuk 4,6 m),
        tepi bawah frame = tanah z ~23-29. Pita bawah = JALAN (z 17-29)
        di depan kamera. Isi dengan deret keranjang di JALAN z 19 +
        z 21 (tepat di depan kamera FS, 3-9 m) — di belakang kamera F1
        (z 15,2), EWS (z ~10), dan CU/MCU, jadi hanya F26 yang
        melihatnya. Sebaran lebar x -30..-19: di jarak dekat frame
        sempit, yang di sumbu kamera (-27) yang masuk frame. */}
    {[[-30, '#e8662a'], [-25, '#e8662a'], [-22.5, '#c8372a'], [-20, '#e8662a']].map(([x, c], i) => (
      <group key={'z1f-' + i} position={[x as number, 0, 19.0]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    {/* REV v9.2e (F26: 2 keranjang foreground MASIH raksasa di f1530_v92d
        — z 18 di sumbu ~37% + z 21 x -24 ~60% lebar frame, caption
        "berharap ada" duduk di atas keranjang): kedua keranjang
        DIHAPUS dari deretnya (z 21: x -24; z 18: x -27,5) dan
        DIGESER jauh dari kamera ke z 16,0 (midground, di bawah) —
        foreground tidak lagi didominasi keranjang. Pita bawah diisi
        karpet keempat di jalan z 20,5 (RugProp, datar — tidak bisa
        jadi raksasa). */}
    {[[-31, '#c8372a'], [-21, '#c8372a'], [-18, '#e8662a']].map(([x, c], i) => (
      <group key={'z1g-' + i} position={[x as number, 0, 21.0]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    {[[-30, '#e8662a'], [-25, '#e8662a'], [-22.5, '#c8372a'], [-20, '#e8662a']].map(([x, c], i) => (
      <group key={'z1h-' + i} position={[x as number, 0, 18.0]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    {/* REV v9.2e: 2 keranjang raksasa F26 digeser jauh dari kamera ke
        z 16,0 (midground, sejajar deret z 15,5 — bukan foreground):
        z 21 x -24 -> (-26, 16,0); z 18 x -27,5 -> (-23, 16,0).
        Di midground keduanya ~15% lebar frame, sejajar deret lain. */}
    {[[-26, '#e8662a'], [-23, '#c8372a']].map(([x, c], i) => (
      <group key={'z1i-' + i} position={[x as number, 0, 16.0]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
    <GiftSack p={[-31, 0, 21.2]} s={0.9} />
    <GiftSack p={[-19, 0, 21.2]} s={0.9} />
  </group>
);

// ---- tiang bendera (memecah langit kosong di WS): 3 tiang tinggi 3,2 m
// ---- di z 7,5 (x -26, -18, -10) + bendera segitiga warna di puncaknya.
// ---- Melengkapi 2 tiang string light (x -14, -2) menjadi deret 5 tiang
// ---- di depan pasar. Tiang tipis (0,05 m), tidak didaftarkan di solids.
const FlagPoles: React.FC = () => (
  <group name="tiang_bendera_0800">
    {[[-26, '#ff5a3c'], [-18, '#ffd23c'], [-10, '#4ade80']].map(([x, c], i) => (
      <group key={i} position={[x as number, 0, 7.5]}>
        <mesh position={[0, 1.6, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 3.2, 8]} />
          <meshStandardMaterial color="#5f3f24" roughness={0.7} />
        </mesh>
        {/* bendera segitiga: cone 3 sisi, diputar mendatar */}
        <mesh position={[0.18, 3.0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.16, 0.4, 3]} />
          <meshBasicMaterial color={c as string} />
        </mesh>
      </group>
    ))}
  </group>
);

// ---- REV v9.2c (F17 langit atas MASIH ~26% kosong di f810_v92b —
// ---- el 38 hanya menaikkan bunting ~20 px): untai bunting NAIK
// ---- +1,2 m (y 6,1-6,8 -> 7,3-8,0, tiang 7 -> 8,2 m) — di F17
// ---- bunting naik ~120-150 px (pita langit ~20%), di F1 naik ke
// ---- y ~180-280 (masih di frame), di F26 keluar tepi atas (tidak
// ---- perlu — puncak F26 sudah spanduk, langit di atasnya ~11%).
// ---- fasad (z 0, x -28 / -20,5 — di luar spanduk gapura x -26,5..-21,5,
// ---- garis pandang ke spanduk/kepala bersih >1 m) + untai bendera
// ---- segitiga + bohlam hangat yang melengkung di y ~6,1-6,8, melintasi
// ---- sepertiga atas frame shot lebar. Tiang tipis, tidak didaftarkan
// ---- di solids (pola FlagPoles) — verifikasi visual di still.
// ---- Deret belakang (BackRow): peti + karung + keranjang di z -3
// ---- (di belakang fasad) — dari EWS tinggi, tanah jauh di balik pasar
// ---- tampil sebagai barisan isi di pita atas frame, bukan backdrop
// ---- navy kosong; dari F1/F26 tersembunyi di balik fasad.
const HighBunting: React.FC = () => {
  const pts: [number, number, number][] = [[-28, 8.0, 0], [-26, 7.45, 0], [-24.25, 7.3, 0], [-22.5, 7.45, 0], [-20.5, 8.0, 0]];
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const wire = new THREE.TubeGeometry(curve, 20, 0.012, 6, false);
  const flagCols = ['#ff5a3c', '#ffd23c', '#4ade80', '#5aa8ff'];
  const bulbCols = ['#ffd97a', '#ffb36a', '#ffe9b0'];
  return (
    <group name="bunting_tinggi_0800">
      {[[-28], [-20.5]].map(([x], i) => (
        <mesh key={i} position={[x, 4.1, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 8.2, 8]} />
          <meshStandardMaterial color="#5f3f24" roughness={0.7} />
        </mesh>
      ))}
      <mesh geometry={wire} material={new THREE.MeshStandardMaterial({color: '#1b1c24', roughness: 0.7})} />
      {/* bendera segitiga gantung di bawah kabel */}
      {Array.from({length: 9}, (_, i) => {
        const q = curve.getPoint(0.06 + (i / 8) * 0.88);
        return (
          <mesh key={'f' + i} position={[q.x, q.y - 0.22, q.z]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.14, 0.36, 3]} />
            <meshBasicMaterial color={flagCols[i % 4]} />
          </mesh>
        );
      })}
      {/* bohlam hangat di antara bendera */}
      {Array.from({length: 8}, (_, i) => {
        const q = curve.getPoint(0.1 + (i / 7) * 0.8);
        return (
          <mesh key={'b' + i} position={[q.x, q.y - 0.1, q.z]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshBasicMaterial color={bulbCols[i % 3]} />
          </mesh>
        );
      })}
    </group>
  );
};
const BackRow: React.FC = () => (
  <group name="deret_belakang_0800">
    {/* peti kayu + karung + keranjang di tanah jauh z -3 — isi pita atas
        EWS (tanah di balik pasar), tersembunyi dari shot rendah. */}
    {[[-30], [-26], [-22]].map(([x], i) => (
      <mesh key={i} position={[x, 0.45, -3]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshStandardMaterial color={i % 2 === 0 ? '#8a5a32' : '#a9713f'} roughness={0.8} />
      </mesh>
    ))}
    <GiftSack p={[-28, 0, -3.2]} s={0.9} />
    <GiftSack p={[-24, 0, -3.2]} s={0.75} />
    <GiftSack p={[-19, 0, -3]} s={0.9} />
    {[[-31, '#c8372a'], [-20, '#e8662a']].map(([x, c], i) => (
      <group key={i} position={[x as number, 0, -2.6]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.28, 12]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {[[0, 0.32, 0], [0.12, 0.3, 0.08], [-0.1, 0.31, -0.06]].map(([dx, y, dz], j) => (
          <mesh key={j} position={[dx, y, dz]} castShadow>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.5} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

// ---- kanopi gelap di atas Z4 (cahaya kontras, pola ref05/06: zona
// ---- belakang GELAP + 1 lampu hangat, bukan semua zona terang sama).
// ---- Bidang gelap 5 x 6 m di y 3,2 (x -33..-28, z 1..7), castShadow —
// ---- menghalangi matahari di atas Z4 sehingga area belakang lapak
// ---- teduh; lampu tunggal di bawahnya (BackCratesProp, intensitas
// ---- dinaikkan 5 -> 8) jadi satu-satunya sumber hangat di sana.
// ---- Kanopi di atas garis pandang (kamera y <= 2,5, subjek y <= 1,7)
// ---- sehingga tidak menutupi subjek; tidak didaftarkan di solids.
const DarkCanopy: React.FC = () => (
  <mesh position={[-30.5, 3.2, 4]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
    <planeGeometry args={[5, 6]} />
    <meshStandardMaterial color="#1a2233" roughness={0.95} side={THREE.DoubleSide} />
  </mesh>
);

// ---- pagar kayu gelap di barat (latar Z4/EWS): 0,15 x 2,5 x 10 m di
// ---- x -32, z 0..10 — mengganti lapangan hijau terang di latar barat
// ---- dengan dinding kayu gelap (kontras + kepadatan latar). Lihat
// ---- solids.ts: 'fence'. Peti Z4 (x -31,5) berada DI DEPAN pagar.
const BackdropFence: React.FC = () => (
  <group name="pagar_barat_0800">
    <mesh position={[-32, 1.25, 5]} castShadow receiveShadow>
      <boxGeometry args={[0.15, 2.5, 10]} />
      <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
    </mesh>
    {/* tiang pagar tiap 2,5 m */}
    {([0, 2.5, 5, 7.5, 10] as number[]).map((z, i) => (
      <mesh key={i} position={[-31.9, 1.4, z]} castShadow>
        <boxGeometry args={[0.12, 2.8, 0.12]} />
        <meshStandardMaterial color="#2a1e12" roughness={0.9} />
      </mesh>
    ))}
  </group>
);

// ---- alas gelap Z4 (REV v8, cacat 6/8 — zona gelap tidak gelap +
// ---- lantai ubin kosong): bidang aspal gelap 8,5x7 m di y 0,015
// ---- (x -33,5..-25, z 1,5..8,5) menutupi ubin pink terang di framing
// ---- F17/F18/F19. Karpet merah (y 0,02) tetap di atasnya; kaki meja
// ---- dan peti Z4 berdiri di atasnya; tidak didaftarkan di solids
// ---- (seperti DarkCanopy). Bersama DarkCanopy + MOOD 0,7 (look.ts),
// ---- Z4 kini benar-benar zona gelap, bukan lantai terang + langit siang.
const DarkGroundZ4: React.FC = () => (
  <mesh position={[-29.25, 0.015, 5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={[8.5, 7]} />
    <meshStandardMaterial map={darkGroundTex()} roughness={0.95} />
  </mesh>
);

export const SetBefore: React.FC<P> = ({f, st, cam}) => (
  <>
    <KampungWorld warung="PASAR MALAM" bengkel="LAPAK BUAH" bengkelBg="#2f6f73" />
    {/* REV v9: backdrop malam — disembunyikan selama kilas balik siang
        (temu, f 955..1161) supaya langit flashback tetap siang. */}
    {!(f >= SHOT_START.temu && f < SHOT_START.penjelasan) && <NightBackdrop />}
    {/* REV v9.1 (cacat 1): tanah + pohon malam — kondisi sembunyi sama
        seperti NightBackdrop (kilas balik siang tetap siang). */}
    {!(f >= SHOT_START.temu && f < SHOT_START.penjelasan) && <NightGround />}
    {!(f >= SHOT_START.temu && f < SHOT_START.penjelasan) && <NightTrees />}
    <StallLights />
    <EvidenceBoard f={f} />
    <FrontGate />
    <MagicTableProp />
    <MagicHatProp glow={st.hatGlow} closed={st.hatClosed} lift={st.hatLift} cam={cam} />
    <CoinProp k={st.coinOut} />
    <EarringProp k={st.earringOut} />
    <WandProp />
    <GiftSack p={[-25.9, 0, 2.4]} />
    {/* REV v3: peti duduk HANYA muncul di beat end (f >= SHOT_START.end,
        saat Magee duduk di atasnya). Di v1 peti selalu dirender dan
        menjadi kotak cokelat besar di foreground F4/F5 (MS/CU Magee
        dari timur — kamera 2,1 m dari peti, peti memenuhi ~58% lebar
        frame). Peti kosong di tengah lapak tidak punya fungsi di
        beat lain; menyembunyikannya membersihkan foreground.
        PERHATIAN: pakai SHOT_START (frame, end=1475), BUKAN SHOT_REAL
        (detik, end=49.17) — v3 awal salah pakai SHOT_REAL sehingga
        `f >= 49.17` selalu benar dan peti tetap muncul di f0200. */}
    {f >= SHOT_START.end && <SeatCrateProp />}
    <RugProp />
    <FoodCartProp />
    <FruitCrateProp />
    <JarStallProp />
    <StringLights />
    <BackCratesProp />
    {/* REV v6 (koreksi ref05/06): kepadatan + teks besar + kontras */}
    <MarketArch />
    <DrinkStallProp />
    <GoodsRow />
    <FlagPoles />
    <HighBunting />
    <BackRow />
    <DarkCanopy />
    <BackdropFence />
    <DarkGroundZ4 />
  </>
);

export const SetAfter: React.FC<P> = () => null;
