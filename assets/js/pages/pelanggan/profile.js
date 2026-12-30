// Profil Saya dan ganti kata sandi.
import { $, tampilkanGalat } from '../../core/dom.js';
import { esc } from '../../core/format.js';
import { state } from '../../core/state.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { daftarAksi } from '../../core/events.js';
import { MINIMAL_KATA_SANDI } from '../../core/config.js';
import { halamanPublik } from '../../components/public-layout.js';
import { barisKeterangan, PESAN_GALAT } from '../../components/ui.js';
import { bukaModal, tutupModal, TOMBOL_BATAL } from '../../components/modal.js';
import { toast } from '../../components/toast.js';
import { isianSandi } from '../auth.js';

export function halamanProfil() {
  const { nama, email, telp } = state.pengguna;
  return halamanPublik(`
    <h1 class="page__title">Profil Saya</h1>
    <section class="card card--narrow">
      <div class="profile__header">
        <span class="avatar avatar--large" aria-hidden="true">${esc(nama[0])}</span>
        <div><h2 class="profile__name">${esc(nama)}</h2><span class="text-muted">Akun Pelanggan Catering Mentari</span></div>
      </div>
      ${barisKeterangan('<b>Nama Lengkap</b>', esc(nama))}
      ${barisKeterangan('<b>Email</b>', esc(email))}
      ${barisKeterangan('<b>Nomor Telepon</b>', esc(telp || 'Belum tersedia'))}
      <p class="text-muted">Informasi akun ditampilkan sesuai data yang tersimpan pada akun Anda.</p>
      <div class="button-row">
        <a class="btn btn--outline" href="#/alamat">Kelola Alamat Saya</a>
        <button type="button" class="btn btn--outline" data-click="formGantiSandi">Ganti Kata Sandi</button>
      </div>
    </section>`);
}

/* ---------- ganti kata sandi ---------- */
const formGantiSandi = () => bukaModal('Ganti Kata Sandi', `
  <form data-submit="gantiSandi" novalidate>
    ${isianSandi('sandi-lama', 'Kata Sandi Lama', 'current-password')}
    ${isianSandi('sandi-baru', `Kata Sandi Baru (minimal ${MINIMAL_KATA_SANDI} karakter)`, 'new-password')}
    ${isianSandi('ulangi-sandi', 'Ulangi Kata Sandi Baru', 'new-password')}
    ${PESAN_GALAT}
    <div class="button-row button-row--end">${TOMBOL_BATAL}<button class="btn">Simpan</button></div>
  </form>`);

function periksaSandi(lama, baru) {
  if (!lama) return 'Masukkan kata sandi lama.';
  if (baru.length < MINIMAL_KATA_SANDI) return `Kata sandi baru minimal ${MINIMAL_KATA_SANDI} karakter.`;
  if (baru === lama) return 'Kata sandi baru harus berbeda dari yang lama.';
  return baru === $('#ulangi-sandi').value ? '' : 'Ulangi kata sandi baru dengan tulisan yang sama.';
}

function gantiSandi() {
  const lama = $('#sandi-lama').value;
  const baru = $('#sandi-baru').value;
  const kesalahan = periksaSandi(lama, baru);
  if (kesalahan) return tampilkanGalat(kesalahan);

  return jalankan(async () => {
    await panggilApi('ganti_sandi', { lama, baru });
    tutupModal();
    toast('Kata sandi berhasil diganti');
  }, tampilkanGalat);
}

daftarAksi({ formGantiSandi, gantiSandi });
