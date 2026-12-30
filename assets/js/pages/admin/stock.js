// Kelola stok bahan.
import { $, nilai, tampilkanGalat } from '../../core/dom.js';
import { esc } from '../../core/format.js';
import { state, cariBahan } from '../../core/state.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { statusStok, ringkasanStok } from '../../core/order.js';
import { muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { badge, isian, kartuRingkasan, tabel, PESAN_GALAT } from '../../components/ui.js';
import { bukaModal, tutupModal, tanya, TOMBOL_BATAL } from '../../components/modal.js';
import { toast } from '../../components/toast.js';

/* ---------- tampilan ---------- */
const inputAngka = (bahan, isi, aksi, label) =>
  `<input class="input input--number" type="number" min="0" value="${isi}" aria-label="${label} ${esc(bahan.n)}" data-change="${aksi}" data-id="${bahan.id}">`;

const barisStok = (b, i) => [
  i + 1,
  esc(b.n),
  inputAngka(b, b.s, 'ubahStok', 'Stok'),
  esc(b.u),
  `${inputAngka(b, b.min, 'ubahBatas', 'Batas minimum')} ${esc(b.u)}`,
  badge(statusStok(b)),
  `<button type="button" class="icon-button" title="Hapus bahan" aria-label="Hapus ${esc(b.n)}" data-click="hapusStok" data-id="${b.id}">🗑️</button>`
];

export const halamanStok = () => halamanStaf({
  aktif: 'admin/stok',
  judul: 'Stok Bahan',
  keterangan: 'Kelola persediaan bahan baku catering.',
  tombol: '<button type="button" class="btn" data-click="formStok">+ Tambah Stok</button>',
  isi: `
    ${kartuRingkasan(ringkasanStok())}
    <div class="table-wrap">
      ${tabel({
        kolom: ['No.', 'Nama Bahan', 'Stok Saat Ini', 'Satuan', 'Batas Minimum', 'Status', 'Aksi'],
        baris: state.stok.map(barisStok),
        kosong: 'Belum ada data stok bahan.'
      })}
    </div>`
});

const formStok = () => bukaModal('Tambah Stok Bahan', `
  <form data-submit="tambahStok" novalidate>
    ${isian('stok-nama', 'Nama Bahan *')}
    <div class="form-grid">
      <div>${isian('stok-jumlah', 'Stok', 'type="number" min="0" value="0"')}</div>
      <div>${isian('stok-satuan', 'Satuan', 'value="kg"')}</div>
    </div>
    ${isian('stok-batas', 'Batas Minimum', 'type="number" min="0" value="5"')}
    ${PESAN_GALAT}
    <div class="button-row button-row--end">${TOMBOL_BATAL}<button class="btn">Simpan</button></div>
  </form>`);

/* ---------- proses ---------- */
const angka = input => Number(input.value) || 0;

function tambahStok() {
  const data = {
    n: nilai('#stok-nama'),
    s: angka($('#stok-jumlah')),
    u: nilai('#stok-satuan') || 'kg',
    min: angka($('#stok-batas'))
  };
  if (!data.n) return tampilkanGalat('Nama bahan wajib diisi');

  return jalankan(async () => {
    await panggilApi('stok_tambah', data);
    tutupModal();
    muatUlang();
  }, tampilkanGalat);
}

const simpanPerubahan = (action, data, pesan) => jalankan(async () => {
  await panggilApi(action, data);
  toast(pesan);
  muatUlang();
});

const ubahStok = ({ id }, input) =>
  simpanPerubahan('stok_ubah', { id: Number(id), s: angka(input) }, 'Stok disimpan');

const ubahBatas = ({ id }, input) =>
  simpanPerubahan('stok_minimum', { id: Number(id), min: angka(input) }, 'Batas minimum disimpan');

async function hapusStok({ id }) {
  const bahan = cariBahan(id);
  const yakin = await tanya({ judul: 'Hapus bahan ini?', isi: esc(bahan.n), tombol: 'Hapus', bahaya: true });
  if (yakin) await simpanPerubahan('stok_hapus', { id: bahan.id }, 'Bahan dihapus');
}

daftarAksi({ formStok, tambahStok, ubahStok, ubahBatas, hapusStok });
