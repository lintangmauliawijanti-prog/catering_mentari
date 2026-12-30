// Pengeluaran: Admin mencatat, mengubah, dan menghapus. Owner melihat rekapnya (pages/owner/expenses.js).
import { $, nilai, tampilkanGalat } from '../../core/dom.js';
import { esc, rupiah, tanggalIso } from '../../core/format.js';
import { state } from '../../core/state.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { buka, hashSekarang, muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { JENIS_PENGELUARAN } from '../../core/config.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { isian, kartuRingkasan, tabel, PESAN_GALAT } from '../../components/ui.js';
import { bukaModal, tutupModal, tanya, TOMBOL_BATAL } from '../../components/modal.js';
import {
  bulanDari, bulanSekarang, namaBulan, namaPengeluaran, totalPengeluaran, selPengeluaran, KOLOM_PENGELUARAN, POLA_BULAN
} from '../../components/pengeluaran.js';
import { toast } from '../../components/toast.js';

// Bulan yang dilihat ada di alamat. Contoh: #/admin/pengeluaran/2026-12
const SEMUA = 'semua';
const alamatBulan = kode => `#/admin/pengeluaran/${kode}`;

const cariPengeluaran = id => state.pengeluaran.find(x => x.id === Number(id));

/* ---------- tampilan ---------- */
const barisPengeluaran = (x, i) => [
  ...selPengeluaran(x, i),
  `<button type="button" class="icon-button" title="Ubah pengeluaran" aria-label="Ubah ${esc(namaPengeluaran(x))}" data-click="formPengeluaran" data-id="${x.id}">✏️</button>
   <button type="button" class="icon-button" title="Hapus pengeluaran" aria-label="Hapus ${esc(namaPengeluaran(x))}" data-click="hapusPengeluaran" data-id="${x.id}">🗑️</button>`
];

function riwayatPengeluaran(terpilih) {
  const { pengeluaran } = state;
  const daftar = terpilih === SEMUA ? pengeluaran : pengeluaran.filter(x => bulanDari(x) === terpilih);
  const daftarBulan = new Set([bulanSekarang(), ...pengeluaran.map(bulanDari)]);
  if (terpilih !== SEMUA) daftarBulan.add(terpilih);
  const pilihan = [...[...daftarBulan].sort().reverse().map(kode => [kode, namaBulan(kode)]), [SEMUA, 'Semua Bulan']];
  const tulisan = terpilih === SEMUA ? 'Semua Bulan' : namaBulan(terpilih);
  return `
    <section class="expense-section">
      <div class="expense-section__header">
        <h2 class="card__title">Riwayat Pengeluaran</h2>
        <select class="input" aria-label="Pilih bulan" data-change="pilihBulanPengeluaran">
          ${pilihan.map(([kode, nama]) => `<option value="${kode}"${kode === terpilih ? ' selected' : ''}>${nama}</option>`).join('')}
        </select>
      </div>
      <div class="table-wrap">
        ${tabel({
          kolom: [...KOLOM_PENGELUARAN, 'Aksi'],
          baris: daftar.map(barisPengeluaran),
          kosong: 'Belum ada pengeluaran pada periode ini.',
          kaki: daftar.length ? `<tr><th colspan="5" scope="row">Total ${tulisan}</th><th colspan="2">${rupiah(totalPengeluaran(daftar))}</th></tr>` : ''
        })}
      </div>
    </section>`;
}

export function halamanPengeluaran(kode = '') {
  const { pengeluaran } = state;
  const terpilih = kode === SEMUA || POLA_BULAN.test(kode) ? kode : bulanSekarang();
  const bulanIni = pengeluaran.filter(x => bulanDari(x) === bulanSekarang());
  return halamanStaf({
    aktif: 'admin/pengeluaran',
    judul: 'Pengeluaran',
    keterangan: 'Catat biaya operasional usaha. Catatan di sini otomatis tampil di rekap Owner.',
    tombol: '<button type="button" class="btn" data-click="formPengeluaran">+ Tambah Pengeluaran</button>',
    isi: `
      ${kartuRingkasan([
        ['📅', `Pengeluaran ${namaBulan(bulanSekarang())}`, rupiah(totalPengeluaran(bulanIni))],
        ['💸', 'Total Semua Pengeluaran', rupiah(totalPengeluaran(pengeluaran))]
      ])}
      ${riwayatPengeluaran(terpilih)}`
  });
}

