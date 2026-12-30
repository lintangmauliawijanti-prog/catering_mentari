<?php
declare(strict_types=1);
// Contoh konfigurasi. Salin file ini menjadi config.php, lalu sesuaikan.
// config.php tidak ikut diunggah ke GitHub.
const DB_HOST = 'localhost';
const DB_PORT = 3306;
const DB_NAME = 'catering_mentari';
const DB_USER = 'root';
const DB_PASS = ''; // bawaan Laragon/XAMPP kosong; isi sesuai MySQL di komputer kalian

const UPLOAD_DIR = __DIR__ . '/uploads';
const MAX_UPLOAD = 3 * 1024 * 1024;

date_default_timezone_set('Asia/Jakarta');

function konekDb(): PDO {
    $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    $opsi = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];
    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $opsi);
    } catch (PDOException $e) {
        // 1045 = password salah. Coba password kosong (bawaan Laragon).
        if ($e->getCode() !== 1045 || DB_PASS === '') throw $e;
        try { $pdo = new PDO($dsn, DB_USER, '', $opsi); }
        catch (PDOException $e2) { throw $e2->getCode() === 1045 ? $e : $e2; }
    }
    $pdo->exec("SET time_zone = '+07:00'");
    return $pdo;
}

// Menerjemahkan error koneksi supaya jelas apa yang harus diperbaiki.
function pesanKoneksi(Throwable $e): string {
    if (!extension_loaded('pdo_mysql')) return 'Ekstensi pdo_mysql belum aktif. Aktifkan di Laragon: Menu > PHP > Extensions > pdo_mysql.';
    return match ($e->getCode()) {
        1045 => 'Username atau password MySQL salah. Ubah DB_USER / DB_PASS di config.php.',
        1049 => 'Database "' . DB_NAME . '" belum ada. Buat dulu di phpMyAdmin lalu import file SQL-nya.',
        2002 => 'MySQL belum jalan. Buka Laragon lalu klik Start All.',
        default => 'Koneksi database gagal (kode ' . $e->getCode() . '). Periksa Laragon dan config.php.',
    };
}
