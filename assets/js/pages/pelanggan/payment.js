// Pembayaran DP pesanan baru, DP ulang, dan pelunasan.
import { $, tampilkanGalat } from '../../core/dom.js';
import { esc, rupiah, tanggal, daftarPilihan } from '../../core/format.js';
import { cariMenu, pesananSaya } from '../../core/state.js';
import { baca, simpan } from '../../core/storage.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { perkecilFoto } from '../../core/image.js';
import { totalPesanan, hitungDp } from '../../core/order.js';
import { ganti } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { KATEGORI } from '../../core/config.js';
import { halamanPublik, breadcrumb } from '../../components/public-layout.js';
import { barisKeterangan, isianFoto, PESAN_GALAT } from '../../components/ui.js';
import { gambarQris } from '../../components/qris.js';
import { toast } from '../../components/toast.js';

const UKURAN_FOTO = 1000;

/* ---------- pesanan yang sudah ada ---------- */
const tidakTersedia = pesan => halamanPublik(`
  <h1 class="page__heading">Pembayaran</h1>
  <p>${pesan}</p>
  <a href="#/saya">Lihat Riwayat Pesanan</a>`);

const halamanTagihan = ({ judul, nama, rincian, nominal, tombol }) => halamanPublik(`
  ${breadcrumb(['Riwayat Pesanan', '#/saya'], [nama])}
  <h1 class="page__heading">${judul}</h1>
  <form class="card" data-submit="kirimTagihan" novalidate>
    ${rincian}
    ${gambarQris(nominal)}
    ${isianFoto('bukti', `Upload Bukti ${nama} (JPG/PNG)`)}
    ${PESAN_GALAT}
    <div class="button-row button-row--end"><button class="btn">${tombol}</button></div>
  </form>`);

function halamanPelunasan(pesanan) {
  if (!pesanan?.dpTerverifikasi || pesanan.pelunasanTerverifikasi) {
    return tidakTersedia('Pelunasan belum tersedia untuk pesanan ini.');
  }
  if (pesanan.lewatBatas) return tidakTersedia('Batas pelunasan H-1 sudah lewat. Silakan hubungi Admin.');
  const total = totalPesanan(pesanan);
  const dp = hitungDp(total);
  return halamanTagihan({
    judul: `Pelunasan Pesanan #${pesanan.id}`,
    nama: 'Pelunasan',
    nominal: total - dp,
    tombol: 'Kirim Bukti Pelunasan',
    rincian: `
      <p>Total pesanan: <b>${rupiah(total)}</b></p>
      <p>DP terverifikasi: <b>${rupiah(dp)}</b></p>
      <h2>Sisa pelunasan: <span class="price">${rupiah(total - dp)}</span></h2>
      <p>Scan QRIS berikut untuk membayar sisa tagihan:</p>`
  });
}

function halamanDpUlang(pesanan) {
  const bolehBayar = pesanan && !pesanan.dpTerverifikasi && pesanan.status !== 'Dibatalkan'
    && (!pesanan.dpBukti || pesanan.dpDitolak);
  if (!bolehBayar) return tidakTersedia('Pembayaran DP tidak tersedia untuk pesanan ini.');

  const total = totalPesanan(pesanan);
  const dp = hitungDp(total);
  return halamanTagihan({
    judul: `Pembayaran DP Pesanan #${pesanan.id}`,
    nama: 'Pembayaran DP',
    nominal: dp,
    tombol: 'Kirim Bukti DP',
    rincian: `
      ${pesanan.dpAlasan ? `<p>Bukti sebelumnya ditolak: <b>${esc(pesanan.dpAlasan)}</b></p>` : ''}
      <p>Total pesanan: <b>${rupiah(total)}</b></p>
      <h2>DP 50%: <span class="price">${rupiah(dp)}</span></h2>`
  });
}

/* ---------- pesanan baru ---------- */
function halamanPesananBaru() {
  const draft = baca('draft');
  const menu = draft && cariMenu(draft.menuId);
  if (!menu) {
    return halamanPublik(`
      <h1 class="page__heading">Pembayaran DP</h1>
      <p>Belum ada pesanan. <a href="#/menu">Pilih menu</a></p>`, 'menu');
  }

  const total = menu.harga * draft.jml;
  const dp = hitungDp(total);
  return halamanPublik(`
    ${breadcrumb(['Menu', '#/menu'], ['Pembayaran'])}
    <h1 class="page__heading text-center">Pembayaran DP</h1>
    <form data-submit="kirimPesanan" novalidate>
      <div class="two-column">
        <section class="card">
          <h2 class="card__heading">📋 Rincian Pesanan</h2>
          ${barisKeterangan(esc(menu.nama), `<b>${draft.jml} ${KATEGORI[menu.kat].satuan}</b>`)}
          ${barisKeterangan('Harga Satuan', rupiah(menu.harga))}
          ${barisKeterangan('<b>Total Pesanan</b>', `<span class="price">${rupiah(total)}</span>`)}
          ${barisKeterangan('Tanggal / Jam', `${esc(tanggal(draft.tgl))} · ${esc(draft.jam)} WIB`)}
          ${barisKeterangan('Lokasi', esc(draft.lokasi))}
          ${barisKeterangan('Pilihan', daftarPilihan(draft.pilih))}
        </section>
        <section class="card">
          <h2 class="card__heading">💳 Pembayaran DP <span class="chip">QRIS Only</span></h2>
          <p>Bayar DP 50%: <b class="price">${rupiah(dp)}</b></p>
          ${gambarQris(dp)}
          ${isianFoto('bukti', 'Upload Bukti Pembayaran DP (JPG/PNG)')}
          ${PESAN_GALAT}
        </section>
      </div>
      <div class="button-row button-row--end">
        <a class="btn btn--outline" href="#/produk/${menu.id}">Ubah Pesanan</a>
        <button class="btn">✓ Kirim Bukti DP</button>
      </div>
    </form>`, 'menu');
}

export function halamanBayar() {
  const target = baca('bayarTarget');
  const pesanan = target && pesananSaya().find(p => p.id === target.id);
  if (target?.jenis === 'pelunasan') return halamanPelunasan(pesanan);
  if (target?.jenis === 'dp') return halamanDpUlang(pesanan);
  return halamanPesananBaru();
}

/* ---------- proses ---------- */
function kirimPesanan() {
  const file = $('#bukti').files[0];
  if (!file) return tampilkanGalat('Upload bukti pembayaran terlebih dahulu');

  return jalankan(async () => {
    const bukti = await perkecilFoto(file, UKURAN_FOTO);
    const { id } = await panggilApi('pesan', { ...baca('draft'), bukti, troliId: baca('checkoutTroliId') });
    simpan('draft', null);
    simpan('checkoutTroliId', null);
    toast('Bukti terkirim, menunggu konfirmasi admin');
    ganti('#/invoice/' + id);
  }, tampilkanGalat);
}

function kirimTagihan() {
  const target = baca('bayarTarget');
  const file = $('#bukti').files[0];
  if (!target || !file) return tampilkanGalat('Pilih bukti pembayaran terlebih dahulu');

  return jalankan(async () => {
    const bukti = await perkecilFoto(file, UKURAN_FOTO);
    await panggilApi('bayar', { id: target.id, jenis: target.jenis, bukti });
    simpan('bayarTarget', null);
    toast('Bukti pembayaran terkirim, menunggu verifikasi Admin');
    ganti('#/invoice/' + target.id);
  }, tampilkanGalat);
}

daftarAksi({ kirimPesanan, kirimTagihan });
