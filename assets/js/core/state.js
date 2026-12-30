// Data terbaru dari server. Dimuat ulang setiap pindah halaman (lihat api.js).

export const state = {
  pengguna: null,
  csrf: '',
  menu: [],
  pesanan: [],
  pelanggan: [],
  stok: [],
  alamat: [],
  troli: [],
  pengeluaran: [],
  takaran: []
};

export const cariPesanan = id => state.pesanan.find(p => p.id === id);
export const cariMenu = id => state.menu.find(m => m.id === Number(id));
export const cariPelanggan = id => state.pelanggan.find(p => p.id === Number(id));
export const cariBahan = id => state.stok.find(b => b.id === Number(id));
export const namaPelanggan = id => cariPelanggan(id)?.nama ?? '-';

/** Pesanan milik pelanggan yang sedang login. */
export const pesananSaya = () => state.pesanan.filter(p => p.uid === state.pengguna.id);

export const adalahPelanggan = () => state.pengguna?.role === 'pelanggan';
export const adalahStaf = () => Boolean(state.pengguna) && !adalahPelanggan();
