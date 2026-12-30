// Data akun pelanggan dan reset kata sandi.
import { esc, tanggal } from '../../core/format.js';
import { state, namaPelanggan } from '../../core/state.js';
import { panggilApi, jalankan } from '../../core/api.js';
import { daftarAksi } from '../../core/events.js';
import { MINIMAL_KATA_SANDI } from '../../core/config.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { tabel } from '../../components/ui.js';
import { tanya } from '../../components/modal.js';
import { toast } from '../../components/toast.js';

const SANDI_TERSEMBUNYI = '<span title="Disimpan terenkripsi (hash), tidak dapat dilihat">•••••••• 🔒</span>';

/** 0812-3456 atau +62 812 3456 -> 628123456. Kosong kalau bukan nomor HP Indonesia. */
function nomorWhatsApp(telp) {
  const nomor = String(telp ?? '').replace(/\D/g, '').replace(/^(62)?0*/, '62');
  return /^628\d{7,11}$/.test(nomor) ? nomor : '';
}

function tombolChat(p) {
  const nomor = nomorWhatsApp(p.telp);
  if (!nomor) return '';
  const pesan = encodeURIComponent(`Halo ${p.nama}, kami dari Catering Mentari. `);
  return `<a class="btn btn--small" href="https://wa.me/${nomor}?text=${pesan}" target="_blank" rel="noopener">Chat WA</a>`;
}

/** Semua alamat yang disimpan pelanggan. Kalau belum ada, lokasi pesanan terakhirnya. */
function selAlamat(p) {
  if (p.alamat?.length) {
    return p.alamat.map(a => `<div><b>${esc(a.label)}:</b> ${esc(a.alamat)}${a.catatan ? ` <span class="text-muted">(${esc(a.catatan)})</span>` : ''}</div>`).join('');
  }
  const terakhir = pesananPelanggan(p).at(-1);
  return terakhir
    ? `${esc(terakhir.lokasi)}<small class="text-muted table__note">Dari pesanan terakhir</small>`
    : '<span class="text-muted">Belum diisi</span>';
}

const pesananPelanggan = p => state.pesanan.filter(x => x.uid === p.id);

const barisPelanggan = (p, i) => [
  i + 1,
  `${esc(p.nama)}${p.daftar ? `<small class="text-muted table__note">Daftar ${tanggal(p.daftar)}</small>` : ''}`,
  esc(p.email),
  esc(p.telp) || '-',
  `<div class="customer-address">${selAlamat(p)}</div>`,
  pesananPelanggan(p).length,
  SANDI_TERSEMBUNYI,
  `<div class="button-row">${tombolChat(p)}<button type="button" class="btn btn--outline btn--small" data-click="resetSandi" data-id="${p.id}">Reset Sandi</button></div>`
];

export const halamanPelanggan = () => halamanStaf({
  aktif: 'admin/pelanggan',
  judul: 'Pelanggan',
  keterangan: 'Kelola data akun pelanggan yang dapat login ke sistem.',
  isi: `
    <div class="table-wrap">
      ${tabel({
        kolom: ['No.', 'Nama Pelanggan', 'Email (Akun Login)', 'No. WhatsApp', 'Alamat', 'Pesanan', 'Kata Sandi', 'Aksi'],
        baris: state.pelanggan.map(barisPelanggan),
        kosong: 'Belum ada pelanggan terdaftar.'
      })}
    </div>`
});

async function resetSandi({ id }) {
  const password = await tanya({
    judul: 'Reset kata sandi',
    isi: `Buat kata sandi baru untuk ${esc(namaPelanggan(id))}.`,
    tombol: 'Simpan',
    input: { label: 'Kata sandi baru', jenis: 'password' },
    periksa: sandi => (sandi.length < MINIMAL_KATA_SANDI ? `Kata sandi minimal ${MINIMAL_KATA_SANDI} karakter.` : '')
  });
  if (password === null) return;

  await jalankan(async () => {
    await panggilApi('reset_sandi', { id: Number(id), password });
    toast('Kata sandi direset');
  });
}

daftarAksi({ resetSandi });
