// Kerangka halaman publik dan pelanggan: menu atas, breadcrumb, dan footer.
import { $ } from '../core/dom.js';
import { esc } from '../core/format.js';
import { state, adalahStaf } from '../core/state.js';
import { isiTroli } from '../core/cart.js';
import { adaHalamanSebelumnya } from '../core/navigation.js';
import { daftarAksi } from '../core/events.js';
import { LOGO, IKON_KEMBALI } from './icons.js';

const MENU_ATAS = [['', 'Beranda'], ['menu', 'Menu'], ['cara', 'Cara Pesan']];

/** Satu-satunya tombol kembali: ikon panah di kiri logo, hanya untuk pengunjung dan pelanggan. */
export function ikonKembali(aksi = 'kembali') {
  if (adalahStaf()) return '';
  return `<button type="button" class="back-button" aria-label="Kembali" data-click="${aksi}">${IKON_KEMBALI}</button>`;
}

const TOMBOL_TAMU = `
  <a class="btn btn--outline btn--small" href="#/login">Masuk</a>
  <a class="btn btn--accent btn--small" href="#/daftar">Daftar</a>`;

const menuAkun = () => `
  <button type="button" class="avatar" aria-label="Akun Saya" title="Akun Saya" aria-expanded="false" aria-controls="menu-akun" data-click="bukaMenuAkun">${esc(state.pengguna.nama[0])}</button>
  <div id="menu-akun" class="account-menu" hidden>
    <a class="account-menu__item" href="#/profil">Profil Saya</a>
    <a class="account-menu__item" href="#/saya">Riwayat Pesanan</a>
    <a class="account-menu__item" href="#/alamat">Alamat Saya</a>
    <button type="button" class="account-menu__item" data-click="tanyaKeluar">Keluar</button>
  </div>`;

function menuAtas(aktif) {
  const jumlah = isiTroli().length;
  // Di Beranda panah baru muncul kalau memang ada halaman sebelumnya.
  const panah = aktif === '' && !adaHalamanSebelumnya() ? '' : ikonKembali();
  const tautan = ([alamat, tulisan]) =>
    `<a class="navbar__link" href="#/${alamat}"${aktif === alamat ? ' aria-current="page"' : ''}>${tulisan}</a>`;
  return `
    <header class="navbar">
      <div class="brand-wrap">${panah}<a class="brand" href="#/">${LOGO}<b>Catering<br>Mentari</b></a></div>
      <nav class="navbar__menu" aria-label="Menu utama">${MENU_ATAS.map(tautan).join('')}</nav>
      <a class="icon-link" href="#/keranjang" title="Keranjang Belanja" aria-label="Keranjang Belanja, ${jumlah} item">🛒${jumlah ? `<span class="icon-link__count">${jumlah}</span>` : ''}</a>
      ${state.pengguna ? menuAkun() : TOMBOL_TAMU}
    </header>`;
}

const FOOTER = `
  <footer class="footer">
    <div><b>Kontak</b><br><a href="https://wa.me/6281567894099" target="_blank" rel="noopener">WhatsApp 0815 6789 4099</a></div>
    <div><b>Media Sosial</b><br><a href="https://www.instagram.com/catering_mentari" target="_blank" rel="noopener">Instagram @catering_mentari</a></div>
    <div><b>Alamat</b><address>Jl. Sungai Komering No.19 RT 4 RW 9<br>Sampangan, Sangkran, Pasar Kliwon, Surakarta</address></div>
  </footer>`;

/** `aktif` adalah alamat menu yang ditandai: '', 'menu', atau 'cara'. */
export const halamanPublik = (isi, aktif = null) =>
  `${menuAtas(aktif)}<main class="page">${isi}</main>${FOOTER}`;

/** Tiap item: [tulisan, alamat]. Item tanpa alamat adalah halaman yang sedang dibuka. */
export function breadcrumb(...jalur) {
  const bagian = ([tulisan, alamat]) =>
    (alamat ? `<a href="${alamat}">${tulisan}</a>` : `<span aria-current="page">${tulisan}</span>`);
  return `<nav class="breadcrumb" aria-label="Lokasi halaman">${[['Beranda', '#/'], ...jalur].map(bagian).join(' › ')}</nav>`;
}

/* ---------- menu akun ---------- */
function aturMenuAkun(terbuka) {
  const menu = $('#menu-akun');
  if (!menu) return;
  menu.hidden = !terbuka;
  $('[aria-controls="menu-akun"]').setAttribute('aria-expanded', terbuka);
}

/** Klik di mana saja dan tombol Esc menutup menu akun. */
export function pasangMenuAkun() {
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-click="bukaMenuAkun"]')) aturMenuAkun(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') aturMenuAkun(false);
  });
}

daftarAksi({ bukaMenuAkun: () => aturMenuAkun($('#menu-akun').hidden) });
