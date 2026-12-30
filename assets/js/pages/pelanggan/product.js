// Detail menu dan form pesanannya.
import { $, $$, nilai, tampilkanGalat } from '../../core/dom.js';
import { esc, rupiah, tanggalIso } from '../../core/format.js';
import { state, cariMenu } from '../../core/state.js';
import { simpan } from '../../core/storage.js';
import { jalankan } from '../../core/api.js';
import { simpanKeTroli } from '../../core/cart.js';
import { buka } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import {
  KATEGORI, PILIHAN_LAUK, PILIHAN_SAYUR, PILIHAN_SNACK, MINIMAL_ISI_SNACK
} from '../../core/config.js';
import { halamanPublik, breadcrumb } from '../../components/public-layout.js';
import { isian, isianPanjang, PESAN_GALAT } from '../../components/ui.js';
import { toast } from '../../components/toast.js';
import { fotoMenu, halamanMenu } from './catalog.js';

const HARI_PERSIAPAN = 2;
const SATU_HARI = 24 * 60 * 60 * 1000;

const teksRincian = (jumlah, harga) => `${jumlah} × ${rupiah(harga)}`;

/* ---------- tampilan ---------- */
/** Kelompok kotak centang. `satuSaja` untuk lauk dan sayur. */
function kelompokPilihan({ nama, judul, pilihan, satuSaja = false }) {
  const aksi = satuSaja ? ' data-change="pilihSatu"' : '';
  const kotak = pilihan.map(p => `<label class="choice"><input type="checkbox" name="${nama}" value="${p}"${aksi}> ${p}</label>`).join('');
  return `
    <div role="group" aria-labelledby="judul-${nama}">
      <p class="form-label" id="judul-${nama}">${judul}</p>
      ${satuSaja ? kotak : `<div class="form-grid">${kotak}</div>`}
    </div>`;
}

const pilihanSnack = () => kelompokPilihan({
  nama: 'snack', judul: `Pilihan Isi Snack * (pilih minimal ${MINIMAL_ISI_SNACK} jenis)`, pilihan: PILIHAN_SNACK
});

const pilihanNasi = () => `
  <div class="form-grid">
    ${kelompokPilihan({ nama: 'lauk', judul: 'Lauk * (pilih 1)', pilihan: PILIHAN_LAUK, satuSaja: true })}
    ${kelompokPilihan({ nama: 'sayur', judul: 'Sayur * (pilih 1)', pilihan: PILIHAN_SAYUR, satuSaja: true })}
  </div>`;

function formPesanan(menu, satuan) {
  const tanggalAwal = tanggalIso(new Date(Date.now() + HARI_PERSIAPAN * SATU_HARI));
  return `
    <section class="card">
      <h2 class="card__heading--accent">🛒 Pesan ${esc(menu.nama)}</h2>
      ${menu.kat === 'snack' ? pilihanSnack() : pilihanNasi()}
      <label class="form-label" for="jumlah">Jumlah Pesanan *</label>
      <div class="quantity">
        <button type="button" class="btn btn--outline btn--small" aria-label="Kurangi jumlah" data-click="ubahJumlah" data-selisih="-1">−</button>
        <input class="input input--quantity" id="jumlah" type="number" min="${menu.min}" value="${menu.min}" data-input="hitungTotal" data-harga="${menu.harga}">
        <button type="button" class="btn btn--outline btn--small" aria-label="Tambah jumlah" data-click="ubahJumlah" data-selisih="1">+</button>
        <span class="chip">Minimal ${menu.min} ${satuan}</span>
      </div>
      <div class="form-grid">
        <div>${isian('tanggal', 'Tanggal Acara *', `type="date" min="${tanggalAwal}"`)}</div>
        <div>${isian('jam', 'Jam Acara *', 'type="time" value="12:00"')}</div>
      </div>
      ${isian('lokasi', 'Lokasi Acara *', 'placeholder="Alamat lengkap pengiriman"')}
      ${isianPanjang('catatan', 'Catatan Pesanan (Opsional)', { baris: 2 })}
      <div class="order-total">
        <span>Total Harga<br><small class="text-muted" id="rincian-total">${teksRincian(menu.min, menu.harga)}</small></span>
        <b class="order-total__amount" id="total-harga">${rupiah(menu.min * menu.harga)}</b>
      </div>
      ${PESAN_GALAT}
      <div class="button-row">
        <button type="button" class="btn btn--outline btn--block" data-click="tambahTroli" data-id="${menu.id}">🛒 Tambah ke Troli</button>
        <button type="button" class="btn btn--block" data-click="pesanSekarang" data-id="${menu.id}">Pesan Sekarang</button>
      </div>
    </section>`;
}

