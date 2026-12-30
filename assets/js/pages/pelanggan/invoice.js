// Invoice pesanan, bisa dicetak atau disimpan sebagai PDF.
import { esc, rupiah, tanggal } from '../../core/format.js';
import { state, cariPesanan, cariPelanggan, adalahPelanggan } from '../../core/state.js';
import { totalPesanan, hitungDp, sisaTagihan } from '../../core/order.js';
import { halamanPublik } from '../../components/public-layout.js';
import { tabel } from '../../components/ui.js';
import { halamanRiwayat } from './orders.js';

const yaAtauBelum = benar => (benar ? 'Ya' : 'Belum');

function statusSingkat(p) {
  if (p.status === 'Dibatalkan') return 'Dibatalkan';
  if (p.pelunasanTerverifikasi) return 'Lunas';
  if (p.dpTerverifikasi) return 'DP Diterima';
  return p.dpDitolak ? 'Bukti DP ditolak' : 'DP menunggu verifikasi';
}

function keteranganPembayaran(p) {
  if (p.status === 'Dibatalkan') return '<p><b>PESANAN DIBATALKAN</b></p>';
  if (p.dpTerverifikasi && p.pelunasanTerverifikasi) return '<p><b>STATUS PEMBAYARAN: LUNAS</b></p>';
  if (p.dpTerverifikasi) return '<p>Status: DP terverifikasi, menunggu pelunasan. <a class="btn" href="#/saya">Bayar Pelunasan melalui Riwayat Pesanan</a></p>';
  return `<p>Status: ${p.dpDitolak ? 'Bukti DP ditolak, silakan unggah ulang melalui Riwayat Pesanan.' : 'Menunggu verifikasi DP.'}</p>`;
}

export function halamanInvoice(id) {
  const p = cariPesanan(id);
  if (!p || (adalahPelanggan() && p.uid !== state.pengguna.id)) return halamanRiwayat();

  const pemesan = cariPelanggan(p.uid);
  const total = totalPesanan(p);
  const dp = hitungDp(total);
  const nomor = `INV-CM-${p.dibuat.slice(0, 4)}-${id.slice(4)}`;

  return halamanPublik(`
    <div class="button-row invoice-actions no-print">
      <button type="button" class="btn" data-click="cetak">⬇ Unduh Invoice (PDF)</button>
      <a class="btn btn--outline" href="#/saya">Pesanan Saya</a>
    </div>
    <article class="invoice">
      <header class="invoice__header">
        <div><h1 class="invoice__company">CATERING MENTARI</h1>Layanan katering untuk acara kantor, rapat, seminar, dan keluarga.</div>
        <p class="invoice__label">INVOICE<br><small>DP &amp; Pelunasan</small></p>
      </header>
      <hr>
      <p>
        <b>Pemesan:</b> ${esc(pemesan?.nama)} · ${esc(pemesan?.telp)} · ${esc(pemesan?.email)}<br>
        <b>Acara:</b> ${tanggal(p.tgl)}, ${p.jam} WIB, ${esc(p.lokasi)}<br>
        <b>No. Invoice:</b> ${nomor} · <b>Status:</b> ${statusSingkat(p)}
      </p>
      ${tabel({
        kolom: ['No.', 'Menu', 'Jumlah', 'Harga Satuan', 'Subtotal'],
        baris: [[1, esc(p.nama), p.jml, rupiah(p.harga), rupiah(total)]]
      })}
      <p class="text-right">
        <b>TOTAL BIAYA PESANAN <span class="highlight">${rupiah(total)}</span></b><br>
        DP (50%): <b>${rupiah(dp)}</b><br>
        DP terverifikasi: ${yaAtauBelum(p.dpTerverifikasi)}<br>
        Pelunasan terverifikasi: ${yaAtauBelum(p.pelunasanTerverifikasi)}<br>
        Sisa pembayaran: <b>${rupiah(sisaTagihan(p))}</b>
      </p>
      ${keteranganPembayaran(p)}
      <p>Catatan: pelunasan dilakukan maksimal H-1 sebelum hari acara. ${esc(p.cat)}</p>
      <p class="text-right">Hormat kami,<br><b>Catering Mentari</b></p>
    </article>`);
}
