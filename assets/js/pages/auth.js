// Masuk, daftar, lupa kata sandi, dan keluar.
import { $, nilai, tampilkanGalat } from '../core/dom.js';
import { state, adalahPelanggan } from '../core/state.js';
import { panggilApi, muatData, jalankan } from '../core/api.js';
import { baca, simpan } from '../core/storage.js';
import { pindahkanTroliTamu } from '../core/cart.js';
import { buka, ganti } from '../core/navigation.js';
import { daftarAksi } from '../core/events.js';
import { BERANDA, GAMBAR_UTAMA, MINIMAL_KATA_SANDI } from '../core/config.js';
import { ikonKembali } from '../components/public-layout.js';
import { LOGO, IKON_MATA, IKON_MATA_SILANG } from '../components/icons.js';
import { isian, PESAN_GALAT } from '../components/ui.js';
import { tanya } from '../components/modal.js';
import { toast } from '../components/toast.js';

/* ---------- tampilan ---------- */
const kerangka = ({ judul, keterangan, isi, aksiKembali }) => `
  <div class="auth">
    <div class="auth__intro">
      <div class="brand-wrap">${ikonKembali(aksiKembali)}<div class="brand brand--light">${LOGO}<b>Catering<br>Mentari</b></div></div>
      <p class="auth__headline">${judul}</p>
      <p class="auth__tagline">${keterangan}</p>
      <img class="auth__photo" src="${GAMBAR_UTAMA}" alt="">
    </div>
    <main class="auth__form"><div class="auth__card">${isi}</div></main>
  </div>`;

export const isianSandi = (id, label, pengisian) => `
  <label class="form-label" for="${id}">${label}</label>
  <div class="password-field">
    <input class="input" id="${id}" type="password" autocomplete="${pengisian}" placeholder="Masukkan kata sandi">
    <button type="button" class="password-field__toggle" aria-label="Tampilkan kata sandi" aria-pressed="false" data-click="lihatSandi">${IKON_MATA_SILANG}</button>
  </div>`;

export const halamanMasuk = () => kerangka({
  judul: 'Layanan Catering <span class="highlight">Praktis &amp; Terpercaya</span>',
  keterangan: 'Pesan aneka paket catering untuk berbagai acara, dengan menu lezat, higienis, dan berkualitas.',
  aksiKembali: 'keBeranda',
  isi: `
    <h1 class="auth__title">Masuk</h1>
    <p class="text-muted">Masuk ke akun Catering Mentari Anda untuk mulai memesan.</p>
    <form data-submit="masuk" novalidate>
      ${isian('email', 'Email', 'type="email" autocomplete="email" placeholder="Masukkan email Anda"')}
      ${isianSandi('kata-sandi', 'Kata Sandi', 'current-password')}
      <p class="auth__forgot"><a href="#/lupa">Lupa Kata Sandi?</a></p>
      <button class="btn btn--accent btn--block">Masuk</button>
      <p class="text-muted text-center">Belum punya akun?</p>
      <a class="btn btn--outline btn--block" href="#/daftar">Buat Akun Baru</a>
      ${PESAN_GALAT}
    </form>`
});

export const halamanDaftar = () => kerangka({
  judul: 'Bergabung dengan <span class="highlight">Catering Mentari</span>',
  keterangan: 'Buat akun untuk memesan catering dan memantau pesanan Anda.',
  isi: `
    <h1 class="auth__title">Buat Akun</h1>
    <form data-submit="daftar" novalidate>
      ${isian('nama', 'Nama Lengkap', 'autocomplete="name" placeholder="Masukkan nama lengkap"')}
      ${isian('email', 'Email', 'type="email" autocomplete="email" placeholder="Contoh: nama@email.com"')}
      ${isian('telepon', 'No. Telepon', 'type="tel" autocomplete="tel" placeholder="Contoh: 081234567890"')}
      ${isianSandi('kata-sandi', 'Kata Sandi', 'new-password')}
      ${isianSandi('ulangi-sandi', 'Konfirmasi Kata Sandi', 'new-password')}
      <button class="btn btn--accent btn--block auth__submit">Daftar</button>
      <p class="text-center"><a href="#/login">Sudah punya akun? Masuk</a></p>
      ${PESAN_GALAT}
    </form>`
});

