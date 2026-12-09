// Light story for "Topi Pesulap Pasar Malam" (9 Des 2026, rev 9 Des 2026 v2)
// 1 dunia (pasar malam, KampungWorld, papan "PASAR MALAM") + PERUBAHAN
// WAKTU: senja golden (hook-tokoh-korban1) -> malam golden (korban2,
// bukti, selidik) -> kilas balik day (temu, "seharian" mendengarkan) ->
// malam golden (penjelasan, end, "besok malam"). TOD berganti tepat
// pada cut (temu 31.83 dtk, penjelasan 38.75 dtk).
// REV v2 (still 9 Des 2026): 'workshop' DIBATALKAN untuk beat malam.
// Bukti: look.ts engine — LOOK_SKY.workshop = LOOK_SKY.day dan (V5)
// SKY_V5 dipakai untuk SEMUA TOD, jadi langit 'workshop' tetap biru
// siang; cahayanya dingin (#c3d6ec) sehingga beat "malam" (f0415 WS
// kerumunan, f0800 EWS) terbaca SIANG, bukan pasar malam. 'golden'
// adalah tampilan senja/malam terhangat yang dimiliki engine (cahaya
// #f2c6a8 + lampu pasar hangat) — pasar malam dibaca dari lampu string/
// lapak + narasi "malam", bukan dari langit gelap (engine tidak punya
// langit malam). Kilas balik tetap 'day' (siang terang, kontras jelas
// dengan golden). MOOD hanya dokumentasi (renderer tidak memakainya
// kecuali kit grocery) — nilai di bawah mencatat intensitas yang dimaksud.
import type {Tod} from '../../engine/look/look';
import {LAMPS as KIT_LAMPS} from '../../engine/kits/spbu/spbuData';
export const TOD: [number, Tod][] = [
  [0, 'golden'],
  [31.83, 'day'],
  [38.75, 'golden'],
];
export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};
/** store mood 0..1 (0 = bright, 1 = deep tension) — dokumentasi */
export const MOOD = (f: number) => {
  const t = f / 30;
  if (t < 31.83) return 0.45; // senja golden -> malam lampu (golden hangat)
  if (t < 38.75) return 0.3; // kilas balik siang
  if (t < 49.17) return 0.55; // malam, penjelasan
  return 0.4; // end: tenang
};
// Lampu pasar: 3 bohlam warung (kit) + lampu lapak sulap + lampu gerobak
// + lampu belakang lapak + 2 ujung string light. Glow sprite dirender
// Video.tsx (plane 1,3 m di [x, y-0,12, z+0,2]).
// REV v6 (koreksi ref05/06 — cahaya kontras): + lampu lapak minuman
// (-12, 1.6, 4.5) + 2 lampu di bawah spanduk gapura.
// REV v7: lampu gapura ikut pindah ke z 1,6 (gapura di z 2,0).
export const LAMPS = [...KIT_LAMPS.slice(3), [-24, 2.7, 3.8], [-8, 2.5, 4.6], [-31.5, 2.3, 5.5], [-14, 2.9, 8], [-2, 2.9, 8], [-12, 1.6, 4.5], [-26, 3.4, 1.6], [-22, 3.4, 1.6]] as [number, number, number][];
export const SHAFTS: [number, number][] = [[-24, 4], [-8, 5]];
