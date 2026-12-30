// Semua komunikasi dengan server lewat file ini: website -> api.php -> MySQL.
import { state } from './state.js';
import { ID_TAB } from './storage.js';
import { toast } from '../components/toast.js';

let jumlahPermintaan = 0;
let sedangMenyimpan = false;

function tandaiMemuat(perubahan) {
  jumlahPermintaan += perubahan;
  document.body.classList.toggle('is-loading', jumlahPermintaan > 0);
}

/** Memanggil api.php. Tanpa `data` berarti membaca, dengan `data` berarti menyimpan. */
export async function panggilApi(action, data) {
  const opsi = { credentials: 'same-origin', headers: { 'X-Tab': ID_TAB } };
  if (data !== undefined) {
    opsi.method = 'POST';
    opsi.headers['Content-Type'] = 'application/json';
    opsi.headers['X-CSRF-Token'] = state.csrf;
    opsi.body = JSON.stringify(data);
  }

  let hasil;
  tandaiMemuat(1);
  try {
    const respons = await fetch('api.php?action=' + action, opsi);
    hasil = await respons.json();
  } catch {
    throw new Error('Tidak dapat menghubungi server. Jalankan Laragon, lalu coba lagi.');
  } finally {
    tandaiMemuat(-1);
  }

  if (!hasil.ok) throw new Error(hasil.message || 'Terjadi kesalahan di server.');
  return hasil;
}

/** Mengambil data terbaru sesuai role yang sedang login. */
export async function muatData() {
  const data = await panggilApi('data');
  Object.assign(state, {
    pengguna: data.user,
    csrf: data.csrf,
    menu: data.menu,
    pesanan: data.orders,
    pelanggan: data.users,
    stok: data.stok,
    alamat: data.alamat,
    troli: data.troli,
    pengeluaran: data.pengeluaran,
    takaran: data.takaran
  });
}

export const sedangSibuk = () => sedangMenyimpan;

/**
 * Menjalankan proses simpan. Klik kedua diabaikan sampai proses pertama selesai,
 * dan pesan kesalahan diteruskan ke `saatGagal`.
 */
export async function jalankan(proses, saatGagal = toast) {
  if (sedangMenyimpan) return;
  sedangMenyimpan = true;
  document.body.classList.add('is-busy');
  try {
    await proses();
  } catch (galat) {
    saatGagal(galat.message);
  } finally {
    sedangMenyimpan = false;
    document.body.classList.remove('is-busy');
  }
}
