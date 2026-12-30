<?php
declare(strict_types=1);
// Semua data website lewat file ini: index.html -> api.php -> MySQL.
require __DIR__ . '/config.php';
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const KATEGORI = ['Nasi Kotak' => 'nasi', 'Prasmanan' => 'pras', 'Snack Box' => 'snack'];
const MINIMAL = ['nasi' => 15, 'pras' => 50, 'snack' => 15];
const LUPA_MAKS = 5; // percobaan lupa sandi yang boleh gagal
const LUPA_JEDA = 900; // detik, lama dikunci setelah itu
const JENIS_PENGELUARAN = ['Bahan Baku', 'Gaji', 'Kemasan', 'Transportasi', 'Gas & Listrik', 'Lainnya']; // sama dengan config.js
const HARI_PERSIAPAN = 2; // pemesanan minimal H-2
// Daftar pilihan harus sama dengan assets/js/core/config.js.
const LAUK = ['Ayam Bakar', 'Ayam Kremes', 'Daging Semur', 'Ikan Goreng'];
const SAYUR = ['Capcay', 'Tumis Buncis Wortel', 'Sayur Lodeh', 'Sayur Asem'];
const SNACK = ['Pastel', 'Risoles', 'Lemper', 'Arem-arem', 'Kue Lapis', 'Kue Putu', 'Bolu Mini', 'Puding'];

class Gagal extends RuntimeException {}

function out(array $data, int $code = 200): never {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function gagal(string $pesan, int $kode = 422): never { throw new Gagal($pesan, $kode); }

session_set_cookie_params(['httponly' => true, 'secure' => !empty($_SERVER['HTTPS']), 'samesite' => 'Lax']);
session_start();
if (empty($_SESSION['cm_csrf'])) $_SESSION['cm_csrf'] = bin2hex(random_bytes(32));

try { $pdo = konekDb(); }
catch (Throwable $e) { out(['ok' => false, 'message' => pesanKoneksi($e)], 500); }

$in = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($in)) $in = [];
$action = (string)($_GET['action'] ?? '');
// Tiap tab browser punya login sendiri, jadi admin dan pelanggan bisa dibuka bersamaan.
$tab = preg_replace('/[^a-z0-9]/i', '', (string)($_SERVER['HTTP_X_TAB'] ?? '')) ?: 'utama';

/* ---------- alat bantu ---------- */
function teks(string $k, int $maks, bool $wajib = true, string $nama = ''): string {
    global $in;
    $v = trim(is_scalar($in[$k] ?? '') ? (string)($in[$k] ?? '') : '');
    if ($wajib && $v === '') gagal(($nama ?: $k) . ' wajib diisi.');
    if (mb_strlen($v) > $maks) gagal(($nama ?: $k) . " maksimal $maks karakter.");
    return $v;
}
function q(string $sql, array $p = []): PDOStatement { global $pdo; $s = $pdo->prepare($sql); $s->execute($p); return $s; }
function user(): ?array {
    global $tab; static $u = false;
    if ($u === false) {
        $id = $_SESSION['cm_tabs'][$tab] ?? null;
        $u = $id ? (q('SELECT id_user, nama, email, no_telepon, role FROM users WHERE id_user = ?', [$id])->fetch() ?: null) : null;
    }
    return $u;
}
function perlu(string ...$role): array {
    $u = user();
    if (!$u) gagal('Silakan masuk terlebih dahulu.', 401);
    if (!in_array($u['role'], $role, true)) gagal('Akses tidak diizinkan.', 403);
    return $u;
}
function catat(int $id, string $status, string $catatan): void {
    q('INSERT INTO riwayat_status (id_pesanan, id_user, status, catatan) VALUES (?,?,?,?)', [$id, user()['id_user'] ?? null, $status, $catatan]);
}
function simpanGambar(string $data, string $folder): string {
    if (!preg_match('#^data:image/[a-z]+;base64,#', $data)) gagal('Pilih file gambar terlebih dahulu.');
    $isi = base64_decode(substr($data, strpos($data, ',') + 1), true);
    if ($isi === false || strlen($isi) > MAX_UPLOAD) gagal('Ukuran gambar maksimal 3 MB.');
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][(new finfo(FILEINFO_MIME_TYPE))->buffer($isi)] ?? null;
    if (!$ext) gagal('Gambar harus JPG, PNG, atau WEBP.');
    $dir = UPLOAD_DIR . '/' . $folder;
    if (!is_dir($dir) && !mkdir($dir, 0775, true)) gagal('Folder uploads tidak dapat dibuat.', 500);
    $nama = bin2hex(random_bytes(18)) . '.' . $ext;
    if (file_put_contents("$dir/$nama", $isi) === false) gagal('Gambar gagal disimpan. Periksa folder uploads.', 500);
    return "uploads/$folder/$nama";
}
/** Nasi kotak dan prasmanan: tepat 1 lauk dan 1 sayur. Snack box: minimal 3 jenis isi. */
function pilihanMenu(string $kategori): string {
    global $in;
    $pilih = array_values(array_unique(array_filter((array)($in['pilih'] ?? []), 'is_string')));
    if ($kategori === 'snack') {
        if (count($pilih) < 3 || array_diff($pilih, SNACK)) gagal('Pilih minimal 3 jenis isi snack.');
    } elseif (count($pilih) !== 2 || count(array_intersect($pilih, LAUK)) !== 1 || count(array_intersect($pilih, SAYUR)) !== 1) {
        gagal('Pilih 1 lauk dan 1 sayur.');
    }
    return implode(', ', $pilih);
}
/** Validasi data acara, dipakai keranjang dan pesanan. */
function dataAcara(): array {
    global $in;
    $m = q("SELECT m.*, k.nama_kategori FROM menu m JOIN kategori k ON k.id_kategori = m.id_kategori WHERE m.id_menu = ? AND m.status = 'tersedia'", [(int)($in['menuId'] ?? 0)])->fetch();
    if (!$m) gagal('Menu tidak tersedia.');
    $kategori = KATEGORI[$m['nama_kategori']] ?? '';
    $min = MINIMAL[$kategori] ?? 1;
    $jml = (int)($in['jml'] ?? 0);
    if ($jml < $min || $jml > 10000) gagal("Jumlah pesanan minimal $min dan maksimal 10000.");
    $tgl = teks('tgl', 10, true, 'Tanggal acara');
    $d = DateTime::createFromFormat('!Y-m-d', $tgl);
    if (!$d || $d->format('Y-m-d') !== $tgl) gagal('Tanggal acara tidak valid.');
    if ($tgl < date('Y-m-d', strtotime('+' . HARI_PERSIAPAN . ' days'))) gagal('Pemesanan minimal H-' . HARI_PERSIAPAN . ' sebelum tanggal acara. Pilih tanggal lain.');
    $jam = teks('jam', 5, true, 'Jam acara');
    if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $jam)) gagal('Jam acara tidak valid.');
    $pilih = pilihanMenu($kategori);
    return ['menu' => $m, 'jml' => $jml, 'tgl' => $tgl, 'jam' => $jam, 'lokasi' => teks('lokasi', 1000, true, 'Lokasi acara'), 'cat' => teks('cat', 1000, false, 'Catatan'), 'pilih' => $pilih];
}
function pecah(?string $s): array { return $s ? explode(', ', $s) : []; }

