// Monitoring pesanan. Owner hanya bisa melihat.
import { esc, rupiah, tanggal } from '../../core/format.js';
import { state, namaPelanggan } from '../../core/state.js';
import { totalPesanan, urutTerbaru } from '../../core/order.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { badge, tabel, tabTautan } from '../../components/ui.js';

// Alamat -> status pesanan. Contoh: #/owner/monitoring/proses
const FILTER = { semua: 'Semua', menunggu: 'Menunggu', proses: 'Diproses', selesai: 'Selesai', batal: 'Dibatalkan' };

const saring = status => state.pesanan.filter(p => status === 'Semua' || p.status === status);

const barisPesanan = p => [
  `#${p.id}`, tanggal(p.tgl), p.jam, esc(namaPelanggan(p.uid)), esc(p.nama), p.jml,
  rupiah(totalPesanan(p)), badge(p.status), p.kirim
];

export function halamanMonitoring(kode = '') {
  const terpilih = Object.hasOwn(FILTER, kode) ? kode : 'semua';
  const tab = Object.entries(FILTER).map(([k, status]) =>
    [`#/owner/monitoring/${k}`, `${status} (${saring(status).length})`, k === terpilih]);
  return halamanStaf({
    aktif: 'owner/monitoring',
    judul: 'Monitoring Pesanan',
    keterangan: 'Pantau seluruh pesanan dan perkembangan statusnya. Owner hanya dapat melihat data.',
    isi: `
      ${tabTautan(tab)}
      <div class="table-wrap">
        ${tabel({
          kolom: ['No. Pesanan', 'Tgl Acara', 'Jam', 'Pelanggan', 'Menu', 'Jumlah', 'Total', 'Status', 'Pengiriman'],
          baris: urutTerbaru(saring(FILTER[terpilih])).map(barisPesanan),
          kosong: 'Belum ada pesanan pada kategori ini.'
        })}
      </div>`
  });
}
