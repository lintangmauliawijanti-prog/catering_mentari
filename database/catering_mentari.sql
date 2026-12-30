-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 30, 2026 at 11:22 AM
-- Server version: 8.0.43
-- PHP Version: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `catering_mentari`
--

-- --------------------------------------------------------

--
-- Table structure for table `alamat_pelanggan`
--

CREATE TABLE `alamat_pelanggan` (
  `id_alamat` bigint UNSIGNED NOT NULL,
  `id_user` bigint UNSIGNED NOT NULL,
  `label` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_penerima` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `no_telepon` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `alamat` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `catatan` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `utama` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `bahan_baku`
--

CREATE TABLE `bahan_baku` (
  `id_bahan` bigint UNSIGNED NOT NULL,
  `nama_bahan` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `jumlah_stok` decimal(12,2) NOT NULL DEFAULT '0.00',
  `satuan` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batas_minimum` decimal(12,2) NOT NULL DEFAULT '0.00'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `bahan_baku`
--

INSERT INTO `bahan_baku` (`id_bahan`, `nama_bahan`, `jumlah_stok`, `satuan`, `batas_minimum`) VALUES
(1, 'Beras', '100.00', 'kg', '25.00'),
(2, 'Ayam', '50.00', 'kg', '15.00'),
(3, 'Daging Sapi', '20.00', 'kg', '5.00'),
(4, 'Ikan', '25.00', 'kg', '10.00'),
(5, 'Minyak Goreng', '30.00', 'liter', '10.00'),
(6, 'Kotak Makan', '500.00', 'pcs', '100.00'),
(8, 'Sayuran', '40.00', 'kg', '10.00'),
(9, 'Santan', '20.00', 'liter', '5.00'),
(10, 'Kerupuk', '1000.00', 'pcs', '200.00'),
(11, 'Buah', '300.00', 'pcs', '100.00'),
(12, 'Air Mineral', '500.00', 'pcs', '100.00'),
(13, 'Teh', '2.00', 'kg', '0.50'),
(14, 'Gula', '25.00', 'kg', '5.00'),
(15, 'Tepung Terigu', '25.00', 'kg', '5.00'),
(16, 'Tepung Beras', '15.00', 'kg', '3.00'),
(17, 'Beras Ketan', '15.00', 'kg', '3.00'),
(18, 'Telur', '300.00', 'butir', '60.00'),
(19, 'Agar-agar', '50.00', 'bungkus', '10.00'),
(20, 'Cabai', '10.00', 'kg', '2.00'),
(21, 'Bawang Merah', '10.00', 'kg', '2.00'),
(22, 'Bawang Putih', '8.00', 'kg', '2.00'),
(23, 'Garam', '10.00', 'kg', '2.00');

-- --------------------------------------------------------

--
-- Table structure for table `detail_keranjang`
--

CREATE TABLE `detail_keranjang` (
  `id_detail_keranjang` bigint UNSIGNED NOT NULL,
  `id_keranjang` bigint UNSIGNED NOT NULL,
  `id_menu` bigint UNSIGNED NOT NULL,
  `jumlah` int UNSIGNED NOT NULL,
  `subtotal` decimal(14,2) NOT NULL,
  `tanggal_acara` date DEFAULT NULL,
  `jam_acara` time DEFAULT NULL,
  `lokasi` text COLLATE utf8mb4_unicode_ci,
  `catatan` text COLLATE utf8mb4_unicode_ci,
  `pilihan` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `detail_pesanan`
--

CREATE TABLE `detail_pesanan` (
  `id_detail_pesanan` bigint UNSIGNED NOT NULL,
  `id_pesanan` bigint UNSIGNED NOT NULL,
  `id_menu` bigint UNSIGNED NOT NULL,
  `nama_menu_snapshot` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pilihan` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `jumlah` int UNSIGNED NOT NULL,
  `harga_satuan` decimal(12,2) NOT NULL,
  `subtotal` decimal(14,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `invoice`
--

CREATE TABLE `invoice` (
  `id_invoice` bigint UNSIGNED NOT NULL,
  `id_pesanan` bigint UNSIGNED NOT NULL,
  `nomor_invoice` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal_invoice` datetime NOT NULL,
  `total_tagihan` decimal(14,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `kategori`
--

CREATE TABLE `kategori` (
  `id_kategori` int UNSIGNED NOT NULL,
  `nama_kategori` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `kategori`
--

INSERT INTO `kategori` (`id_kategori`, `nama_kategori`) VALUES
(1, 'Nasi Kotak'),
(2, 'Prasmanan'),
(3, 'Snack Box');

-- --------------------------------------------------------

--
-- Table structure for table `keranjang`
--

CREATE TABLE `keranjang` (
  `id_keranjang` bigint UNSIGNED NOT NULL,
  `id_user` bigint UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `menu`
--

CREATE TABLE `menu` (
  `id_menu` bigint UNSIGNED NOT NULL,
  `id_kategori` int UNSIGNED NOT NULL,
  `nama_menu` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `deskripsi` text COLLATE utf8mb4_unicode_ci,
  `harga` decimal(12,2) NOT NULL,
  `stok` int NOT NULL DEFAULT '100',
  `foto` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('tersedia','nonaktif') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'tersedia'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `menu`
--

INSERT INTO `menu` (`id_menu`, `id_kategori`, `nama_menu`, `deskripsi`, `harga`, `stok`, `foto`, `status`) VALUES
(1, 1, 'Nasi Kotak Hemat', 'Nasi, 1 lauk, 1 sayur, sambal, kerupuk.', '20000.00', 100, NULL, 'tersedia'),
(2, 1, 'Nasi Kotak Spesial', 'Nasi, 1 lauk, 1 sayur, sambal, kerupuk, buah, air mineral.', '30000.00', 100, NULL, 'tersedia'),
(3, 2, 'Prasmanan Reguler', 'Nasi, 1 lauk, 1 sayur, sambal, kerupuk, air mineral.', '35000.00', 100, NULL, 'tersedia'),
(4, 2, 'Prasmanan Premium', 'Nasi, 1 lauk, 1 sayur, sambal, kerupuk, buah, es teh.', '50000.00', 100, NULL, 'tersedia'),
(5, 3, 'Snack Box Reguler', 'Minimal 3 jenis kue pilihan.', '12000.00', 100, NULL, 'tersedia'),
(6, 3, 'Snack Box Premium', 'Minimal 3 jenis kue pilihan dan air mineral.', '18000.00', 100, NULL, 'tersedia');

-- --------------------------------------------------------

--
-- Table structure for table `pemakaian_stok`
--

CREATE TABLE `pemakaian_stok` (
  `id_pesanan` bigint UNSIGNED NOT NULL,
  `id_bahan` bigint UNSIGNED NOT NULL,
  `jumlah` decimal(12,2) NOT NULL,
  `waktu` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `pembayaran`
--

CREATE TABLE `pembayaran` (
  `id_pembayaran` bigint UNSIGNED NOT NULL,
  `id_pesanan` bigint UNSIGNED NOT NULL,
  `jenis_pembayaran` enum('DP','PELUNASAN') COLLATE utf8mb4_unicode_ci NOT NULL,
  `metode_pembayaran` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'QRIS',
  `jumlah_bayar` decimal(14,2) NOT NULL,
  `tanggal_upload` datetime NOT NULL,
  `bukti_pembayaran` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status_pembayaran` enum('menunggu_verifikasi','diterima','ditolak') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'menunggu_verifikasi',
  `alasan_penolakan` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `diverifikasi_oleh` bigint UNSIGNED DEFAULT NULL,
  `tanggal_verifikasi` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `pengeluaran`
--

CREATE TABLE `pengeluaran` (
  `id_pengeluaran` bigint UNSIGNED NOT NULL,
  `tanggal` date NOT NULL,
  `jenis` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `keterangan` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `jumlah` decimal(14,2) NOT NULL,
  `id_user` bigint UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pengeluaran`
--

INSERT INTO `pengeluaran` (`id_pengeluaran`, `tanggal`, `jenis`, `nama`, `keterangan`, `jumlah`, `id_user`, `created_at`) VALUES
(1, '2026-12-28', 'Bahan Baku', 'gula 1kg', 'pembelian di agen ayam', '20000.00', 2, '2026-12-28 12:12:23'),
(2, '2026-12-28', 'Bahan Baku', 'gula 2kg', 'beli dipasar', '40000.00', 2, '2026-12-28 12:12:49');

-- --------------------------------------------------------

--
-- Table structure for table `pesanan`
--

CREATE TABLE `pesanan` (
  `id_pesanan` bigint UNSIGNED NOT NULL,
  `kode_pesanan` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_user` bigint UNSIGNED NOT NULL,
  `tanggal_pesanan` datetime NOT NULL,
  `tanggal_pengiriman` date NOT NULL,
  `waktu_pengiriman` time NOT NULL,
  `nama_penerima` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `no_telepon_penerima` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `alamat_pengiriman` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `catatan` text COLLATE utf8mb4_unicode_ci,
  `metode_pemesanan` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Website',
  `subtotal_produk` decimal(14,2) NOT NULL,
  `total_harga` decimal(14,2) NOT NULL,
  `persentase_dp` tinyint UNSIGNED NOT NULL DEFAULT '50',
  `nominal_dp` decimal(14,2) NOT NULL,
  `status_pesanan` enum('menunggu_dp','menunggu_konfirmasi','antrian_dapur','sedang_diproses','dimasak','siap','dalam_pengiriman','selesai','dibatalkan') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'menunggu_konfirmasi'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_status`
--

CREATE TABLE `riwayat_status` (
  `id_riwayat` bigint UNSIGNED NOT NULL,
  `id_pesanan` bigint UNSIGNED NOT NULL,
  `id_user` bigint UNSIGNED DEFAULT NULL,
  `status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `catatan` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `waktu` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `takaran_bahan`
--

CREATE TABLE `takaran_bahan` (
  `id_takaran` bigint UNSIGNED NOT NULL,
  `id_menu` bigint UNSIGNED NOT NULL,
  `id_bahan` bigint UNSIGNED NOT NULL,
  `pilihan` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `jumlah` decimal(12,4) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `takaran_bahan`
--

INSERT INTO `takaran_bahan` (`id_takaran`, `id_menu`, `id_bahan`, `pilihan`, `jumlah`) VALUES
(1, 1, 2, 'Ayam Bakar', '0.1250'),
(2, 1, 2, 'Ayam Kremes', '0.1250'),
(3, 1, 1, '', '0.1000'),
(4, 1, 3, 'Daging Semur', '0.0500'),
(5, 1, 4, 'Ikan Goreng', '0.1000'),
(6, 1, 10, '', '1.0000'),
(7, 1, 6, '', '1.0000'),
(8, 1, 5, '', '0.0200'),
(9, 1, 9, 'Sayur Lodeh', '0.0500'),
(10, 1, 8, 'Capcay', '0.0800'),
(11, 1, 8, 'Tumis Buncis Wortel', '0.0800'),
(12, 1, 8, 'Sayur Lodeh', '0.0800'),
(13, 1, 8, 'Sayur Asem', '0.0800'),
(14, 2, 2, 'Ayam Bakar', '0.1700'),
(15, 2, 2, 'Ayam Kremes', '0.1700'),
(16, 2, 1, '', '0.1000'),
(17, 2, 3, 'Daging Semur', '0.0700'),
(18, 2, 4, 'Ikan Goreng', '0.1250'),
(19, 2, 10, '', '1.0000'),
(20, 2, 6, '', '1.0000'),
(21, 2, 5, '', '0.0200'),
(22, 2, 9, 'Sayur Lodeh', '0.0500'),
(23, 2, 8, 'Capcay', '0.0800'),
(24, 2, 8, 'Tumis Buncis Wortel', '0.0800'),
(25, 2, 8, 'Sayur Lodeh', '0.0800'),
(26, 2, 8, 'Sayur Asem', '0.0800'),
(27, 2, 12, '', '1.0000'),
(28, 2, 11, '', '1.0000'),
(29, 3, 2, 'Ayam Bakar', '0.1700'),
(30, 3, 2, 'Ayam Kremes', '0.1700'),
(31, 3, 1, '', '0.1000'),
(32, 3, 3, 'Daging Semur', '0.0700'),
(33, 3, 4, 'Ikan Goreng', '0.1250'),
(34, 3, 10, '', '1.0000'),
(35, 3, 5, '', '0.0200'),
(36, 3, 9, 'Sayur Lodeh', '0.0500'),
(37, 3, 8, 'Capcay', '0.0800'),
(38, 3, 8, 'Tumis Buncis Wortel', '0.0800'),
(39, 3, 8, 'Sayur Lodeh', '0.0800'),
(40, 3, 8, 'Sayur Asem', '0.0800'),
(41, 3, 12, '', '1.0000'),
(42, 4, 2, 'Ayam Bakar', '0.2500'),
(43, 4, 2, 'Ayam Kremes', '0.2500'),
(44, 4, 1, '', '0.1000'),
(45, 4, 3, 'Daging Semur', '0.1000'),
(46, 4, 4, 'Ikan Goreng', '0.1700'),
(47, 4, 10, '', '1.0000'),
(48, 4, 5, '', '0.0200'),
(49, 4, 9, 'Sayur Lodeh', '0.0500'),
(50, 4, 8, 'Capcay', '0.0800'),
(51, 4, 8, 'Tumis Buncis Wortel', '0.0800'),
(52, 4, 8, 'Sayur Lodeh', '0.0800'),
(53, 4, 8, 'Sayur Asem', '0.0800'),
(54, 4, 11, '', '1.0000'),
(55, 4, 14, '', '0.0200'),
(56, 4, 13, '', '0.0030'),
(57, 5, 19, 'Puding', '0.0500'),
(58, 5, 2, 'Lemper', '0.0150'),
(59, 5, 1, 'Arem-arem', '0.0400'),
(60, 5, 17, 'Lemper', '0.0400'),
(61, 5, 14, 'Kue Lapis', '0.0150'),
(62, 5, 14, 'Kue Putu', '0.0100'),
(63, 5, 14, 'Bolu Mini', '0.0150'),
(64, 5, 14, 'Puding', '0.0150'),
(65, 5, 6, '', '1.0000'),
(66, 5, 5, 'Pastel', '0.0100'),
(67, 5, 5, 'Risoles', '0.0100'),
(68, 5, 9, 'Lemper', '0.0200'),
(69, 5, 9, 'Arem-arem', '0.0200'),
(70, 5, 9, 'Kue Lapis', '0.0300'),
(71, 5, 9, 'Puding', '0.0100'),
(72, 5, 8, 'Pastel', '0.0200'),
(73, 5, 8, 'Risoles', '0.0200'),
(74, 5, 8, 'Arem-arem', '0.0150'),
(75, 5, 18, 'Risoles', '0.1000'),
(76, 5, 18, 'Bolu Mini', '0.2500'),
(77, 5, 16, 'Kue Lapis', '0.0250'),
(78, 5, 16, 'Kue Putu', '0.0300'),
(79, 5, 15, 'Pastel', '0.0300'),
(80, 5, 15, 'Risoles', '0.0250'),
(81, 5, 15, 'Bolu Mini', '0.0200'),
(82, 6, 19, 'Puding', '0.0500'),
(83, 6, 2, 'Lemper', '0.0150'),
(84, 6, 1, 'Arem-arem', '0.0400'),
(85, 6, 17, 'Lemper', '0.0400'),
(86, 6, 14, 'Kue Lapis', '0.0150'),
(87, 6, 14, 'Kue Putu', '0.0100'),
(88, 6, 14, 'Bolu Mini', '0.0150'),
(89, 6, 14, 'Puding', '0.0150'),
(90, 6, 6, '', '1.0000'),
(91, 6, 5, 'Pastel', '0.0100'),
(92, 6, 5, 'Risoles', '0.0100'),
(93, 6, 9, 'Lemper', '0.0200'),
(94, 6, 9, 'Arem-arem', '0.0200'),
(95, 6, 9, 'Kue Lapis', '0.0300'),
(96, 6, 9, 'Puding', '0.0100'),
(97, 6, 8, 'Pastel', '0.0200'),
(98, 6, 8, 'Risoles', '0.0200'),
(99, 6, 8, 'Arem-arem', '0.0150'),
(100, 6, 18, 'Risoles', '0.1000'),
(101, 6, 18, 'Bolu Mini', '0.2500'),
(102, 6, 16, 'Kue Lapis', '0.0250'),
(103, 6, 16, 'Kue Putu', '0.0300'),
(104, 6, 15, 'Pastel', '0.0300'),
(105, 6, 15, 'Risoles', '0.0250'),
(106, 6, 15, 'Bolu Mini', '0.0200'),
(107, 6, 12, '', '1.0000'),
(128, 4, 20, '', '0.0100'),
(129, 3, 20, '', '0.0100'),
(130, 2, 20, '', '0.0100'),
(131, 1, 20, '', '0.0100'),
(132, 4, 21, '', '0.0100'),
(133, 3, 21, '', '0.0100'),
(134, 2, 21, '', '0.0100'),
(135, 1, 21, '', '0.0100'),
(136, 4, 22, '', '0.0050'),
(137, 3, 22, '', '0.0050'),
(138, 2, 22, '', '0.0050'),
(139, 1, 22, '', '0.0050'),
(140, 4, 23, '', '0.0040'),
(141, 3, 23, '', '0.0040'),
(142, 2, 23, '', '0.0040'),
(143, 1, 23, '', '0.0040');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id_user` bigint UNSIGNED NOT NULL,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(254) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `no_telepon` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('pelanggan','admin','dapur','owner') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pelanggan',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id_user`, `nama`, `email`, `password`, `no_telepon`, `role`, `created_at`) VALUES
(1, 'Owner', 'owner@mentari.com', '$2y$10$Etfihu.iUxChj.rQkNgep.CcTNwMiSD8kMsdbkcHanq1DW29MLeTK', '', 'owner', '2026-12-28 12:11:32'),
(2, 'Admin', 'admin@mentari.com', '$2y$10$KVJZ/iiovPz0XnmGMNpR0.UJUtl0Zc3Y8fUXptXqjycCwmFCQEG4W', '', 'admin', '2026-12-28 12:11:32'),
(3, 'Dapur', 'dapur@mentari.com', '$2y$10$2iscM8dYSTG3uAam486Yr.SRHDmpqJQm8gviHaUAIIwA05y7Ha.eO', '', 'dapur', '2026-12-28 12:11:32'),
(4, 'Bulan', 'bulan@gmail.com', '$2y$10$aafslWO9OixEHFBHVgLQN.dMuuYM98BBV4kKn8veNLSntBjrcnwYW', '081234567890', 'pelanggan', '2026-12-28 12:44:58');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `alamat_pelanggan`
--
ALTER TABLE `alamat_pelanggan`
  ADD PRIMARY KEY (`id_alamat`),
  ADD KEY `idx_alamat_user` (`id_user`);

--
-- Indexes for table `bahan_baku`
--
ALTER TABLE `bahan_baku`
  ADD PRIMARY KEY (`id_bahan`),
  ADD UNIQUE KEY `uq_bahan_nama` (`nama_bahan`);

--
-- Indexes for table `detail_keranjang`
--
ALTER TABLE `detail_keranjang`
  ADD PRIMARY KEY (`id_detail_keranjang`),
  ADD KEY `idx_detail_keranjang` (`id_keranjang`),
  ADD KEY `fk_dk_menu` (`id_menu`);

--
-- Indexes for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  ADD PRIMARY KEY (`id_detail_pesanan`),
  ADD KEY `idx_dp_pesanan` (`id_pesanan`),
  ADD KEY `fk_dp_menu` (`id_menu`);

--
-- Indexes for table `invoice`
--
ALTER TABLE `invoice`
  ADD PRIMARY KEY (`id_invoice`),
  ADD UNIQUE KEY `uq_invoice_pesanan` (`id_pesanan`),
  ADD UNIQUE KEY `uq_invoice_nomor` (`nomor_invoice`);

--
-- Indexes for table `kategori`
--
ALTER TABLE `kategori`
  ADD PRIMARY KEY (`id_kategori`),
  ADD UNIQUE KEY `uq_kategori_nama` (`nama_kategori`);

--
-- Indexes for table `keranjang`
--
ALTER TABLE `keranjang`
  ADD PRIMARY KEY (`id_keranjang`),
  ADD UNIQUE KEY `uq_keranjang_user` (`id_user`);

--
-- Indexes for table `menu`
--
ALTER TABLE `menu`
  ADD PRIMARY KEY (`id_menu`),
  ADD UNIQUE KEY `uq_menu_nama` (`nama_menu`),
  ADD KEY `fk_menu_kategori` (`id_kategori`);

--
-- Indexes for table `pemakaian_stok`
--
ALTER TABLE `pemakaian_stok`
  ADD PRIMARY KEY (`id_pesanan`,`id_bahan`),
  ADD KEY `fk_pakai_bahan` (`id_bahan`);

--
-- Indexes for table `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD PRIMARY KEY (`id_pembayaran`),
  ADD KEY `idx_bayar_pesanan` (`id_pesanan`),
  ADD KEY `fk_bayar_user` (`diverifikasi_oleh`);

--
-- Indexes for table `pengeluaran`
--
ALTER TABLE `pengeluaran`
  ADD PRIMARY KEY (`id_pengeluaran`),
  ADD KEY `idx_pengeluaran_tanggal` (`tanggal`);

--
-- Indexes for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD PRIMARY KEY (`id_pesanan`),
  ADD UNIQUE KEY `uq_pesanan_kode` (`kode_pesanan`),
  ADD KEY `idx_pesanan_user` (`id_user`);

--
-- Indexes for table `riwayat_status`
--
ALTER TABLE `riwayat_status`
  ADD PRIMARY KEY (`id_riwayat`),
  ADD KEY `idx_riwayat_pesanan` (`id_pesanan`,`status`),
  ADD KEY `fk_riwayat_user` (`id_user`);

--
-- Indexes for table `takaran_bahan`
--
ALTER TABLE `takaran_bahan`
  ADD PRIMARY KEY (`id_takaran`),
  ADD UNIQUE KEY `uq_takaran` (`id_menu`,`id_bahan`,`pilihan`),
  ADD KEY `fk_takaran_bahan` (`id_bahan`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `uq_users_email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `alamat_pelanggan`
--
ALTER TABLE `alamat_pelanggan`
  MODIFY `id_alamat` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `bahan_baku`
--
ALTER TABLE `bahan_baku`
  MODIFY `id_bahan` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT for table `detail_keranjang`
--
ALTER TABLE `detail_keranjang`
  MODIFY `id_detail_keranjang` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  MODIFY `id_detail_pesanan` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `invoice`
--
ALTER TABLE `invoice`
  MODIFY `id_invoice` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `kategori`
--
ALTER TABLE `kategori`
  MODIFY `id_kategori` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `keranjang`
--
ALTER TABLE `keranjang`
  MODIFY `id_keranjang` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `menu`
--
ALTER TABLE `menu`
  MODIFY `id_menu` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `pembayaran`
--
ALTER TABLE `pembayaran`
  MODIFY `id_pembayaran` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pengeluaran`
--
ALTER TABLE `pengeluaran`
  MODIFY `id_pengeluaran` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `pesanan`
--
ALTER TABLE `pesanan`
  MODIFY `id_pesanan` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `riwayat_status`
--
ALTER TABLE `riwayat_status`
  MODIFY `id_riwayat` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `takaran_bahan`
--
ALTER TABLE `takaran_bahan`
  MODIFY `id_takaran` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=144;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id_user` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `alamat_pelanggan`
--
ALTER TABLE `alamat_pelanggan`
  ADD CONSTRAINT `fk_alamat_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `detail_keranjang`
--
ALTER TABLE `detail_keranjang`
  ADD CONSTRAINT `fk_dk_keranjang` FOREIGN KEY (`id_keranjang`) REFERENCES `keranjang` (`id_keranjang`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_dk_menu` FOREIGN KEY (`id_menu`) REFERENCES `menu` (`id_menu`);

--
-- Constraints for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  ADD CONSTRAINT `fk_dp_menu` FOREIGN KEY (`id_menu`) REFERENCES `menu` (`id_menu`),
  ADD CONSTRAINT `fk_dp_pesanan` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Constraints for table `invoice`
--
ALTER TABLE `invoice`
  ADD CONSTRAINT `fk_invoice_pesanan` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Constraints for table `keranjang`
--
ALTER TABLE `keranjang`
  ADD CONSTRAINT `fk_keranjang_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE;

--
-- Constraints for table `menu`
--
ALTER TABLE `menu`
  ADD CONSTRAINT `fk_menu_kategori` FOREIGN KEY (`id_kategori`) REFERENCES `kategori` (`id_kategori`);

--
-- Constraints for table `pemakaian_stok`
--
ALTER TABLE `pemakaian_stok`
  ADD CONSTRAINT `fk_pakai_bahan` FOREIGN KEY (`id_bahan`) REFERENCES `bahan_baku` (`id_bahan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_pakai_pesanan` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE;

--
-- Constraints for table `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD CONSTRAINT `fk_bayar_pesanan` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_bayar_user` FOREIGN KEY (`diverifikasi_oleh`) REFERENCES `users` (`id_user`) ON DELETE SET NULL;

--
-- Constraints for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD CONSTRAINT `fk_pesanan_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`);

--
-- Constraints for table `riwayat_status`
--
ALTER TABLE `riwayat_status`
  ADD CONSTRAINT `fk_riwayat_pesanan` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_riwayat_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE SET NULL;

--
-- Constraints for table `takaran_bahan`
--
ALTER TABLE `takaran_bahan`
  ADD CONSTRAINT `fk_takaran_bahan` FOREIGN KEY (`id_bahan`) REFERENCES `bahan_baku` (`id_bahan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_takaran_menu` FOREIGN KEY (`id_menu`) REFERENCES `menu` (`id_menu`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
