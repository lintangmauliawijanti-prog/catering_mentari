// Satu tempat untuk semua event. Di HTML cukup ditulis atributnya:
//   <button data-click="hapusTroli" data-id="7">   -> klik
//   <input data-change="ubahStok">                 -> nilai berubah
//   <input data-input="cariPesanan">               -> sedang mengetik
//   <form data-submit="masuk">                     -> form dikirim
// Fungsinya didaftarkan di file halaman masing-masing dengan daftarAksi().
import { toast } from '../components/toast.js';

const JENIS_EVENT = ['click', 'change', 'input', 'submit'];
const semuaAksi = new Map();

/** Fungsi menerima (dataset, elemen). */
export function daftarAksi(aksi) {
  for (const [nama, fungsi] of Object.entries(aksi)) {
    if (semuaAksi.has(nama)) throw new Error(`Aksi "${nama}" sudah terdaftar.`);
    semuaAksi.set(nama, fungsi);
  }
}

async function jalankanAksi(nama, elemen) {
  try {
    const fungsi = semuaAksi.get(nama);
    if (!fungsi) throw new Error(`Aksi "${nama}" belum terdaftar.`);
    await fungsi(elemen.dataset, elemen);
  } catch (galat) {
    console.error(galat);
    toast('Terjadi kesalahan. Muat ulang halaman lalu coba lagi.');
  }
}

export function pasangEvent() {
  for (const jenis of JENIS_EVENT) {
    document.addEventListener(jenis, event => {
      const elemen = event.target.closest(`[data-${jenis}]`);
      if (!elemen) return;
      if (jenis === 'submit') event.preventDefault();
      jalankanAksi(elemen.dataset[jenis], elemen);
    });
  }
}
