// Pencarian elemen dan pesan kesalahan form.

export const $ = selektor => document.querySelector(selektor);
export const $$ = selektor => [...document.querySelectorAll(selektor)];

/** Isi input tanpa spasi di ujungnya. */
export const nilai = selektor => $(selektor).value.trim();

/** Menampilkan pesan di form yang sedang terbuka; popup didahulukan. */
export function tampilkanGalat(pesan) {
  const tempat = $('dialog[open] [role="alert"]') || $('#app [role="alert"]');
  if (tempat) tempat.textContent = pesan;
}
