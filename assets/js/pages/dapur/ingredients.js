// Kebutuhan bahan untuk dapur (hanya melihat).
import { esc, tanggal, daftarPilihan } from '../../core/format.js';
import { state } from '../../core/state.js';
import { statusStok, urutAcara } from '../../core/order.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { badge, tabel } from '../../components/ui.js';
import { kebutuhanBahan } from '../../components/kebutuhan.js';

const perPesanan = () => urutAcara(state.pesanan.filter(p => p.status === 'Diproses' && ['Antri', 'Diproses', 'Dimasak'].includes(p.dapur)))
  .map(p => `
    <article class="card kitchen-card">
      <div class="detail-row detail-row--plain"><h2 class="card__title">#${p.id} · ${esc(p.nama)} × ${p.jml}</h2>${badge(p.dapur)}</div>
      <div class="text-muted">Tanggal acara: ${tanggal(p.tgl)} · Pilihan: ${daftarPilihan(p.pilih) || '-'}</div>
      ${kebutuhanBahan(p, { tampilStatus: false })}
    </article>`).join('') || '<div class="card"><p class="text-muted">Belum ada pesanan yang perlu dimasak.</p></div>';

export const halamanBahan = () => halamanStaf({
  aktif: 'dapur/bahan',
  judul: 'Kebutuhan Bahan',
  keterangan: 'Pantau ketersediaan bahan baku untuk kegiatan produksi.',
  isi: `
    <div class="table-wrap">
      ${tabel({
        kolom: ['Nama Bahan', 'Stok Tersedia', 'Satuan', 'Batas Minimum', 'Keterangan'],
        baris: state.stok.map(b => [esc(b.n), b.s, esc(b.u), b.min, badge(statusStok(b))]),
        kosong: 'Belum ada data stok bahan.'
      })}
    </div>
    <p class="text-muted">Kebutuhan per pesanan dihitung dari takaran per porsi yang diisi Admin.</p>
    <h2 class="card__title">Kebutuhan per Pesanan</h2>
    ${perPesanan()}`
});
