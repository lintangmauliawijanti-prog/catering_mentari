// Kelola menu catering.
import { $, nilai, tampilkanGalat } from '../../core/dom.js';
import { esc, rupiah } from '../../core/format.js';
import { state, cariMenu } from '../../core/state.js';
import { panggilApi, muatData, jalankan } from '../../core/api.js';
import { perkecilFoto } from '../../core/image.js';
import { muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { KATEGORI, PILIHAN_LAUK, PILIHAN_SAYUR, PILIHAN_SNACK } from '../../core/config.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { isian, isianFoto, isianPanjang, tabFilter, PESAN_GALAT } from '../../components/ui.js';
import { bukaModal, tutupModal, tanya, TOMBOL_BATAL } from '../../components/modal.js';
import { toast } from '../../components/toast.js';
import { fotoMenu } from '../pelanggan/catalog.js';

const UKURAN_FOTO = 600;
let kategoriAktif = 'nasi';

/* ---------- tampilan ---------- */
const kartuMenu = m => `
  <article class="card">
    <img class="card__image" src="${fotoMenu(m)}" alt="">
    <h2 class="card__title">${esc(m.nama)}</h2>
    <div class="price">${rupiah(m.harga)}</div>
    <div class="menu-admin__controls">
      <button type="button" class="switch" role="switch" aria-checked="${m.aktif}" aria-label="Tampilkan ${esc(m.nama)} di website" data-click="ubahAktif" data-id="${m.id}"></button>
      <span class="menu-admin__state">${m.aktif ? 'Aktif' : 'Nonaktif'}</span>
      <button type="button" class="icon-button" title="Takaran bahan per porsi" aria-label="Takaran bahan ${esc(m.nama)}" data-click="formTakaran" data-id="${m.id}">⚖️</button>
      <button type="button" class="icon-button" title="Ubah menu" aria-label="Ubah ${esc(m.nama)}" data-click="formMenu" data-id="${m.id}">✏️</button>
      <button type="button" class="icon-button" title="Hapus menu" aria-label="Hapus ${esc(m.nama)}" data-click="hapusMenu" data-id="${m.id}">🗑️</button>
    </div>
  </article>`;

export function halamanKelolaMenu() {
  const isiKategori = kode => state.menu.filter(m => m.kat === kode);
  const tab = Object.entries(KATEGORI).map(([kode, k]) => [kode, `${k.nama} (${isiKategori(kode).length})`]);
  return halamanStaf({
    aktif: 'admin/menu',
    judul: 'Menu Catering',
    keterangan: 'Kelola daftar menu yang ditampilkan di website.',
    tombol: '<button type="button" class="btn" data-click="formMenu">+ Tambah Menu</button>',
    isi: `
      ${tabFilter(tab, kategoriAktif, 'pilihKategori')}
      <div class="card-grid">${isiKategori(kategoriAktif).map(kartuMenu).join('') || '<p class="text-muted">Belum ada menu di kategori ini.</p>'}</div>`
  });
}

/** Form tambah menu, atau ubah menu kalau `id` diisi. */
function formMenu({ id }) {
  const m = id ? cariMenu(id) : { kat: kategoriAktif, aktif: true };
  const pilihan = Object.entries(KATEGORI).map(([kode, k]) => `<option value="${kode}"${kode === m.kat ? ' selected' : ''}>${k.nama}</option>`);
  bukaModal(`${id ? 'Ubah' : 'Tambah'} Menu`, `
    <form data-submit="simpanMenu" data-id="${id || 0}" novalidate>
      ${isianFoto('menu-foto', 'Foto Menu (JPG/PNG)')}
      ${isian('menu-nama', 'Nama Menu *', `value="${esc(m.nama)}" placeholder="Contoh: Nasi Box Ayam Bakar"`)}
      <label class="form-label" for="menu-kategori">Kategori *</label>
      <select class="input" id="menu-kategori">${pilihan.join('')}</select>
      ${isian('menu-harga', 'Harga (Rp) *', `type="number" min="0" value="${m.harga || ''}"`)}
      ${isianPanjang('menu-deskripsi', 'Deskripsi', { baris: 3, isi: m.desk })}
      <label class="choice"><input type="checkbox" id="menu-aktif"${m.aktif ? ' checked' : ''}> Aktif</label>
      ${PESAN_GALAT}
      <div class="button-row button-row--end">${TOMBOL_BATAL}<button class="btn">Simpan Menu</button></div>
    </form>`);
}

/* ---------- proses ---------- */
function pilihKategori({ nilai: kode }) {
  kategoriAktif = kode;
  muatUlang();
}

function simpanMenu({ id }) {
  const data = {
    id: Number(id),
    nama: nilai('#menu-nama'),
    kat: $('#menu-kategori').value,
    harga: Number($('#menu-harga').value),
    desk: nilai('#menu-deskripsi'),
    aktif: $('#menu-aktif').checked
  };
  const file = $('#menu-foto').files[0];
  if (!data.nama || data.harga <= 0) return tampilkanGalat('Nama dan harga wajib diisi');

  return jalankan(async () => {
    // Tanpa foto baru (null), foto lama tetap dipakai.
    const foto = file ? await perkecilFoto(file, UKURAN_FOTO) : null;
    await panggilApi('menu_simpan', { ...data, foto });
    tutupModal();
    kategoriAktif = data.kat;
    muatUlang();
  }, tampilkanGalat);
}

const ubahAktif = ({ id }) => jalankan(async () => {
  const menu = cariMenu(id);
  await panggilApi('menu_aktif', { id: menu.id, aktif: !menu.aktif });
  muatUlang();
});

async function hapusMenu({ id }) {
  const menu = cariMenu(id);
  const yakin = await tanya({ judul: 'Hapus menu ini?', isi: esc(menu.nama), tombol: 'Hapus', bahaya: true });
  if (!yakin) return;

  await jalankan(async () => {
    const { message } = await panggilApi('menu_hapus', { id: menu.id });
    toast(message);
    muatUlang();
  });
}

/* ---------- takaran bahan per porsi (dipakai untuk mengurangi stok otomatis) ---------- */
function formTakaran({ id }) {
  const menu = cariMenu(id);
  const pilihan = menu.kat === 'snack' ? PILIHAN_SNACK : [...PILIHAN_LAUK, ...PILIHAN_SAYUR];
  const bahan = new Map(state.stok.map(b => [b.id, b]));
  const baris = state.takaran.filter(t => t.menuId === menu.id).map(t => `
    <div class="detail-row">
      <span>${esc(bahan.get(t.bahanId)?.n)}<br><small class="text-muted">${t.pilih ? 'Jika memilih ' + esc(t.pilih) : 'Selalu dipakai'}</small></span>
      <span class="detail-row__value">${t.jml.toLocaleString('id-ID', { maximumFractionDigits: 4 })} ${esc(bahan.get(t.bahanId)?.u)}
        <button type="button" class="icon-button" title="Hapus takaran" aria-label="Hapus takaran" data-click="hapusTakaran" data-id="${t.id}" data-menu="${menu.id}">🗑️</button></span>
    </div>`);
  bukaModal(`Takaran per Porsi: ${esc(menu.nama)}`, `
    ${baris.join('') || '<p class="text-muted">Belum ada takaran. Stok tidak akan berkurang untuk menu ini.</p>'}
    <form data-submit="simpanTakaran" data-id="${menu.id}" novalidate>
      <label class="form-label" for="takaran-bahan">Bahan *</label>
      <select class="input" id="takaran-bahan">${state.stok.map(b => `<option value="${b.id}">${esc(b.n)} (${esc(b.u)})</option>`).join('')}</select>
      <label class="form-label" for="takaran-pilihan">Dipakai saat</label>
      <select class="input" id="takaran-pilihan"><option value="">Selalu</option>${pilihan.map(p => `<option>${p}</option>`).join('')}</select>
      ${isian('takaran-jumlah', 'Jumlah per porsi/box * (sesuai satuan bahan)', 'type="number" min="0" step="any" placeholder="Contoh: 0.15"')}
      ${PESAN_GALAT}
      <div class="button-row button-row--end">${TOMBOL_BATAL}<button class="btn">Tambah Takaran</button></div>
    </form>`);
}

const perbaruiTakaran = async (action, data, menuId) => {
  await panggilApi(action, data);
  await muatData();
  formTakaran({ id: menuId });
};

function simpanTakaran({ id }) {
  const data = {
    menuId: Number(id),
    bahanId: Number($('#takaran-bahan').value),
    pilih: $('#takaran-pilihan').value,
    jml: Number($('#takaran-jumlah').value)
  };
  if (!data.bahanId) return tampilkanGalat('Tambahkan bahan dulu di menu Stok Bahan.');
  if (!(data.jml > 0)) return tampilkanGalat('Jumlah per porsi wajib diisi.');
  return jalankan(() => perbaruiTakaran('takaran_simpan', data, id), tampilkanGalat);
}

const hapusTakaran = ({ id, menu }) => jalankan(() => perbaruiTakaran('takaran_hapus', { id: Number(id) }, menu), tampilkanGalat);

daftarAksi({ formTakaran, simpanTakaran, hapusTakaran });
daftarAksi({ formMenu, pilihKategori, simpanMenu, ubahAktif, hapusMenu });
