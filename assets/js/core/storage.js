// Penyimpanan di browser: draft pesanan, troli tamu, dan penanda tab.
import { toast } from '../components/toast.js';

const AWALAN = 'cm_';

/** Membaca data dari localStorage. Hasilnya `cadangan` kalau kosong atau rusak. */
export function baca(kunci, cadangan = null) {
  try {
    return JSON.parse(localStorage.getItem(AWALAN + kunci)) ?? cadangan;
  } catch {
    return cadangan;
  }
}

export function simpan(kunci, isi) {
  try {
    localStorage.setItem(AWALAN + kunci, JSON.stringify(isi));
  } catch {
    toast('Data tidak dapat disimpan di browser ini.');
  }
}

// Penanda tab disimpan di sessionStorage supaya tiap tab punya login sendiri:
// admin dan pelanggan bisa dibuka bersamaan, dan login tetap bertahan saat refresh.
function ambilIdTab() {
  const kunci = AWALAN + 'auth_tab';
  const idBaru = Math.random().toString(36).slice(2) + Date.now().toString(36);
  try {
    const id = JSON.parse(sessionStorage.getItem(kunci)) || idBaru;
    sessionStorage.setItem(kunci, JSON.stringify(id));
    return id;
  } catch {
    return idBaru;
  }
}

export const ID_TAB = ambilIdTab();
