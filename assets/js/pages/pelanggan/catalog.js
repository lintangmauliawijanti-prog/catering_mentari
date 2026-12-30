// Beranda dan daftar menu.
import { esc, rupiah } from '../../core/format.js';
import { state } from '../../core/state.js';
import { KATEGORI, GAMBAR_UTAMA } from '../../core/config.js';
import { halamanPublik, breadcrumb } from '../../components/public-layout.js';
import { tabTautan } from '../../components/ui.js';

export const fotoMenu = menu => esc(menu.foto || KATEGORI[menu.kat].gambar);
const menuAktif = () => state.menu.filter(m => m.aktif);

/** `judul` adalah tingkat heading (h2 atau h3), menyesuaikan halamannya. */
function kartuMenu(menu, judul) {
  const { satuan } = KATEGORI[menu.kat];
  return `
    <article class="card menu-card">
      <img class="card__image" src="${fotoMenu(menu)}" alt="">
      <${judul} class="menu-card__name">${esc(menu.nama)}</${judul}>
      <div class="price">${rupiah(menu.harga)} / ${satuan}</div>
      <p><span class="chip">Min. ${menu.min} ${satuan === 'box' ? 'Box' : 'Porsi'}</span></p>
      <a class="btn btn--block" href="#/produk/${menu.id}">Pesan Sekarang</a>
    </article>`;
}

const kartuKategori = ([kode, kategori]) => `
  <article class="card">
    <img class="card__image card__image--medium" src="${kategori.gambar}" alt="">
    <h3 class="category-name">${kategori.ikon} ${kategori.nama}</h3>
    <p class="text-muted">${kategori.ringkasan}</p>
    <a class="btn btn--outline btn--block" href="#/menu/${kode}">Lihat Menu →</a>
  </article>`;

export function halamanBeranda() {
  // Satu menu dari tiap kategori.
  const favorit = Object.keys(KATEGORI).map(kode => menuAktif().find(m => m.kat === kode)).filter(Boolean);
  return halamanPublik(`
    <section class="hero">
      <div>
        <h1 class="hero__title">Hidangan Istimewa,<br><span class="highlight">untuk Setiap Momen</span></h1>
        <p>Layanan catering dengan hidangan segar, lezat, dan berkualitas untuk acara keluarga, kantor, maupun kebutuhan harian Anda.</p>
        <div class="button-row">
          <a class="btn btn--accent" href="#/menu">Lihat Menu →</a>
          <a class="btn btn--outline" href="#/cara">Cara Pesan</a>
        </div>
      </div>
      <img class="hero__photo" src="${GAMBAR_UTAMA}" alt="">
    </section>
    <ul class="features">
      <li>🍽️ Menu Bervariasi</li>
      <li>🌿 Bahan Berkualitas</li>
      <li>🚚 Pengiriman Tepat Waktu</li>
      <li>👥 Cocok untuk Berbagai Acara</li>
    </ul>
    <h2 class="section-title">Pilih Menu Catering Mentari</h2>
    <p class="text-muted text-center">Temukan paket catering yang sesuai dengan kebutuhan acaramu.</p>
    <div class="card-grid card-grid--category">${Object.entries(KATEGORI).map(kartuKategori).join('')}</div>
    <h2 class="section-title">Menu Favorit Pelanggan</h2>
    <div class="card-grid">${favorit.map(m => kartuMenu(m, 'h3')).join('')}</div>`, '');
}

export function halamanMenu(kode = '') {
  const terpilih = Object.hasOwn(KATEGORI, kode) ? kode : 'nasi';
  const kategori = KATEGORI[terpilih];
  const daftar = menuAktif().filter(m => m.kat === terpilih);
  return halamanPublik(`
    ${breadcrumb(['Menu', '#/menu'], [kategori.nama])}
    ${tabTautan(Object.entries(KATEGORI).map(([k, isi]) => [`#/menu/${k}`, isi.nama, k === terpilih]))}
    <h1 class="page__title">Menu ${kategori.nama}</h1>
    <p>${kategori.deskripsi}</p>
    <div class="card-grid">${daftar.map(m => kartuMenu(m, 'h2')).join('') || '<p class="text-muted">Belum ada menu tersedia.</p>'}</div>`, 'menu');
}
