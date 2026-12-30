// Isi troli. Pelanggan yang sudah login memakai troli di MySQL; sebelum login,
// troli disimpan sementara di browser lalu dipindahkan ke MySQL saat masuk.
import { state, adalahPelanggan } from './state.js';
import { baca, simpan } from './storage.js';
import { panggilApi } from './api.js';
import { toast } from '../components/toast.js';

const troliTamu = () => baca('troli_tamu', []);

export const isiTroli = () => (state.pengguna ? state.troli : troliTamu());

export async function simpanKeTroli(item) {
  if (state.pengguna) await panggilApi('troli_tambah', item);
  else simpan('troli_tamu', [...troliTamu(), item]);
}

export async function hapusDariTroli(id) {
  if (state.pengguna) await panggilApi('troli_hapus', { id });
  else simpan('troli_tamu', troliTamu().filter(item => item.id !== id));
}

export async function pindahkanTroliTamu() {
  if (!adalahPelanggan()) return;
  const sisa = troliTamu();
  while (sisa.length) {
    try {
      await panggilApi('troli_tambah', sisa[0]);
    } catch (galat) {
      toast('Satu item troli dilewati: ' + galat.message);
    }
    sisa.shift();
    simpan('troli_tamu', sisa);
  }
}
