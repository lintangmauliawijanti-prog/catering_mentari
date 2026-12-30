// Grafik batang untuk dashboard.
import { esc } from '../core/format.js';

const JUMLAH_GARIS = 4;

/** Batas atas dan jarak garis bantu grafik, dibulatkan supaya mudah dibaca. */
function skalaGrafik(terbesar) {
  const kasar = Math.max(1, terbesar / JUMLAH_GARIS);
  const pangkat = 10 ** Math.floor(Math.log10(kasar));
  const jarak = [1, 2, 2.5, 5, 10].map(n => n * pangkat).find(n => n >= kasar && Number.isInteger(n));
  const jumlah = Math.max(1, Math.ceil(terbesar / jarak));
  return { puncak: jarak * jumlah, garis: Array.from({ length: jumlah + 1 }, (_, i) => jarak * i) };
}

/**
 * Grafik batang tegak. Tiap kolom: { label, batang: [{ nilai, tulisan, jenis, lengkap }], catatan }.
 * `atas` berisi HTML tambahan di bawah judul, misalnya ringkasan dan keterangan warna.
 */
export function grafik({ judul, kolom, satuan, tulisSumbu, atas = '', kelas = '' }) {
  if (!kolom.length) {
    return `<section class="card"><h2 class="card__title">${judul}</h2><p class="text-muted">Belum ada data.</p></section>`;
  }
  const { puncak, garis } = skalaGrafik(Math.max(...kolom.flatMap(k => k.batang.map(b => b.nilai))));
  const persen = nilai => `${nilai / puncak * 100}%`;
  const garisBantu = nilai => `<span class="chart__line" style="--value: ${persen(nilai)}"><small>${tulisSumbu(nilai)}</small></span>`;
  const batang = ({ nilai, tulisan, jenis = '', lengkap = tulisan }) =>
    `<div class="chart__bar ${jenis && `chart__bar--${jenis}`}" style="--value: ${persen(nilai)}" title="${lengkap}"><b>${tulisan}</b></div>`;
  const kolomGrafik = ({ label, batang: isi, catatan = '' }) => `
    <li class="chart__column">
      <div class="chart__plot">${isi.map(batang).join('')}</div>
      <span class="chart__label">${esc(label)}</span>${catatan}
    </li>`;
  return `
    <section class="card chart-card ${kelas}">
      <h2 class="card__title">${judul}</h2>
      <p class="text-muted chart__unit">${satuan}</p>
      ${atas}
      <div class="chart">
        <div class="chart__canvas" style="--columns: ${kolom.length}">
          <div class="chart__grid" aria-hidden="true">${garis.map(garisBantu).join('')}</div>
          <ul class="chart__columns">${kolom.map(kolomGrafik).join('')}</ul>
        </div>
      </div>
    </section>`;
}

/** 4000000 -> 4 jt, supaya angka di sumbu grafik pendek. */
export function rupiahSingkat(angka) {
  const tulis = n => n.toLocaleString('id-ID', { maximumFractionDigits: 1 });
  if (angka >= 1e9) return `${tulis(angka / 1e9)} M`;
  if (angka >= 1e6) return `${tulis(angka / 1e6)} jt`;
  return angka >= 1e3 ? `${tulis(angka / 1e3)} rb` : tulis(angka);
}
