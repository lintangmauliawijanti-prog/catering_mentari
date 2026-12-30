// Riwayat Pesanan pelanggan.
import { esc, rupiah, tanggal } from '../../core/format.js';
import { pesananSaya } from '../../core/state.js';
import { simpan } from '../../core/storage.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { totalPesanan, hitungDp, sisaTagihan } from '../../core/order.js';
import { buka, muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanPublik } from '../../components/public-layout.js';
import { fotoBukti } from '../../components/ui.js';
import { pelacakan } from '../../components/order-tracking.js';
import { bukaModal, tanya } from '../../components/modal.js';
import { toast } from '../../components/toast.js';

const LANGKAH = ['Pesanan Dibuat', 'DP Diterima', 'Dimasak', 'Dikirim', 'Selesai'];

/* ---------- status ---------- */
function langkahSekarang(p) {
  if (p.status === 'Selesai' || p.kirim === 'Selesai') return 4;
  if (p.kirim === 'Dalam Pengiriman') return 3;
  if (['Dimasak', 'Siap', 'Selesai'].includes(p.dapur)) return 2;
  return p.dpTerverifikasi ? 1 : 0;
}

function statusPembayaran(p) {
  if (p.status === 'Dibatalkan') return 'Dibatalkan';
  if (p.pelunasanTerverifikasi) return 'Lunas';
  if (p.pelunasanDitolak) return 'Bukti Pelunasan Ditolak';
  if (p.pelunasanBukti) return 'Menunggu Verifikasi Pelunasan';
  if (p.dpTerverifikasi) return 'Menunggu Pelunasan';
  if (p.dpDitolak) return 'Bukti DP Ditolak';
  return p.dpBukti ? 'Menunggu Verifikasi DP' : 'Menunggu Pembayaran DP';
}

/* ---------- tampilan ---------- */
/** Perjalanan pesanan dari dibuat sampai selesai. */
function alurPesanan(p) {
  const sekarang = langkahSekarang(p);
  const langkah = (nama, i) => {
    const selesai = i <= sekarang;
    return `<li class="order-steps__item${selesai ? ' order-steps__item--done' : ''}"${i === sekarang ? ' aria-current="step"' : ''}><span class="order-steps__number">${selesai ? '✓' : i + 1}</span>${nama}</li>`;
  };
  return `<ol class="order-steps">${LANGKAH.map(langkah).join('')}</ol>`;
}

const tombolBayar = (id, jenis, tulisan) =>
  `<button type="button" class="btn" data-click="mulaiBayar" data-id="${id}" data-jenis="${jenis}">${tulisan}</button>`;

const catatan = tulisan => `<span class="text-muted">${tulisan}</span>`;

function tagihan(p) {
  if (p.status === 'Dibatalkan') return '';
  const perluDp = !p.dpTerverifikasi && (!p.dpBukti || p.dpDitolak);
  const perluPelunasan = p.dpTerverifikasi && !p.pelunasanTerverifikasi && (!p.pelunasanBukti || p.pelunasanDitolak);
  const alasan = p.pelunasanDitolak ? p.pelunasanAlasan : p.dpAlasan;
  return [
    (p.dpDitolak || p.pelunasanDitolak) && `<p class="form-error">Bukti ditolak: ${esc(alasan)}. Silakan unggah ulang.</p>`,
    perluDp && tombolBayar(p.id, 'dp', 'Bayar DP'),
    perluPelunasan && (p.lewatBatas
      ? `<p class="form-error">Batas pelunasan H-1 (${tanggal(p.batasPelunasan)}) sudah lewat. Silakan hubungi Admin.</p>`
      : tombolBayar(p.id, 'pelunasan', 'Bayar Pelunasan') + `<p class="text-muted">Lunasi paling lambat H-1 (${tanggal(p.batasPelunasan)}). Pesanan dikirim setelah pelunasan diterima.</p>`)
  ].filter(Boolean).join(' ');
}