/** Form tambah pengeluaran, atau ubah data lama kalau `id` diisi. */
function formPengeluaran({ id }) {
  const x = id ? cariPengeluaran(id) : null;
  // Catatan lama tanpa nama: keterangannya sudah dipakai sebagai nama.
  const ketLama = x && (x.nama || x.ket.length > 100) ? x.ket : '';
  const jenis = JENIS_PENGELUARAN.map(j => `<option${j === x?.jenis ? ' selected' : ''}>${esc(j)}</option>`);
  bukaModal(x ? 'Ubah Pengeluaran' : 'Tambah Pengeluaran', `
  <form data-submit="simpanPengeluaran" data-id="${x?.id || 0}" novalidate>
    ${isian('keluar-nama', 'Nama Pengeluaran *', `maxlength="100" placeholder="Contoh: Beli ayam 10 kg" value="${esc(x ? namaPengeluaran(x).slice(0, 100) : '')}"`)}
    <label class="form-label" for="keluar-jenis">Kategori *</label>
    <select class="input" id="keluar-jenis">${jenis.join('')}</select>
    ${isian('keluar-tanggal', 'Tanggal *', `type="date" max="${tanggalIso()}" value="${x ? x.tgl : tanggalIso()}"`)}
    ${isian('keluar-jumlah', 'Nominal (Rp) *', `inputmode="numeric" autocomplete="off" placeholder="Contoh: 350.000" data-input="rapikanRupiah" value="${x ? Math.round(x.jml).toLocaleString('id-ID') : ''}"`)}
    ${isian('keluar-keterangan', 'Keterangan (opsional)', `maxlength="150" value="${esc(ketLama)}"`)}
    ${PESAN_GALAT}
    <div class="button-row button-row--end">${TOMBOL_BATAL}<button class="btn">Simpan</button></div>
  </form>`);
}

/* ---------- proses ---------- */
const pilihBulanPengeluaran = (_, pilihan) => buka(alamatBulan(pilihan.value));

const angkaSaja = teks => Number(teks.replace(/\D/g, '').slice(0, 10));

/** 350000 -> 350.000 sambil diketik, supaya jumlah nolnya mudah dibaca. */
function rapikanRupiah(_, input) {
  const angka = angkaSaja(input.value);
  input.value = angka ? angka.toLocaleString('id-ID') : '';
}

/** Setelah disimpan, riwayat menampilkan bulan dari catatan itu. */
function tampilkanBulan(kode) {
  const tujuan = alamatBulan(kode);
  if (hashSekarang() === tujuan || hashSekarang() === alamatBulan(SEMUA)) muatUlang();
  else buka(tujuan);
}

function simpanPengeluaran({ id }) {
  const data = {
    id: Number(id),
    tgl: $('#keluar-tanggal').value,
    jenis: $('#keluar-jenis').value,
    nama: nilai('#keluar-nama'),
    ket: nilai('#keluar-keterangan'),
    jml: angkaSaja($('#keluar-jumlah').value)
  };
  if (!data.nama) return tampilkanGalat('Nama pengeluaran wajib diisi.');
  if (!data.tgl) return tampilkanGalat('Tanggal wajib diisi.');
  if (!data.jml) return tampilkanGalat('Nominal wajib diisi.');

  return jalankan(async () => {
    await panggilApi(data.id ? 'pengeluaran_ubah' : 'pengeluaran_tambah', data);
    tutupModal();
    toast(data.id ? 'Pengeluaran diperbarui' : 'Pengeluaran tersimpan');
    tampilkanBulan(bulanDari(data));
  }, tampilkanGalat);
}

async function hapusPengeluaran({ id }) {
  const x = cariPengeluaran(id);
  const yakin = await tanya({ judul: 'Hapus pengeluaran ini?', isi: `${esc(namaPengeluaran(x))}, ${rupiah(x.jml)}`, tombol: 'Hapus', bahaya: true });
  if (!yakin) return;
  await jalankan(async () => {
    await panggilApi('pengeluaran_hapus', { id: x.id });
    toast('Pengeluaran dihapus');
    muatUlang();
  });
}

daftarAksi({ formPengeluaran, pilihBulanPengeluaran, rapikanRupiah, simpanPengeluaran, hapusPengeluaran });