export const halamanLupa = () => kerangka({
  judul: 'Lupa Kata Sandi?',
  keterangan: 'Kami bantu Anda membuat kata sandi baru.',
  isi: `
    <div class="auth__icon" aria-hidden="true">🔐</div>
    <h1 class="auth__title auth__title--small">Lupa Kata Sandi</h1>
    <p class="text-muted text-center">Isi email dan nomor WhatsApp yang dipakai saat mendaftar, lalu buat kata sandi baru.</p>
    <form data-submit="lupaSandi" novalidate>
      ${isian('email', 'Email', 'type="email" autocomplete="email" placeholder="Masukkan email Anda"')}
      ${isian('telepon', 'No. WhatsApp Terdaftar', 'type="tel" autocomplete="tel" placeholder="Contoh: 081234567890"')}
      ${isianSandi('kata-sandi', `Kata Sandi Baru (minimal ${MINIMAL_KATA_SANDI} karakter)`, 'new-password')}
      ${isianSandi('ulangi-sandi', 'Ulangi Kata Sandi Baru', 'new-password')}
      <button class="btn btn--accent btn--block auth__submit">Simpan Kata Sandi Baru</button>
      ${PESAN_GALAT}
    </form>
    <p class="text-center"><a href="#/login">Sudah ingat kata sandi? Masuk</a></p>`
});

/* ---------- proses ---------- */
/** Membuka halaman yang dituju sebelum login, atau halaman utama role tersebut. */
export function lanjutSetelahMasuk() {
  const { role } = state.pengguna;
  const tujuan = baca('after') || '';
  const khususStaf = /^#\/(admin|owner|dapur)/.test(tujuan);
  const boleh = adalahPelanggan() ? tujuan && !khususStaf : tujuan.startsWith('#/' + role);
  simpan('after', null);
  ganti(boleh ? tujuan : BERANDA[role]);
}

async function masukkanAkun(email, password) {
  await panggilApi('login', { email, password });
  await muatData();
  await pindahkanTroliTamu();
}

function masuk() {
  const email = nilai('#email').toLowerCase();
  const password = $('#kata-sandi').value;
  if (!email || !password) return tampilkanGalat('Masukkan email dan kata sandi.');

  return jalankan(async () => {
    await masukkanAkun(email, password);
    toast('Berhasil masuk.');
    lanjutSetelahMasuk();
  }, tampilkanGalat);
}

function periksaPendaftaran({ nama, email, telp, password }) {
  if (!nama || !/^\S+@\S+\.\S+$/.test(email) || telp.length < 8) return 'Lengkapi nama, email valid, dan no. telepon';
  if (password.length < MINIMAL_KATA_SANDI) return `Kata sandi minimal ${MINIMAL_KATA_SANDI} karakter`;
  return password === $('#ulangi-sandi').value ? '' : 'Konfirmasi kata sandi tidak sama';
}

function daftar() {
  const akun = {
    nama: nilai('#nama'),
    email: nilai('#email').toLowerCase(),
    telp: nilai('#telepon'),
    password: $('#kata-sandi').value
  };
  const kesalahan = periksaPendaftaran(akun);
  if (kesalahan) return tampilkanGalat(kesalahan);

  return jalankan(async () => {
    await panggilApi('register', akun);
    await masukkanAkun(akun.email, akun.password);
    toast('Akun berhasil dibuat.');
    lanjutSetelahMasuk();
  }, tampilkanGalat);
}

function lupaSandi() {
  const data = { email: nilai('#email').toLowerCase(), telp: nilai('#telepon'), baru: $('#kata-sandi').value };
  if (!data.email || !data.telp) return tampilkanGalat('Masukkan email dan nomor WhatsApp yang terdaftar.');
  if (data.baru.length < MINIMAL_KATA_SANDI) return tampilkanGalat(`Kata sandi minimal ${MINIMAL_KATA_SANDI} karakter`);
  if (data.baru !== $('#ulangi-sandi').value) return tampilkanGalat('Konfirmasi kata sandi tidak sama');

  return jalankan(async () => {
    await panggilApi('lupa_sandi', data);
    ganti('#/login');
    toast('Kata sandi baru tersimpan. Silakan masuk.');
  }, tampilkanGalat);
}

async function tanyaKeluar() {
  const yakin = await tanya({
    judul: 'Konfirmasi Keluar',
    isi: 'Apakah Anda yakin ingin keluar dari akun Catering Mentari?',
    tombol: 'Ya, Keluar'
  });
  if (!yakin) return;

  await jalankan(async () => {
    await panggilApi('logout', {});
    simpan('after', null);
    state.pengguna = null;
    buka('#/login');
  });
}

function lihatSandi(_, tombol) {
  const input = tombol.previousElementSibling;
  const terlihat = input.type === 'password';
  input.type = terlihat ? 'text' : 'password';
  tombol.setAttribute('aria-pressed', terlihat);
  tombol.setAttribute('aria-label', terlihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
  tombol.innerHTML = terlihat ? IKON_MATA : IKON_MATA_SILANG;
}

daftarAksi({ masuk, daftar, lupaSandi, tanyaKeluar, lihatSandi });
