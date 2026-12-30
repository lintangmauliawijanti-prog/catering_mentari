// Memilih halaman sesuai alamat (hash) dan role yang sedang login.
import { $ } from './dom.js';
import { esc } from './format.js';
import { state, adalahPelanggan } from './state.js';
import { muatData, sedangSibuk } from './api.js';
import { simpan } from './storage.js';
import {
  hashSekarang, ganti, mundur, sedangMundur, kembaliKeAsal, selesaiMundur, keBerandaRole
} from './navigation.js';

import { halamanMasuk, halamanDaftar, halamanLupa, lanjutSetelahMasuk } from '../pages/auth.js';
import { halamanBeranda, halamanMenu } from '../pages/pelanggan/catalog.js';
import { halamanProduk } from '../pages/pelanggan/product.js';
import { halamanCaraPesan, halamanTentang } from '../pages/pelanggan/info.js';
import { halamanTroli } from '../pages/pelanggan/cart.js';
import { halamanBayar } from '../pages/pelanggan/payment.js';
import { halamanRiwayat } from '../pages/pelanggan/orders.js';
import { halamanInvoice } from '../pages/pelanggan/invoice.js';
import { halamanProfil } from '../pages/pelanggan/profile.js';
import { halamanAlamat } from '../pages/pelanggan/address.js';
import { dashboardAdmin } from '../pages/admin/dashboard.js';
import { halamanPesanan } from '../pages/admin/orders.js';
import { halamanKelolaMenu } from '../pages/admin/menu.js';
import { halamanStok } from '../pages/admin/stock.js';
import { halamanPelanggan } from '../pages/admin/customers.js';
import { halamanJadwal } from '../pages/admin/schedule.js';
import { halamanPengiriman } from '../pages/admin/delivery.js';
import { halamanPengeluaran } from '../pages/admin/expenses.js';
import { dashboardOwner } from '../pages/owner/dashboard.js';
import { halamanMonitoring } from '../pages/owner/monitoring.js';
import { laporanPenjualan, laporanStok, laporanPembayaran } from '../pages/owner/reports.js';
import { rekapPengeluaran } from '../pages/owner/expenses.js';
import {
  dashboardDapur, halamanAntrian, halamanProses, halamanSiap, halamanRiwayatDapur
} from '../pages/dapur/orders.js';
import { halamanBahan } from '../pages/dapur/ingredients.js';

// Hanya untuk role yang namanya sama. '' adalah dashboard.
const RUTE_STAF = {
  admin: {
    '': dashboardAdmin,
    pesanan: halamanPesanan,
    menu: halamanKelolaMenu,
    stok: halamanStok,
    pelanggan: halamanPelanggan,
    jadwal: halamanJadwal,
    kirim: halamanPengiriman,
    pengeluaran: halamanPengeluaran
  },
  owner: {
    '': dashboardOwner,
    monitoring: halamanMonitoring,
    laporan: laporanPenjualan,
    stok: laporanStok,
    pembayaran: laporanPembayaran,
    pengeluaran: rekapPengeluaran
  },
  dapur: {
    '': dashboardDapur,
    antrian: halamanAntrian,
    proses: halamanProses,
    siap: halamanSiap,
    riwayat: halamanRiwayatDapur,
    bahan: halamanBahan
  }
};

const RUTE_AKUN = { login: halamanMasuk, daftar: halamanDaftar, lupa: halamanLupa };

// Harus login sebagai pelanggan. Invoice juga boleh dibuka admin dan owner.
const RUTE_PELANGGAN = {
  profil: halamanProfil,
  alamat: halamanAlamat,
  bayar: halamanBayar,
  saya: halamanRiwayat,
  invoice: halamanInvoice
};

const RUTE_PUBLIK = {
  '': halamanBeranda,
  menu: halamanMenu,
  produk: halamanProduk,
  cara: halamanCaraPesan,
  tentang: halamanTentang,
  keranjang: halamanTroli
};

let nomorTampil = 0;
let bagianTerakhir = null;

function bacaAlamat() {
  const [bagian = '', sub = '', detail] = hashSekarang().slice(2).split('/');
  return { bagian, sub, detail };
}

function mintaLogin() {
  if (sedangMundur()) return mundur();
  simpan('after', hashSekarang());
  return ganti('#/login');
}

