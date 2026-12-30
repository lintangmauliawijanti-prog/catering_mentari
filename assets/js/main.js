// Titik awal website: memasang event dan membuka halaman pertama.
import { pasangEvent, daftarAksi } from './core/events.js';
import { aturPenampil, catatHalaman, kembali, ganti } from './core/navigation.js';
import { tampilkanHalaman, segarkanRiwayat } from './core/router.js';
import { pasangPratinjauFoto } from './components/photo-preview.js';
import { pasangMenuAkun } from './components/public-layout.js';
import { pasangModal } from './components/modal.js';

const JEDA_SEGARKAN = 10000;

daftarAksi({
  kembali,
  keBeranda: () => ganti('#/'),
  muatUlang: tampilkanHalaman,
  cetak: () => window.print()
});

pasangEvent();
pasangModal();
pasangMenuAkun();
pasangPratinjauFoto();

aturPenampil(tampilkanHalaman);
window.addEventListener('hashchange', () => {
  catatHalaman();
  tampilkanHalaman();
});

// Riwayat Pesanan dan rekap Pengeluaran Owner memeriksa data baru sendiri, jadi tidak perlu refresh.
setInterval(segarkanRiwayat, JEDA_SEGARKAN);
document.addEventListener('visibilitychange', segarkanRiwayat);

catatHalaman(true);
tampilkanHalaman();
