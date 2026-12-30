// Perpindahan halaman dan ikon kembali.
//
// Tiap halaman diberi nomor urut di riwayat browser (`cm`) dan alamat asalnya (`dari`),
// supaya ikon kembali tidak keluar dari website saat riwayatnya habis.
import { state } from './state.js';
import { BERANDA } from './config.js';

export const hashSekarang = () => location.hash || '#/';

let halaman = { cm: 0, dari: null, hash: hashSekarang() };
let asalMundur = null; // berisi hash saat ikon kembali ditekan
let penampil = () => {};

/** Router mendaftarkan fungsi penampil halamannya di sini. */
export function aturPenampil(fungsi) {
  penampil = fungsi;
}

export const muatUlang = () => penampil();
export const adaHalamanSebelumnya = () => halaman.cm > 0;
export const sedangMundur = () => asalMundur !== null;
export const kembaliKeAsal = () => asalMundur === hashSekarang();
export const selesaiMundur = () => { asalMundur = null; };

export function catatHalaman(halamanPertama = false) {
  let catatan = history.state;
  if (!Number.isInteger(catatan?.cm)) {
    catatan = halamanPertama ? { cm: 0, dari: null } : { cm: halaman.cm + 1, dari: halaman.hash };
    history.replaceState(catatan, '');
  }
  halaman = { cm: catatan.cm, dari: catatan.dari, hash: hashSekarang() };
}

export function buka(hash) {
  location.hash = hash;
}

/** Pindah tanpa meninggalkan halaman sekarang (misalnya login) di riwayat. */
export function ganti(hash) {
  if (halaman.cm > 0 && halaman.dari === hash) {
    history.back();
    return;
  }
  history.replaceState({ cm: halaman.cm, dari: halaman.dari }, '', hash);
  halaman.hash = hash;
  penampil();
}

export const keBerandaRole = () => ganti(state.pengguna ? BERANDA[state.pengguna.role] : '#/');

export function mundur() {
  if (halaman.cm > 0) {
    history.back();
    return;
  }
  selesaiMundur(); // tidak ada halaman sebelumnya, misalnya dibuka dari tab baru
  keBerandaRole();
}

export function kembali() {
  asalMundur = hashSekarang();
  mundur();
}
