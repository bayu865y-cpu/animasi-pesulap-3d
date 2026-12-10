// Light story for "Topi Pesulap Pasar Malam" (9 Des 2026, rev 9 Des 2026 v2, rev 10 Des 2026 v8)
// 1 dunia (pasar malam, KampungWorld, papan "PASAR MALAM") + PERUBAHAN
// WAKTU: senja golden (hook-tokoh-korban1) -> malam golden (korban2,
// bukti, selidik) -> kilas balik day (temu, "seharian" mendengarkan) ->
// malam golden (penjelasan, end, "besok malam"). TOD berganti tepat
// pada cut (temu 31.83 dtk, penjelasan 38.75 dtk).
// REV v2 (still 9 Des 2026): 'workshop' DIBATALKAN untuk beat malam.
// Alasan ASLI (ditemukan saat v8, 10 Des 2026): KampungWorld (kit spbu)
// mengecat langitnya SENDIRI — gradien biru siang hardcoded
// (#3f86dc -> #8fc4f0) + awan elips — dan TIDAK memakai TOD/LOOK_SKY
// sama sekali. Jadi TOD apa pun ('workshop', 'golden', 'day') tidak
// bisa menggelapkan langit kampung; 'golden' dipakai karena cahayanya
// paling hangat (#f2c6a8 + lampu pasar), bukan karena langitnya malam.
// Langit malam sungguhan butuh kerja ENGINE (kit spbu harus memakai
// LOOK_SKY[todAt] seperti kit downtown) — di luar lingkup story.
// Di level story, malam dibaca dari: MOOD tinggi (grade + lampu
// bergeser ke biru malam, lihat di bawah), el tinggi di shot lebar
// (langit lebih sedikit di frame), lampu string/lapak, dan alas gelap Z4.
// Kilas balik tetap 'day' (siang terang, kontras jelas dengan golden).
// MOOD HIDUP (bukan dokumentasi): Video.tsx memakai moodAt(f) = MOOD
// story ini — k mencampur warna matahari/ambient/hemisphere ke biru
// malam (#6d86e8/#4a62c8), grade ke GRADE_NIGHT, dan background/fog
// ke '#1a2350'. Komentar lama ("MOOD hanya dokumentasi") KELIRU dan
// sudah diperbaiki di v8. Nilai di bawah: senja 0,45, malam 0,55-0,7
// (Z4 paling gelap), kilas balik 0,3, penjelasan 0,6, end 0,55.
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
/** store mood 0..1 (0 = bright, 1 = deep tension) — HIDUP: dipakai
 *  Video.tsx (moodAt) untuk campuran malam (cahaya + grade + bg).
 *  REV v8: malam dinaikkan dari 0,45 (terlalu terang — Z4 + WS malam
 *  terbaca siang di v7); selidik/Z4 paling gelap 0,7. */
export const MOOD = (f: number) => {
  const t = f / 30;
  if (t < 13.55) return 0.45; // senja golden (hook, tokoh, korban1)
  if (t < 25.31) return 0.55; // malam (korban2, bukti)
  if (t < 31.83) return 0.7; // malam, Z4 belakang lapak (selidik) — zona gelap
  if (t < 38.75) return 0.3; // kilas balik siang
  if (t < 49.17) return 0.6; // malam, penjelasan
  return 0.55; // end: malam, tenang
};
// Lampu pasar: 3 bohlam warung (kit) + lampu lapak sulap + lampu gerobak
// + lampu belakang lapak + 2 ujung string light. Glow sprite dirender
// Video.tsx (plane 1,3 m di [x, y-0,12, z+0,2]).
// REV v6 (koreksi ref05/06 — cahaya kontras): + lampu lapak minuman
// (-12, 1.6, 4.5) + 2 lampu di bawah spanduk gapura.
// REV v7: lampu gapura ikut pindah ke z 1,6 (gapura di z 2,0).
export const LAMPS = [...KIT_LAMPS.slice(3), [-24, 2.7, 3.8], [-8, 2.5, 4.6], [-31.5, 2.3, 5.5], [-14, 2.9, 8], [-2, 2.9, 8], [-12, 1.6, 4.5], [-26, 3.4, 1.6], [-22, 3.4, 1.6]] as [number, number, number][];
export const SHAFTS: [number, number][] = [[-24, 4], [-8, 5]];