/** Mengambil pesanan dalam bentuk yang dipakai index.html. */
function daftarPesanan(array $u): array {
    $where = $u['role'] === 'pelanggan' ? 'WHERE o.id_user = ' . (int)$u['id_user'] : '';
    $bayar = [];
    foreach (q("SELECT p.* FROM pembayaran p JOIN pesanan o ON o.id_pesanan = p.id_pesanan $where ORDER BY p.id_pembayaran") as $p)
        $bayar[$p['id_pesanan']][$p['jenis_pembayaran']] = $p; // yang terakhir yang berlaku
    // Bukti foto pengiriman dan konfirmasi pelanggan dicatat di riwayat_status.
    $antar = [];
    foreach (q("SELECT r.id_pesanan, r.status, r.catatan, r.waktu FROM riwayat_status r JOIN pesanan o ON o.id_pesanan = r.id_pesanan $where " . ($where ? 'AND' : 'WHERE') . " r.status IN ('bukti_pengiriman','diterima_pelanggan') ORDER BY r.id_riwayat") as $r)
        $antar[$r['id_pesanan']][$r['status']] = $r; // foto terakhir yang berlaku
    // Pelacakan pesanan: semua perubahan status beserta waktunya, hanya untuk pelanggan.
    $lacak = [];
    if ($u['role'] === 'pelanggan') foreach (q("SELECT r.id_pesanan, r.status, r.waktu FROM riwayat_status r JOIN pesanan o ON o.id_pesanan = r.id_pesanan $where ORDER BY r.id_riwayat") as $r)
        $lacak[$r['id_pesanan']][] = ['status' => $r['status'], 'waktu' => substr((string)$r['waktu'], 0, 16)];
    $hasil = [];
    foreach (q("SELECT o.*, d.id_menu, d.nama_menu_snapshot, d.pilihan, d.jumlah, d.harga_satuan,
            EXISTS(SELECT 1 FROM riwayat_status r WHERE r.id_pesanan = o.id_pesanan AND r.status = 'dapur_selesai') arsip
        FROM pesanan o JOIN detail_pesanan d ON d.id_detail_pesanan = (SELECT MIN(x.id_detail_pesanan) FROM detail_pesanan x WHERE x.id_pesanan = o.id_pesanan)
        $where ORDER BY o.id_pesanan") as $o) {
        $s = $o['status_pesanan'];
        $r = [
            'id' => $o['kode_pesanan'], 'uid' => (int)$o['id_user'], 'menuId' => (int)$o['id_menu'], 'nama' => $o['nama_menu_snapshot'],
            'harga' => (float)$o['harga_satuan'], 'jml' => (int)$o['jumlah'], 'tgl' => $o['tanggal_pengiriman'], 'jam' => substr($o['waktu_pengiriman'], 0, 5),
            'lokasi' => $o['alamat_pengiriman'], 'cat' => (string)$o['catatan'], 'pilih' => pecah($o['pilihan']), 'dibuat' => str_replace(' ', 'T', $o['tanggal_pesanan']),
            'status' => ['menunggu_dp' => 'Menunggu', 'menunggu_konfirmasi' => 'Menunggu', 'selesai' => 'Selesai', 'dibatalkan' => 'Dibatalkan'][$s] ?? 'Diproses',
            'kirim' => ['dalam_pengiriman' => 'Dalam Pengiriman', 'selesai' => 'Selesai'][$s] ?? 'Menunggu',
            'dapur' => ['sedang_diproses' => 'Diproses', 'dimasak' => 'Dimasak', 'siap' => $o['arsip'] ? 'Selesai' : 'Siap', 'dalam_pengiriman' => 'Selesai', 'selesai' => 'Selesai'][$s] ?? 'Antri',
        ];
        if ($u['role'] !== 'dapur') foreach (['DP' => 'dp', 'PELUNASAN' => 'pelunasan'] as $jenis => $k) {
            $p = $bayar[$o['id_pesanan']][$jenis] ?? null;
            $r[$k . 'Bukti'] = $p['bukti_pembayaran'] ?? null;
            $r[$k . 'Terverifikasi'] = ($p['status_pembayaran'] ?? '') === 'diterima';
            $r[$k . 'Ditolak'] = ($p['status_pembayaran'] ?? '') === 'ditolak';
            $r[$k . 'Alasan'] = $p['alasan_penolakan'] ?? null;
        }
        $r['bukti'] = $r['dpBukti'] ?? null;
        $r['kirimBukti'] = $antar[$o['id_pesanan']]['bukti_pengiriman']['catatan'] ?? null;
        $r['kirimWaktu'] = substr($antar[$o['id_pesanan']]['bukti_pengiriman']['waktu'] ?? '', 0, 16);
        $r['diterima'] = substr($antar[$o['id_pesanan']]['diterima_pelanggan']['waktu'] ?? '', 0, 16);
        if ($u['role'] === 'pelanggan') $r['lacak'] = $lacak[$o['id_pesanan']] ?? [];
        $r['lewatBatas'] = date('Y-m-d') > batasPelunasan($o['tanggal_pengiriman']);
        $r['batasPelunasan'] = batasPelunasan($o['tanggal_pengiriman']);
        if (in_array($u['role'], ['admin', 'dapur'], true)) $r += rincianBahan((int)$o['id_pesanan'], $s);
        $hasil[] = $r;
    }
    return $hasil;
}
/** Tabel pengeluaran dibuat otomatis saat pertama dipakai, jadi tidak perlu import SQL lagi. */
function siapkanTabelPengeluaran(): void {
    q('CREATE TABLE IF NOT EXISTS `pengeluaran` (
  `id_pengeluaran` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `tanggal` date NOT NULL,
  `jenis` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT \'\',
  `keterangan` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `jumlah` decimal(14,2) NOT NULL,
  `id_user` bigint UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_pengeluaran`),
  KEY `idx_pengeluaran_tanggal` (`tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
}
function daftarPengeluaran(): array {
    try { $baris = q('SELECT * FROM pengeluaran ORDER BY tanggal DESC, id_pengeluaran DESC')->fetchAll(); }
    catch (PDOException $e) { if (($e->errorInfo[1] ?? 0) === 1146) return []; throw $e; } // tabelnya belum dibuat
    return array_map(fn($x) => ['id' => (int)$x['id_pengeluaran'], 'tgl' => $x['tanggal'], 'jenis' => $x['jenis'], 'nama' => (string)($x['nama'] ?? ''), 'ket' => $x['keterangan'], 'jml' => (float)$x['jumlah']], $baris);
}
/** Tabel untuk takaran bahan dan catatan pemakaian stok, dibuat otomatis seperti tabel pengeluaran. */
function siapkanTabelStok(): void {
    q("CREATE TABLE IF NOT EXISTS `takaran_bahan` (
  `id_takaran` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_menu` bigint UNSIGNED NOT NULL,
  `id_bahan` bigint UNSIGNED NOT NULL,
  `pilihan` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `jumlah` decimal(12,4) NOT NULL,
  PRIMARY KEY (`id_takaran`),
  UNIQUE KEY `uq_takaran` (`id_menu`,`id_bahan`,`pilihan`),
  CONSTRAINT `fk_takaran_menu` FOREIGN KEY (`id_menu`) REFERENCES `menu` (`id_menu`) ON DELETE CASCADE,
  CONSTRAINT `fk_takaran_bahan` FOREIGN KEY (`id_bahan`) REFERENCES `bahan_baku` (`id_bahan`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    q('CREATE TABLE IF NOT EXISTS `pemakaian_stok` (
  `id_pesanan` bigint UNSIGNED NOT NULL,
  `id_bahan` bigint UNSIGNED NOT NULL,
  `jumlah` decimal(12,2) NOT NULL,
  `waktu` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_pesanan`,`id_bahan`),
  CONSTRAINT `fk_pakai_pesanan` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE,
  CONSTRAINT `fk_pakai_bahan` FOREIGN KEY (`id_bahan`) REFERENCES `bahan_baku` (`id_bahan`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
}
function daftarTakaran(): array {
    try { $baris = q('SELECT * FROM takaran_bahan ORDER BY id_menu, pilihan, id_takaran')->fetchAll(); }
    catch (PDOException $e) { if (($e->errorInfo[1] ?? 0) === 1146) return []; throw $e; } // tabelnya belum dibuat
    return array_map(fn($x) => ['id' => (int)$x['id_takaran'], 'menuId' => (int)$x['id_menu'], 'bahanId' => (int)$x['id_bahan'], 'pilih' => $x['pilihan'], 'jml' => (float)$x['jumlah']], $baris);
}
/** Pelunasan paling lambat H-1, yaitu sehari sebelum tanggal acara. */
function batasPelunasan(string $tglAcara): string { return date('Y-m-d', strtotime($tglAcara . ' -1 day')); }
/** Menghitung bahan seluruh paket dalam satu pesanan. Bahan yang sama dijumlahkan.
 *  Hasil: [id_bahan => jumlah] dan daftar menu/pilihan yang belum punya takaran. */
function hitungKebutuhan(int $id): array {
    $butuh = []; $belum = [];
    foreach (q('SELECT id_menu, nama_menu_snapshot, pilihan, jumlah FROM detail_pesanan WHERE id_pesanan = ?', [$id])->fetchAll() as $d) {
        $pilih = pecah($d['pilihan']); $ada = []; $jumlahBaris = 0;
        foreach (q('SELECT id_bahan, pilihan, jumlah FROM takaran_bahan WHERE id_menu = ?', [$d['id_menu']])->fetchAll() as $t) {
            if ($t['pilihan'] !== '' && !in_array($t['pilihan'], $pilih, true)) continue;
            $jumlahBaris++; $ada[$t['pilihan']] = true;
            $butuh[$t['id_bahan']] = ($butuh[$t['id_bahan']] ?? 0) + (float)$t['jumlah'] * (int)$d['jumlah'];
        }
        if (!$jumlahBaris) $belum[] = $d['nama_menu_snapshot'];
        else foreach ($pilih as $p) if (!isset($ada[$p])) $belum[] = $p;
    }
    ksort($butuh); // urutan kunci yang sama mencegah saling tunggu
    foreach ($butuh as $bahan => $jml) $butuh[$bahan] = ceil(round($jml * 100, 4)) / 100; // stok disimpan 2 angka desimal
    return [$butuh, array_values(array_unique($belum))];
}
/** Daftar bahan sebuah pesanan untuk halaman Admin dan Dapur. */
function rincianBahan(int $id, string $status): array {
    static $stok = null;
    try {
        $stok ??= array_column(q('SELECT * FROM bahan_baku')->fetchAll(), null, 'id_bahan');
        $pakai = q('SELECT id_bahan, jumlah FROM pemakaian_stok WHERE id_pesanan = ?', [$id])->fetchAll(PDO::FETCH_KEY_PAIR);
        [$butuh, $belum] = hitungKebutuhan($id);
    } catch (PDOException $e) { if (($e->errorInfo[1] ?? 0) === 1146) return ['bahan' => [], 'belumTakaran' => [], 'dipotong' => false]; throw $e; }
    $menunggu = in_array($status, ['menunggu_dp', 'menunggu_konfirmasi'], true);
    if ($status === 'dibatalkan') $butuh = [];
    if ($pakai) { $butuh = $pakai; } // yang benar-benar dipotong saat konfirmasi
    $daftar = [];
    foreach ($butuh as $bahan => $jml) {
        $b = $stok[$bahan] ?? null;
        if (!$b) continue;
        $ada = (float)$b['jumlah_stok'];
        $ket = $pakai ? 'Sudah dipotong' : (!$menunggu ? 'Belum dipotong' : (round($ada - (float)$jml, 2) >= 0 ? 'Cukup' : 'Kurang'));
        $daftar[] = ['n' => $b['nama_bahan'], 'u' => $b['satuan'], 'perlu' => (float)$jml, 'ada' => $ada, 'ket' => $ket];
    }
    return ['bahan' => $daftar, 'belumTakaran' => $belum, 'dipotong' => (bool)$pakai];
}
/** Mengurangi stok satu kali per pesanan. Mengembalikan false kalau menunya belum punya takaran. */
function kurangiStok(int $id): bool {
    if (q('SELECT 1 FROM pemakaian_stok WHERE id_pesanan = ? LIMIT 1', [$id])->fetch()) return true; // sudah pernah dikurangi
    [$butuh] = hitungKebutuhan($id);
    if (!$butuh) return false;
    $kurang = [];
    foreach ($butuh as $bahan => $jml) {
        $b = q('SELECT nama_bahan, jumlah_stok, satuan FROM bahan_baku WHERE id_bahan = ? FOR UPDATE', [$bahan])->fetch();
        if (round((float)$b['jumlah_stok'] - $jml, 2) < 0) $kurang[] = $b['nama_bahan'] . ' (perlu ' . $jml . ', ada ' . (float)$b['jumlah_stok'] . ' ' . $b['satuan'] . ')';
    }
    if ($kurang) gagal('Stok tidak cukup: ' . implode('; ', $kurang) . '. Tambah stok dulu.');
    foreach ($butuh as $bahan => $jml) {
        q('UPDATE bahan_baku SET jumlah_stok = jumlah_stok - ? WHERE id_bahan = ?', [$jml, $bahan]);
        q('INSERT INTO pemakaian_stok (id_pesanan, id_bahan, jumlah) VALUES (?,?,?)', [$id, $bahan, $jml]);
    }
    return true;
}
/** Mengembalikan stok pesanan yang dibatalkan. Catatannya dihapus supaya tidak kembali dua kali. */
function kembalikanStok(int $id): void {
    try { $pakai = q('SELECT id_bahan, jumlah FROM pemakaian_stok WHERE id_pesanan = ? FOR UPDATE', [$id])->fetchAll(); }
    catch (PDOException $e) { if (($e->errorInfo[1] ?? 0) === 1146) return; throw $e; }
    foreach ($pakai as $p) q('UPDATE bahan_baku SET jumlah_stok = jumlah_stok + ? WHERE id_bahan = ?', [$p['jumlah'], $p['id_bahan']]);
    q('DELETE FROM pemakaian_stok WHERE id_pesanan = ?', [$id]);
}
/** Semua data yang boleh dilihat role yang sedang login. */
function semuaData(): array {
    $u = user(); $role = $u['role'] ?? '';
    $d = ['ok' => true, 'csrf' => $_SESSION['cm_csrf'], 'user' => $u ? ['id' => (int)$u['id_user'], 'nama' => $u['nama'], 'email' => $u['email'], 'telp' => (string)$u['no_telepon'], 'role' => $u['role']] : null,
        'menu' => [], 'orders' => [], 'users' => [], 'stok' => [], 'alamat' => [], 'troli' => [], 'pengeluaran' => [], 'takaran' => []];
    foreach (q('SELECT m.*, k.nama_kategori FROM menu m JOIN kategori k ON k.id_kategori = m.id_kategori ' . ($role === 'admin' ? '' : "WHERE m.status = 'tersedia' ") . 'ORDER BY m.id_kategori, m.id_menu') as $m) {
        $kat = KATEGORI[$m['nama_kategori']] ?? null;
        if (!$kat) continue;
        $d['menu'][] = ['id' => (int)$m['id_menu'], 'kat' => $kat, 'nama' => $m['nama_menu'], 'desk' => (string)$m['deskripsi'], 'harga' => (float)$m['harga'], 'min' => MINIMAL[$kat],
            'aktif' => $m['status'] === 'tersedia', 'foto' => str_starts_with((string)$m['foto'], 'uploads/') ? $m['foto'] : null];
    }
    if (!$u) return $d;
    $d['orders'] = daftarPesanan($u);
    if ($role === 'pelanggan') {
        $d['users'] = [$d['user']];
        foreach (q('SELECT * FROM alamat_pelanggan WHERE id_user = ? ORDER BY id_alamat', [$u['id_user']]) as $a)
            $d['alamat'][] = ['id' => (int)$a['id_alamat'], 'label' => $a['label'], 'nama' => $a['nama_penerima'], 'telp' => $a['no_telepon'], 'alamat' => $a['alamat'], 'catatan' => $a['catatan'], 'utama' => (bool)$a['utama']];
        foreach (q('SELECT d.*, m.nama_menu, m.harga FROM detail_keranjang d JOIN keranjang k ON k.id_keranjang = d.id_keranjang JOIN menu m ON m.id_menu = d.id_menu WHERE k.id_user = ? ORDER BY d.id_detail_keranjang', [$u['id_user']]) as $t)
            $d['troli'][] = ['id' => (int)$t['id_detail_keranjang'], 'menuId' => (int)$t['id_menu'], 'nama' => $t['nama_menu'], 'harga' => (float)$t['harga'], 'jml' => (int)$t['jumlah'], 'tgl' => (string)$t['tanggal_acara'], 'jam' => substr((string)$t['jam_acara'], 0, 5), 'lokasi' => (string)$t['lokasi'], 'cat' => (string)$t['catatan'], 'pilih' => pecah($t['pilihan'])];
    } else {
        foreach (q('SELECT * FROM bahan_baku ORDER BY id_bahan') as $b)
            $d['stok'][] = ['id' => (int)$b['id_bahan'], 'n' => $b['nama_bahan'], 's' => (float)$b['jumlah_stok'], 'u' => $b['satuan'], 'min' => (float)$b['batas_minimum']];
        if ($role !== 'dapur') {
            $d['pengeluaran'] = daftarPengeluaran(); // Admin mencatat, Owner hanya melihat
            if ($role === 'admin') $d['takaran'] = daftarTakaran();
            // Alamat dan tanggal daftar hanya dikirim ke Admin, untuk halaman Pelanggan.
            $alamat = [];
            if ($role === 'admin') foreach (q('SELECT id_user, label, alamat, catatan FROM alamat_pelanggan ORDER BY utama DESC, id_alamat') as $a)
                $alamat[$a['id_user']][] = ['label' => $a['label'], 'alamat' => $a['alamat'], 'catatan' => (string)$a['catatan']];
            foreach (q("SELECT * FROM users WHERE role = 'pelanggan' ORDER BY id_user") as $x) {
                $p = ['id' => (int)$x['id_user'], 'nama' => $x['nama'], 'email' => $x['email'], 'telp' => (string)$x['no_telepon'], 'role' => 'pelanggan'];
                if ($role === 'admin') $p += ['alamat' => $alamat[$x['id_user']] ?? [], 'daftar' => substr((string)($x['created_at'] ?? ''), 0, 10)];
                $d['users'][] = $p;
            }
        }
    }
    return $d;
}
function pesananKode(): array {
    global $in;
    $o = q('SELECT * FROM pesanan WHERE kode_pesanan = ? FOR UPDATE', [(string)($in['id'] ?? '')])->fetch();
    if (!$o) gagal('Pesanan tidak ditemukan.', 404);
    return $o;
}
function tambahPembayaran(int $id, string $jenis, float $jumlah, string $bukti): void {
    q("INSERT INTO pembayaran (id_pesanan, jenis_pembayaran, metode_pembayaran, jumlah_bayar, tanggal_upload, bukti_pembayaran, status_pembayaran) VALUES (?,?,'QRIS',?,NOW(),?,'menunggu_verifikasi')", [$id, $jenis, $jumlah, $bukti]);
}
function ubahStatus(int $id, string $status, string $catatan): void {
    q('UPDATE pesanan SET status_pesanan = ? WHERE id_pesanan = ?', [$status, $id]);
    if ($status === 'dibatalkan') kembalikanStok($id);
    catat($id, $status, $catatan);
}
/** Terima / tolak pembayaran yang masih menunggu verifikasi. */
function putuskanBayar(int $id, string $jenis, bool $setuju, ?string $alasan): void {
    $n = q("UPDATE pembayaran SET status_pembayaran = ?, alasan_penolakan = ?, diverifikasi_oleh = ?, tanggal_verifikasi = NOW() WHERE id_pesanan = ? AND jenis_pembayaran = ? AND status_pembayaran = 'menunggu_verifikasi'",
        [$setuju ? 'diterima' : 'ditolak', $setuju ? null : $alasan, user()['id_user'], $id, $jenis])->rowCount();
    if (!$n) gagal('Tidak ada bukti pembayaran yang menunggu verifikasi.');
}
/** +62 812-3456, 62812 3456, dan 0812 3456 dianggap nomor yang sama. */
function nomorPolos(string $telp): string { return (string)preg_replace('/^(62)?0*/', '', (string)preg_replace('/\D/', '', $telp)); }
/** Catatan percobaan lupa sandi yang gagal per email, disimpan di folder sementara server. */
function berkasPercobaan(string $email): string { return sys_get_temp_dir() . '/cm_lupa_' . hash('sha256', __DIR__ . $email); }
function percobaanGagal(string $email): array {
    $isi = json_decode((string)@file_get_contents(berkasPercobaan($email)), true);
    return array_values(array_filter(is_array($isi) ? $isi : [], fn($waktu) => $waktu > time() - LUPA_JEDA));
}
function idKeranjang(int $user): int {
    q('INSERT IGNORE INTO keranjang (id_user) VALUES (?)', [$user]);
    return (int)q('SELECT id_keranjang FROM keranjang WHERE id_user = ?', [$user])->fetchColumn();
}

/* ---------- aksi ---------- */
$fotoBaru = null;
try {
    if ($action === 'data') out(semuaData());
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') gagal('Metode tidak valid.', 405);
    if (!hash_equals($_SESSION['cm_csrf'], (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) gagal('Token keamanan tidak valid. Muat ulang halaman.', 419);
    if ($action === 'pengeluaran_tambah') { perlu('admin'); siapkanTabelPengeluaran(); } // harus sebelum transaksi
    if (in_array($action, ['putuskan', 'takaran_simpan', 'takaran_hapus'], true)) { perlu('admin'); siapkanTabelStok(); } // harus sebelum transaksi
    $pdo->beginTransaction();
    $hasil = [];
    switch ($action) {
        /* akun */
        case 'register':
            $nama = teks('nama', 100, true, 'Nama'); $email = strtolower(teks('email', 254, true, 'Email')); $telp = teks('telp', 20, true, 'No. telepon');
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) gagal('Email tidak valid.');
            if (strlen((string)($in['password'] ?? '')) < 8) gagal('Kata sandi minimal 8 karakter.');
            if (q('SELECT 1 FROM users WHERE email = ?', [$email])->fetch()) gagal('Email sudah terdaftar. Silakan masuk.');
            q("INSERT INTO users (nama, email, password, no_telepon, role) VALUES (?,?,?,?,'pelanggan')", [$nama, $email, password_hash($in['password'], PASSWORD_DEFAULT), $telp]);
            break;
        case 'login':
            $u = q('SELECT id_user, password FROM users WHERE email = ?', [strtolower(teks('email', 254, true, 'Email'))])->fetch();
            if (!$u || !password_verify((string)($in['password'] ?? ''), $u['password'])) gagal('Email atau kata sandi salah.', 401);
            session_regenerate_id(true);
            $_SESSION['cm_tabs'][$tab] = (int)$u['id_user'];
            break;
        case 'logout':
            unset($_SESSION['cm_tabs'][$tab]);
            break;
        case 'lupa_sandi': // pelanggan membuat sandi baru; email dan nomor WhatsApp harus cocok dengan data akun
            $email = strtolower(teks('email', 254, true, 'Email')); $telp = nomorPolos(teks('telp', 30, true, 'No. WhatsApp'));
            $baru = is_string($in['baru'] ?? null) ? $in['baru'] : '';
            if (strlen($baru) < 8) gagal('Kata sandi minimal 8 karakter.');
            $salah = percobaanGagal($email);
            if (count($salah) >= LUPA_MAKS) gagal('Terlalu banyak percobaan. Coba lagi 15 menit lagi atau hubungi Admin.', 429);
            $u = q("SELECT id_user, no_telepon FROM users WHERE email = ? AND role = 'pelanggan'", [$email])->fetch();
            if (!$u || strlen($telp) < 7 || !hash_equals(nomorPolos((string)$u['no_telepon']), $telp)) {
                file_put_contents(berkasPercobaan($email), json_encode([...$salah, time()]), LOCK_EX);
                gagal('Email dan nomor WhatsApp tidak cocok dengan data akun.');
            }
            q('UPDATE users SET password = ? WHERE id_user = ?', [password_hash($baru, PASSWORD_DEFAULT), $u['id_user']]);
            @unlink(berkasPercobaan($email));
            break;
        case 'ganti_sandi': // pelanggan mengganti kata sandinya sendiri
            $u = perlu('pelanggan'); $baru = is_string($in['baru'] ?? null) ? $in['baru'] : '';
            $lama = is_string($in['lama'] ?? null) ? $in['lama'] : '';
            if (!password_verify($lama, (string)q('SELECT password FROM users WHERE id_user = ?', [$u['id_user']])->fetchColumn())) gagal('Kata sandi lama salah.');
            if (strlen($baru) < 8) gagal('Kata sandi minimal 8 karakter.');
            if ($baru === $lama) gagal('Kata sandi baru harus berbeda dari yang lama.');
            q('UPDATE users SET password = ? WHERE id_user = ?', [password_hash($baru, PASSWORD_DEFAULT), $u['id_user']]);
            break;

        /* keranjang */
        case 'troli_tambah':
            $u = perlu('pelanggan'); $a = dataAcara();
            q('INSERT INTO detail_keranjang (id_keranjang, id_menu, jumlah, subtotal, tanggal_acara, jam_acara, lokasi, catatan, pilihan) VALUES (?,?,?,?,?,?,?,?,?)',
                [idKeranjang((int)$u['id_user']), $a['menu']['id_menu'], $a['jml'], $a['menu']['harga'] * $a['jml'], $a['tgl'], $a['jam'], $a['lokasi'], $a['cat'], $a['pilih']]);
            break;
        case 'troli_hapus':
            $u = perlu('pelanggan');
            q('DELETE d FROM detail_keranjang d JOIN keranjang k ON k.id_keranjang = d.id_keranjang WHERE d.id_detail_keranjang = ? AND k.id_user = ?', [(int)($in['id'] ?? 0), $u['id_user']]);
            break;

        /* pesanan & pembayaran */
        case 'pesan':
            $u = perlu('pelanggan'); $a = dataAcara();
            $total = $a['menu']['harga'] * $a['jml']; $dp = ceil($total / 2);
            $fotoBaru = simpanGambar((string)($in['bukti'] ?? ''), 'bukti');
            q("INSERT INTO pesanan (kode_pesanan, id_user, tanggal_pesanan, tanggal_pengiriman, waktu_pengiriman, nama_penerima, no_telepon_penerima, alamat_pengiriman, catatan, metode_pemesanan, subtotal_produk, total_harga, persentase_dp, nominal_dp, status_pesanan) VALUES (?,?,NOW(),?,?,?,?,?,?,'Website',?,?,50,?,'menunggu_konfirmasi')",
                ['TMP-' . bin2hex(random_bytes(8)), $u['id_user'], $a['tgl'], $a['jam'], $u['nama'], (string)$u['no_telepon'], $a['lokasi'], $a['cat'], $total, $total, $dp]);
            $id = (int)$pdo->lastInsertId(); $no = str_pad((string)$id, 4, '0', STR_PAD_LEFT);
            q('UPDATE pesanan SET kode_pesanan = ? WHERE id_pesanan = ?', ["ORD-$no", $id]);
            q('INSERT INTO detail_pesanan (id_pesanan, id_menu, nama_menu_snapshot, pilihan, jumlah, harga_satuan, subtotal) VALUES (?,?,?,?,?,?,?)', [$id, $a['menu']['id_menu'], $a['menu']['nama_menu'], $a['pilih'], $a['jml'], $a['menu']['harga'], $total]);
            q('INSERT INTO invoice (id_pesanan, nomor_invoice, tanggal_invoice, total_tagihan) VALUES (?,?,NOW(),?)', [$id, 'INV-CM-' . date('Y') . "-$no", $total]);
            tambahPembayaran($id, 'DP', $dp, $fotoBaru);
            catat($id, 'menunggu_konfirmasi', 'Pesanan dibuat dan bukti DP diunggah.');
            if (!empty($in['troliId'])) q('DELETE d FROM detail_keranjang d JOIN keranjang k ON k.id_keranjang = d.id_keranjang WHERE d.id_detail_keranjang = ? AND k.id_user = ?', [(int)$in['troliId'], $u['id_user']]);
            $hasil = ['id' => "ORD-$no"];
            break;
        case 'bayar': // unggah ulang DP yang ditolak, atau pelunasan
            $u = perlu('pelanggan'); $o = pesananKode();
            if ((int)$o['id_user'] !== (int)$u['id_user']) gagal('Pesanan tidak ditemukan.', 404);
            if ($o['status_pesanan'] === 'dibatalkan') gagal('Pesanan ini sudah dibatalkan.');
            $jenis = ($in['jenis'] ?? '') === 'pelunasan' ? 'PELUNASAN' : 'DP';
            $aktif = q("SELECT jenis_pembayaran, status_pembayaran FROM pembayaran WHERE id_pesanan = ? AND status_pembayaran IN ('menunggu_verifikasi','diterima')", [$o['id_pesanan']])->fetchAll(PDO::FETCH_KEY_PAIR);
            if (isset($aktif[$jenis])) gagal('Bukti pembayaran ini sudah dikirim.');
            if ($jenis === 'PELUNASAN' && ($aktif['DP'] ?? '') !== 'diterima') gagal('Pelunasan bisa dilakukan setelah DP diverifikasi Admin.');
            if ($jenis === 'PELUNASAN' && date('Y-m-d') > batasPelunasan($o['tanggal_pengiriman'])) gagal('Batas pelunasan (H-1, ' . date('d-m-Y', strtotime(batasPelunasan($o['tanggal_pengiriman']))) . ') sudah lewat. Silakan hubungi Admin.');
            $fotoBaru = simpanGambar((string)($in['bukti'] ?? ''), 'bukti');
            tambahPembayaran((int)$o['id_pesanan'], $jenis, $jenis === 'DP' ? (float)$o['nominal_dp'] : $o['total_harga'] - $o['nominal_dp'], $fotoBaru);
            if ($jenis === 'DP') ubahStatus((int)$o['id_pesanan'], 'menunggu_konfirmasi', 'Bukti DP diunggah ulang.');
            else catat((int)$o['id_pesanan'], 'pelunasan_diunggah', 'Bukti pelunasan diunggah.');
            break;
        case 'verifikasi':
            perlu('admin'); $o = pesananKode(); $id = (int)$o['id_pesanan'];
            if ($o['status_pesanan'] === 'dibatalkan') gagal('Pesanan ini sudah dibatalkan.');
            $jenis = ($in['jenis'] ?? '') === 'pelunasan' ? 'PELUNASAN' : 'DP'; $setuju = !empty($in['setuju']);
            putuskanBayar($id, $jenis, $setuju, $setuju ? null : teks('alasan', 500, true, 'Alasan penolakan'));
            // DP diterima tidak mengubah status pesanan. Yang mengonfirmasi pesanan hanya aksi 'putuskan'.
            if ($jenis === 'DP' && $setuju) catat($id, 'dp_diterima', 'DP diterima, menunggu konfirmasi pesanan.');
            elseif ($jenis === 'DP') ubahStatus($id, 'menunggu_dp', 'Bukti DP ditolak.');
            else catat($id, $setuju ? 'pelunasan_diterima' : 'pelunasan_ditolak', $setuju ? 'Pelunasan diterima.' : 'Bukti pelunasan ditolak.');
            break;
        case 'putuskan': // tombol Konfirmasi / Tolak Pesanan
            perlu('admin'); $o = pesananKode(); $id = (int)$o['id_pesanan'];
            if (!in_array($o['status_pesanan'], ['menunggu_dp', 'menunggu_konfirmasi'], true)) gagal('Pesanan ini sudah dikonfirmasi atau ditolak dan tidak dapat diubah lagi.');
            $dp = q("SELECT status_pembayaran FROM pembayaran WHERE id_pesanan = ? AND jenis_pembayaran = 'DP' ORDER BY id_pembayaran DESC LIMIT 1", [$id])->fetchColumn();
            if (!empty($in['setuju'])) {
                if ($dp !== 'diterima') gagal('Verifikasi bukti DP dulu sebelum mengonfirmasi pesanan.');
                if (!kurangiStok($id)) $hasil = ['message' => 'Pesanan dikonfirmasi. Stok tidak berkurang karena takaran bahan menu ini belum diisi.'];
                elseif ($belum = hitungKebutuhan($id)[1]) $hasil = ['message' => 'Pesanan dikonfirmasi. Takaran belum diisi untuk: ' . implode(', ', $belum) . '.'];
                ubahStatus($id, 'antrian_dapur', 'Pesanan dikonfirmasi, masuk antrian dapur.');
            } else {
                if ($dp === 'menunggu_verifikasi') putuskanBayar($id, 'DP', false, 'Pesanan ditolak Admin.');
                ubahStatus($id, 'dibatalkan', 'Pesanan ditolak Admin.');
            }
            break;
        case 'dapur':
            perlu('dapur'); $o = pesananKode(); $id = (int)$o['id_pesanan'];
            $langkah = ($in['status'] ?? '') . '<' . $o['status_pesanan'];
            if ($langkah === 'Diproses<antrian_dapur') ubahStatus($id, 'sedang_diproses', 'Mulai diproses.');
            elseif ($langkah === 'Dimasak<sedang_diproses') ubahStatus($id, 'dimasak', 'Mulai dimasak.');
            elseif ($langkah === 'Siap<dimasak') ubahStatus($id, 'siap', 'Pesanan siap dikirim.');
            elseif ($langkah === 'Selesai<siap') catat($id, 'dapur_selesai', 'Dipindahkan ke riwayat dapur.');
            else gagal('Alur status tidak sesuai. Muat ulang halaman.');
            break;
        case 'kirim': // yang menyelesaikan pesanan hanya pelanggan, lewat aksi 'diterima'
            perlu('admin'); $o = pesananKode();
            if ($o['status_pesanan'] === 'siap') {
                if (!q("SELECT 1 FROM pembayaran WHERE id_pesanan = ? AND jenis_pembayaran = 'PELUNASAN' AND status_pembayaran = 'diterima'", [$o['id_pesanan']])->fetch()) gagal('Pesanan belum lunas. Verifikasi pelunasan dulu sebelum mengirim.');
                ubahStatus((int)$o['id_pesanan'], 'dalam_pengiriman', 'Pesanan dikirim.');
            }
            elseif ($o['status_pesanan'] === 'dalam_pengiriman') gagal('Pesanan sudah dikirim. Tunggu konfirmasi dari pelanggan.');
            else gagal('Pesanan belum ditandai siap oleh dapur.');
            break;

        case 'bukti_kirim': // foto dari kurir setelah pesanan diantar
            perlu('admin'); $o = pesananKode();
            if (!in_array($o['status_pesanan'], ['dalam_pengiriman', 'selesai'], true)) gagal('Pesanan belum dikirim.');
            $fotoBaru = simpanGambar((string)($in['foto'] ?? ''), 'pengiriman');
            catat((int)$o['id_pesanan'], 'bukti_pengiriman', $fotoBaru);
            break;
        case 'diterima': // tombol Pesanan Diterima milik pelanggan
            $u = perlu('pelanggan'); $o = pesananKode(); $id = (int)$o['id_pesanan'];
            if ((int)$o['id_user'] !== (int)$u['id_user']) gagal('Pesanan tidak ditemukan.', 404);
            if (!in_array($o['status_pesanan'], ['dalam_pengiriman', 'selesai'], true)) gagal('Pesanan belum dikirim.');
            if (q("SELECT 1 FROM riwayat_status WHERE id_pesanan = ? AND status = 'diterima_pelanggan'", [$id])->fetch()) gagal('Pesanan ini sudah dikonfirmasi diterima.');
            catat($id, 'diterima_pelanggan', 'Pelanggan mengonfirmasi pesanan sudah diterima.');
            if ($o['status_pesanan'] === 'dalam_pengiriman') ubahStatus($id, 'selesai', 'Pesanan diterima pelanggan.');
            break;

        /* admin: menu */
        case 'menu_simpan':
            perlu('admin'); $id = (int)($in['id'] ?? 0); $nama = teks('nama', 150, true, 'Nama menu'); $harga = (float)($in['harga'] ?? 0);
            if ($harga <= 0 || $harga > 99999999) gagal('Harga tidak valid.');
            $kat = q('SELECT id_kategori FROM kategori WHERE nama_kategori = ?', [(string)array_search($in['kat'] ?? '', KATEGORI, true)])->fetchColumn();
            if (!$kat) gagal('Kategori tidak ditemukan.');
            if (!empty($in['foto'])) $fotoBaru = simpanGambar((string)$in['foto'], 'menu');
            $isi = [$kat, $nama, teks('desk', 5000, false, 'Deskripsi'), $harga, !empty($in['aktif']) ? 'tersedia' : 'nonaktif'];
            if ($id) q('UPDATE menu SET id_kategori = ?, nama_menu = ?, deskripsi = ?, harga = ?, status = ?, foto = COALESCE(?, foto) WHERE id_menu = ?', [...$isi, $fotoBaru, $id]);
            else q('INSERT INTO menu (id_kategori, nama_menu, deskripsi, harga, status, foto, stok) VALUES (?,?,?,?,?,?,100)', [...$isi, $fotoBaru]);
            break;
        case 'menu_aktif':
            perlu('admin');
            q('UPDATE menu SET status = ? WHERE id_menu = ?', [!empty($in['aktif']) ? 'tersedia' : 'nonaktif', (int)($in['id'] ?? 0)]);
            break;
        case 'menu_hapus':
            perlu('admin'); $id = (int)($in['id'] ?? 0);
            if (q('SELECT 1 FROM detail_pesanan WHERE id_menu = ? LIMIT 1', [$id])->fetch()) {
                q("UPDATE menu SET status = 'nonaktif' WHERE id_menu = ?", [$id]);
                $hasil = ['message' => 'Menu pernah dipesan, jadi dinonaktifkan agar riwayat tetap ada.'];
            } else {
                q('DELETE FROM detail_keranjang WHERE id_menu = ?', [$id]);
                q('DELETE FROM menu WHERE id_menu = ?', [$id]);
                $hasil = ['message' => 'Menu dihapus.'];
            }
            break;

        /* admin: stok & pelanggan */
        case 'stok_tambah':
            perlu('admin');
            q('INSERT INTO bahan_baku (nama_bahan, jumlah_stok, satuan, batas_minimum) VALUES (?,?,?,?)', [teks('n', 120, true, 'Nama bahan'), max(0, (float)($in['s'] ?? 0)), teks('u', 30, true, 'Satuan'), max(0, (float)($in['min'] ?? 0))]);
            break;
        case 'stok_ubah':
            perlu('admin');
            q('UPDATE bahan_baku SET jumlah_stok = ? WHERE id_bahan = ?', [max(0, (float)($in['s'] ?? 0)), (int)($in['id'] ?? 0)]);
            break;
        case 'stok_minimum':
            perlu('admin');
            q('UPDATE bahan_baku SET batas_minimum = ? WHERE id_bahan = ?', [max(0, (float)($in['min'] ?? 0)), (int)($in['id'] ?? 0)]);
            break;
        case 'stok_hapus':
            perlu('admin');
            q('DELETE FROM bahan_baku WHERE id_bahan = ?', [(int)($in['id'] ?? 0)]);
            break;
        case 'pengeluaran_tambah':
        case 'pengeluaran_ubah':
            $u = perlu('admin'); $tgl = teks('tgl', 10, true, 'Tanggal'); $jenis = teks('jenis', 40, true, 'Kategori'); $jml = (float)($in['jml'] ?? 0);
            $d = DateTime::createFromFormat('!Y-m-d', $tgl);
            if (!$d || $d->format('Y-m-d') !== $tgl) gagal('Tanggal tidak valid.');
            if ($tgl > date('Y-m-d')) gagal('Tanggal pengeluaran tidak boleh lewat dari hari ini.');
            if (!in_array($jenis, JENIS_PENGELUARAN, true)) gagal('Kategori pengeluaran tidak valid.');
            if ($jml < 1 || $jml > 9999999999) gagal('Nominal pengeluaran tidak valid.');
            $ket = teks('ket', 150, false, 'Keterangan'); $nama = teks('nama', 100, true, 'Nama pengeluaran');
            if ($action === 'pengeluaran_tambah') {
                q('INSERT INTO pengeluaran (tanggal, jenis, nama, keterangan, jumlah, id_user) VALUES (?,?,?,?,?,?)', [$tgl, $jenis, $nama, $ket, $jml, $u['id_user']]);
            } else {
                $id = (int)($in['id'] ?? 0);
                if (!q('SELECT 1 FROM pengeluaran WHERE id_pengeluaran = ? FOR UPDATE', [$id])->fetch()) gagal('Pengeluaran tidak ditemukan.', 404);
                q('UPDATE pengeluaran SET tanggal = ?, jenis = ?, nama = ?, keterangan = ?, jumlah = ? WHERE id_pengeluaran = ?', [$tgl, $jenis, $nama, $ket, $jml, $id]);
            }
            break;
        case 'pengeluaran_hapus':
            perlu('admin');
            q('DELETE FROM pengeluaran WHERE id_pengeluaran = ?', [(int)($in['id'] ?? 0)]);
            break;
        case 'reset_sandi':
            perlu('admin');
            if (strlen((string)($in['password'] ?? '')) < 8) gagal('Kata sandi minimal 8 karakter.');
            q("UPDATE users SET password = ? WHERE id_user = ? AND role = 'pelanggan'", [password_hash($in['password'], PASSWORD_DEFAULT), (int)($in['id'] ?? 0)]);
            break;

        /* admin: takaran bahan per porsi */
        case 'takaran_simpan':
            perlu('admin'); $menu = (int)($in['menuId'] ?? 0); $bahan = (int)($in['bahanId'] ?? 0); $jml = round((float)($in['jml'] ?? 0), 4);
            $pilih = teks('pilih', 60, false);
            if (!q('SELECT 1 FROM menu WHERE id_menu = ?', [$menu])->fetch() || !q('SELECT 1 FROM bahan_baku WHERE id_bahan = ?', [$bahan])->fetch()) gagal('Menu atau bahan tidak ditemukan.');
            if ($pilih !== '' && !in_array($pilih, [...LAUK, ...SAYUR, ...SNACK], true)) gagal('Pilihan tidak valid.');
            if ($jml <= 0 || $jml > 10000) gagal('Takaran per porsi harus lebih dari 0.');
            q('INSERT INTO takaran_bahan (id_menu, id_bahan, pilihan, jumlah) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE jumlah = VALUES(jumlah)', [$menu, $bahan, $pilih, $jml]);
            break;
        case 'takaran_hapus':
            perlu('admin');
            q('DELETE FROM takaran_bahan WHERE id_takaran = ?', [(int)($in['id'] ?? 0)]);
            break;

        /* pelanggan: alamat */
        case 'alamat_simpan':
            $u = perlu('pelanggan');
            $pertama = !q('SELECT 1 FROM alamat_pelanggan WHERE id_user = ? LIMIT 1', [$u['id_user']])->fetch();
            q('INSERT INTO alamat_pelanggan (id_user, label, nama_penerima, no_telepon, alamat, catatan, utama) VALUES (?,?,?,?,?,?,?)',
                [$u['id_user'], teks('label', 60, true, 'Label'), teks('nama', 100, true, 'Nama penerima'), teks('telp', 20, true, 'Nomor telepon'), teks('alamat', 1000, true, 'Alamat'), teks('catatan', 255, false, 'Catatan'), (int)$pertama]);
            break;
        case 'alamat_utama':
            $u = perlu('pelanggan');
            q('UPDATE alamat_pelanggan SET utama = (id_alamat = ?) WHERE id_user = ?', [(int)($in['id'] ?? 0), $u['id_user']]);
            break;
        case 'alamat_hapus':
            $u = perlu('pelanggan');
            q('DELETE FROM alamat_pelanggan WHERE id_alamat = ? AND id_user = ?', [(int)($in['id'] ?? 0), $u['id_user']]);
            if (!q('SELECT 1 FROM alamat_pelanggan WHERE id_user = ? AND utama = 1', [$u['id_user']])->fetch())
                q('UPDATE alamat_pelanggan SET utama = 1 WHERE id_user = ? ORDER BY id_alamat LIMIT 1', [$u['id_user']]);
            break;
        default: gagal('Aksi API tidak dikenal.', 404);
    }
    $pdo->commit();
    out(['ok' => true] + $hasil);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    if ($fotoBaru) @unlink(__DIR__ . '/' . $fotoBaru); // jangan sisakan file kalau gagal simpan
    if ($e instanceof Gagal) out(['ok' => false, 'message' => $e->getMessage()], $e->getCode());
    error_log('Catering Mentari: ' . $e);
    $kode = $e instanceof PDOException ? ($e->errorInfo[1] ?? 0) : 0;
    out(['ok' => false, 'message' => match ($kode) {
        1054, 1146 => 'Struktur database belum lengkap. Import catering_mentari.sql di phpMyAdmin.',
        1062 => 'Data dengan nama tersebut sudah ada.',
        1451 => 'Data masih dipakai oleh data lain sehingga tidak bisa dihapus.',
        default => 'Terjadi kesalahan di server. Lihat log error PHP.',
    }], 500);
}
