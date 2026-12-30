// Data tetap: kategori menu, pilihan isi, menu sidebar, dan warna status.

export const GAMBAR_UTAMA = 'assets/img/hero.jpg';

export const KATEGORI = {
  nasi: {
    nama: 'Nasi Kotak',
    satuan: 'porsi',
    ikon: '📦',
    gambar: 'assets/img/nasi-kotak.jpg',
    ringkasan: 'Paket praktis dengan menu lengkap dan bergizi.',
    deskripsi: 'Pilihan nasi kotak praktis dan lengkap untuk berbagai acara.',
    cocokUntuk: ['Rapat Kantor', 'Seminar', 'Pelatihan', 'Acara Keluarga']
  },
  pras: {
    nama: 'Prasmanan',
    satuan: 'porsi',
    ikon: '🍽️',
    gambar: 'assets/img/prasmanan.jpg',
    ringkasan: 'Pilihan menu beragam untuk acara dengan hidangan lengkap.',
    deskripsi: 'Pilihan menu prasmanan lengkap untuk acara besar seperti pernikahan, seminar, dan lainnya.',
    cocokUntuk: ['Pernikahan', 'Seminar', 'Pelatihan', 'Acara Besar']
  },
  snack: {
    nama: 'Snack Box',
    satuan: 'box',
    ikon: '🧁',
    gambar: 'assets/img/snack-box.jpg',
    ringkasan: 'Aneka snack lezat untuk rapat, seminar, atau acara lainnya.',
    deskripsi: 'Aneka paket snack box untuk rapat, seminar, atau acara lainnya.',
    cocokUntuk: ['Rapat Kantor', 'Seminar', 'Pelatihan', 'Acara Lainnya']
  }
};

export const PILIHAN_LAUK = ['Ayam Bakar', 'Ayam Kremes', 'Daging Semur', 'Ikan Goreng'];
export const PILIHAN_SAYUR = ['Capcay', 'Tumis Buncis Wortel', 'Sayur Lodeh', 'Sayur Asem'];
export const PILIHAN_SNACK = ['Pastel', 'Risoles', 'Lemper', 'Arem-arem', 'Kue Lapis', 'Kue Putu', 'Bolu Mini', 'Puding'];
export const MINIMAL_ISI_SNACK = 3;
export const MINIMAL_KATA_SANDI = 8;
export const JENIS_PENGELUARAN = ['Bahan Baku', 'Gaji', 'Kemasan', 'Transportasi', 'Gas & Listrik', 'Lainnya'];

// Halaman utama tiap role.
export const BERANDA = { pelanggan: '#/', admin: '#/admin', owner: '#/owner', dapur: '#/dapur' };

// Tiap menu: [alamat, tulisan, ikon].
export const MENU_SIDEBAR = {
  admin: [
    ['admin', 'Dashboard', '🏠'],
    ['admin/pesanan', 'Pesanan', '📋'],
    ['admin/menu', 'Menu Catering', '🍴'],
    ['admin/stok', 'Stok Bahan', '📦'],
    ['admin/pelanggan', 'Pelanggan', '👤'],
    ['admin/jadwal', 'Jadwal Pesanan', '📅'],
    ['admin/kirim', 'Pengiriman', '🚚'],
    ['admin/pengeluaran', 'Pengeluaran', '💸']
  ],
  owner: [
    ['owner', 'Dashboard', '🏠'],
    ['owner/monitoring', 'Monitoring Pesanan', '📋'],
    ['owner/laporan', 'Laporan Penjualan', '📊'],
    ['owner/stok', 'Laporan Stok Bahan', '📦'],
    ['owner/pembayaran', 'Laporan Pembayaran', '💳'],
    ['owner/pengeluaran', 'Pengeluaran', '💸']
  ],
  dapur: [
    ['dapur', 'Dashboard', '🏠'],
    ['dapur/antrian', 'Antrian Pesanan', '📋'],
    ['dapur/proses', 'Sedang Diproses', '🔥'],
    ['dapur/siap', 'Pesanan Siap', '✅'],
    ['dapur/riwayat', 'Riwayat Pesanan', '📜'],
    ['dapur/bahan', 'Kebutuhan Bahan', '📦']
  ]
};

// Status -> varian warna badge (lihat assets/css/components/badge.css).
export const WARNA_STATUS = {
  // Pesanan
  Menunggu: 'waiting',
  Diproses: 'process',
  Selesai: 'done',
  Dibatalkan: 'cancelled',
  // Pengiriman
  'Dalam Pengiriman': 'process',
  // Dapur
  Antri: 'waiting',
  // Kebutuhan bahan
  Cukup: 'done',
  Kurang: 'cancelled',
  'Sudah dipotong': 'done',
  'Belum dipotong': 'waiting',
  Dimasak: 'process',
  Siap: 'done',
  // Stok
  Aman: 'done',
  Menipis: 'waiting',
  Habis: 'cancelled',
  // Pembayaran
  'Belum ada': 'waiting'
};
