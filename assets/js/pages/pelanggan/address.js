// Alamat Saya.
import { nilai, tampilkanGalat } from '../../core/dom.js';
import { esc } from '../../core/format.js';
import { state } from '../../core/state.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanPublik } from '../../components/public-layout.js';
import { isian, isianPanjang, PESAN_GALAT } from '../../components/ui.js';
import { toast } from '../../components/toast.js';

/* ---------- tampilan ---------- */
const formAlamat = () => `
  <form class="card" data-submit="simpanAlamat" novalidate>
    <h2 class="card__heading">Tambah Alamat</h2>
    ${isian('alamat-label', 'Label Alamat', 'placeholder="Contoh: Rumah, Kantor"')}
    ${isian('alamat-nama', 'Nama Penerima', `value="${esc(state.pengguna.nama)}" placeholder="Nama penerima"`)}
    ${isian('alamat-telepon', 'Nomor Telepon', `type="tel" value="${esc(state.pengguna.telp)}" placeholder="Nomor telepon"`)}
    ${isianPanjang('alamat-lengkap', 'Alamat Lengkap', { baris: 3, atribut: 'placeholder="Nama jalan, nomor rumah, kelurahan, kecamatan, kota"' })}
    ${isian('alamat-catatan', 'Catatan Pengiriman (opsional)', 'placeholder="Contoh: Rumah pagar hitam"')}
    <button class="btn address-form__submit">Simpan Alamat</button>
    ${PESAN_GALAT}
  </form>`;

const kartuAlamat = a => `
  <article class="card address-card">
    <div class="detail-row"><h3 class="address-card__label">${esc(a.label)}</h3>${a.utama ? '<span class="chip">Alamat Utama</span>' : ''}</div>
    <p><b>${esc(a.nama)}</b> · ${esc(a.telp)}</p>
    <p>${esc(a.alamat)}</p>
    ${a.catatan ? `<p class="text-muted">Catatan: ${esc(a.catatan)}</p>` : ''}
    <div class="button-row">
      ${a.utama ? '' : `<button type="button" class="btn btn--outline" data-click="jadikanAlamatUtama" data-id="${a.id}">Jadikan Utama</button>`}
      <button type="button" class="btn btn--outline" data-click="hapusAlamat" data-id="${a.id}">Hapus</button>
    </div>
  </article>`;

export const halamanAlamat = () => halamanPublik(`
  <h1 class="page__title">Alamat Saya</h1>
  <p class="text-muted">Simpan alamat yang biasa digunakan untuk pengiriman pesanan.</p>
  <div class="two-column">
    ${formAlamat()}
    <section>
      <h2 class="card__heading">Daftar Alamat Tersimpan</h2>
      ${state.alamat.map(kartuAlamat).join('') || '<div class="card text-muted">Belum ada alamat tersimpan.</div>'}
    </section>
  </div>`);

/* ---------- proses ---------- */
const kirim = (action, data, pesan, saatGagal) => jalankan(async () => {
  await panggilApi(action, data);
  toast(pesan);
  muatUlang();
}, saatGagal);

function simpanAlamat() {
  const data = {
    label: nilai('#alamat-label') || 'Alamat',
    nama: nilai('#alamat-nama'),
    telp: nilai('#alamat-telepon'),
    alamat: nilai('#alamat-lengkap'),
    catatan: nilai('#alamat-catatan')
  };
  if (!data.nama || !data.telp || !data.alamat) {
    return tampilkanGalat('Nama penerima, nomor telepon, dan alamat lengkap wajib diisi.');
  }
  return kirim('alamat_simpan', data, 'Alamat berhasil disimpan', tampilkanGalat);
}

daftarAksi({
  simpanAlamat,
  jadikanAlamatUtama: ({ id }) => kirim('alamat_utama', { id }, 'Alamat utama diperbarui'),
  hapusAlamat: ({ id }) => kirim('alamat_hapus', { id }, 'Alamat dihapus')
});
