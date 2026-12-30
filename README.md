# Sistem Manajemen Catering Terintegrasi – Catering Mentari Surakarta

Project akhir mata kuliah Transformasi Digital: website untuk mengelola proses bisnis Catering Mentari, dari pemesanan sampai laporan usaha.

**Daftar isi:** [Deskripsi](#deskripsi-project) · [Latar belakang](#latar-belakang) · [Tujuan](#tujuan-pengembangan) · [Transformasi digital](#konsep-transformasi-digital) · [Teknologi](#teknologi-yang-digunakan) · [Aktor dan fitur](#aktor-dan-fitur) · [Alur sistem](#alur-sistem) · [Pembayaran](#pengelolaan-pembayaran) · [Stok](#pengelolaan-stok) · [Pengeluaran](#catatan-fitur-pengeluaran) · [Rencana vs implementasi](#perbedaan-rencana-awal-dan-implementasi-akhir) · [Batasan](#batasan-sistem) · [Struktur folder](#struktur-folder) · [Instalasi](#cara-instalasi) · [Anggota](#anggota-kelompok)

## Deskripsi Project

Catering Mentari melayani **Nasi Kotak**, **Prasmanan**, dan **Snack Box** di Surakarta. Sistem ini adalah aplikasi web dengan empat jenis pengguna (Pelanggan, Admin, Dapur, Owner) yang memakai satu database yang sama.

Status: berjalan di komputer lokal. Belum dipasang di hosting, dan dampaknya pada usaha belum diukur.

## Latar Belakang

Sebelum ada sistem, proses bisnis Catering Mentari memiliki kendala berikut:

1. Pesanan masuk lewat WhatsApp atau telepon, lalu dicatat ulang oleh Admin.
2. Data pelanggan tersebar di catatan dan riwayat percakapan.
3. Informasi menu dan harga harus ditanyakan kepada Admin.
4. Stok bahan baku diperiksa secara terpisah.
5. Pembayaran DP dan pelunasan diperiksa satu per satu.
6. Laporan penjualan perlu direkap ulang.

## Tujuan Pengembangan

- Menyimpan data pelanggan, menu, pesanan, pembayaran, dan persediaan secara terpusat.
- Menghubungkan pemesanan, verifikasi pembayaran, produksi dapur, pengiriman, dan laporan dalam satu alur.
- Menyediakan informasi bagi Owner untuk mengambil keputusan.

## Konsep Transformasi Digital

| Konsep | Penerapan pada sistem |
|---|---|
| **Digitization** | Data pelanggan, menu, pesanan, pembayaran, stok, dan pengeluaran disimpan secara digital di database. |
| **Digitalization** | Pemesanan online, verifikasi bukti bayar, antrean dapur, pengurangan stok, dan laporan memperbaiki proses operasional. |
| **Digital Transformation** | Sistem merupakan **langkah awal** menuju perubahan cara melayani pelanggan dan mengambil keputusan berbasis data. Seluruh bisnis belum bertransformasi: aplikasi belum dipakai pelanggan dan beberapa proses belum terintegrasi. |

## Teknologi yang Digunakan

- HTML, CSS, dan JavaScript (ES Modules, tanpa framework)
- PHP dengan PDO
- MySQL atau MariaDB
- Font Poppins dari Google Fonts

Antarmuka berupa satu halaman (`index.html`) yang mengambil dan menyimpan data melalui `api.php`.

## Aktor dan Fitur

### Pelanggan
- Melihat beranda, menu, detail harga, dan cara pemesanan
- Registrasi, login, lupa sandi, dan ganti sandi
- Keranjang (tambah dan hapus), checkout per item
- Mengisi lokasi, tanggal, dan jam acara
- Mengunggah bukti DP dan pelunasan
- Melihat invoice, sisa tagihan, riwayat, dan pelacakan pesanan
- Mengonfirmasi pesanan diterima
- Melihat profil dan menyimpan alamat

### Admin
- Dashboard
- Mengelola menu dan takaran bahan per porsi
- Melihat data pelanggan, menghubungi lewat WhatsApp, dan mereset sandi
- Memverifikasi pembayaran, mengonfirmasi atau menolak pesanan
- Melihat kalender jadwal dan mengelola pengiriman beserta foto bukti
- Mengelola stok bahan baku
- Mencatat, mengubah, dan menghapus pengeluaran

### Dapur
- Dashboard, antrean, pesanan diproses, pesanan siap, dan riwayat
- Memperbarui status produksi
- Melihat kebutuhan dan stok bahan

### Owner (hanya melihat)
- Dashboard omzet, menu terlaris, dan perkiraan untung rugi per bulan
- Monitoring pesanan
- Laporan penjualan (filter periode, ekspor CSV, cetak)
- Laporan stok, laporan pembayaran, dan rekap pengeluaran

## Alur Sistem

1. Pelanggan memilih menu dan mengisi jumlah, pilihan isi, lokasi, serta jadwal (paling cepat H-2).
2. Pelanggan mengunggah bukti DP. Pesanan berstatus **menunggu konfirmasi**.
3. Admin memverifikasi DP, lalu menekan **Konfirmasi Pesanan**. Stok bahan berkurang.
4. Dapur memproses: **Antri → Diproses → Dimasak → Siap**.
5. Pelanggan melunasi (paling lambat H-1) dan Admin memverifikasi. Pelunasan dapat dikirim kapan saja setelah DP diterima.
6. Admin mengirim pesanan yang sudah siap dan lunas, lalu mengunggah foto bukti pengiriman.
7. Pelanggan menekan **Pesanan Diterima**. Status menjadi **selesai**.

Minimal pesanan: Nasi Kotak 15, Prasmanan 50, Snack Box 15.

## Pengelolaan Pembayaran

- **DP 50%** dari total (dibulatkan ke atas) diunggah saat memesan.
- **Pelunasan** adalah sisa tagihan, diterima paling lambat H-1.
- **Verifikasi manual:** Admin menerima atau menolak setiap bukti. Bukti yang ditolak dapat diunggah ulang.
- **Invoice** ditampilkan di website dan dapat dicetak lewat fitur cetak browser.
- **QRIS hanya simulasi.** Tidak terhubung ke penyedia pembayaran dan tidak bisa dipindai untuk membayar.

## Pengelolaan Stok

- Admin menambah bahan dan mengubah jumlah stok **secara manual**.
- Admin mengisi takaran tiap menu per porsi, termasuk takaran khusus untuk pilihan lauk, sayur, atau snack.
- Saat pesanan dikonfirmasi, sistem menghitung takaran × jumlah porsi lalu **mengurangi stok otomatis**, satu kali per pesanan.
- Jika stok tidak cukup, konfirmasi ditolak.
- Menu tanpa takaran tidak mengurangi stok, dan Admin mendapat peringatan.
- Takaran bawaan masih **perkiraan**, bukan resep asli dapur.

## Catatan Fitur Pengeluaran

Fitur pengeluaran **hanya untuk pencatatan keuangan**, bukan transaksi pembelian atau penerimaan bahan.

- **Admin** mencatat, mengubah, dan menghapus pengeluaran.
- **Owner** melihat grafik **Omzet dan Pengeluaran** per bulan di Dashboard, serta rekap dan riwayatnya di menu Pengeluaran.
- **Stok tidak terhubung dengan pengeluaran.** Mencatat pembelian bahan tidak menambah stok, sehingga Admin menambah stok **secara manual** di menu Stok Bahan.
- Pengurangan stok tetap otomatis saat pesanan dikonfirmasi, sesuai takaran menu (lihat [Pengelolaan Stok](#pengelolaan-stok)).

## Perbedaan Rencana Awal dan Implementasi Akhir

| Aspek | Rencana awal | Implementasi akhir |
|---|---|---|
| Sumber pesanan | Website, atau dimasukkan Admin dari WhatsApp/telepon | Hanya dari pelanggan lewat website |
| Keranjang | Ubah jumlah dan hapus | Hanya hapus |
| Profil | Lihat dan ubah | Lihat, ganti sandi, simpan alamat |
| Status dapur | Diproses, dimasak, selesai | Antri, diproses, dimasak, siap, selesai |
| Persediaan | Diperbarui dari penerimaan dan pemakaian | Otomatis untuk pemakaian, manual untuk penerimaan |
| Pembayaran | Transfer atau metode lain | QRIS simulasi |
| Pengeluaran | Tidak ada di use case | Ditambahkan |
| Database | 10 tabel | 15 tabel |

Lima tabel tambahan: `alamat_pelanggan`, `bahan_baku`, `takaran_bahan`, `pemakaian_stok`, `pengeluaran`.

## Batasan Sistem

**Proses bisnis**
- Pesanan yang sudah dikonfirmasi tidak dapat dibatalkan.
- Jika batas pelunasan H-1 lewat, pesanan tidak dapat dilunasi atau dikirim dari website, dan belum ada fitur Admin untuk menanganinya.
- Satu pesanan hanya berisi satu jenis menu.
- Alamat tersimpan belum dipakai otomatis saat memesan.
- Kategori menu tetap (tiga) dan data pelanggan tidak dapat diubah atau dihapus oleh Admin.
- Jadwal hanya dapat dilihat, tidak diatur ulang.
- Belum ada notifikasi otomatis.

**Laporan**
- Omzet dashboard adalah nilai pesanan terkonfirmasi, termasuk yang belum lunas.
- Untung rugi adalah omzet dikurangi pengeluaran yang dicatat, bukan arus kas atau laporan akuntansi.
- Total laporan penjualan pada filter "Semua" ikut menghitung pesanan yang belum dikonfirmasi.
- Laporan pembayaran hanya menampilkan bukti DP, belum menampilkan pelunasan.
- Laporan stok hanya menampilkan kondisi saat ini.

**Keamanan** (perlu diperbaiki sebelum dipasang di internet)
- Lupa sandi hanya mencocokkan email dan nomor WhatsApp, tanpa OTP.
- Login belum membatasi jumlah percobaan.
- File bukti di `uploads/` dapat dibuka oleh siapa pun yang mengetahui tautannya.
- Akun staf tidak dapat dibuat atau diganti sandinya dari website.
- Ekspor CSV belum menetralkan teks yang diawali `=`.

## Struktur Folder

```
catering-mentari/
├── index.html              kerangka halaman
├── api.php                 seluruh permintaan data
├── config.example.php      contoh konfigurasi database
├── cek_koneksi.php         pemeriksaan instalasi (hanya dari localhost)
├── JALANKAN.bat            pemasang otomatis untuk Laragon (Windows)
├── assets/
│   ├── css/                base, components, layout, pages, print.css
│   ├── img/                gambar bawaan
│   └── js/
│       ├── main.js         titik awal
│       ├── core/           data, API, router, hitungan
│       ├── components/     potongan tampilan
│       └── pages/          halaman per peran
├── database/
│   └── catering_mentari.sql
└── uploads/                bukti bayar, foto menu, bukti pengiriman
```

## Persyaratan Sistem

- PHP **8.1 atau lebih baru** dengan ekstensi `pdo_mysql`, `mbstring`, dan `fileinfo`
- MySQL 8 atau MariaDB
- Laragon atau XAMPP (Windows), atau web server PHP lain
- Browser modern
- Folder `uploads/` dapat ditulisi

## Cara Instalasi

### 1. Ambil source code
Unduh repository (**Code → Download ZIP**, lalu ekstrak) atau `git clone`.

### 2. Salin ke folder web server
- Laragon: `C:\laragon\www\catering-mentari`
- XAMPP: `C:\xampp\htdocs\catering-mentari`

### 3. Impor database
Jalankan Apache dan MySQL, buka phpMyAdmin, pilih tab **Import** dari halaman utama, lalu pilih `database/catering_mentari.sql`. Database `catering_mentari` dibuat otomatis.

> Impor hanya untuk **instalasi baru**. Impor ulang ke database yang sudah berisi tabel akan gagal. Jika ingin mengulang dari awal, cadangkan data bila perlu, hapus database `catering_mentari`, lalu impor lagi.

### Cara cepat untuk Laragon
Setelah impor database, klik dua kali `JALANKAN.bat`. File ini menyalin website ke `www\Catering_Benar`, membuat `config.php` jika belum ada, lalu membukanya di browser. Jika ada instalasi versi lama di folder `www`, foto unggahannya ikut disalin.

## Konfigurasi Database

Salin `config.example.php` menjadi `config.php`, lalu sesuaikan:

```php
const DB_HOST = 'localhost';
const DB_PORT = 3306;
const DB_NAME = 'catering_mentari';
const DB_USER = 'root';
const DB_PASS = '';
```

`config.php` sudah dikecualikan lewat `.gitignore`. Jangan unggah file tersebut.

## Cara Menjalankan Aplikasi

1. Jalankan Apache dan MySQL.
2. Buka `http://localhost/catering-mentari/cek_koneksi.php`. Semua baris harus bertanda centang.
3. Buka `http://localhost/catering-mentari/`.

Jangan membuka `index.html` dengan klik dua kali karena PHP tidak akan berjalan. Jika memakai `JALANKAN.bat`, alamatnya `http://localhost/Catering_Benar/`.

### Akun demo (khusus lingkungan lokal)

| Peran | Email | Kata sandi |
|---|---|---|
| Owner | owner@mentari.com | Owner12345 |
| Admin | admin@mentari.com | Admin12345 |
| Dapur | dapur@mentari.com | Dapur12345 |

Akun pelanggan dibuat lewat menu **Daftar**. Sebelum aplikasi dipasang di server publik, ganti sandi akun staf: jalankan `php -r "echo password_hash('SandiBaru', PASSWORD_DEFAULT);"`, lalu tempel hasilnya ke kolom `password` pada tabel `users`.

Database bawaan belum berisi pesanan dan pengeluaran, sehingga dashboard dan laporan masih kosong sampai ada transaksi.

## Anggota Kelompok

| No. | Nama | NIM |
|---|---|---|
| 1 | Nia Lyta Fivetiani | L300240022 |
| 2 | Talitha Ika Aristawati | L300240028 |
| 3 | Aasiyah | L300240046 |
| 4 | Lintang Maulia Wijanti | L300240050 |

## Informasi Akademik

- **Mata Kuliah:** Transformasi Digital
- **Program Studi:** Sistem Informasi
- **Fakultas:** Komunikasi dan Informatika
- **Universitas:** Universitas Muhammadiyah Surakarta
- **Tahun Akademik:** 2026/2027
