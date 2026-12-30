<?php
declare(strict_types=1);
// Buka http://localhost/Catering_Benar/cek_koneksi.php untuk memeriksa koneksi.
require __DIR__ . '/config.php';
if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) { http_response_code(403); exit('Hanya bisa dibuka dari komputer ini.'); }
$h = []; $jumlah = [];
try {
    $pdo = konekDb();
    $h[] = [true, 'Koneksi ke database "' . DB_NAME . '" berhasil', ''];
    $ada = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    $wajib = ['users','kategori','menu','keranjang','detail_keranjang','pesanan','detail_pesanan','pembayaran','invoice','riwayat_status','bahan_baku'];
    $kurang = array_diff($wajib, $ada);
    $h[] = [!$kurang, 'Tabel utama lengkap', 'Belum ada: ' . implode(', ', $kurang) . '. Import catering_mentari.sql.'];
    $kolom = $pdo->query("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('detail_keranjang','detail_pesanan') AND COLUMN_NAME = 'pilihan'")->fetchColumn();
    $h[] = [(int)$kolom === 2 && in_array('alamat_pelanggan', $ada, true), 'Tambahan database sudah di-import', 'Import catering_mentari.sql di phpMyAdmin.'];
    $enum = $pdo->query("SHOW COLUMNS FROM pesanan LIKE 'status_pesanan'")->fetch()['Type'] ?? '';
    $nama = in_array('pengeluaran', $ada, true) && $pdo->query("SHOW COLUMNS FROM pengeluaran LIKE 'nama'")->fetch();
    $h[] = [str_contains($enum, "'dimasak'") && $nama, 'Database versi terbaru', 'Import catering_mentari.sql di phpMyAdmin.'];
    foreach (array_intersect(array_merge($wajib, ['alamat_pelanggan']), $ada) as $t) $jumlah[$t] = $pdo->query("SELECT COUNT(*) FROM `$t`")->fetchColumn();
} catch (Throwable $e) {
    $h[] = [false, 'Koneksi ke database', pesanKoneksi($e)];
}
foreach (['bukti', 'menu', 'pengiriman'] as $d) $h[] = [is_writable(UPLOAD_DIR . "/$d"), "Folder uploads/$d bisa ditulisi", 'Pastikan foldernya ada dan tidak read-only.'];
?><!DOCTYPE html><html lang="id"><meta charset="utf-8"><title>Cek Koneksi</title>
<style>body{font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;padding:0 16px;color:#222}li{margin:10px 0}.x{color:#b3261e}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px 14px;text-align:left}</style>
<h1>Cek Koneksi Catering Mentari</h1><ul>
<?php foreach ($h as [$ok, $n, $solusi]): ?><li><?= $ok ? '✅' : '❌' ?> <?= htmlspecialchars($n) ?><?php if (!$ok): ?><br><b class="x"><?= htmlspecialchars($solusi) ?></b><?php endif ?></li><?php endforeach ?>
</ul><?php if ($jumlah): ?><h2>Isi tabel sekarang</h2><table><tr><th>Tabel</th><th>Jumlah data</th></tr><?php foreach ($jumlah as $t => $n): ?><tr><td><?= $t ?></td><td><?= $n ?></td></tr><?php endforeach ?></table><?php endif ?>
<p><a href="./">Buka website</a></p></html>
