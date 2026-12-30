// Daftar bahan sebuah pesanan (dihitung server dari takaran), dipakai Admin dan Dapur.
import { esc } from '../core/format.js';
import { badge, tabel } from './ui.js';

const angka = n => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });

/** `tampilStatus: false` menghilangkan kolom Status (dipakai di semua halaman dapur). */
export function kebutuhanBahan(p, { tampilStatus = true } = {}) {
  const belum = p.belumTakaran?.length
    ? `<p class="form-error">Takaran belum diisi untuk: ${p.belumTakaran.map(esc).join(', ')}. Bahannya tidak ikut dihitung.</p>` : '';
  if (!p.bahan?.length) return belum || '<p class="text-muted">Tidak ada data kebutuhan bahan.</p>';
  return `${belum}
    <div class="table-wrap${tampilStatus ? '' : ' table-wrap--rata'}">
      ${tabel({
        kolom: ['Bahan', 'Kebutuhan', p.dipotong ? 'Sisa Stok' : 'Stok Tersedia', ...(tampilStatus ? ['Status'] : [])],
        baris: p.bahan.map(b => [esc(b.n), `${angka(b.perlu)} ${esc(b.u)}`, `${angka(b.ada)} ${esc(b.u)}`, ...(tampilStatus ? [badge(b.ket)] : [])])
      })}
    </div>`;
}
