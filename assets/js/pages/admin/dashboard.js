// Dashboard admin.
import { esc, rupiah, tanggal, tanggalIso } from '../../core/format.js';
import { state, namaPelanggan } from '../../core/state.js';
import { hitungDp, totalPesanan, jumlahkan, sudahDikonfirmasi, urutAcara } from '../../core/order.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { badge, kartuRingkasan } from '../../components/ui.js';

const JUMLAH_TAMPIL = 4;

const barisPesanan = p => `
  <div class="detail-row"><span>#${p.id} ${esc(namaPelanggan(p.uid))} · ${esc(p.nama)}</span>${badge(p.status)}</div>`;

const barisJadwal = p => `
  <div class="detail-row"><span>${tanggal(p.tgl)} · ${esc(namaPelanggan(p.uid))} - ${esc(p.nama)} (${p.jml})</span></div>`;

export function dashboardAdmin() {
  const { pesanan } = state;
  const hitung = status => pesanan.filter(p => p.status === status).length;
  const pendapatanDp = jumlahkan(pesanan.filter(sudahDikonfirmasi), p => hitungDp(totalPesanan(p)));
  const terbaru = pesanan.slice(-JUMLAH_TAMPIL).reverse();
  const mendatang = urutAcara(pesanan.filter(p => p.status !== 'Dibatalkan' && p.tgl >= tanggalIso())).slice(0, JUMLAH_TAMPIL);

  return halamanStaf({
    aktif: 'admin',
    judul: 'Dashboard',
    keterangan: 'Selamat datang, Admin 👋 Kelola pesanan dan operasional catering di sini.',
    isi: `
      ${kartuRingkasan([
        ['📋', 'Total Pesanan', pesanan.length],
        ['🆕', 'Pesanan Baru', hitung('Menunggu')],
        ['⏳', 'Diproses', hitung('Diproses')],
        ['💰', 'Pendapatan (DP)', rupiah(pendapatanDp)]
      ], { ikonDiAtas: true })}
      <div class="two-column">
        <section class="card">
          <div class="detail-row"><h2 class="card__title">Pesanan Terbaru</h2><a href="#/admin/pesanan">Lihat Semua</a></div>
          ${terbaru.map(barisPesanan).join('')}
        </section>
        <section class="card">
          <h2 class="card__title">Jadwal Mendatang</h2>
          ${mendatang.map(barisJadwal).join('') || '<p class="text-muted">Tidak ada jadwal.</p>'}
        </section>
      </div>`
  });
}
