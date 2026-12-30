// Hitungan dan isi tabel pengeluaran yang dipakai bersama halaman Admin dan Owner.
import { BULAN, esc, rupiah, tanggal, tanggalIso } from '../core/format.js';
import { jumlahkan } from '../core/order.js';

export const bulanDari = x => x.tgl.slice(0, 7);
export const bulanSekarang = () => tanggalIso().slice(0, 7);
export const totalPengeluaran = daftar => jumlahkan(daftar, x => x.jml);
export const namaPengeluaran = x => x.nama || x.ket; // catatan lama ada yang belum punya nama
export const POLA_BULAN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** 2026-12 -> Desember 2026 */
export function namaBulan(kode) {
  const [tahun, bulan] = kode.split('-');
  return `${BULAN[bulan - 1]} ${tahun}`;
}

export const KOLOM_PENGELUARAN = ['No.', 'Tanggal', 'Nama Pengeluaran', 'Kategori', 'Keterangan', 'Nominal'];

export const selPengeluaran = (x, i) => [
  i + 1,
  tanggal(x.tgl),
  esc(namaPengeluaran(x)),
  esc(x.jenis),
  (x.nama && esc(x.ket)) || '-',
  rupiah(x.jml)
];
