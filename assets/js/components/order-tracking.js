// Pelacakan pesanan: daftar kejadian beserta waktunya, yang terbaru di atas.
import { tanggal } from '../core/format.js';
import { daftarAksi } from '../core/events.js';

// Status di riwayat_status -> tulisan untuk pelanggan. Status lain (urusan dapur) tidak ditampilkan.
const KEJADIAN = {
  menunggu_konfirmasi: 'Pesanan dibuat dan bukti DP dikirim',
  menunggu_dp: 'Bukti DP ditolak, silakan kirim ulang',
  dp_diterima: 'DP sudah diterima',
  antrian_dapur: 'Pesanan dikonfirmasi dan masuk antrian dapur',
  sedang_diproses: 'Pesanan sedang diproses dapur',
  dimasak: 'Pesanan sedang dimasak',
  siap: 'Pesanan selesai dimasak dan siap dikirim',
  pelunasan_diunggah: 'Bukti pelunasan dikirim',
  pelunasan_diterima: 'Pelunasan sudah diterima',
  pelunasan_ditolak: 'Bukti pelunasan ditolak, silakan kirim ulang',
  dalam_pengiriman: 'Pesanan sedang dikirim ke lokasi acara',
  bukti_pengiriman: 'Foto bukti pengiriman sudah tersedia',
  selesai: 'Pesanan selesai',
  dibatalkan: 'Pesanan dibatalkan'
};

const terbuka = new Set(); // nomor pesanan yang daftarnya sedang dibuka

/** 2026-12-25 19:38 -> 25 Des 2026, 19:38 WIB */
const tulisWaktu = waktu => `${tanggal(waktu.slice(0, 10))}, ${waktu.slice(11, 16)} WIB`;

function kejadian(p) {
  const riwayat = (p.lacak ?? []).filter(k => KEJADIAN[k.status]);
  if (!riwayat.length) return [{ tulisan: 'Pesanan dibuat', waktu: p.dibuat }];
  const pertama = riwayat.find(k => k.status === 'menunggu_konfirmasi');
  return riwayat.map(k => ({
    tulisan: k.status === 'menunggu_konfirmasi' && k !== pertama ? 'Bukti DP dikirim ulang' : KEJADIAN[k.status],
    waktu: k.waktu
  })).reverse();
}

const baris = k => `
  <li class="tracking__item"><b>${k.tulisan}</b><span class="text-muted">${tulisWaktu(k.waktu)}</span></li>`;

const tulisanTombol = buka => (buka ? 'Tutup Pelacakan' : 'Lacak Pesanan');

export function pelacakan(p) {
  const daftar = kejadian(p);
  const buka = terbuka.has(p.id);
  return `
    <section class="tracking" aria-label="Pelacakan pesanan ${p.id}">
      <div class="tracking__latest">
        <div>🚚 <b>${daftar[0].tulisan}</b><br><span class="text-muted">${tulisWaktu(daftar[0].waktu)}</span></div>
        <button type="button" class="btn btn--outline btn--small" data-click="bukaPelacakan" data-id="${p.id}" aria-expanded="${buka}" aria-controls="lacak-${p.id}">${tulisanTombol(buka)}</button>
      </div>
      <ol class="tracking__list" id="lacak-${p.id}" ${buka ? '' : 'hidden'}>${daftar.map(baris).join('')}</ol>
    </section>`;
}

function bukaPelacakan({ id }, tombol) {
  const buka = !terbuka.has(id);
  if (buka) terbuka.add(id);
  else terbuka.delete(id);
  document.getElementById(`lacak-${id}`).hidden = !buka;
  tombol.setAttribute('aria-expanded', buka);
  tombol.textContent = tulisanTombol(buka);
}

daftarAksi({ bukaPelacakan });
