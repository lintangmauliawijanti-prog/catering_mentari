// Mengubah data menjadi teks yang enak dibaca.

export const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const KARAKTER_HTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Mengamankan teks sebelum dimasukkan ke HTML. */
export const esc = teks => String(teks ?? '').replace(/[&<>"']/g, k => KARAKTER_HTML[k]);

export const rupiah = angka => 'Rp' + Math.round(angka).toLocaleString('id-ID');

/** 12 -> Des */
export const bulanSingkat = nomor => BULAN[nomor - 1].slice(0, 3);

/** 2026-12-27 -> 27 Des 2026 */
export function tanggal(teks) {
  if (!/^\d{4}-\d\d-\d\d$/.test(teks || '')) return teks || '-';
  const [tahun, bulan, hari] = teks.split('-');
  return `${+hari} ${bulanSingkat(+bulan)} ${tahun}`;
}

/** Tanggal dalam format database: 2026-12-27 */
export const tanggalIso = (waktu = new Date()) =>
  [waktu.getFullYear(), waktu.getMonth() + 1, waktu.getDate()].map(n => String(n).padStart(2, '0')).join('-');

/** Daftar pilihan lauk, sayur, atau snack. */
export const daftarPilihan = pilihan => esc((pilihan || []).join(', '));
