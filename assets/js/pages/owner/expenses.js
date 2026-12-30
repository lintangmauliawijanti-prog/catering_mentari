// Rekap pengeluaran untuk Owner. Hanya melihat; pencatatannya di pages/admin/expenses.js.
import { $, tampilkanGalat } from '../../core/dom.js';
import { rupiah, tanggal, tanggalIso } from '../../core/format.js';
import { state } from '../../core/state.js';
import { buka, hashSekarang, muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { isian, kartuRingkasan, tabel, PESAN_GALAT } from '../../components/ui.js';
import {
  bulanDari, bulanSekarang, namaBulan, totalPengeluaran, selPengeluaran, KOLOM_PENGELUARAN, POLA_BULAN
} from '../../components/pengeluaran.js';

/* ---------- periode ---------- */
// Periode yang dilihat ada di alamat, jadi tidak hilang saat halaman dimuat ulang:
//   #/owner/pengeluaran/2026-12-01_2026-12-15   -> rentang tanggal
//   #/owner/pengeluaran/2026-12                 -> satu bulan (dari tabel rekap)
//   #/owner/pengeluaran/2026                    -> satu tahun (dari tabel rekap)
const TANGGAL = '\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])';
const POLA_RENTANG = new RegExp(`^(${TANGGAL})_(${TANGGAL})$`);

const alamatPeriode = kode => `#/owner/pengeluaran/${kode}`;
const tahunDari = x => x.tgl.slice(0, 4);

/** 2026-02 -> 2026-02-28 */
const akhirBulan = kode => tanggalIso(new Date(Number(kode.slice(0, 4)), Number(kode.slice(5)), 0));

/** Mengubah kode di alamat menjadi { awal, akhir, nama }. Kode yang salah menjadi bulan ini. */
function bacaPeriode(kode) {
  if (/^\d{4}$/.test(kode)) return { awal: `${kode}-01-01`, akhir: `${kode}-12-31`, nama: `Tahun ${kode}` };
  const [, awal, akhir] = POLA_RENTANG.exec(kode) || [];
  if (awal && awal <= akhir) {
    return { awal, akhir, nama: awal === akhir ? tanggal(awal) : `${tanggal(awal)} sampai ${tanggal(akhir)}` };
  }
  const bulan = POLA_BULAN.test(kode) ? kode : bulanSekarang();
  return { awal: `${bulan}-01`, akhir: akhirBulan(bulan), nama: namaBulan(bulan) };
}

function bukaPeriode(kode) {
  const tujuan = alamatPeriode(kode);
  if (hashSekarang() === tujuan) muatUlang();
  else buka(tujuan);
}

const filterPeriode = ({ awal, akhir }) => `
  <form class="card" data-submit="filterTanggal" novalidate>
    <div class="form-grid">
      <div>${isian('periode-awal', 'Dari Tanggal', `type="date" value="${awal}"`)}</div>
      <div>${isian('periode-akhir', 'Sampai Tanggal', `type="date" value="${akhir}"`)}</div>
    </div>
    <p class="text-muted">Untuk melihat satu hari saja, isi kedua tanggal dengan hari yang sama.</p>
    ${PESAN_GALAT}
    <button class="btn btn--small">Terapkan</button>
  </form>`;

/* ---------- tampilan ---------- */
function riwayat(daftar, periode) {
  return `
    <section class="expense-section">
      <div class="expense-section__header"><h2 class="card__title">Riwayat Pengeluaran: ${periode.nama}</h2></div>
      <div class="table-wrap">
        ${tabel({
          kolom: KOLOM_PENGELUARAN,
          baris: daftar.map(selPengeluaran),
          kosong: 'Belum ada pengeluaran pada periode ini.',
          kaki: daftar.length ? `<tr><th colspan="5" scope="row">Total ${periode.nama}</th><th>${rupiah(totalPengeluaran(daftar))}</th></tr>` : ''
        })}
      </div>
    </section>`;
}

const barisRekap = (nama, kode, daftar) => [
  nama,
  daftar.length,
  `<b>${rupiah(totalPengeluaran(daftar))}</b>`,
  `<a href="${alamatPeriode(kode)}" aria-label="Lihat riwayat ${kode}" data-click="lihatRekap">Lihat</a>`
];

/** Tiap tahun diawali baris totalnya, lalu bulan-bulannya. Terbaru lebih dulu. */
function rekapBulanTahun() {
  const { pengeluaran } = state;
  const urut = ambil => [...new Set(pengeluaran.map(ambil))].sort().reverse();
  const baris = urut(tahunDari).flatMap(tahun => [
    barisRekap(`<b>Total Tahun ${tahun}</b>`, tahun, pengeluaran.filter(x => tahunDari(x) === tahun)),
    ...urut(bulanDari).filter(bulan => bulan.startsWith(tahun))
      .map(bulan => barisRekap(namaBulan(bulan), bulan, pengeluaran.filter(x => bulanDari(x) === bulan)))
  ]);
  return `
    <section class="expense-section">
      <div class="expense-section__header"><h2 class="card__title">Rekap per Bulan dan Tahun</h2></div>
      <div class="table-wrap">
        ${tabel({
          kolom: ['Bulan dan Tahun', 'Jumlah Catatan', 'Total Pengeluaran', 'Riwayat'],
          baris,
          kosong: 'Belum ada pengeluaran yang dicatat.'
        })}
      </div>
    </section>`;
}

export function rekapPengeluaran(kode = '') {
  const { pengeluaran } = state;
  const periode = bacaPeriode(kode);
  const daftar = pengeluaran.filter(x => x.tgl >= periode.awal && x.tgl <= periode.akhir);
  return halamanStaf({
    aktif: 'owner/pengeluaran',
    judul: 'Pengeluaran',
    keterangan: 'Pantau biaya operasional usaha yang dicatat Admin. Owner hanya dapat melihat data.',
    isi: `
      ${filterPeriode(periode)}
      ${kartuRingkasan([
        ['📅', `Pengeluaran ${periode.nama}`, rupiah(totalPengeluaran(daftar))],
        ['💸', 'Total Seluruh Pengeluaran', rupiah(totalPengeluaran(pengeluaran))]
      ])}
      ${riwayat(daftar, periode)}
      ${rekapBulanTahun()}`
  });
}

/* ---------- proses ---------- */
function filterTanggal() {
  const awal = $('#periode-awal').value;
  const akhir = $('#periode-akhir').value;
  if (!awal || !akhir) return tampilkanGalat('Isi tanggal awal dan tanggal akhir.');
  if (awal > akhir) return tampilkanGalat('Tanggal awal tidak boleh melewati tanggal akhir.');
  return bukaPeriode(`${awal}_${akhir}`);
}

/** Hasilnya tampil di bagian atas halaman, jadi layar digeser ke atas. */
const lihatRekap = () => window.scrollTo(0, 0);

daftarAksi({ filterTanggal, lihatRekap });
