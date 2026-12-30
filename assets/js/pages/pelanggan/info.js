// Cara Pesan dan Tentang Kami.
import { halamanPublik } from '../../components/public-layout.js';

const LANGKAH = [
  ['Pilih Menu', 'Lihat dan pilih menu catering sesuai kebutuhan Anda.'],
  ['Masuk / Daftar', 'Masuk ke akun Anda, jika belum punya akun lakukan pendaftaran terlebih dahulu.'],
  ['Isi Detail Pesanan', 'Lengkapi data pesanan: jumlah, tanggal acara, dan alamat pengiriman.'],
  ['Konfirmasi &amp; Pembayaran', 'Periksa kembali pesanan, lalu bayar DP via QRIS dan upload bukti.'],
  ['Pantau Pesanan', 'Lihat status pesanan Anda secara berkala di akun.']
];

export const halamanCaraPesan = () => halamanPublik(`
  <h1 class="page__title">Cara Memesan Catering</h1>
  <p>Ikuti langkah mudah berikut untuk melakukan pemesanan di Catering Mentari.</p>
  <ol class="how-to">
    ${LANGKAH.map(([judul, isi], i) => `
      <li class="card how-to__step"><span class="how-to__number">${i + 1}</span><h2 class="how-to__title">${judul}</h2>${isi}</li>`).join('')}
  </ol>
  <div class="form-grid info-grid">
    <div class="info-box"><b>Butuh Bantuan?</b><br>Tim kami siap membantu Anda melakukan pemesanan via WhatsApp 0815 6789 4099.</div>
    <div class="info-box info-box--warning">
      <b>Perlu Diperhatikan</b>
      <ul>
        <li>Pastikan data pesanan sudah benar</li>
        <li>Pemesanan sebaiknya dilakukan minimal H-2 sebelum acara</li>
        <li>Pembayaran hanya melalui rekening resmi Catering Mentari</li>
      </ul>
    </div>
  </div>
  <p class="text-center"><a class="btn btn--accent" href="#/menu">Lihat Menu Catering →</a></p>`, 'cara');

export const halamanTentang = () => halamanPublik(`
  <h1 class="page__title">Tentang Kami</h1>
  <p>Catering Mentari melayani pemesanan nasi kotak, prasmanan, dan snack box untuk acara kantor, seminar, pelatihan, dan keluarga di Surakarta dan sekitarnya, dengan menu lezat, higienis, dan berkualitas.</p>`);
