// Halaman Keranjang Belanja.
import { esc, rupiah, tanggal, daftarPilihan } from '../../core/format.js';
import { state } from '../../core/state.js';
import { simpan } from '../../core/storage.js';
import { jalankan } from '../../core/api.js';
import { isiTroli, hapusDariTroli } from '../../core/cart.js';
import { totalPesanan, jumlahkan } from '../../core/order.js';
import { buka, muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanPublik } from '../../components/public-layout.js';
import { toast } from '../../components/toast.js';

const kartuItem = item => `
  <article class="card">
    <div class="detail-row"><h2 class="card__heading">${esc(item.nama)}</h2><b class="price">${rupiah(totalPesanan(item))}</b></div>
    <p>Jumlah: ${item.jml} · Harga satuan: ${rupiah(item.harga)}</p>
    <p class="text-muted">Tanggal acara: ${esc(tanggal(item.tgl))} · ${esc(item.jam)} WIB</p>
    <p class="text-muted">Lokasi: ${esc(item.lokasi)}</p>
    <p class="text-muted">Pilihan: ${daftarPilihan(item.pilih)}</p>
    <div class="button-row">
      <button type="button" class="btn" data-click="pesanDariTroli" data-id="${esc(item.id)}">Pesan Item Ini</button>
      <button type="button" class="btn btn--outline" data-click="hapusTroli" data-id="${esc(item.id)}">Hapus</button>
    </div>
  </article>`;

const kartuTotal = daftar => `
  <div class="card">
    <div class="detail-row"><b>Total seluruh item</b><b class="price">${rupiah(jumlahkan(daftar, totalPesanan))}</b></div>
    <p class="text-muted">Pilih "Pesan Item Ini" pada item yang ingin dilanjutkan ke pembayaran. Item lain tetap tersimpan di troli.</p>
  </div>`;

const TROLI_KOSONG = `
  <div class="card">
    <p>Troli masih kosong.</p>
    <a class="btn btn--accent" href="#/menu">Lihat Menu Catering</a>
  </div>`;

export function halamanTroli() {
  const daftar = isiTroli();
  const isi = daftar.length ? daftar.map(kartuItem).join('') + kartuTotal(daftar) : TROLI_KOSONG;
  return halamanPublik(`
    <h1 class="page__title">🛒 Keranjang Belanja</h1>
    <div class="card-list">${isi}</div>`);
}

/* ---------- proses ---------- */
const hapusTroli = ({ id }) => jalankan(async () => {
  await hapusDariTroli(id);
  toast('Item dihapus dari troli');
  muatUlang();
});

function pesanDariTroli({ id }) {
  const item = isiTroli().find(x => String(x.id) === id);
  if (!item) return toast('Item tidak ditemukan di troli');
  if (!state.pengguna) {
    simpan('after', '#/keranjang');
    return buka('#/login');
  }

  const { menuId, jml, tgl, jam, lokasi, cat, pilih } = item;
  simpan('draft', { menuId, jml, tgl, jam, lokasi, cat, pilih });
  simpan('checkoutTroliId', id);
  simpan('bayarTarget', null);
  return buka('#/bayar');
}

daftarAksi({ hapusTroli, pesanDariTroli });
