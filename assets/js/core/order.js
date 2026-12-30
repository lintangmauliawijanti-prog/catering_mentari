// Aturan hitungan pesanan dan stok yang dipakai banyak halaman.
import { state } from './state.js';

export const totalPesanan = p => p.harga * p.jml;

/** DP 50%, dibulatkan ke atas. */
export const hitungDp = total => Math.ceil(total / 2);

/** Yang masih harus dibayar pelanggan. Dipakai semua halaman supaya angkanya sama. */
export function sisaTagihan(p) {
  const total = totalPesanan(p);
  const dp = hitungDp(total);
  const sudahDibayar = (p.dpTerverifikasi ? dp : 0) + (p.pelunasanTerverifikasi ? total - dp : 0);
  return Math.max(0, total - sudahDibayar);
}

/** Ada bukti bayar yang belum diperiksa Admin. */
export const menungguVerifikasi = p => p.status !== 'Dibatalkan' && ['dp', 'pelunasan'].some(jenis =>
  p[jenis + 'Bukti'] && !p[jenis + 'Terverifikasi'] && !p[jenis + 'Ditolak']);

export const jumlahkan = (daftar, ambil) => daftar.reduce((total, x) => total + ambil(x), 0);

/** Pesanan yang sudah dikonfirmasi admin. */
export const sudahDikonfirmasi = p => ['Diproses', 'Selesai'].includes(p.status);

export function statusStok(bahan) {
  if (bahan.s <= 0) return 'Habis';
  return bahan.s <= bahan.min ? 'Menipis' : 'Aman';
}

/** Isi kartu ringkasan stok, dipakai admin dan owner. */
export function ringkasanStok() {
  const hitung = status => state.stok.filter(b => statusStok(b) === status).length;
  return [
    ['📦', 'Total Bahan', state.stok.length],
    ['✅', 'Stok Aman', hitung('Aman')],
    ['⚠️', 'Stok Menipis', hitung('Menipis')],
    ['❌', 'Stok Habis', hitung('Habis')]
  ];
}

/** Pesanan terbaru lebih dulu. */
export const urutTerbaru = daftar =>
  [...daftar].sort((a, b) => (b.dibuat || b.tgl || '').localeCompare(a.dibuat || a.tgl || ''));

/** Acara terdekat lebih dulu. */
export const urutAcara = daftar =>
  [...daftar].sort((a, b) => (a.tgl + a.jam).localeCompare(b.tgl + b.jam));
