// Pengiriman pesanan dan foto bukti dari kurir.
import { $, tampilkanGalat } from '../../core/dom.js';
import { esc } from '../../core/format.js';
import { state, namaPelanggan } from '../../core/state.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { perkecilFoto } from '../../core/image.js';
import { sudahDikonfirmasi } from '../../core/order.js';
import { muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { badge, fotoBukti, isianFoto, tabel, tabFilter, PESAN_GALAT } from '../../components/ui.js';
import { bukaModal, tutupModal, TOMBOL_BATAL } from '../../components/modal.js';
import { toast } from '../../components/toast.js';

const UKURAN_FOTO = 1000;
const STATUS_KIRIM = ['Menunggu', 'Dalam Pengiriman', 'Selesai'];
const KOLOM = ['No. Pesanan', 'Pelanggan', 'Alamat', 'Status', 'Bukti Foto'];

let statusAktif = 'Menunggu';

/* ---------- tampilan ---------- */
function selBukti(p) {
  if (p.kirim === 'Menunggu') return '-';
  const foto = p.kirimBukti
    ? `${fotoBukti(p.kirimBukti, 'Bukti pengiriman', 'proof-photo--thumbnail')}<small class="text-muted table__note">Bukti dikirim Admin:<br>${p.kirimWaktu} WIB</small>`
    : '';
  return `${foto}<button type="button" class="btn btn--outline btn--small" data-click="formBuktiKirim" data-id="${p.id}">${p.kirimBukti ? 'Ganti Foto' : 'Upload Foto'}</button>`;
}

function selAksi(p) {
  if (p.kirim !== 'Menunggu') return '<span class="text-muted">Menunggu konfirmasi pelanggan</span>';
  if (!['Siap', 'Selesai'].includes(p.dapur)) return '<span class="text-muted">Menunggu dapur</span>';
  if (!p.pelunasanTerverifikasi) return `<span class="text-muted">Belum lunas</span><br><a href="#/admin/pesanan/${p.id}">Cek pelunasan</a>`;
  return `<button type="button" class="btn btn--small" data-click="lanjutKirim" data-id="${p.id}">Kirim</button>`;
}

const barisKirim = p => [
  `#${p.id}`,
  esc(namaPelanggan(p.uid)),
  esc(p.lokasi),
  badge(p.kirim) + (p.diterima ? '<br><small class="text-muted">Dikonfirmasi pelanggan</small>' : ''),
  selBukti(p)
];

export function halamanPengiriman() {
  const denganStatus = status => state.pesanan.filter(p => sudahDikonfirmasi(p) && p.kirim === status);
  const adaAksi = statusAktif !== 'Selesai';
  return halamanStaf({
    aktif: 'admin/kirim',
    judul: 'Pengiriman',
    keterangan: 'Kelola status pengiriman pesanan.',
    isi: `
      ${tabFilter(STATUS_KIRIM.map(s => [s, `${s} (${denganStatus(s).length})`]), statusAktif, 'filterKirim')}
      <div class="table-wrap">
        ${tabel({
          kolom: adaAksi ? [...KOLOM, 'Aksi'] : KOLOM,
          baris: denganStatus(statusAktif).map(p => (adaAksi ? [...barisKirim(p), selAksi(p)] : barisKirim(p))),
          kosong: 'Belum ada pesanan dengan status ini.'
        })}
      </div>`
  });
}

// Foto dari kurir diunggah setelah pesanan benar-benar diantar.
const formBuktiKirim = ({ id }) => bukaModal(`Bukti Pengiriman #${id}`, `
  <p class="text-muted">Unggah foto dari kurir setelah pesanan sampai di lokasi. Foto ini akan dilihat pelanggan.</p>
  <form data-submit="simpanBuktiKirim" data-id="${id}" novalidate>
    ${isianFoto('foto-kirim', 'Foto Bukti (JPG/PNG) *')}
    ${PESAN_GALAT}
    <div class="button-row button-row--end">${TOMBOL_BATAL}<button class="btn">Simpan Foto</button></div>
  </form>`);

/* ---------- proses ---------- */
function filterKirim({ nilai }) {
  statusAktif = nilai;
  muatUlang();
}

function simpanBuktiKirim({ id }) {
  const file = $('#foto-kirim').files[0];
  if (!file) return tampilkanGalat('Pilih foto terlebih dahulu');

  return jalankan(async () => {
    const foto = await perkecilFoto(file, UKURAN_FOTO);
    await panggilApi('bukti_kirim', { id, foto });
    tutupModal();
    toast('Bukti pengiriman tersimpan');
    muatUlang();
  }, tampilkanGalat);
}

const lanjutKirim = ({ id }) => jalankan(async () => {
  await panggilApi('kirim', { id });
  muatUlang();
});

daftarAksi({ filterKirim, formBuktiKirim, simpanBuktiKirim, lanjutKirim });