const buktiTerkirim = p => [
  p.dpBukti && !p.dpDitolak && catatan('Bukti DP sudah dikirim.'),
  p.pelunasanBukti && !p.pelunasanDitolak && !p.pelunasanTerverifikasi
    && catatan('Bukti pelunasan sudah dikirim dan menunggu verifikasi.')
].filter(Boolean).join(' ');

function pengiriman(p) {
  if (p.kirim === 'Menunggu') return '';
  const foto = p.kirimBukti
    ? `${catatan(p.kirimWaktu + ' WIB')}<br>${fotoBukti(p.kirimBukti, 'Bukti pengiriman')}`
    : `<br>${catatan('Foto dari kurir belum diunggah Admin.')}`;
  const penerimaan = p.diterima
    ? `✅ Pesanan diterima pada ${p.diterima} WIB`
    : `<button type="button" class="btn btn--accent" data-click="terimaPesanan" data-id="${p.id}">Pesanan Diterima</button>`;
  return `
    <p><b>Bukti Pengiriman</b> ${foto}</p>
    <p><button type="button" class="btn btn--outline btn--small" data-click="lihatBuktiKirim" data-id="${p.id}">Lihat Bukti Pengiriman</button></p>
    <p>${penerimaan}</p>`;
}

function kartuPesanan(p) {
  const total = totalPesanan(p);
  return `
    <article class="card order-card">
      <div class="card__header">
        <div><b>#${p.id}</b> <span class="chip">${statusPembayaran(p)}</span></div>
        <b class="price order-card__total">${rupiah(total)}</b>
      </div>
      <h2 class="order-card__name">${esc(p.nama)} × ${p.jml}</h2>
      <div class="text-muted">Acara ${tanggal(p.tgl)} · ${p.jam} WIB · Pengiriman: ${p.kirim}</div>
      ${p.status === 'Dibatalkan' ? '' : alurPesanan(p)}
      ${pelacakan(p)}
      <p>DP: <b>${rupiah(hitungDp(total))}</b> · Sisa: <b>${rupiah(sisaTagihan(p))}</b></p>
      ${tagihan(p)}
      ${buktiTerkirim(p)}
      ${pengiriman(p)}
      <p><a class="btn btn--outline btn--small" href="#/invoice/${p.id}">Lihat Invoice</a></p>
    </article>`;
}

export function halamanRiwayat() {
  const daftar = pesananSaya().reverse();
  return halamanPublik(`
    <h1 class="page__title">Riwayat Pesanan</h1>
    ${daftar.map(kartuPesanan).join('') || '<p class="text-muted">Belum ada pesanan. <a href="#/menu">Pesan sekarang</a></p>'}`);
}

/* ---------- proses ---------- */
const milikSaya = id => pesananSaya().find(p => p.id === id);

function lihatBuktiKirim({ id }) {
  const p = milikSaya(id);
  if (!p) return toast('Pesanan tidak ditemukan');
  const isi = p.kirimBukti
    ? `<p class="text-muted">Dikirim Admin: ${p.kirimWaktu} WIB</p><img class="proof-photo proof-photo--full" src="${esc(p.kirimBukti)}" alt="Bukti pengiriman">`
    : '<p>Foto dari kurir belum diunggah Admin.</p>';
  return bukaModal(`Bukti Pengiriman #${p.id}`, `
    ${isi}
    <div class="button-row button-row--end"><button type="button" class="btn btn--outline" data-click="tutupModal">Tutup</button></div>`);
}

async function terimaPesanan({ id }) {
  const yakin = await tanya({
    judul: 'Pesanan sudah diterima?',
    isi: 'Pastikan pesanan sudah sampai dan sesuai. Setelah dikonfirmasi, status pesanan menjadi selesai.',
    tombol: 'Ya, Sudah Diterima'
  });
  if (!yakin) return;

  await jalankan(async () => {
    await panggilApi('diterima', { id });
    toast('Terima kasih, pesanan sudah diterima');
    muatUlang();
  });
}

function mulaiBayar({ id, jenis }) {
  if (!milikSaya(id)) return toast('Pesanan tidak ditemukan');
  simpan('bayarTarget', { id, jenis });
  return buka('#/bayar');
}

daftarAksi({ lihatBuktiKirim, terimaPesanan, mulaiBayar });
