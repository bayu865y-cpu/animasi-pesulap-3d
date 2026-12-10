// Solids & gate waivers for "Topi Pesulap Pasar Malam" (9 Des 2026)
// KampungWorld: spbuSolids() difilter ke bangunan warung + bengkel +
// counter bengkel + ban (pola 02_ojol_telat / Kopi) + kotak baru: meja
// sulap, gerobak makanan, peti buah, peti/karung Z4. Peti duduk TIDAK
// didaftarkan (pola Kopi: kursi tidak didaftarkan — orang duduk DI
// ATASNYA; mendaftarkannya membuat checker mengira orang menembus
// kursi/peti). Topi di atas meja tidak butuh
// kotak sendiri (di atas kotak meja; kamera ECU di atasnya, y >= 1,0).
import {spbuSolids} from '../../engine/kits/spbu/spbuData';
type Box = [number, number, number, number, number, number, string];
const KEEP = ['bldg warung', 'bldg bengkel', 'counter', 'tyres'];
const MINE: Box[] = [
  // meja sulap (-24, 3.6): x -24.8..-23.2, z 3.2..4.0, tinggi 0.95
  [-24.8, -23.2, 0, 0.95, 3.2, 4.0, 'magic table'],
  // gerobak makanan (-8, 4.5): x -9.0..-7.0, z 3.9..5.1, tinggi 1.5
  [-9.0, -7.0, 0, 1.5, 3.9, 5.1, 'food cart'],
  // peti buah (-5, 4.2): x -5.6..-4.4, z 3.8..4.6, tinggi 0.6
  [-5.6, -4.4, 0, 0.6, 3.8, 4.6, 'fruit crate'],
  // peti duduk Magee di end (-22.7, 2.9) TIDAK didaftarkan (pola Kopi:
  // kursi tidak didaftarkan — orang duduk DI ATASNYA; mendaftarkannya
  // membuat checker mengira orang menembus kursi/peti).
  // peti Z4 (-31.5, 5.5): x -32.2..-31.0, z 5.0..6.0, tinggi 0.9
  [-32.2, -31.0, 0, 0.9, 5.0, 6.0, 'crates'],
  // karung Z4 (-30.5, 7.0): x -31.0..-30.0, z 6.5..7.5, tinggi 0.7
  [-31.0, -30.0, 0, 0.7, 6.5, 7.5, 'sacks'],
  // REV v6 (koreksi ref05/06): tiang gapura (tinggi 4,5).
  // REV v7: gapura dipindah z 8 -> 2,0 (di depan fasad, di belakang meja)
  // karena spanduk 8 m terpotong di WS/FS (kamera hanya 3 m dari gapura).
  [-26.6, -26.4, 0, 4.5, 1.9, 2.1, 'arch pole'],
  [-21.6, -21.4, 0, 4.5, 1.9, 2.1, 'arch pole'],
  // lapak minuman (-12, 4.5): x -12,6..-11,4, z 4,1..4,9, tinggi 1,0
  [-12.6, -11.4, 0, 1.0, 4.1, 4.9, 'drink stall'],
  // pagar kayu gelap barat (x -32, z 0..10, tinggi 2,5)
  [-32.1, -31.9, 0, 2.5, 0, 10, 'fence'],
  // REV v9: papan bukti "BARANG DARI TOPI" (-20.6, z 1,82, tinggi 2,15)
  [-21.25, -19.95, 0, 2.15, 1.75, 1.85, 'evidence board'],
  // REV v9: gerbang depan (tiang x -25.94/-21.34, z 7,0, tinggi 2,75).
  // Tinggi 2,75 m DIHITUNG dari garis pandang
  // (dbg-gate.ts): garis wajah F1 di z 7 ada di y 1,59-2,19, garis
  // wajah EWS F17 di y 2,38-4,77 (di atas tiang).
  // Tiang 5,3 m menabrak garis EWS (OCCL selidik0) — jangan tinggikan
  // tanpa hitung ulang. Garis pandang F1 ke kepala bersih 1,0-1,5 m
  // dari tiang; F9 az 15 supaya jalur pullpush F8->F9 bersih dari
  // tiang timur (CAMIN f398 di az 25).
  // REV v9.1 (cacat 2): spanduk gerbang DIHAPUS — 'gate beam' ikut
  // dihapus; tiang tetap.
  [-26.0, -25.88, 0, 2.75, 6.94, 7.06, 'gate post'],
  [-21.4, -21.28, 0, 2.75, 6.94, 7.06, 'gate post'],
  // Kanopi gelap Z4 (y 3,2) TIDAK didaftarkan — di atas garis pandang
  // (kamera y <= 2,5, subjek y <= 1,7); mendaftarkannya berisiko
  // checker mengira kamera/subjek menembus atap. GoodsRow (rendah
  // 0,35 m, dekoratif) dan FlagPoles (tipis 0,05 m) juga tidak
  // didaftarkan — bukan penghalang garis pandang.
];
export const SOLIDS: Box[] = [...spbuSolids().filter((b) => KEEP.includes(b[6])), ...MINE];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
