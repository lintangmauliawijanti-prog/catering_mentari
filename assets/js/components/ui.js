// Potongan HTML yang dipakai berulang: badge, baris keterangan, tabel, tab, dan input.
import { esc } from '../core/format.js';
import { WARNA_STATUS } from '../core/config.js';

export const badge = status =>
  `<span class="badge badge--${WARNA_STATUS[status] || 'waiting'}">${esc(status)}</span>`;

/** Label di kiri, isi di kanan. Keduanya berupa HTML yang sudah aman. */
export const barisKeterangan = (label, isi) =>
  `<div class="detail-row"><span>${label}</span><span class="detail-row__value">${isi}</span></div>`;

/** Kartu angka ringkasan. Tiap item: [ikon, judul, nilai]. */
export const kartuRingkasan = (daftar, { ikonDiAtas = false } = {}) => `
  <div class="stat-grid">
    ${daftar.map(([ikon, judul, nilai]) => `
      <div class="card stat">${ikon}${ikonDiAtas ? '<br>' : ' '}${judul}<span class="stat__value">${nilai}</span></div>`).join('')}
  </div>`;

/**
 * Tabel yang di HP berubah menjadi kartu.
 * `baris` berisi array sel (HTML), atau { sel, atribut } kalau barisnya butuh atribut.
 */
export function tabel({ kolom, baris, kosong = '', kaki = '' }) {
  const selData = (isi, i) => `<td${kolom[i] ? ` data-label="${kolom[i]}"` : ''}>${isi}</td>`;
  const isi = baris.map(b => {
    const { sel, atribut = '' } = Array.isArray(b) ? { sel: b } : b;
    return `<tr ${atribut}>${sel.map(selData).join('')}</tr>`;
  }).join('');
  const barisKosong = kosong && `<tr><td colspan="${kolom.length}" class="text-muted">${kosong}</td></tr>`;

  return `
    <table class="table">
      <thead><tr>${kolom.map(k => `<th scope="col">${k}</th>`).join('')}</tr></thead>
      <tbody>${isi || barisKosong}</tbody>
      ${kaki && `<tfoot>${kaki}</tfoot>`}
    </table>`;
}

const kelasTab = aktif => `tabs__item${aktif ? ' tabs__item--active' : ''}`;

/** Tab yang menyaring isi halaman. Tiap item: [nilai, tulisan]. */
export const tabFilter = (daftar, terpilih, aksi, kelas = '') => `
  <div class="tabs ${kelas}">
    ${daftar.map(([nilai, tulisan]) => `<button type="button" class="${kelasTab(nilai === terpilih)}" aria-pressed="${nilai === terpilih}" data-click="${aksi}" data-nilai="${nilai}">${tulisan}</button>`).join('')}
  </div>`;

/** Tab yang membuka alamat lain. Tiap item: [alamat, tulisan, aktif]. */
export const tabTautan = daftar => `
  <nav class="tabs" aria-label="Kategori">
    ${daftar.map(([alamat, tulisan, aktif]) => `<a class="${kelasTab(aktif)}" href="${alamat}"${aktif ? ' aria-current="page"' : ''}>${tulisan}</a>`).join('')}
  </nav>`;

/** Input lengkap dengan labelnya. `atribut` untuk type, placeholder, dan lainnya. */
export const isian = (id, label, atribut = '', kelas = '') =>
  `<label class="form-label" for="${id}">${label}</label><input class="input ${kelas}" id="${id}" ${atribut}>`;

export const isianPanjang = (id, label, { baris, atribut = '', isi = '' }) =>
  `<label class="form-label" for="${id}">${label}</label><textarea class="input" id="${id}" rows="${baris}" ${atribut}>${esc(isi)}</textarea>`;

export const isianFoto = (id, label) => isian(id, label, 'type="file" accept="image/*"', 'input--file');

/** Tempat pesan kesalahan form (lihat tampilkanGalat di core/dom.js). */
export const PESAN_GALAT = '<p class="form-error" role="alert"></p>';

/** Foto bukti yang bisa diklik untuk dibuka ukuran penuhnya. */
export const fotoBukti = (alamat, alt, kelas = '') =>
  `<a href="${esc(alamat)}" target="_blank" rel="noopener" title="Buka ukuran penuh"><img class="proof-photo ${kelas}" src="${esc(alamat)}" alt="${alt}"></a>`;
