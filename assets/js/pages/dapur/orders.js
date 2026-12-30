// Dashboard dapur dan alur produksi: Antri -> Diproses -> Dimasak -> Siap -> Selesai.
import { esc, tanggal, daftarPilihan } from '../../core/format.js';
import { state } from '../../core/state.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { sudahDikonfirmasi, statusStok, urutAcara } from '../../core/order.js';
import { muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { badge, kartuRingkasan } from '../../components/ui.js';
import { kebutuhanBahan } from '../../components/kebutuhan.js';
import { toast } from '../../components/toast.js';

const JUMLAH_TERDEKAT = 5;

const produksi = () => urutAcara(state.pesanan.filter(p => p.status === 'Diproses'));
const denganStatus = (...status) => produksi().filter(p => status.includes(p.dapur));
const SEDANG_DIKERJAKAN = ['Diproses', 'Dimasak'];
const riwayat = () => urutAcara(state.pesanan.filter(p => sudahDikonfirmasi(p) && p.dapur === 'Selesai')).reverse();

/* ---------- daftar pesanan ---------- */
/** `lanjut` berisi { status, tulisan } untuk tombol ke tahap berikutnya. */
const kartuDapur = (p, lanjut, denganBahan) => `
  <article class="card kitchen-card">
    <div class="detail-row detail-row--plain"><h2 class="card__title">#${p.id} · ${esc(p.nama)} × ${p.jml}</h2>${badge(p.dapur)}</div>
    <div class="text-muted">Tanggal acara: ${tanggal(p.tgl)} · ${p.jam} WIB</div>
    <p>Pilihan: ${daftarPilihan(p.pilih) || '-'}<br>Catatan: ${esc(p.cat) || '-'}</p>
    ${denganBahan ? `<h3 class="card__title">Kebutuhan Bahan</h3>${kebutuhanBahan(p, { tampilStatus: false })}` : ''}
    ${lanjut ? `<button type="button" class="btn btn--small" data-click="ubahStatusDapur" data-id="${p.id}" data-status="${lanjut.status}">${lanjut.tulisan}</button>` : ''}
  </article>`;

const halamanDaftar = ({ aktif, judul, keterangan, daftar, lanjut, kosong }) => halamanStaf({
  aktif,
  judul,
  keterangan,
  isi: daftar.map(p => kartuDapur(p, typeof lanjut === 'function' ? lanjut(p) : lanjut, aktif !== 'dapur/riwayat')).join('') || `<div class="card"><p class="text-muted">${kosong}</p></div>`
});

export const halamanAntrian = () => halamanDaftar({
  aktif: 'dapur/antrian',
  judul: 'Antrian Pesanan',
  keterangan: 'Pesanan yang sudah dikonfirmasi Admin dan menunggu mulai diproduksi.',
  daftar: denganStatus('Antri'),
  lanjut: { status: 'Diproses', tulisan: 'Mulai Diproses' },
  kosong: 'Tidak ada pesanan dalam antrian.'
});

export const halamanProses = () => halamanDaftar({
  aktif: 'dapur/proses',
  judul: 'Sedang Diproses',
  keterangan: 'Daftar pesanan yang sedang disiapkan oleh tim dapur.',
  daftar: denganStatus(...SEDANG_DIKERJAKAN),
  lanjut: p => (p.dapur === 'Diproses'
    ? { status: 'Dimasak', tulisan: 'Mulai Dimasak' }
    : { status: 'Siap', tulisan: 'Tandai Pesanan Siap' }),
  kosong: 'Belum ada pesanan yang sedang diproses.'
});

export const halamanSiap = () => halamanDaftar({
  aktif: 'dapur/siap',
  judul: 'Pesanan Siap',
  keterangan: 'Pesanan yang sudah selesai disiapkan dan siap ditangani Admin untuk pengiriman.',
  daftar: denganStatus('Siap'),
  lanjut: { status: 'Selesai', tulisan: 'Pindahkan ke Riwayat' },
  kosong: 'Belum ada pesanan yang siap.'
});

export const halamanRiwayatDapur = () => halamanDaftar({
  aktif: 'dapur/riwayat',
  judul: 'Riwayat Pesanan',
  keterangan: 'Daftar pesanan yang proses dapurnya telah selesai.',
  daftar: riwayat(),
  kosong: 'Belum ada riwayat pesanan selesai.'
});

/* ---------- dashboard ---------- */
const barisProduksi = p => `
  <div class="detail-row"><span>${tanggal(p.tgl)} ${p.jam} · ${esc(p.nama)} (${p.jml})</span>${badge(p.dapur)}</div>`;

export function dashboardDapur() {
  const terdekat = produksi().filter(p => p.dapur !== 'Selesai').slice(0, JUMLAH_TERDEKAT);
  const stokKurang = state.stok.filter(b => statusStok(b) !== 'Aman').length;
  return halamanStaf({
    aktif: 'dapur',
    judul: 'Dashboard Dapur',
    keterangan: 'Pantau alur produksi pesanan Catering Mentari.',
    isi: `
      ${kartuRingkasan([
        ['📋', 'Antrian Pesanan', denganStatus('Antri').length],
        ['🔥', 'Sedang Diproses', denganStatus(...SEDANG_DIKERJAKAN).length],
        ['✅', 'Pesanan Siap', denganStatus('Siap').length],
        ['📜', 'Riwayat Selesai', riwayat().length]
      ])}
      <div class="two-column">
        <section class="card">
          <h2 class="card__title">Produksi Terdekat</h2>
          ${terdekat.map(barisProduksi).join('') || '<p class="text-muted">Belum ada pesanan yang perlu diproduksi.</p>'}
        </section>
        <section class="card">
          <h2 class="card__title">Perhatian Stok</h2>
          <p>${stokKurang ? `Ada ${stokKurang} bahan yang stoknya menipis atau habis.` : 'Stok bahan masih di atas batas minimum.'}</p>
          <a href="#/dapur/bahan">Lihat Kebutuhan Bahan →</a>
        </section>
      </div>`
  });
}

/* ---------- proses ---------- */
const ubahStatusDapur = ({ id, status }) => jalankan(async () => {
  await panggilApi('dapur', { id, status });
  toast('Status dapur diperbarui: ' + status);
  muatUlang();
});

daftarAksi({ ubahStatusDapur });
