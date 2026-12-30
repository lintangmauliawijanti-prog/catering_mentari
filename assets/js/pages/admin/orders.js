// Daftar pesanan, detail pesanan, dan verifikasi pembayaran.
import { $, $$ } from '../../core/dom.js';
import { esc, rupiah, tanggal, daftarPilihan } from '../../core/format.js';
import { state, cariPesanan, cariPelanggan, namaPelanggan } from '../../core/state.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { totalPesanan, hitungDp, sisaTagihan } from '../../core/order.js';
import { muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { badge, barisKeterangan, fotoBukti, tabel, tabFilter } from '../../components/ui.js';
import { tanya } from '../../components/modal.js';
import { toast } from '../../components/toast.js';
import { kebutuhanBahan } from '../../components/kebutuhan.js';

// Tulisan tab -> status pesanan. null berarti semua pesanan.
const FILTER = { Semua: null, Baru: 'Menunggu', Diproses: 'Diproses', Selesai: 'Selesai', Dibatalkan: 'Dibatalkan' };
const KETERANGAN_STATUS = {
  Diproses: 'Pesanan sudah dikonfirmasi dan sedang diproses.',
  Selesai: 'Pesanan sudah selesai.',
  Dibatalkan: 'Pesanan sudah ditolak.'
};

let filterAktif = 'Semua';

const saring = filter => state.pesanan.filter(p => !FILTER[filter] || p.status === FILTER[filter]);

/* ---------- daftar pesanan ---------- */
function barisPesanan(p) {
  const total = totalPesanan(p);
  const nama = namaPelanggan(p.uid);
  return {
    atribut: `data-cari="${esc(`${p.id} ${nama}`.toLowerCase())}"`,
    sel: [
      `#${p.id}`, esc(nama), esc(p.nama), p.jml, rupiah(total), rupiah(hitungDp(total)), p.status === 'Dibatalkan' ? '-' : rupiah(sisaTagihan(p)),
      p.bukti ? '<span role="img" aria-label="Sudah ada">🖼️</span>' : '-',
      badge(p.status),
      `<a class="btn btn--outline btn--small" href="#/admin/pesanan/${p.id}">Detail</a>`
    ]
  };
}

function daftarPesanan() {
  const daftar = saring(filterAktif).reverse();
  return halamanStaf({
    aktif: 'admin/pesanan',
    judul: 'Pesanan',
    keterangan: 'Kelola semua pesanan catering.',
    isi: `
      <div class="toolbar">
        ${tabFilter(Object.keys(FILTER).map(f => [f, `${f} (${saring(f).length})`]), filterAktif, 'filterPesanan')}
        <input class="input" placeholder="🔍 Cari no. pesanan / pelanggan..." aria-label="Cari pesanan" data-input="saringTabel">
      </div>
      <div class="table-wrap">
        ${tabel({
          kolom: ['No. Pesanan', 'Pelanggan', 'Jenis', 'Jml', 'Total', 'DP', 'Sisa', 'Bukti', 'Status', 'Aksi'],
          baris: daftar.map(barisPesanan)
        })}
        <p class="empty-message" id="pesanan-kosong" ${daftar.length ? 'hidden' : ''}>Tidak ada pesanan yang cocok.</p>
      </div>`
  });
}

/* ---------- detail pesanan ---------- */
const tombolBukti = (p, jenis, nama, terkunci = false) => `
  <div class="button-row">
    <button type="button" class="btn" data-click="terimaBukti" data-id="${p.id}" data-jenis="${jenis}"${terkunci ? ' disabled' : ''}>Verifikasi ${nama}</button>
    <button type="button" class="btn btn--danger-outline" data-click="tolakBukti" data-id="${p.id}" data-jenis="${jenis}"${terkunci ? ' disabled' : ''}>Tolak ${nama}</button>
  </div>`;

/** `jenis` adalah 'dp' atau 'pelunasan', sesuai nama data dari server. */
function buktiPembayaran(p, jenis, nama) {
  const terverifikasi = p[jenis + 'Terverifikasi'];
  const ditolak = p[jenis + 'Ditolak'];
  const status = terverifikasi ? 'Terverifikasi' : ditolak ? 'Ditolak' : 'Menunggu verifikasi';
  return `
    ${fotoBukti(p[jenis + 'Bukti'], `Bukti ${nama}`)}
    <p>Status ${nama}: ${status}</p>
    ${terverifikasi || ditolak ? '' : tombolBukti(p, jenis, nama)}`;
}

/** Pelunasan terkunci sampai DP diverifikasi dan pelanggan mengirim bukti pelunasannya. */
function bagianPelunasan(p) {
  if (p.pelunasanBukti) return buktiPembayaran(p, 'pelunasan', 'Pelunasan');
  if (p.status === 'Dibatalkan') return '<p>Belum ada bukti pelunasan.</p>';
  return `
    <p>Belum ada bukti pelunasan.</p>
    <p class="text-muted">${p.dpTerverifikasi ? 'Menunggu pelanggan mengirim bukti pelunasan.' : 'Verifikasi DP dulu, baru pelunasan.'}</p>
    ${tombolBukti(p, 'pelunasan', 'Pelunasan', true)}`;
}

// Satu-satunya tempat mengonfirmasi pesanan. Tombolnya aktif setelah DP diverifikasi.
const tombolKeputusan = p => `
  ${p.dpTerverifikasi ? '' : '<span class="text-muted">Verifikasi DP dulu sebelum mengonfirmasi.</span>'}
  <button type="button" class="btn btn--danger-outline" data-click="tolakPesanan" data-id="${p.id}">Tolak Pesanan</button>
  <button type="button" class="btn" data-click="konfirmasiPesanan" data-id="${p.id}"${p.dpTerverifikasi ? '' : ' disabled'}>Konfirmasi Pesanan</button>`;

const infoPelanggan = (p, pelanggan) => `
  <section>
    <h3 class="card__title">Informasi Pelanggan</h3>
    👤 ${esc(pelanggan?.nama)}<br>📞 ${esc(pelanggan?.telp)}<br>✉️ ${esc(pelanggan?.email)}
    <p><b>Lokasi</b><br>${esc(p.lokasi)}</p>
    <p><b>Waktu Acara</b><br>${tanggal(p.tgl)}, ${p.jam} WIB</p>
    <p><b>Catatan</b><br>${esc(p.cat) || '-'}</p>
  </section>`;

function rincianPesanan(p) {
  const total = totalPesanan(p);
  return `
    <section>
      <h3 class="card__title">Detail Pesanan</h3>
      ${barisKeterangan(`${esc(p.nama)}<br><small class="text-muted">${rupiah(p.harga)} × ${p.jml}</small>`, `<b>${rupiah(total)}</b>`)}
      ${barisKeterangan('DP', rupiah(hitungDp(total)))}
      ${p.status === 'Dibatalkan' ? '' : barisKeterangan('Sisa', rupiah(sisaTagihan(p)))}
      ${barisKeterangan('<b>Total</b>', `<b>${rupiah(total)}</b>`)}
      <p>Pilihan: ${daftarPilihan(p.pilih) || '-'}</p>
      ${p.dpBukti ? `<h3 class="card__title">Bukti Pembayaran DP</h3>${buktiPembayaran(p, 'dp', 'DP')}` : '<p>Bukti DP belum diunggah.</p>'}
      <hr><h3 class="card__title">Bukti Pelunasan</h3>
      ${p.lewatBatas && !p.pelunasanBukti && p.status !== 'Dibatalkan' ? `<p class="form-error">Batas pelunasan H-1 (${tanggal(p.batasPelunasan)}) sudah lewat.</p>` : ''}
      ${bagianPelunasan(p)}
    </section>`;
}

function detailPesanan(p) {
  const menunggu = p.status === 'Menunggu';
  return halamanStaf({
    aktif: 'admin/pesanan',
    judul: 'Detail Pesanan',
    isi: `
      <article class="card order-detail">
        <div class="card__header">
          <h2 class="order-detail__id">#${p.id} ${badge(p.status)}</h2>
        </div>
        <div class="two-column">
          ${infoPelanggan(p, cariPelanggan(p.uid))}
          ${rincianPesanan(p)}
        </div>
        ${p.status === 'Dibatalkan' ? '' : `<h3 class="card__title">Kebutuhan Bahan</h3>${kebutuhanBahan(p)}`}
        <div class="button-row button-row--end">
          ${menunggu ? tombolKeputusan(p) : `<p class="order-detail__locked">${KETERANGAN_STATUS[p.status]}</p>`}
        </div>
      </article>`
  });
}

export function halamanPesanan(id) {
  const pesanan = cariPesanan(id);
  return pesanan ? detailPesanan(pesanan) : daftarPesanan();
}

/* ---------- filter dan pencarian ---------- */
function filterPesanan({ nilai }) {
  filterAktif = nilai;
  muatUlang();
}

function saringTabel(_, input) {
  const kata = input.value.trim().toLowerCase();
  const baris = $$('[data-cari]');
  baris.forEach(b => { b.hidden = !b.dataset.cari.includes(kata); });
  $('#pesanan-kosong').hidden = baris.some(b => !b.hidden);
}

/* ---------- keputusan admin ---------- */
const kirimKeputusan = (id, setuju) => jalankan(async () => {
  const { message } = await panggilApi('putuskan', { id, setuju });
  toast(message || (setuju ? 'Pesanan berhasil dikonfirmasi.' : 'Pesanan ditolak.'));
  muatUlang();
});

async function konfirmasiPesanan({ id }) {
  const yakin = await tanya({
    judul: 'Konfirmasi pesanan ini?',
    isi: `Pesanan #${id} akan masuk antrian dapur.`,
    tombol: 'Ya, Konfirmasi Pesanan'
  });
  if (yakin) await kirimKeputusan(id, true);
}

async function tolakPesanan({ id }) {
  const dpDiterima = cariPesanan(id).dpTerverifikasi ? ' DP pesanan ini sudah diterima, jadi kembalikan uangnya ke pelanggan.' : '';
  const yakin = await tanya({
    judul: 'Tolak pesanan ini?',
    isi: `Pesanan akan dibatalkan. Keputusan ini tidak dapat diubah.${dpDiterima}`,
    tombol: 'Ya, Tolak Pesanan',
    bahaya: true
  });
  if (yakin) await kirimKeputusan(id, false);
}

const kirimVerifikasi = (id, jenis, setuju, alasan = '') => jalankan(async () => {
  await panggilApi('verifikasi', { id, jenis, setuju, alasan });
  toast(setuju ? 'Pembayaran berhasil diverifikasi' : 'Pembayaran ditolak');
  muatUlang();
});

const terimaBukti = ({ id, jenis }) => kirimVerifikasi(id, jenis, true);

async function tolakBukti({ id, jenis }) {
  const alasan = await tanya({
    judul: 'Tolak bukti pembayaran?',
    isi: 'Pelanggan akan diminta mengunggah ulang buktinya.',
    tombol: 'Tolak Bukti',
    bahaya: true,
    input: { label: 'Alasan penolakan (akan dilihat pelanggan)' },
    periksa: teks => (teks.trim() ? '' : 'Alasan penolakan wajib diisi.')
  });
  if (alasan !== null) await kirimVerifikasi(id, jenis, false, alasan);
}

daftarAksi({
  filterPesanan, saringTabel, konfirmasiPesanan, tolakPesanan, terimaBukti, tolakBukti
});