const tolakAkses = () => (sedangMundur() ? mundur() : keBerandaRole());

/** Menghasilkan HTML halaman, atau undefined kalau pengguna dialihkan. */
function pilihHalaman({ bagian, sub, detail }) {
  const { pengguna } = state;

  if (Object.hasOwn(RUTE_STAF, bagian)) {
    if (!pengguna) return mintaLogin();
    if (pengguna.role !== bagian) return tolakAkses();
    const rute = RUTE_STAF[bagian];
    return (Object.hasOwn(rute, sub) ? rute[sub] : rute[''])(detail);
  }

  if (Object.hasOwn(RUTE_AKUN, bagian)) {
    if (pengguna && bagian !== 'lupa') return lanjutSetelahMasuk();
    return RUTE_AKUN[bagian]();
  }

  if (Object.hasOwn(RUTE_PELANGGAN, bagian)) {
    if (!pengguna) return mintaLogin();
    const bolehInvoice = bagian === 'invoice' && pengguna.role !== 'dapur';
    if (!adalahPelanggan() && !bolehInvoice) return tolakAkses();
    return RUTE_PELANGGAN[bagian](sub);
  }

  return (Object.hasOwn(RUTE_PUBLIK, bagian) ? RUTE_PUBLIK[bagian] : halamanBeranda)(sub);
}

const halamanGagal = pesan => `
  <main class="page">
    <div class="card card--narrow">
      <h1 class="page__title">Website belum terhubung ke database</h1>
      <p>${esc(pesan)}</p>
      <p class="text-muted">Buka <a href="cek_koneksi.php">cek_koneksi.php</a> untuk melihat bagian yang perlu diperbaiki.</p>
      <button type="button" class="btn" data-click="muatUlang">Coba Lagi</button>
    </div>
  </main>`;

// Di HP menu sidebar bisa digeser, jadi menu yang aktif dibawa ke layar.
function geserKeMenuAktif() {
  const aktif = $('.sidebar__link[aria-current]');
  if (!aktif) return;
  const menu = aktif.parentElement;
  menu.scrollLeft = aktif.offsetLeft - menu.offsetLeft - 40;
}

export async function tampilkanHalaman() {
  const nomor = ++nomorTampil;
  const app = $('#app');
  let gagal = null;
  try {
    await muatData();
  } catch (galat) {
    gagal = galat;
  }
  if (nomor !== nomorTampil) return; // sudah pindah ke halaman lain

  if (gagal) {
    selesaiMundur();
    app.innerHTML = halamanGagal(gagal.message);
    return;
  }

  const alamat = bacaAlamat();

  // Saat mundur, lewati halaman yang sama dan halaman login yang sudah terpakai.
  const loginTerpakai = state.pengguna && ['login', 'daftar'].includes(alamat.bagian);
  if (sedangMundur() && (kembaliKeAsal() || loginTerpakai)) {
    mundur();
    return;
  }

  const html = pilihHalaman(alamat);
  if (html === undefined) return;

  selesaiMundur();
  app.innerHTML = html;
  geserKeMenuAktif();
  if (alamat.bagian !== bagianTerakhir) window.scrollTo(0, 0);
  bagianTerakhir = alamat.bagian;
}

/** Data yang dipantau di halaman ini: Riwayat Pesanan pelanggan dan rekap Pengeluaran Owner. */
function dataDipantau() {
  if (adalahPelanggan() && hashSekarang() === '#/saya') return 'pesanan';
  if (state.pengguna?.role === 'owner' && hashSekarang().startsWith('#/owner/pengeluaran')) return 'pengeluaran';
  return null;
}

/** Memuat ulang halaman yang dipantau hanya kalau datanya berubah. */
export async function segarkanRiwayat() {
  const data = dataDipantau();
  const sedangMengisi = document.activeElement?.matches('#app input, #app select');
  if (document.hidden || sedangSibuk() || !data || sedangMengisi) return;

  const alamat = hashSekarang();
  const sebelum = JSON.stringify(state[data]);
  const nomor = nomorTampil;
  try {
    await muatData();
  } catch {
    return; // dicoba lagi pada pemeriksaan berikutnya
  }
  const berubah = !state.pengguna || JSON.stringify(state[data]) !== sebelum;
  if (nomor === nomorTampil && hashSekarang() === alamat && berubah) tampilkanHalaman();
}