export function halamanProduk(id) {
  const menu = cariMenu(id);
  if (!menu) return halamanMenu();
  const kategori = KATEGORI[menu.kat];
  return halamanPublik(`
    ${breadcrumb(['Menu', '#/menu'], [kategori.nama, `#/menu/${menu.kat}`], [esc(menu.nama)])}
    <div class="two-column">
      <section>
        <div class="card"><img class="card__image card__image--large" src="${fotoMenu(menu)}" alt=""></div>
        <h1 class="page__title product__name">${esc(menu.nama)}</h1>
        <div class="price product__price">${rupiah(menu.harga)} / ${kategori.satuan}</div>
        <p><span class="chip">Minimal pemesanan: ${menu.min} ${kategori.satuan}</span></p>
        <p>${esc(menu.desk)}</p>
        <div class="occasions">
          <h2 class="occasions__title">📅 Cocok Untuk</h2>
          <ul class="occasions__list">${kategori.cocokUntuk.map(acara => `<li>${acara}</li>`).join('')}</ul>
        </div>
      </section>
      ${formPesanan(menu, kategori.satuan)}
    </div>`, 'menu');
}

/* ---------- isian form ---------- */
// Lauk dan sayur hanya boleh satu: begitu satu dicentang, yang lain terkunci.
// Hapus centangnya dulu kalau mau ganti pilihan.
function pilihSatu(_, terpilih) {
  $$(`[name="${terpilih.name}"]`).forEach(kotak => {
    kotak.disabled = terpilih.checked && kotak !== terpilih;
  });
}

function hitungTotal() {
  const input = $('#jumlah');
  const jumlah = Number(input.value) || 0;
  const harga = Number(input.dataset.harga);
  $('#total-harga').textContent = rupiah(jumlah * harga);
  $('#rincian-total').textContent = teksRincian(jumlah, harga);
}

function ubahJumlah({ selisih }) {
  const input = $('#jumlah');
  const baru = (Number(input.value) || 0) + Number(selisih);
  input.value = Math.max(Number(input.min), baru);
  hitungTotal();
}

const yangDicentang = nama => $$(`[name="${nama}"]:checked`).map(kotak => kotak.value);

function periksaPilihan(menu) {
  if (menu.kat === 'snack') {
    return yangDicentang('snack').length < MINIMAL_ISI_SNACK ? `Pilih minimal ${MINIMAL_ISI_SNACK} jenis isi snack` : '';
  }
  return yangDicentang('lauk').length && yangDicentang('sayur').length ? '' : 'Pilih 1 lauk dan 1 sayur';
}

function periksaPesanan(menu, pesanan) {
  const pilihanSalah = periksaPilihan(menu);
  if (pilihanSalah) return pilihanSalah;
  if (pesanan.jml < menu.min) return 'Minimal pemesanan ' + menu.min;
  return pesanan.tgl && pesanan.lokasi ? '' : 'Tanggal dan lokasi acara wajib diisi';
}

/** Membaca dan memeriksa form. Hasilnya null kalau ada isian yang salah. */
function bacaForm(menu) {
  const pesanan = {
    menuId: menu.id,
    jml: Number($('#jumlah').value),
    tgl: $('#tanggal').value,
    jam: $('#jam').value,
    lokasi: nilai('#lokasi'),
    cat: nilai('#catatan'),
    pilih: ['lauk', 'sayur', 'snack'].flatMap(yangDicentang)
  };
  const kesalahan = periksaPesanan(menu, pesanan);
  tampilkanGalat(kesalahan);
  return kesalahan ? null : pesanan;
}

/* ---------- proses ---------- */
function tambahTroli({ id }) {
  const menu = cariMenu(id);
  const pesanan = bacaForm(menu);
  if (!pesanan) return;

  return jalankan(async () => {
    await simpanKeTroli({ id: 'CRT-' + Date.now(), nama: menu.nama, harga: menu.harga, ...pesanan });
    toast(menu.nama + ' berhasil ditambahkan ke troli');
    buka('#/keranjang');
  }, tampilkanGalat);
}

function pesanSekarang({ id }) {
  const pesanan = bacaForm(cariMenu(id));
  if (!pesanan) return;

  simpan('draft', pesanan);
  simpan('checkoutTroliId', null);
  simpan('bayarTarget', null);
  if (state.pengguna) {
    buka('#/bayar');
    return;
  }
  simpan('after', '#/bayar');
  toast('Silakan masuk dulu untuk melanjutkan');
  buka('#/login');
}

daftarAksi({ pilihSatu, hitungTotal, ubahJumlah, tambahTroli, pesanSekarang });
