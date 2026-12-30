// Laporan penjualan, stok bahan, dan pembayaran.
import { esc, rupiah, tanggal } from '../../core/format.js';
import { state, namaPelanggan } from '../../core/state.js';
import {
  totalPesanan, hitungDp, menungguVerifikasi, jumlahkan, sudahDikonfirmasi, statusStok, ringkasanStok, urutTerbaru
} from '../../core/order.js';
import { muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { badge, kartuRingkasan, tabel, tabFilter, isian, PESAN_GALAT } from '../../components/ui.js';
import { $, tampilkanGalat } from '../../core/dom.js';

const FILTER_PENJUALAN = ['Semua', 'Diproses', 'Selesai', 'Dibatalkan', 'Menunggu'];
let filterAktif = 'Semua';
let periode = { awal: '', akhir: '' };

const dalamPeriode = p => (!periode.awal || p.tgl >= periode.awal) && (!periode.akhir || p.tgl <= periode.akhir);
const daftarLaporan = () => state.pesanan.filter(p => dalamPeriode(p) && (filterAktif === 'Semua' || p.status === filterAktif));
const tulisanPeriode = () => (periode.awal || periode.akhir
  ? `Periode acara: ${periode.awal ? tanggal(periode.awal) : 'awal'} sampai ${periode.akhir ? tanggal(periode.akhir) : 'sekarang dan seterusnya'}`
  : 'Periode acara: semua tanggal');

/* ---------- laporan penjualan ---------- */
const barisPenjualan = p => [
  `#${p.id}`, tanggal(p.tgl), esc(namaPelanggan(p.uid)), esc(p.nama), p.jml, rupiah(totalPesanan(p)), badge(p.status)
];

export function laporanPenjualan() {
  const daftar = daftarLaporan();
  const total = jumlahkan(daftar.filter(p => p.status !== 'Dibatalkan'), totalPesanan);
  return halamanStaf({
    aktif: 'owner/laporan',
    judul: 'Laporan Penjualan',
    keterangan: 'Rekap seluruh pesanan catering.',
    tombol: `
      <div class="button-row no-print">
        <button type="button" class="btn btn--outline btn--small" data-click="eksporCsv">Ekspor CSV</button>
        <button type="button" class="btn btn--small" data-click="cetak">Cetak / PDF</button>
      </div>`,
    isi: `
      <form class="card no-print" data-submit="filterPeriode" novalidate>
        <div class="two-column">
          <div>${isian('laporan-awal', 'Tanggal Awal (acara)', `type="date" value="${periode.awal}"`)}</div>
          <div>${isian('laporan-akhir', 'Tanggal Akhir (acara)', `type="date" value="${periode.akhir}"`)}</div>
        </div>
        ${PESAN_GALAT}
        <div class="button-row button-row--end">
          <button type="button" class="btn btn--outline btn--small" data-click="resetPeriode">Semua Tanggal</button>
          <button class="btn btn--small">Terapkan</button>
        </div>
      </form>
      <p class="text-muted">${tulisanPeriode()}</p>
      ${tabFilter(FILTER_PENJUALAN.map(f => [f, f]), filterAktif, 'filterPenjualan', 'no-print')}
      <div class="table-wrap">
        ${tabel({
          kolom: ['No. Pesanan', 'Tgl Acara', 'Pelanggan', 'Menu', 'Jml', 'Total', 'Status'],
          baris: daftar.map(barisPenjualan),
          kaki: `<tr><th colspan="5" scope="row">Total (tanpa pesanan dibatalkan)</th><th colspan="2">${rupiah(total)}</th></tr>`
        })}
      </div>`
  });
}

function filterPenjualan({ nilai }) {
  filterAktif = nilai;
  muatUlang();
}

function eksporCsv() {
  const baris = [
    ['No', 'Tgl Acara', 'Pelanggan', 'Menu', 'Jumlah', 'Total', 'Status'],
    ...daftarLaporan().map(p => [p.id, p.tgl, namaPelanggan(p.uid), p.nama, p.jml, totalPesanan(p), p.status])
  ];
  const selCsv = isi => `"${String(isi).replaceAll('"', '""')}"`;
  const isi = baris.map(sel => sel.map(selCsv).join(',')).join('\n');

  const tautan = document.createElement('a');
  tautan.href = URL.createObjectURL(new Blob([isi], { type: 'text/csv' }));
  tautan.download = 'laporan-penjualan.csv';
  tautan.click();
  setTimeout(() => URL.revokeObjectURL(tautan.href), 1000);
}

function filterPeriode() {
  const awal = $('#laporan-awal').value;
  const akhir = $('#laporan-akhir').value;
  if (awal && akhir && awal > akhir) return tampilkanGalat('Tanggal awal tidak boleh melewati tanggal akhir.');
  periode = { awal, akhir };
  return muatUlang();
}

function resetPeriode() {
  periode = { awal: '', akhir: '' };
  muatUlang();
}

/* ---------- laporan stok ---------- */
export const laporanStok = () => halamanStaf({
  aktif: 'owner/stok',
  judul: 'Laporan Stok',
  keterangan: 'Lihat ringkasan ketersediaan bahan baku Catering Mentari.',
  isi: `
    ${kartuRingkasan(ringkasanStok())}
    <div class="table-wrap">
      ${tabel({
        kolom: ['No.', 'Nama Bahan', 'Stok Tersedia', 'Satuan', 'Batas Minimum', 'Status'],
        baris: state.stok.map((b, i) => [i + 1, esc(b.n), b.s, esc(b.u), `${b.min} ${esc(b.u)}`, badge(statusStok(b))]),
        kosong: 'Belum ada data stok bahan.'
      })}
    </div>
    <p class="text-muted">Laporan ini bersifat baca saja. Perubahan stok dilakukan melalui akun Admin.</p>`
});

/* ---------- laporan pembayaran ---------- */
const setengahTotal = p => hitungDp(totalPesanan(p));

const tautanBukti = p =>
  (p.bukti ? `<a href="${esc(p.bukti)}" target="_blank" rel="noopener">Lihat Bukti ↗</a>` : badge('Belum ada'));

const barisPembayaran = p => [
  `#${p.id}`, tanggal(p.tgl), esc(namaPelanggan(p.uid)), esc(p.nama),
  rupiah(totalPesanan(p)), rupiah(setengahTotal(p)), tautanBukti(p), badge(p.status)
];

export function laporanPembayaran() {
  const { pesanan } = state;
  const hitung = status => pesanan.filter(p => p.status === status).length;
  return halamanStaf({
    aktif: 'owner/pembayaran',
    judul: 'Laporan Pembayaran',
    keterangan: 'Ringkasan pembayaran DP 50% dan bukti pembayaran pesanan. Halaman ini hanya dapat dilihat oleh Owner.',
    isi: `
      ${kartuRingkasan([
        ['💳', 'Total Estimasi DP', rupiah(jumlahkan(pesanan.filter(p => p.status !== 'Dibatalkan'), setengahTotal))],
        ['🧾', 'Bukti Terunggah', pesanan.filter(p => p.bukti).length],
        ['⏳', 'Menunggu Verifikasi', pesanan.filter(menungguVerifikasi).length],
        ['✅', 'Pesanan Terkonfirmasi', pesanan.filter(sudahDikonfirmasi).length]
      ])}
      <div class="table-wrap">
        ${tabel({
          kolom: ['No. Pesanan', 'Tanggal Acara', 'Pelanggan', 'Menu', 'Total Pesanan', 'DP 50%', 'Bukti Pembayaran', 'Status Pesanan'],
          baris: urutTerbaru(pesanan).map(barisPembayaran),
          kosong: 'Belum ada data pembayaran.'
        })}
      </div>
      <p class="text-muted">Catatan: nominal DP dihitung 50% dari total pesanan. Status pembayaran mengikuti status pesanan yang dicatat Admin; Owner tidak dapat mengubah atau memverifikasi pembayaran dari halaman ini. Pesanan dibatalkan: ${hitung('Dibatalkan')}.</p>`
  });
}

daftarAksi({ filterPenjualan, filterPeriode, resetPeriode, eksporCsv });
