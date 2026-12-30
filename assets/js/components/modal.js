// Popup, termasuk pengganti confirm() dan prompt() bawaan browser.
import { $, tampilkanGalat } from '../core/dom.js';
import { daftarAksi } from '../core/events.js';
import { isian, PESAN_GALAT } from './ui.js';

let pertanyaan = null; // { jawab, periksa } saat tanya() menunggu jawaban

export function bukaModal(judul, isi) {
  const modal = $('#modal');
  modal.innerHTML = `<div class="modal__body"><h2 class="modal__title" id="modal-judul">${judul}</h2>${isi}</div>`;
  if (!modal.open) modal.showModal();
}

/** Menutup popup. `jawaban` diteruskan ke tanya(); null berarti dibatalkan. */
export function tutupModal(jawaban = null) {
  const menunggu = pertanyaan;
  pertanyaan = null;
  $('#modal').close();
  menunggu?.jawab(jawaban);
}

export const TOMBOL_BATAL = '<button type="button" class="btn btn--outline" data-click="tutupModal">Batal</button>';

/**
 * Menampilkan pertanyaan dan menunggu jawaban.
 * Hasilnya true (atau isi input kalau ada `input`), dan null kalau dibatalkan.
 * `periksa` mengembalikan pesan kesalahan, atau teks kosong kalau isiannya benar.
 */
export function tanya({ judul, isi = '', tombol, bahaya = false, input = null, periksa = () => '' }) {
  const kolomJawaban = input ? isian('jawaban', input.label,
    `type="${input.jenis || 'text'}" autocomplete="${input.jenis === 'password' ? 'new-password' : 'off'}" maxlength="500" autofocus`) + PESAN_GALAT : '';

  bukaModal(judul, `
    ${isi && `<p class="text-muted">${isi}</p>`}
    <form data-submit="jawabPertanyaan" novalidate>
      ${kolomJawaban}
      <div class="button-row button-row--end">
        ${TOMBOL_BATAL}
        <button class="btn ${bahaya ? 'btn--danger' : ''}">${tombol}</button>
      </div>
    </form>`);
  return new Promise(jawab => { pertanyaan = { jawab, periksa }; });
}

function jawabPertanyaan() {
  const input = $('#jawaban');
  const jawaban = input ? input.value : true;
  const kesalahan = pertanyaan?.periksa(jawaban);
  if (kesalahan) tampilkanGalat(kesalahan);
  else tutupModal(jawaban);
}

/** Klik di luar kotak dan tombol Esc menutup popup. */
export function pasangModal() {
  const modal = $('#modal');
  modal.addEventListener('click', event => {
    if (event.target === modal) tutupModal();
  });
  modal.addEventListener('cancel', event => {
    if (event.target !== modal) return; // batal memilih file, bukan menutup popup
    event.preventDefault();
    tutupModal();
  });
}

daftarAksi({ tutupModal: () => tutupModal(), jawabPertanyaan });
