// Kerangka halaman admin, owner, dan dapur: sidebar dan judul halaman.
import { esc } from '../core/format.js';
import { state } from '../core/state.js';
import { MENU_SIDEBAR } from '../core/config.js';
import { LOGO, IKON_KELUAR } from './icons.js';

const hurufBesarAwal = teks => teks[0].toUpperCase() + teks.slice(1);

/** `aktif` adalah alamat menu sidebar, `tombol` tampil di kanan judul. */
export function halamanStaf({ aktif, judul, keterangan = '', isi, tombol = '' }) {
  const { role, nama } = state.pengguna;
  const tautan = ([alamat, tulisan, ikon]) =>
    `<a class="sidebar__link" href="#/${alamat}"${aktif === alamat ? ' aria-current="page"' : ''}>${ikon} ${tulisan}</a>`;
  return `
    <div class="dashboard">
      <aside class="sidebar">
        <div class="brand brand--light">${LOGO}<b>Catering<br>${hurufBesarAwal(role)}</b></div>
        <nav class="sidebar__menu" aria-label="Menu ${role}">${MENU_SIDEBAR[role].map(tautan).join('')}</nav>
        <button type="button" class="sidebar__link sidebar__logout" data-click="tanyaKeluar">${IKON_KELUAR} Keluar</button>
      </aside>
      <main class="dashboard__content">
        <div class="dashboard__header">
          <div><h1 class="dashboard__title">${judul}</h1><p class="text-muted">${keterangan}</p></div>
          <div class="dashboard__actions">${tombol}<span class="avatar" title="${esc(nama)}">${esc(nama[0])}</span></div>
        </div>
        ${isi}
      </main>
    </div>`;
}
